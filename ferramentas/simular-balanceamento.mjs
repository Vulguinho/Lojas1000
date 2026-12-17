#!/usr/bin/env node
// Simulador de balanceamento TESTE (Etapas 3.11c/3.11d). Usa os módulos REAIS (comercio, economia, contratos, estoque).
// Cenário 3.11d: a partida começa SÓ com a inaugural (garantida, lote grátis no dia 1) + Panaflash Simples (único plano pago de entrada);
// 2 prateleiras de TV, 1 prateleira de portáteis e 1 área de sofás construídas no dia 1. As demais fabricantes ficam bloqueadas por
// requisitos TESTE; o simulador mostra em que dia (fim do dia) os requisitos de cada plano seriam atingidos (exceto "plano anterior"
// e reputação, fixa em 2 corações no TESTE). Salários: R$ 300/mês por posto ativo, inclusive o 1º (D-504, 3.11d).
// Mercadorias vendidas na simulação: só as da inaugural, Panaflash e... (TV, sofá, cafeteira, aspirador); requisitos de outros produtos
// (celular, refrigerador...) não são atingíveis aqui e aparecem como "n/a".
// Clientes: N por dia; "conservador" compra 35% e "médio" 60% (TESTE). Compras repartidas proporcionalmente ao exposto
// (divisor D'Hondt determinístico: maior exposto/(vendas+1)); reposição física completa na abertura e a cada 5 vendas (TESTE).
// Uso: node ferramentas/simular-balanceamento.mjs [--clientes=20,30,40] [--dias=10]
import {criarComercio} from '../amostra2/js3d/comercio.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {chaveOferta} from '../amostra2/js3d/contratos.js';
import {MARCAS_JOGO_TESTE} from '../amostra2/dados/contratos-teste.js';
import {SALDO_INICIAL_CENTAVOS, EXPOSITORES} from '../amostra2/dados/balanceamento-teste.js';

const args = Object.fromEntries(process.argv.slice(2).map(a => a.replace(/^--/, '').split('=')));
const CLIENTES = (args.clientes ?? '20,30,40').split(',').map(Number);
const DIAS = Number(args.dias ?? 60);       // simula 2 meses+ para mostrar os desbloqueios
const DIAS_TABELA = 10;                       // tabela diária impressa só para os 10 primeiros dias
const CENARIOS = [{nome: 'conservador', compra: 0.35}, {nome: 'médio', compra: 0.60}]; // TESTE: fração de clientes que compra
const REPOE_A_CADA = 5;                                                                    // TESTE: vendas entre reposições
const CONSTRUCAO = [['tv1', 'setor_tv'], ['tv2', 'setor_tv'], ['port1', 'prateleira_portateis'], ['sofa1', 'sofa']];
const brl = c => (c / 100).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});

function reporTudo(c) { let t; while ((t = c.proximaTarefa())) if (!c.concluirReposicao(t).ok) break; }

function simular({compra, clientes}) {
  const economia = criarEconomia({saldoInicial: SALDO_INICIAL_CENTAVOS});
  const c = criarComercio({marcas: MARCAS_JOGO_TESTE, economia, config: {ativo: true, reputacaoTeste: 2}});
  if (!c.confirmarMes([{marcaId: 'inaugural', raridade: 'simples'}]).ok) throw Error('confirmação recusada');
  // Dia 1 (antes de abrir): constrói expositores e contrata a marca paga.
  let custoExpositores = 0;
  const objetos = CONSTRUCAO.map(([id, estruturaId]) => {
    const custo = c.custoExpositor(estruturaId, 'simples');
    const r = economia.registrar({id: 'expo-' + id, origem: 'construcao-expositor', centavos: custo, tipo: 'despesa'});
    if (!r.ok) throw Error('sem saldo para ' + id);
    custoExpositores += custo;
    return {objetoId: id, estruturaId, versao: 'simples'};
  });
  c.sincronizarExpositores(objetos);
  c.desbloquear(chaveOferta('panaflash', 'televisor', 'simples'));
  const av = c.contratarAvulso({marcaId: 'panaflash', raridade: 'simples'});
  if (!av.ok) throw Error('contrato avulso recusado: ' + av.motivo);
  const custosDia = {1: custoExpositores};
  const linhas = [], liberacao = new Map(); let acumulador = 0, seqVenda = 0;
  for (let d = 1; d <= DIAS; d++) {
    if (!c.abrirDia().ok) throw Error('abrirDia falhou no dia ' + d);
    reporTudo(c);
    acumulador += clientes * compra; const compras = Math.floor(acumulador); acumulador -= compras;
    const vendasSlot = new Map(); let vendas = 0, semEstoque = 0;
    for (let i = 0; i < compras; i++) {
      // escolhe (expositor, produto) com maior exposto/(vendas+1)
      let melhor = null;
      for (const o of objetos) {
        const p = c.painel(o.objetoId); if (!p) continue;
        const porProduto = new Map();
        for (const m of p.marcas) porProduto.set(m.produtoId, (porProduto.get(m.produtoId) ?? 0) + m.livres);
        for (const [produtoId, livres] of porProduto) {
          if (livres <= 0) continue;
          const k = o.objetoId + '|' + produtoId, score = livres / ((vendasSlot.get(k) ?? 0) + 1);
          if (!melhor || score > melhor.score) melhor = {k, objetoId: o.objetoId, produtoId, score};
        }
      }
      if (!melhor) { semEstoque++; continue; }
      const cli = `d${d}-c${i}`, r = c.reservar(cli, melhor.objetoId, melhor.produtoId);
      if (!r.ok || !c.pagar(cli, 'pag-' + (++seqVenda)).ok) { c.liberar(cli); semEstoque++; continue; }
      vendasSlot.set(melhor.k, (vendasSlot.get(melhor.k) ?? 0) + 1); vendas++;
      if (vendas % REPOE_A_CADA === 0) reporTudo(c);
    }
    const resumoFim = c.resumo();
    const rel = c.fecharDia().relatorio;
    if (d % 10 === 0) { economia.fecharMes(d / 10, 1); /* D-661: 1º caixa paga R$ 300/mês */ for (let v = 1; v <= 3; v++) economia.registrar({ id: `salario-vendedor-inicial-${v}-mes-${d / 10}`, origem: 'salario-vendedor', centavos: 30000, tipo: 'despesa' }); } // e os 3 vendedores iniciais
    // requisitos de contrato atingidos ao fim do dia (ignora 'plano anterior' e reputação, ver cabeçalho)
    for (const m of MARCAS_JOGO_TESTE) if (!m.inaugural) for (const r of ['simples', 'comum', 'premium']) {
      const k = m.id + ':' + r;
      if (!liberacao.has(k) && c.requisitosPlano(m.id, r).itens.filter(i => !['plano_anterior', 'reputacao'].includes(i.id)).every(i => i.ok)) liberacao.set(k, d);
    }
    if (d % 10 === 0 && d < DIAS) { // renovação mensal: inaugural + Panaflash Simples
      const rr = c.confirmarMes([{marcaId: 'inaugural', raridade: 'simples'}, {marcaId: 'panaflash', raridade: 'simples'}]);
      if (!rr.ok) throw Error('renovação recusada: ' + rr.motivo);
    }
    const deposito = resumoFim.ofertas.reduce((s, o) => s + o.geral, 0), expostas = resumoFim.ofertas.reduce((s, o) => s + o.expostas, 0);
    const gratis = resumoFim.ofertas.reduce((s, o) => s + o.gratuitas, 0);
    const mens = rel.mensalidadesCentavos;
    linhas.push({dia: d, clientes, compras: vendas, perdidas: semEstoque + (clientes - compras), faturamento: rel.faturamentoCentavos, cmv: rel.cmvCentavos,
      lucro: rel.lucroBrutoCentavos, mensalidades: mens, expositores: custosDia[d] ?? 0, saldo: economia.saldo(), deposito, expostas, gratis});
  }
  return {linhas, liberacao, estatisticas: c.estatisticas()};
}

const resultados = [];
for (const n of CLIENTES) for (const cen of CENARIOS) {
  const {linhas: todas, liberacao, estatisticas} = simular({compra: cen.compra, clientes: n});
  const linhas = todas.slice(0, DIAS_TABELA);
  resultados.push({n, cen, liberacao, estatisticas});
  console.log(`\n### Cenário ${cen.nome} (${Math.round(cen.compra * 100)}% compram), ${n} clientes/dia — dias 1 a ${DIAS_TABELA}\n`);
  console.log('| Dia | Vendas | Fatur. (R$) | CMV (R$) | Lucro bruto (R$) | Mensalidades (R$) | Expositores (R$) | Saldo (R$) | Depósito | Expostas | Grátis |');
  console.log('|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
  for (const l of linhas) console.log(`| ${l.dia} | ${l.compras} | ${brl(l.faturamento)} | ${brl(l.cmv)} | ${brl(l.lucro)} | ${brl(l.mensalidades)} | ${brl(l.expositores)} | ${brl(l.saldo)} | ${l.deposito} | ${l.expostas} | ${l.gratis} |`);
  const soma = k => linhas.reduce((s, l) => s + l[k], 0);
  console.log(`| **Total** | ${soma('compras')} | ${brl(soma('faturamento'))} | ${brl(soma('cmv'))} | ${brl(soma('lucro'))} | ${brl(soma('mensalidades'))} | ${brl(soma('expositores'))} | ${brl(linhas.at(-1).saldo)} | ${linhas.at(-1).deposito} | ${linhas.at(-1).expostas} | ${linhas.at(-1).gratis} |`);
}
console.log(`\n### Dia (fim do dia) em que os requisitos TESTE de cada plano são atingidos — ${DIAS} dias simulados ("—" = não atingido)\n`);
console.log('Colunas: clientes/dia, cenário (c = conservador 35%, m = médio 60%). Ignora "plano anterior" e reputação (fixa em 2).\n');
console.log('| Plano | ' + resultados.map(r => `${r.n}${r.cen.nome[0]}`).join(' | ') + ' |');
console.log('|---|' + resultados.map(() => '---:').join('|') + '|');
for (const m of MARCAS_JOGO_TESTE) if (!m.inaugural) for (const r of ['simples', 'comum', 'premium'])
  console.log(`| ${m.nome} ${r} | ` + resultados.map(x => x.liberacao.get(m.id + ':' + r) ?? '—').join(' | ') + ' |');
