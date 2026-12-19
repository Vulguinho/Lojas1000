// Ajustes 3.11d (pacote ECON2): requisitos de contrato por plano, estatísticas acumuladas, custo de evolução = construção do destino,
// painel de informações do expositor, salário da equipe inicial. Valores de balanceamento são TESTE.
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarComercio, custoEvolucao} from '../amostra2/js3d/comercio.js';
import {criarContratos, chaveOferta} from '../amostra2/js3d/contratos.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {MARCAS_JOGO_TESTE, MARCAS_TESTE} from '../amostra2/dados/contratos-teste.js';
import {EXPOSITORES} from '../amostra2/dados/balanceamento-teste.js';

const oid = (m, p, r = 'simples') => chaveOferta(m, p, r);
const obj = (objetoId, estruturaId, versao = 'simples') => ({objetoId, estruturaId, versao});
function jogo({saldo = 90000000, rep = 2, confirmar = true} = {}) {
  const economia = criarEconomia({saldoInicial: saldo});
  const c = criarComercio({marcas: MARCAS_JOGO_TESTE, economia, config: {ativo: true, reputacaoTeste: rep}});
  if (confirmar) assert.equal(c.confirmarMes([]).ok, true); // inaugural garantida
  return {c, economia};
}
function reporTudo(c) { let t; while ((t = c.proximaTarefa())) if (!c.concluirReposicao(t).ok) break; }
let seq = 0;
function vender(c, objetoId, produtoId) { const cli = 'c' + (++seq); const r = c.reservar(cli, objetoId, produtoId); return r.ok ? c.pagar(cli, 'p' + seq) : r; }
const plano = (prop, marca, rar) => prop.marcas.find(m => m.marcaId === marca).planos.find(p => p.raridade === rar);
function diaCheio(c, vendas) { // abre o dia, repõe e faz N vendas de TV (inaugural) em tv1
  assert.equal(c.abrirDia().ok, true); reporTudo(c);
  let n = 0; for (let i = 0; i < vendas; i++) { reporTudo(c); if (vender(c, 'tv1', 'televisor').ok) n++; }
  assert.equal(c.fecharDia().ok, true); return n;
}

test('fabricantes do GDD no jogo; MARCAS_TESTE (legado) intocada', () => {
  assert.deepEqual(MARCAS_JOGO_TESTE.map(m => m.id), ['inaugural', 'panaflash', 'tgl', 'filcons', 'king', 'samzurb', 'mimdia', 'lv', 'pamponic', 'vibrax']);
  assert.deepEqual(MARCAS_TESTE.map(m => m.id), ['panaflash', 'tgl', 'filcons']);
  assert.equal(MARCAS_TESTE[1].planos.simples.requisitosContrato, undefined);
  const prod = id => [...new Set(MARCAS_JOGO_TESTE.find(m => m.id === id).ofertas.map(o => o.produtoId))].sort();
  assert.deepEqual(prod('king'), ['cama', 'sofa']); assert.deepEqual(prod('samzurb'), ['celular', 'refrigerador']);
  assert.deepEqual(prod('mimdia'), ['ar-condicionado']); assert.deepEqual(prod('lv'), ['lavadora']); assert.deepEqual(prod('pamponic'), ['aspirador', 'cafeteira', 'chapinha', 'notebook']); assert.deepEqual(prod('vibrax'), ['caixa-som']);
  for (const m of MARCAS_JOGO_TESTE.filter(m => !m.inaugural)) for (const o of m.ofertas) {
    const margem = (o.precoCentavos - o.custoCentavos) / o.precoCentavos;
    assert.ok(margem >= 0.15 && margem <= 0.20, `${m.id} ${o.produtoId} ${o.raridade} margem ${margem}`);
    assert.ok(Number.isSafeInteger(o.precoCentavos) && Number.isSafeInteger(o.custoCentavos));
  }
  // todas as marcas pagas têm os 3 planos (exceto a VIBRAX, só Premium, 3.14); só Panaflash Simples é de entrada
  for (const m of MARCAS_JOGO_TESTE.filter(m => !m.inaugural && m.id !== 'vibrax')) for (const r of ['simples', 'comum', 'premium']) assert.ok(m.planos[r].mensalidadeCentavos > 0);
});

test('início da partida: só a inaugural e o Panaflash Simples estão disponíveis; o resto bloqueado com requisitos', () => {
  const {c} = jogo({confirmar: false});
  const p = c.propostaMes();
  const livres = p.marcas.flatMap(m => m.planos.filter(x => x.ok).map(x => m.marcaId + ':' + x.raridade)).sort();
  assert.ok(livres.includes('inaugural:simples') && livres.includes('panaflash:simples'));
  // (a inaugural Comum segue a regra antiga de reputação; entre as fabricantes PAGAS só o Panaflash Simples está livre)
  const pagasLivres = livres.filter(x => !x.startsWith('inaugural:'));
  assert.deepEqual(pagasLivres, ['panaflash:simples']);
  const tgl = plano(p, 'tgl', 'simples');
  assert.equal(tgl.bloqueado, true); assert.equal(tgl.ok, false); assert.equal(tgl.motivo, 'requisitos_pendentes');
  assert.deepEqual(tgl.requisitos.map(r => r.rotulo), ['Vendas na loja: 0/10', 'Televisores vendidos: 0/8']);
  assert.equal(plano(p, 'panaflash', 'simples').bloqueado, false); assert.deepEqual(plano(p, 'panaflash', 'simples').requisitos, []);
  assert.equal(plano(p, 'inaugural', 'simples').bloqueado, false);
});

test('requisitosPlano: formato, rótulos pt-BR e combinação', () => {
  const {c} = jogo();
  const r = c.requisitosPlano('filcons', 'comum');
  assert.equal(r.ok, false);
  for (const i of r.itens) assert.deepEqual(Object.keys(i).sort(), ['atual', 'exigido', 'id', 'ok', 'rotulo']);
  assert.deepEqual(r.itens.map(i => i.rotulo), ['Reputação: 2/1 corações', 'Vendas na loja: 0/250', 'Faturamento: R$ 0/R$ 200.000', 'Operar 10 dias: 0/10', 'Já ter contratado o plano Simples da Filcons']);
  assert.equal(r.itens[0].ok, true); assert.equal(r.itens[1].ok, false);
  assert.equal(c.requisitosPlano('samzurb', 'simples').itens.map(i => i.rotulo).includes('Reputação: 2/1 corações'), true);
  assert.equal(c.requisitosPlano('mimdia', 'simples').itens.at(-1).rotulo, 'Concluir o 1º mês');
  assert.equal(c.requisitosPlano('panaflash', 'simples').ok, true); assert.deepEqual(c.requisitosPlano('panaflash', 'simples').itens, []);
  assert.deepEqual(c.requisitosPlano('nada', 'simples'), {ok: false, motivo: 'plano_desconhecido'});
  assert.equal(jogo({rep: 0.5}).c.requisitosPlano('samzurb', 'comum').itens[0].rotulo, 'Reputação: 0,5/1,5 corações');
});

test('plano bloqueado é recusado na confirmação mensal e no contrato avulso (requisitos_pendentes), sem cobrança nem efeito', () => {
  const {c, economia} = jogo();
  const s0 = economia.saldo();
  const a = c.contratarAvulso({marcaId: 'tgl', raridade: 'simples'});
  assert.equal(a.ok, false); assert.equal(a.motivo, 'requisitos_pendentes'); assert.ok(a.requisitos.length > 0 && a.requisitos.every(r => r.ok === false));
  assert.equal(economia.saldo(), s0);
  assert.equal(c.contratarAvulso({marcaId: 'panaflash', raridade: 'simples'}).ok, true);
  // confirmação mensal (mês 2) com marca bloqueada: recusa por inteiro
  for (let d = 1; d <= 10; d++) { c.abrirDia(); c.fecharDia(); }
  const s1 = economia.saldo();
  const r = c.confirmarMes([{marcaId: 'panaflash', raridade: 'simples'}, {marcaId: 'king', raridade: 'comum'}]);
  assert.equal(r.ok, false); assert.equal(r.motivo, 'requisitos_pendentes'); assert.equal(r.marcaId, 'king');
  assert.equal(economia.saldo(), s1); assert.equal(c.precisaConfirmar(), true);
  assert.equal(c.confirmarMes([{marcaId: 'panaflash', raridade: 'simples'}]).ok, true);
});

test('estatísticas acumuladas: vendas, por produto, faturamento, dias, meses e marcos; pagamento duplicado não conta duas vezes', () => {
  const {c, economia} = jogo();
  assert.deepEqual(c.estatisticas(), {vendasTotais: 0, vendasPorProduto: {}, faturamentoCentavos: 0, diasOperados: 0, mesesConcluidos: 0, marcos: []});
  c.sincronizarExpositores([obj('tv1', 'setor_tv'), obj('s1', 'sofa')]);
  c.abrirDia(); reporTudo(c);
  assert.equal(vender(c, 'tv1', 'televisor').ok, true);
  const cli = 'x1'; c.reservar(cli, 's1', 'sofa'); assert.equal(c.pagar(cli, 'pg-x').ok, true); assert.equal(c.pagar(cli, 'pg-x').duplicado, true);
  let e = c.estatisticas();
  assert.deepEqual([e.vendasTotais, e.vendasPorProduto.televisor, e.vendasPorProduto.sofa, e.faturamentoCentavos], [2, 1, 1, 90000 + 60000]);
  assert.equal(e.diasOperados, 0);
  c.fecharDia(); e = c.estatisticas();
  assert.equal(e.diasOperados, 1); assert.deepEqual(e.marcos, ['dias_operados_1']);
  e.vendasTotais = 999; assert.equal(c.estatisticas().vendasTotais, 2); // cópia
  for (let d = 2; d <= 10; d++) { c.abrirDia(); c.fecharDia(); }
  e = c.estatisticas();
  assert.deepEqual([e.diasOperados, e.mesesConcluidos], [10, 1]);
  assert.deepEqual(e.marcos, ['dias_operados_1', 'dias_operados_5', 'dias_operados_10', 'mes_1_concluido', 'primeiro_mes_concluido']);
  assert.ok(economia.saldo() > 0);
  assert.equal(JSON.stringify(JSON.parse(JSON.stringify(c.estatisticas()))), JSON.stringify(c.estatisticas())); // serializável
});

test('progressão: requisitos cumpridos desbloqueiam o plano (vendas + produto), e o plano anterior é exigido para Comum', () => {
  const {c} = jogo();
  c.sincronizarExpositores([obj('tv1', 'setor_tv'), obj('tv2', 'setor_tv'), obj('p1', 'prateleira_portateis')]);
  assert.equal(plano(c.propostaAvulsa(), 'tgl', 'simples').bloqueado, true);
  let vendidas = 0;
  for (let d = 1; d <= 3 && vendidas < 10; d++) {
    c.abrirDia(); reporTudo(c);
    for (const o of ['tv1', 'tv2']) for (let i = 0; i < 6; i++) { reporTudo(c); if (vender(c, o, 'televisor').ok) vendidas++; }
    c.fecharDia();
  }
  assert.ok(vendidas >= 10, 'vendidas=' + vendidas);
  const p = c.propostaAvulsa(); // dia 4 ainda fechado
  const tgl = plano(p, 'tgl', 'simples');
  assert.equal(tgl.bloqueado, false); assert.equal(tgl.requisitos.every(r => r.ok), true);
  assert.equal(c.contratarAvulso({marcaId: 'tgl', raridade: 'simples'}).ok, true);
  // Comum da TGL: precisa do plano anterior (agora contratado) mas ainda falta o resto
  const comum = c.requisitosPlano('tgl', 'comum').itens;
  assert.equal(comum.find(i => i.id === 'plano_anterior').ok, true);
  assert.equal(comum.find(i => i.id === 'vendas').ok, false);
  // Premium da Panaflash exige Comum já contratada
  assert.equal(c.requisitosPlano('panaflash', 'premium').itens.find(i => i.id === 'plano_anterior').ok, false);
});

test('inaugural continua garantida mesmo sem estatísticas; criarContratos sem estatisticas ignora marcas legadas', () => {
  const {c} = jogo({confirmar: false});
  const r = c.confirmarMes([]);
  assert.equal(r.ok, true); assert.equal(r.contratos.find(x => x.marcaId === 'inaugural').estado, 'ativo');
  const l = criarContratos({marcas: MARCAS_TESTE, cobrar: () => ({ok: true})});
  assert.equal(l.requisitosPlano('tgl', 'simples', 0).ok, true);
  assert.equal(l.requisitosPlano('tgl', 'premium', 0).ok, false); // só reputação (legado)
  assert.equal(l.confirmarMes({mes: 1, escolhas: [{marcaId: 'tgl', raridade: 'simples'}], reputacao: 0}).ok, true);
});

test('custo da evolução = custo de construção da raridade de destino (não a diferença)', () => {
  for (const [id, e] of Object.entries(EXPOSITORES)) {
    if (e.raridadesDisponiveis && e.raridadesDisponiveis.length < 3) { // [3.14] D-674: expositor sem a raridade Simples (notebooks) ou só Premium (caixas de som)
      const d = e.raridadesDisponiveis; if (d.includes('comum') && d.includes('premium')) assert.equal(custoEvolucao(id, 'comum', 'premium'), e.custoCentavos.premium, id);
      continue;
    }
    assert.equal(custoEvolucao(id, 'simples', 'comum'), e.custoCentavos.comum, id);
    assert.equal(custoEvolucao(id, 'simples', 'premium'), e.custoCentavos.premium, id);
    assert.equal(custoEvolucao(id, 'comum', 'premium'), e.custoCentavos.premium, id);
    assert.equal(custoEvolucao(id, 'comum', 'simples'), null); assert.equal(custoEvolucao(id, 'premium', 'premium'), null);
  }
  assert.equal(custoEvolucao('mesa', 'simples', 'comum'), null);
});

test('infoPainelExpositor: nome, categoria, raridade, capacidade, depósito, expostas e próxima raridade (TV e área de sofá)', () => {
  const {c} = jogo();
  assert.equal(c.infoPainelExpositor('nao'), null);
  c.sincronizarExpositores([obj('tv1', 'setor_tv'), obj('s1', 'sofa'), obj('p1', 'prateleira_portateis', 'comum')]); c.definirProdutosExpositor('p1', ['cafeteira', 'aspirador']); // [3.14] variada aceita também celular e chapinha
  let i = c.infoPainelExpositor('tv1');
  assert.deepEqual([i.objetoId, i.estruturaId, i.nome, i.categoria, i.exposicaoDireta, i.raridade, i.capacidade, i.expostas, i.deposito],
    ['tv1', 'setor_tv', 'Prateleira de TVs', 'Televisores', false, 'simples', 15, 0, 0]);
  assert.deepEqual(i.produtos, [{produtoId: 'televisor', nome: 'Televisores'}]);
  assert.deepEqual(i.proxima, {raridade: 'comum', custoCentavos: EXPOSITORES.setor_tv.custoCentavos.comum, capacidade: 25, liberada: false,
    requisitos: [{rotulo: 'Desbloquear uma linha Comum de TV em alguma fabricante', ok: false}]});
  c.abrirDia(); // lote do dia 1: 6 TVs, 3 sofás, 6 cafeteiras, 4 aspiradores no depósito
  i = c.infoPainelExpositor('tv1'); assert.equal(i.deposito, 6);
  assert.equal(c.infoPainelExpositor('s1').deposito, 0); assert.equal(c.infoPainelExpositor('s1').expostas, 3); assert.equal(c.infoPainelExpositor('s1').categoria, 'Sofás'); assert.equal(c.infoPainelExpositor('s1').exposicaoDireta, true);
  assert.equal(c.infoPainelExpositor('p1').deposito, 16); // cafeteiras + aspiradores + 6 chapinhas (lote TESTE 3.14)
  reporTudo(c);
  i = c.infoPainelExpositor('tv1'); assert.deepEqual([i.expostas, i.deposito], [6, 0]); // 6 saem do depósito (D-652)
  assert.equal(c.infoPainelExpositor('p1').expostas, 10);
  assert.equal(c.infoPainelExpositor('p1').proxima.raridade, 'premium');
  assert.equal(c.infoPainelExpositor('p1').proxima.custoCentavos, EXPOSITORES.prateleira_portateis.custoCentavos.premium);
  // desbloquear a linha Comum de TV libera a evolução (D-534/D-653)
  assert.equal(c.desbloquear(oid('inaugural', 'televisor', 'comum')).ok, true);
  assert.equal(c.infoPainelExpositor('tv1').proxima.liberada, true);
  assert.deepEqual(c.infoPainelExpositor('tv1').proxima.requisitos, [{rotulo: 'Desbloquear uma linha Comum de TV em alguma fabricante', ok: true}]);
  // Premium não tem próxima
  c.sincronizarExpositores([obj('tv1', 'setor_tv', 'premium')]);
  assert.equal(c.infoPainelExpositor('tv1').proxima, null); assert.equal(c.infoPainelExpositor('tv1').capacidade, 35);
});

test('infoPainelExpositor: depósito só conta raridades que cabem (compatibilidade progressiva)', () => {
  const {c} = jogo();
  c.sincronizarExpositores([obj('tv1', 'setor_tv'), obj('tv2', 'setor_tv', 'comum')]);
  c.desbloquear(oid('inaugural', 'televisor', 'comum'));
  c.abrirDia();
  // mês 1: inaugural só Simples contratada com Comum liberada pela linha, mas o contrato Simples não entrega Comum
  assert.equal(c.infoPainelExpositor('tv1').deposito, 6); assert.equal(c.infoPainelExpositor('tv2').deposito, 6);
});

test('salário da equipe inicial: folha cobra todos os postos ativos (inclusive o 1º)', () => {
  const e = criarEconomia();
  assert.equal(e.fecharMes(1, 1).centavos, 30000); assert.equal(e.fecharMes(2, 2).centavos, 60000);
  assert.equal(e.saldo(), 1500000 - 90000);
});
