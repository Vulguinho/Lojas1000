// Complementação 3.11c (pacote ECON): marca inaugural, multi-produto, compatibilidade progressiva, evolução sem liquidação,
// movimentação real, contratos avulsos, equipe inicial/salário. Valores de balanceamento são TESTE.
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarComercio, custoExpositor, infoExpositor, custoEvolucao} from '../amostra2/js3d/comercio.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {chaveOferta, valorAvulso, diasComEntrega} from '../amostra2/js3d/contratos.js';
import {MARCAS_TESTE, MARCAS_JOGO_TESTE} from '../amostra2/dados/contratos-teste.js';
import {SALDO_INICIAL_CENTAVOS, MARCA_INAUGURAL, LOTE_INAUGURAL, EXPOSITORES, EQUIPE_INICIAL, CONTRATO_AVULSO} from '../amostra2/dados/balanceamento-teste.js';

const CFG = {ativo: true, reputacaoTeste: 2};
const oid = (m, p, r = 'simples') => chaveOferta(m, p, r);
const obj = (objetoId, estruturaId, versao = 'simples', extra = {}) => ({objetoId, estruturaId, versao, ...extra});
// 3.11d: os testes de MECÂNICA (avulso, entrega, estoque) usam a inaugural + as 3 marcas de TV SEM requisitos de contrato por plano,
// porque MARCAS_JOGO_TESTE agora bloqueia tudo exceto a inaugural e o Panaflash Simples (ver testes/contratos-requisitos-3-11d.test.mjs).
const MARCAS_MECANICA = MARCAS_JOGO_TESTE.filter(m => ['inaugural', 'panaflash', 'tgl', 'filcons'].includes(m.id))
  .map(m => { const c = structuredClone(m); for (const p of Object.values(c.planos)) delete p.requisitosContrato; return c; });
function jogo({saldo = SALDO_INICIAL_CENTAVOS, marcas = MARCAS_MECANICA, confirmar = true, expositores} = {}) {
  const economia = criarEconomia({saldoInicial: saldo});
  const c = criarComercio({marcas, economia, config: CFG, ...(expositores ? {expositores} : {})});
  if (confirmar) assert.equal(c.confirmarMes([{marcaId: 'inaugural', raridade: 'simples'}]).ok, true);
  return {c, economia};
}
function reporTudo(c) { let n = 0, t; while ((t = c.proximaTarefa())) { assert.equal(c.concluirReposicao(t).ok, true); if (++n > 500) throw Error('loop'); } return n; }
const total = (c, id) => { const r = c.resumo().ofertas.find(o => o.ofertaId === id); return r.geral + r.expostas; };
function vender(c, cliente, objetoId, produtoId = null, pag = cliente) {
  const r = c.reservar(cliente, objetoId, produtoId); if (!r.ok) return r; return c.pagar(cliente, pag);
}

test('balanceamento-teste: formato dos dados (TESTE, centavos inteiros, margens do contrato)', () => {
  assert.equal(SALDO_INICIAL_CENTAVOS, 600000);
  assert.deepEqual({...EQUIPE_INICIAL}, {vendedores: 3, status: '2-1-1-1', raridade: 'simples', salario: 30000, taxa: 0, operadoraSalario: 30000});
  assert.equal(MARCA_INAUGURAL.id, 'inaugural'); assert.equal(MARCA_INAUGURAL.inaugural, true); assert.equal(MARCA_INAUGURAL.planos.simples.mensalidadeMes1Centavos, 0);
  for (const o of MARCA_INAUGURAL.ofertas) {
    assert.ok(Number.isSafeInteger(o.precoCentavos) && Number.isSafeInteger(o.custoCentavos));
    const margem = (o.precoCentavos - o.custoCentavos) / o.precoCentavos;
    if (o.raridade === 'simples') assert.ok(margem > 0.07 && margem < 0.11, 'margem Simples ~8-10%: ' + o.produtoId);
    else assert.ok(margem > 0.13 && margem < 0.17, 'margem Comum ~15%: ' + o.produtoId);
  }
  assert.deepEqual(Object.keys(LOTE_INAUGURAL).sort(), ['aspirador', 'cafeteira', 'chapinha', 'sofa', 'televisor']);
  assert.deepEqual([...EXPOSITORES.setor_tv.capacidade ? Object.values(EXPOSITORES.setor_tv.capacidade) : []], [15, 25, 35]); // D-581
  for (const k of ['setor_tv', 'prateleira_portateis', 'expositor_celulares', 'expositor_ar', 'sofa', 'cama', 'lavadora', 'setor_refrigerador']) assert.ok(EXPOSITORES[k], k);
  for (const k of ['sofa', 'cama', 'lavadora', 'setor_refrigerador']) {
    assert.equal(EXPOSITORES[k].exposicaoDireta, true);
    assert.ok(EXPOSITORES[k].custoCentavos.simples > EXPOSITORES.setor_tv.custoCentavos.simples, 'exposição direta custa mais: ' + k);
  }
  assert.deepEqual([EXPOSITORES.sofa.w, EXPOSITORES.sofa.h, EXPOSITORES.lavadora.w, EXPOSITORES.lavadora.h], [3, 2, 2, 2]);
  assert.equal(CONTRATO_AVULSO.diasPorMes, 10);
});

test('D-649: mês 1 traz a inaugural pré-selecionada e gratuita; confirmação continua explícita; sem confirmar não abre', () => {
  const {c, economia} = jogo({confirmar: false});
  const p = c.propostaMes();
  const ina = p.marcas.find(m => m.marcaId === 'inaugural');
  assert.equal(ina.preSelecionada, 'simples'); assert.equal(ina.inaugural, true);
  assert.equal(ina.planos.find(x => x.raridade === 'simples').mensalidadeCentavos, 0);
  assert.equal(p.marcas.find(m => m.marcaId === 'panaflash').preSelecionada, null);
  assert.deepEqual(c.abrirDia(), {ok: false, motivo: 'confirmar_contratos'});
  const r = c.confirmarMes([{marcaId: 'inaugural', raridade: 'simples'}]);
  assert.equal(r.ok, true); assert.equal(r.mensalidadesCentavos, 0); assert.equal(economia.saldo(), SALDO_INICIAL_CENTAVOS);
  // mês 2: mensalidade normal (TESTE) da inaugural
  assert.equal(c.propostaMes().marcas.find(m => m.marcaId === 'inaugural').planos[0].mensalidadeCentavos, 0); // mês 1
});

test('D-649: dia 1 entrega o lote grátis (uma vez por partida); dia 2 usa a cota; gratuitas consumidas primeiro com custo 0', () => {
  const {c, economia} = jogo();
  const a = c.abrirDia(); assert.equal(a.ok, true);
  for (const [produto, n] of Object.entries(LOTE_INAUGURAL)) {
    const r = c.resumo().ofertas.find(o => o.ofertaId === oid('inaugural', produto));
    assert.equal(r.geral, n); assert.equal(r.gratuitas, n); assert.equal(r.expostas, 0);
  }
  // Comum bloqueada (não liberada): nenhuma entrega
  assert.equal(c.resumo().ofertas.find(o => o.ofertaId === oid('inaugural', 'televisor', 'comum')).geral, 0);
  assert.equal(c.abrirDia().duplicado, true);
  assert.equal(c.resumo().loteInauguralEntregue, true);
  c.sincronizarExpositores([obj('tv1', 'setor_tv')]); reporTudo(c);
  const tv = oid('inaugural', 'televisor');
  const antes = economia.saldo();
  const v = vender(c, 'c1', 'tv1');
  assert.equal(v.ok, true);
  assert.equal(v.recibo.itens[0].custoUnitarioCentavos, 0); assert.equal(v.recibo.itens[0].gratis, true);
  assert.equal(v.recibo.cmvCentavos, 0);
  assert.equal(economia.saldo(), antes + 90000); // receita cheia, CMV 0
  assert.equal(c.resumo().ofertas.find(o => o.ofertaId === tv).gratuitas, LOTE_INAUGURAL.televisor - 1);
  assert.equal(total(c, tv), LOTE_INAUGURAL.televisor - 1);
  // fecha o dia, abre o 2: cota completa até 8 (total inclui grátis restantes); lote não repete
  assert.equal(c.fecharDia().ok, true);
  assert.equal(c.abrirDia().ok, true);
  const r2 = c.resumo().ofertas.find(o => o.ofertaId === tv);
  assert.equal(r2.geral + r2.expostas, 8); assert.equal(r2.gratuitas, LOTE_INAUGURAL.televisor - 1); // pagas = 3
  // vendas consomem o saldo grátis primeiro; depois custo cheio (82000)
  reporTudo(c); let pagas = 0, gratis = 0;
  for (let i = 0; i < 8; i++) { const x = vender(c, 'k' + i, 'tv1'); if (!x.ok) break; x.recibo.itens[0].gratis ? gratis++ : pagas++; }
  assert.equal(gratis, 5); assert.equal(pagas, 3);
  assert.equal(c.resumo().ofertas.find(o => o.ofertaId === tv).gratuitas, 0);
});

test('D-649: lote inaugural só no dia 1 (contrato garantido); depois, cota normal sem grátis', () => {
  const {c} = jogo({confirmar: false});
  c.confirmarMes([]);
  c.abrirDia();
  const r1 = c.resumo().ofertas.find(o => o.ofertaId === oid('inaugural', 'televisor'));
  assert.equal(r1.gratuitas, 6);
  c.fecharDia(); c.abrirDia(); // dia 2: completa a cota, sem novo lote grátis
  const r = c.resumo().ofertas.find(o => o.ofertaId === oid('inaugural', 'televisor'));
  assert.equal(r.geral, 8); assert.equal(r.gratuitas, 6);
});

test('multi-produto: prateleira de portáteis aceita cafeteira e aspirador; D-120 escolha de produtos; conservação', () => {
  const {c} = jogo();
  c.sincronizarExpositores([obj('p1', 'prateleira_portateis'), obj('s1', 'sofa'), obj('x', 'mesa_inexistente')]);
  assert.equal(c.comercial('x'), false); assert.equal(c.comercial('p1'), true); assert.equal(c.comercial('s1'), true);
  assert.equal(c.definirProdutosExpositor('p1', ['cafeteira', 'aspirador']).ok, true); // [3.14] a prateleira variada aceita mais tipos (celular, chapinha); aqui só os dois originais
  c.abrirDia();
  assert.equal(reporTudo(c), 6 + 4); // 6 cafeteiras + 4 aspiradores (prateleira = reposição física); os 3 sofás do mostruário já nascem expostos sem tarefa (correção 18/12)
  const p = c.painel('p1');
  assert.deepEqual(p.produtos.sort(), ['aspirador', 'cafeteira']);
  assert.equal(p.expostas, 10); assert.equal(c.painel('s1').expostas, 3);
  // sofá em prateleira de portáteis? não: a área de sofá só aceita sofá
  assert.equal(c.painel('s1').marcas.every(m => m.produtoId === 'sofa'), true);
  // D-120: restringe a prateleira só a cafeteiras -> aspiradores voltam ao depósito
  const r = c.definirProdutosExpositor('p1', ['cafeteira']);
  assert.equal(r.ok, true); assert.equal(r.devolvidas, 4);
  assert.equal(c.painel('p1').expostas, 6);
  assert.equal(total(c, oid('inaugural', 'aspirador')), 4);
  assert.equal(c.resumo().ofertas.find(o => o.ofertaId === oid('inaugural', 'aspirador')).geral, 4);
  assert.equal(c.definirProdutosExpositor('p1', ['sofa']).motivo, 'produto_fora_da_categoria');
  assert.equal(c.definirProdutosExpositor('nao', ['cafeteira']).motivo, 'expositor_desconhecido');
  assert.equal(reporTudo(c), 0); // aspirador não volta enquanto não escolhido
  assert.equal(c.definirProdutosExpositor('p1', ['cafeteira', 'aspirador']).ok, true);
  assert.equal(reporTudo(c), 4);
  // cliente escolhe o produto
  assert.equal(c.podeAtender('p1', 'aspirador'), true);
  assert.equal(c.reservar('c1', 'p1', 'aspirador').ofertaId, oid('inaugural', 'aspirador'));
});

test('sincronização: produtosPermitidos do objeto aplica a escolha; padrão = todos', () => {
  const {c} = jogo();
  c.sincronizarExpositores([obj('p1', 'prateleira_portateis', 'simples', {produtosPermitidos: ['aspirador']})]);
  c.abrirDia(); reporTudo(c);
  assert.equal(c.painel('p1').expostas, 4);
  c.sincronizarExpositores([obj('p1', 'prateleira_portateis')]); // sem lista: mantém a escolha anterior
  assert.deepEqual(c.painel('p1').produtos, ['aspirador']);
});

test('D-653: compatibilidade progressiva — expositor Comum aceita Simples e Comum; Simples não aceita Comum', () => {
  const {c, economia} = jogo();
  c.abrirDia(); // sem fechar: precisa liberar Comum e contratar plano Comum -> via novo mês simulado abaixo
  c.sincronizarExpositores([obj('tvS', 'setor_tv', 'simples'), obj('tvC', 'setor_tv', 'comum')]);
  reporTudo(c);
  // só ofertas Simples (únicas com acesso): o expositor Comum (25) e o Simples (15) dividem o lote de 6 e nada passa de 6
  assert.equal(c.painel('tvS').expostas + c.painel('tvC').expostas, 6);
  assert.equal(c.painel('tvS').marcas.every(m => m.raridade === 'simples'), true);
  assert.equal(economia.saldo(), SALDO_INICIAL_CENTAVOS);
});

test('D-653: oferta Comum só no expositor Comum+ (marca com plano Comum liberada)', () => {
  const {c} = jogo({saldo: 5000000});
  c.abrirDia(); c.fecharDia();
  assert.equal(c.contratarAvulso({marcaId: 'inaugural', raridade: 'comum'}).motivo, 'contrato_ja_ativo'); // já tem Simples ativo
  // simula mês 2 renovando como Comum
  for (let i = 2; i <= 10; i++) { c.abrirDia(); c.fecharDia(); }
  assert.equal(c.desbloquear(oid('inaugural', 'televisor', 'comum')).ok, true);
  assert.equal(c.confirmarMes([{marcaId: 'inaugural', raridade: 'comum'}]).ok, true);
  c.sincronizarExpositores([obj('tvS', 'setor_tv', 'simples'), obj('tvC', 'setor_tv', 'comum')]);
  c.abrirDia(); reporTudo(c);
  const comum = oid('inaugural', 'televisor', 'comum');
  assert.equal(c.painel('tvS').marcas.some(m => m.ofertaId === comum), false);
  assert.equal(c.painel('tvC').marcas.some(m => m.ofertaId === comum), true);
  assert.ok(c.painel('tvC').marcas.find(m => m.ofertaId === comum).expostas > 0);
  assert.equal(c.painel('tvS').marcas.every(m => m.raridade === 'simples'), true);
});

test('D-654: evolução sem liquidação — expositor permanece, unidades compatíveis seguem expostas, capacidade muda, sem desconto', () => {
  const {c} = jogo();
  c.abrirDia();
  c.sincronizarExpositores([obj('tv1', 'setor_tv', 'simples')]); reporTudo(c);
  const tv = oid('inaugural', 'televisor');
  assert.equal(c.painel('tv1').expostas, 6); assert.equal(c.painel('tv1').capacidade, 15);
  const preco = c.reservar('c1', 'tv1').precoCentavos; c.liberar('c1');
  c.sincronizarExpositores([obj('tv1', 'setor_tv', 'comum')]);
  const p = c.painel('tv1');
  assert.equal(p.raridade, 'comum'); assert.equal(p.capacidade, 25); assert.equal(p.expostas, 6);
  assert.equal(c.comercial('tv1'), true);
  assert.equal(c.reservar('c2', 'tv1').precoCentavos, preco); // preço normal, sem desconto
  c.liberar('c2');
  assert.equal(total(c, tv), 6);
});

test('D-654: rebaixamento/queda de capacidade devolve excedente não reservado ao depósito; reservadas ficam; conservação', () => {
  // tabela TESTE injetada: sofá com capacidade 2/3/4 para forçar excedente (lote de 3 sofás)
  const expositores = {...EXPOSITORES, sofa: {...EXPOSITORES.sofa, capacidade: {simples: 2, comum: 3, premium: 4}}};
  const {c} = jogo({saldo: 5000000, expositores});
  c.abrirDia();
  c.sincronizarExpositores([obj('a', 'sofa', 'premium')]); reporTudo(c);
  const sofa = oid('inaugural', 'sofa');
  assert.equal(c.painel('a').expostas, 3);
  assert.equal(c.reservar('c1', 'a').ok, true);
  const t0 = total(c, sofa);
  c.sincronizarExpositores([obj('a', 'sofa', 'simples')]); // capacidade 2; 3 expostas, 1 reservada
  assert.equal(c.painel('a').capacidade, 2); assert.equal(c.painel('a').expostas, 2);
  assert.equal(c.resumo().ofertas.find(o => o.ofertaId === sofa).geral, 1);
  assert.equal(total(c, sofa), t0);
  assert.equal(c.pagar('c1', 'p1').ok, true);
  assert.equal(total(c, sofa), t0 - 1);
  // reservadas além da capacidade ficam e bloqueiam reposição até caber
  c.sincronizarExpositores([obj('a', 'sofa', 'premium')]); reporTudo(c);
  assert.equal(c.painel('a').expostas, 2);
  const r1 = c.reservar('x1', 'a'), r2 = c.reservar('x2', 'a');
  assert.equal(r1.ok && r2.ok, true);
  c.sincronizarExpositores([obj('a', 'sofa', 'simples')]);
  assert.equal(c.painel('a').expostas, 2); assert.equal(c.painel('a').capacidade, 2);
  assert.equal(c.proximaTarefa(), null);
  assert.equal(total(c, sofa), t0 - 1);
  c.liberar('x1'); c.liberar('x2');
});

test('D-654: reservas acima da nova capacidade permanecem e bloqueiam reposição até caber', () => {
  const expositores = {...EXPOSITORES, sofa: {...EXPOSITORES.sofa, capacidade: {simples: 1, comum: 3, premium: 4}}};
  const {c} = jogo({expositores});
  c.abrirDia(); c.sincronizarExpositores([obj('a', 'sofa', 'premium')]); reporTudo(c);
  assert.equal(c.reservar('r1', 'a').ok, true); assert.equal(c.reservar('r2', 'a').ok, true);
  c.sincronizarExpositores([obj('a', 'sofa', 'simples')]); // capacidade 1, 2 reservadas, 1 livre volta
  assert.equal(c.painel('a').expostas, 2); assert.equal(c.painel('a').vagas, 0);
  assert.equal(c.proximaTarefa(), null);
  assert.equal(total(c, oid('inaugural', 'sofa')), 3);
  assert.equal(c.pagar('r1', 'pp1').ok, true); assert.equal(c.pagar('r2', 'pp2').ok, true);
  assert.equal(total(c, oid('inaugural', 'sofa')), 1); // [correção 18/12] mostruário: a unidade restante se expõe sozinha (sem tarefa física)
  assert.equal(c.painel('a').expostas, 1); assert.equal(c.proximaTarefa(), null);
});

test('D-654: rebaixar expositor com unidade incompatível devolve a oferta de raridade maior (reservadas ficam)', () => {
  const {c} = jogo({saldo: 9000000});
  c.abrirDia(); c.fecharDia();
  for (let i = 2; i <= 10; i++) { c.abrirDia(); c.fecharDia(); }
  assert.equal(c.desbloquear(oid('inaugural', 'sofa', 'comum')).ok, true);
  c.confirmarMes([{marcaId: 'inaugural', raridade: 'comum'}]);
  c.sincronizarExpositores([obj('a', 'sofa', 'comum')]);
  c.abrirDia(); reporTudo(c);
  const comum = oid('inaugural', 'sofa', 'comum');
  assert.ok(c.painel('a').marcas.find(m => m.ofertaId === comum).expostas > 0);
  const antes = total(c, comum), anterior = total(c, oid('inaugural', 'sofa'));
  c.sincronizarExpositores([obj('a', 'sofa', 'simples')]);
  assert.equal(c.painel('a').marcas.some(m => m.ofertaId === comum && m.expostas > 0), false);
  assert.equal(total(c, comum), antes); assert.equal(total(c, oid('inaugural', 'sofa')), anterior);
});

test('D-652: movimentação real — 10 recebidas, 3 expostas = 7+3; venda 7+2; reposição 6+3; conservação', () => {
  const marca = {id: 'm10', nome: 'Dez', teste: true, planos: {simples: {mensalidadeCentavos: 1000, reputacaoMinima: 0}},
    ofertas: [{produtoId: 'televisor', raridade: 'simples', cotaDiaria: 10, precoCentavos: 100000, custoCentavos: 70000,
      requisitos: {reputacaoMinima: 0, marcos: [], pagamentoCentavos: 0}, reputacaoVendaMinima: 0}]};
  const economia = criarEconomia({saldoInicial: 5000000});
  const c = criarComercio({marcas: [marca], economia, config: {...CFG, entregaNovaNoDiaSeguinte: false}});
  const id = oid('m10', 'televisor'); assert.equal(c.desbloquear(id).ok, true);
  c.confirmarMes([{marcaId: 'm10', raridade: 'simples'}]); c.abrirDia();
  const est = () => { const r = c.resumo().ofertas[0]; return [r.geral, r.expostas]; };
  assert.deepEqual(est(), [10, 0]);
  c.sincronizarExpositores([obj('tv', 'setor_tv')]);
  for (let i = 0; i < 3; i++) assert.equal(c.concluirReposicao(c.proximaTarefa()).ok, true);
  assert.deepEqual(est(), [7, 3]);
  assert.equal(vender(c, 'c1', 'tv').ok, true); assert.deepEqual(est(), [7, 2]);
  assert.equal(c.concluirReposicao(c.proximaTarefa()).ok, true); assert.deepEqual(est(), [6, 3]);
  assert.equal(est()[0] + est()[1] + 1, 10); // 1 vendida
  // evolução e remoção não perdem unidades
  c.sincronizarExpositores([obj('tv', 'setor_tv', 'premium')]); assert.equal(est()[0] + est()[1], 9);
  c.sincronizarExpositores([]); assert.equal(est()[0] + est()[1], 9); assert.deepEqual(est(), [9, 0]);
});

test('D-650: contratarAvulso cobra 1 vez, ativa agora e entrega só no dia seguinte (dia fechado: assinado em N, entrega em N+1)', () => {
  const {c, economia} = jogo({saldo: 5000000});
  // antes de abrir o dia 1: assinado em 1, entrega em 2 -> 9 dias com entrega, valor = mensalidade * 9 / 10
  const prop = c.propostaAvulsa();
  assert.equal(prop.ok, true); assert.equal(prop.primeiraEntregaDia, 2);
  assert.deepEqual(prop.marcas.map(m => m.marcaId).sort(), ['filcons', 'panaflash', 'tgl']); // inaugural já ativa: fora
  const pf = prop.marcas.find(m => m.marcaId === 'panaflash').planos.find(p => p.raridade === 'simples');
  assert.deepEqual([pf.ok, pf.mensalidadeCentavos, pf.diasComEntrega, pf.valorCentavos], [true, 10000, 9, 9000]);
  const premium = prop.marcas.find(m => m.marcaId === 'panaflash').planos.find(p => p.raridade === 'premium');
  assert.equal(premium.valorCentavos, 27000);
  const s0 = economia.saldo();
  const r = c.contratarAvulso({marcaId: 'panaflash', raridade: 'simples'});
  assert.equal(r.ok, true); assert.equal(r.valorCentavos, 9000); assert.equal(economia.saldo(), s0 - 9000);
  assert.equal(c.contratarAvulso({marcaId: 'panaflash', raridade: 'simples'}).duplicada, true); // idempotente
  assert.equal(economia.saldo(), s0 - 9000);
  assert.equal(c.contratarAvulso({marcaId: 'panaflash', raridade: 'premium'}).motivo, 'contrato_ja_ativo');
  assert.equal(c.desbloquear(oid('panaflash', 'televisor')).ok, true);
  c.abrirDia(); // dia 1: sem entrega da marca nova
  assert.equal(total(c, oid('panaflash', 'televisor')), 0);
  assert.equal(c.resumo().contratos.find(x => x.marcaId === 'panaflash').estado, 'ativo');
  c.fecharDia(); c.abrirDia(); // dia 2: entrega
  assert.equal(total(c, oid('panaflash', 'televisor')), 10);
  c.fecharDia(); c.abrirDia();
  assert.equal(total(c, oid('panaflash', 'televisor')), 10); // sem duplicar
  assert.equal(c.fecharDia().relatorio.mensalidadesCentavos, 0);
  assert.equal(c.relatorios()[0].mensalidadesCentavos, 9000); // cobrança atribuída ao dia 1
});

test('D-650: avulso com dia aberto entrega em d+1; próximo mês/dia 10 recusa por falta de dia com entrega; sem saldo recusa sem efeito', () => {
  const {c, economia} = jogo({saldo: 1000000});
  c.abrirDia(); // dia 1 aberto
  assert.equal(c.propostaAvulsa().primeiraEntregaDia, 2);
  assert.equal(c.contratarAvulso({marcaId: 'tgl', raridade: 'simples'}).valorCentavos, 9000);
  for (let d = 2; d <= 9; d++) { c.fecharDia(); c.abrirDia(); }
  c.fecharDia(); c.abrirDia(); // dia 10 aberto: entrega só no 11 (outro mês)
  const pf = c.propostaAvulsa();
  assert.equal(pf.marcas.find(m => m.marcaId === 'filcons').planos[0].motivo, 'sem_dia_com_entrega');
  const s = economia.saldo();
  assert.equal(c.contratarAvulso({marcaId: 'filcons', raridade: 'simples'}).motivo, 'sem_dia_com_entrega');
  assert.equal(economia.saldo(), s);
  // sem saldo
  const j = jogo({saldo: 100});
  const antes = j.economia.saldo();
  const r = j.c.contratarAvulso({marcaId: 'panaflash', raridade: 'simples'});
  assert.equal(r.ok, false); assert.equal(j.economia.saldo(), antes);
  assert.equal(j.c.resumo().contratos.find(x => x.marcaId === 'panaflash').estado, 'sem_contrato');
  assert.equal(j.c.contratarAvulso({marcaId: 'panaflash', raridade: 'simples'}).ok, false);
});

test('D-650: avulso exige mês confirmado; propostaAvulsa informa motivo; valor avulso e dias (funções puras)', () => {
  const {c} = jogo({confirmar: false});
  assert.equal(c.propostaAvulsa().motivo, 'confirmar_contratos');
  assert.equal(c.contratarAvulso({marcaId: 'tgl', raridade: 'simples'}).motivo, 'confirmar_contratos');
  assert.equal(diasComEntrega(1, 2), 9); assert.equal(diasComEntrega(2, 12), 9); assert.equal(diasComEntrega(1, 11), 0);
  assert.equal(valorAvulso(10000, 1, 2), 9000); assert.equal(valorAvulso(10001, 1, 4), 7001); // 10001*7/10 = 7000,7 -> 7001
  assert.equal(valorAvulso(10005, 1, 10), 1001); // 10005*1/10 = 1000,5 -> meio para cima
});

test('D-650: marca NOVA na confirmação mensal entrega só no dia seguinte; renovação entrega no 1º dia do mês', () => {
  const {c} = jogo({saldo: 9000000, confirmar: false});
  c.confirmarMes([{marcaId: 'inaugural', raridade: 'simples'}, {marcaId: 'panaflash', raridade: 'simples'}]);
  c.desbloquear(oid('panaflash', 'televisor'));
  c.abrirDia();
  assert.equal(total(c, oid('panaflash', 'televisor')), 0); assert.equal(total(c, oid('inaugural', 'televisor')), 6);
  c.fecharDia(); c.abrirDia();
  assert.equal(total(c, oid('panaflash', 'televisor')), 10);
  for (let d = 3; d <= 10; d++) { c.fecharDia(); c.abrirDia(); }
  c.fecharDia();
  c.confirmarMes([{marcaId: 'panaflash', raridade: 'simples'}, {marcaId: 'tgl', raridade: 'simples'}]); // panaflash renova; tgl é nova
  c.desbloquear(oid('tgl', 'televisor'));
  c.abrirDia(); // dia 11
  assert.equal(c.resumo().ofertas.find(o => o.ofertaId === oid('panaflash', 'televisor')).geral + c.resumo().ofertas.find(o => o.ofertaId === oid('panaflash', 'televisor')).expostas, 10);
  assert.equal(total(c, oid('tgl', 'televisor')), 0);
  c.fecharDia(); c.abrirDia();
  assert.equal(total(c, oid('tgl', 'televisor')), 7);
});

test('estoqueFisico: todas as categorias, por marca e raridade, com depósito, expostas e gratuitas (nomes pt-BR)', () => {
  const {c} = jogo();
  c.abrirDia();
  c.sincronizarExpositores([obj('tv1', 'setor_tv'), obj('p1', 'prateleira_portateis')]); reporTudo(c);
  const f = c.estoqueFisico();
  const nomes = f.categorias.map(x => x.nome).sort();
  assert.deepEqual(nomes, ['Aspiradores', 'Cafeteiras', 'Chapinhas', 'Sofás', 'Televisores']);
  const tv = f.categorias.find(x => x.produtoId === 'televisor').itens.find(i => i.ofertaId === oid('inaugural', 'televisor'));
  assert.deepEqual([tv.deposito, tv.expostas, tv.gratuitas, tv.raridade, tv.marcaId], [0, 6, 6, 'simples', 'inaugural']);
  assert.equal(f.categorias.find(x => x.produtoId === 'cafeteira').grupo, 'Portáteis');
  assert.equal(f.categorias.find(x => x.produtoId === 'sofa').totalDeposito, 3); // sem área de sofá
  assert.equal(f.totalGratuitas, 25); // [3.14] +6 chapinhas do lote inaugural (TESTE) assert.equal(f.totalExpostas, 16); assert.equal(f.totalUnidades, 3);
});

test('custoExpositor / infoExpositor / custoEvolucao (dados de EXPOSITORES)', () => {
  assert.equal(custoExpositor('setor_tv', 'simples'), 100000); assert.equal(custoExpositor('nada', 'simples'), null);
  assert.equal(custoEvolucao('setor_tv', 'simples', 'premium'), 400000); // 3.11d: custo de construção da raridade de destino
  assert.equal(custoEvolucao('setor_tv', 'simples', 'comum'), custoExpositor('setor_tv', 'comum'));
  assert.equal(custoEvolucao('setor_tv', 'comum', 'simples'), null); assert.equal(custoEvolucao('setor_tv', 'comum', 'comum'), null);
  const i = infoExpositor('sofa'); assert.deepEqual([i.exposicaoDireta, i.w, i.h, i.categoria], [true, 3, 2, 'sofa']);
  i.nome = 'x'; assert.notEqual(infoExpositor('sofa').nome, 'x'); // cópia
  const {c} = jogo();
  assert.equal(c.custoExpositor('sofa', 'comum'), EXPOSITORES.sofa.custoCentavos.comum);
  assert.equal(c.infoExpositor('setor_tv').capacidade.premium, 35);
  assert.equal(c.custoEvolucao('prateleira_portateis', 'simples', 'comum'), 150000); // = custo de construir um Comum
});

test('conservação em ciclo multi-produto: vendas, evolução, escolha de produtos e remoção não criam nem perdem unidades', () => {
  const {c} = jogo({saldo: 9000000});
  c.sincronizarExpositores([obj('tv1', 'setor_tv'), obj('p1', 'prateleira_portateis'), obj('s1', 'sofa')]);
  c.abrirDia(); reporTudo(c);
  const ids = ['televisor', 'sofa', 'cafeteira', 'aspirador'].map(p => oid('inaugural', p));
  const vendidas = Object.fromEntries(ids.map(i => [i, 0]));
  const soma = () => Object.fromEntries(ids.map(i => [i, total(c, i)]));
  const ini = soma();
  for (const [i, o] of [['a', 'tv1'], ['b', 'p1'], ['c', 's1'], ['d', 'tv1']]) { const v = vender(c, i, o); assert.equal(v.ok, true); vendidas[v.recibo.itens[0].ofertaId]++; }
  c.sincronizarExpositores([obj('tv1', 'setor_tv', 'premium'), obj('p1', 'prateleira_portateis', 'simples', {produtosPermitidos: ['cafeteira']}), obj('s1', 'sofa', 'comum')]);
  c.sincronizarExpositores([obj('tv1', 'setor_tv', 'simples')]);
  const fim = soma();
  for (const i of ids) assert.equal(fim[i], ini[i] - vendidas[i], i);
});

test('equipe inicial (3.11d): sem taxa, mas com salário normal de R$ 300/mês (D-382/D-385/D-504)', () => {
  assert.equal(EQUIPE_INICIAL.salario, 30000); assert.equal(EQUIPE_INICIAL.taxa, 0); assert.equal(EQUIPE_INICIAL.operadoraSalario, 30000);
  assert.equal(MARCAS_TESTE.some(m => m.inaugural), false); assert.equal(MARCAS_JOGO_TESTE[0].id, 'inaugural');
});

test('D-649: no mês 1 a marca inaugural é garantida mesmo sem ser marcada', async () => {
  const { criarComercio } = await import('../amostra2/js3d/comercio.js');
  const { criarEconomia } = await import('../amostra2/js3d/economia.js');
  const { MARCAS_JOGO_TESTE } = await import('../amostra2/dados/contratos-teste.js');
  const { COMERCIO_TESTE } = await import('../amostra2/dados/comercio-teste.js');
  const c = criarComercio({ marcas: MARCAS_JOGO_TESTE, economia: criarEconomia(), config: COMERCIO_TESTE });
  const r = c.confirmarMes([]);
  assert.ok(r.ok);
  assert.equal(r.contratos.find(x => x.marcaId === 'inaugural').estado, 'ativo');
  assert.ok(c.abrirDia().ok);
  assert.ok(c.estoqueFisico().totalUnidades > 0);
});
