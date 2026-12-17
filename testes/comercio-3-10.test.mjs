import test from 'node:test';
import assert from 'node:assert/strict';
import {criarComercio} from '../amostra2/js3d/comercio.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {chaveOferta} from '../amostra2/js3d/contratos.js';
import {MARCAS_TESTE} from '../amostra2/dados/contratos-teste.js';
import {COMERCIO_TESTE} from '../amostra2/dados/comercio-teste.js';

const oid = (m = 'panaflash', r = 'simples') => chaveOferta(m, 'televisor', r);
const marcasIds = ['panaflash', 'tgl', 'filcons'];
const tv = (objetoId, versao = 'simples') => ({objetoId, produtoId: 'televisor', versao});
const todas = r => marcasIds.map(marcaId => ({marcaId, raridade: r}));
function nova({saldo = 5000000, marcas = MARCAS_TESTE, config = COMERCIO_TESTE, desbloquear = true} = {}) {
  const economia = criarEconomia({saldoInicial: saldo});
  const c = criarComercio({marcas, economia, config: {...config, entregaNovaNoDiaSeguinte: false}});
  if (desbloquear) for (const m of c.propostaMes().marcas) for (const o of m.ofertas) assert.equal(c.desbloquear(o.ofertaId).ok, true);
  return {c, economia};
}
function reporTudo(c) { let n = 0, t; while ((t = c.proximaTarefa())) { assert.equal(c.concluirReposicao(t).ok, true); if (++n > 500) throw Error('loop'); } return n; }
function unidades(c) { // total de unidades no sistema por oferta (geral + expostas)
  return Object.fromEntries(c.resumo().ofertas.map(o => [o.ofertaId, o.geral + o.expostas]));
}

test('dataset TESTE configurado e marcado', () => {
  assert.equal(COMERCIO_TESTE.teste, true);
  assert.equal(COMERCIO_TESTE.reputacaoTeste, 2);
  assert.equal(COMERCIO_TESTE.produtosComerciais, undefined); // 3.11c: produtos vêm das ofertas carregadas
});

test('fluxo dia/mês: confirmação obrigatória no dia 1 e no dia 11; fecha o mês anterior', () => {
  const {c, economia} = nova();
  assert.equal(c.dia(), 0); assert.equal(c.proximoDia(), 1); assert.equal(c.mes(), 1);
  assert.equal(c.precisaConfirmar(), true);
  assert.deepEqual(c.abrirDia(), {ok: false, motivo: 'confirmar_contratos'});
  const r = c.confirmarMes(todas('simples'));
  assert.equal(r.ok, true); assert.equal(r.mensalidadesCentavos, 30000);
  assert.equal(economia.saldo(), 5000000 - 30000);
  assert.equal(c.precisaConfirmar(), false);
  for (let d = 1; d <= 10; d++) {
    const a = c.abrirDia(); assert.equal(a.ok, true); assert.equal(a.dia, d); assert.equal(a.mes, 1);
    assert.equal(c.diaAberto(), true);
    assert.equal(c.abrirDia().duplicado, true); // idempotente
    assert.equal(c.fecharDia().ok, true);
  }
  assert.equal(c.dia(), 10); assert.equal(c.proximoDia(), 11); assert.equal(c.mes(), 2);
  assert.equal(c.precisaConfirmar(), true);
  assert.equal(c.abrirDia().motivo, 'confirmar_contratos');
  // reconfirmar o mês 1 antes de fechar não é possível; confirmar o 2 fecha o 1 automaticamente
  const r2 = c.confirmarMes([{marcaId: 'panaflash', raridade: 'comum'}]);
  assert.equal(r2.ok, true); assert.equal(r2.mes, 2); assert.equal(r2.mensalidadesCentavos, 18000);
  assert.equal(c.abrirDia().dia, 11);
  assert.equal(c.fecharDia().relatorio.mensalidadesCentavos, 18000);
  assert.equal(c.relatorios().length, 11);
  assert.equal(c.relatorios()[0].mensalidadesCentavos, 30000);
  assert.equal(c.relatorios()[1].mensalidadesCentavos, 0);
});

test('confirmar com escolhas vazias é permitido; loja sem contratos não entrega', () => {
  const {c} = nova();
  assert.equal(c.confirmarMes([]).ok, true);
  c.sincronizarExpositores([tv('a')]);
  assert.equal(c.abrirDia().ok, true);
  assert.equal(c.proximaTarefa(), null);
  assert.equal(c.podeAtender('a'), false);
});

test('saldo insuficiente suspende marca sem lançar exceção; mensalidade só das ativas', () => {
  const {c, economia} = nova({saldo: 10000});
  const r = c.confirmarMes(todas('simples'));
  assert.equal(r.ok, true);
  assert.deepEqual(r.contratos.map(x => x.estado), ['ativo', 'suspenso', 'suspenso']);
  assert.equal(r.mensalidadesCentavos, 10000);
  assert.equal(economia.saldo(), 0);
  c.sincronizarExpositores([tv('a')]); c.abrirDia();
  const resumo = c.resumo();
  assert.equal(resumo.ofertas.find(o => o.ofertaId === oid('tgl')).geral, 0);
  assert.equal(resumo.ofertas.find(o => o.ofertaId === oid('panaflash')).geral, 10);
});

test('economia que lança exceção na cobrança vira suspenso, não propaga', () => {
  const economia = {saldo: () => 0, registrar: () => { throw Error('inválido'); }};
  const c = criarComercio({marcas: MARCAS_TESTE, economia, config: {...COMERCIO_TESTE, entregaNovaNoDiaSeguinte: false}});
  for (const m of c.propostaMes().marcas) for (const o of m.ofertas) c.desbloquear(o.ofertaId);
  const r = c.confirmarMes([{marcaId: 'panaflash', raridade: 'simples'}]);
  assert.equal(r.ok, true); assert.equal(r.contratos[0].estado, 'suspenso');
});

test('desbloqueio exigido para entrega; propostaMes mostra estado, preço, custo e cota', () => {
  const {c} = nova({desbloquear: false});
  const p = c.propostaMes();
  assert.equal(p.mes, 1); assert.equal(p.reputacao, 2); assert.equal(p.marcas.length, 3);
  const of = p.marcas[0].ofertas.find(o => o.raridade === 'simples');
  assert.equal(of.desbloqueada, false); assert.equal(of.precoCentavos, 100000); assert.equal(of.custoCentavos, 70000); assert.equal(of.cotaDiaria, 10);
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]); c.abrirDia();
  assert.equal(c.proximaTarefa(), null);
  assert.equal(c.desbloquear(oid()).ok, true);
  assert.equal(c.propostaMes().marcas[0].ofertas.find(o => o.raridade === 'simples').desbloqueada, true);
  assert.equal(c.proximaTarefa(), null); // sem entrega no mesmo dia (D-522)
  c.fecharDia(); c.abrirDia();
  assert.equal(c.proximaTarefa().ofertaId, oid());
});

test('sincronização de expositores: só estruturas de EXPOSITORES (3.11c: objeto fora da tabela é ignorado), registro, remoção e remoção adiada com reserva', () => {
  const {c} = nova();
  c.confirmarMes(todas('premium'));
  c.sincronizarExpositores([tv('a'), tv('b', 'premium'), {objetoId: 'x', estruturaId: 'mesa_decorativa', versao: 'simples'}, {objetoId: 'y', produtoId: 'televisor', versao: 'inexistente'}]);
  assert.equal(c.comercial('a'), true); assert.equal(c.comercial('b'), true);
  assert.equal(c.comercial('x'), false); assert.equal(c.comercial('y'), false);
  assert.equal(c.painel('a').capacidade, 15); assert.equal(c.painel('b').capacidade, 35);
  assert.equal(c.painel('x'), null);
  c.abrirDia(); reporTudo(c);
  assert.equal(c.reservar('c1', 'a').ok, true);
  c.sincronizarExpositores([tv('b', 'premium')]); // a sumiu, mas tem reserva
  assert.equal(c.comercial('a'), true);
  assert.equal(c.podeAtender('a'), false); // em remoção
  assert.equal(c.reservar('c2', 'a').ok, false);
  c.liberar('c1');
  c.sincronizarExpositores([tv('b', 'premium')]);
  assert.equal(c.comercial('a'), false);
  const total = Object.values(unidades(c)).reduce((a, b) => a + b, 0);
  assert.equal(total, 10 + 7 + 5 + 10 + 10 + 10 + 15 * 3); // nada se perdeu na remoção
});

test('produtos não-TV são legado: podeAtender true, não comerciais, reservar recusa', () => {
  const {c} = nova();
  assert.equal(c.podeAtender('sofa-1'), true);
  assert.equal(c.comercial('sofa-1'), false);
  assert.equal(c.reservar('c', 'sofa-1').ok, false);
  assert.equal(c.pagar('c', 'p1').ok, false);
});

test('podeAtender exige dia aberto e unidade livre', () => {
  const {c} = nova();
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]);
  assert.equal(c.podeAtender('a'), false); // dia fechado
  c.abrirDia(); assert.equal(c.podeAtender('a'), false); // nada exposto ainda
  c.concluirReposicao(c.proximaTarefa());
  assert.equal(c.podeAtender('a'), true);
  c.reservar('c1', 'a'); assert.equal(c.podeAtender('a'), false); // única unidade reservada
});

test('escolhe a oferta de maior lucro bruto (D-593), desempate por marcaId', () => {
  const marcas = structuredClone(MARCAS_TESTE);
  marcas.find(m => m.id === 'tgl').ofertas[0].precoCentavos = 150000;      // lucro 80000 (maior)
  marcas.find(m => m.id === 'filcons').ofertas[0].precoCentavos = 150000;  // empata; tgl < filcons? 'filcons'<'tgl'
  const {c} = nova({marcas});
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]); c.abrirDia(); reporTudo(c);
  const r = c.reservar('c1', 'a');
  assert.equal(r.ofertaId, oid('filcons')); assert.equal(r.precoCentavos, 150000);
  // sem a filcons livre (reservar todas as unidades dela) passa à próxima de maior lucro
  while (c.painel('a').marcas.find(m => m.ofertaId === oid('filcons')).livres > 0) c.reservar('x' + Math.random(), 'a');
  assert.equal(c.reservar('c2', 'a').ofertaId, oid('tgl'));
});

test('premium com contrato premium cobra +15% (D-533) e escolha considera o preço efetivo', () => {
  const {c} = nova();
  c.confirmarMes([{marcaId: 'panaflash', raridade: 'premium'}, {marcaId: 'tgl', raridade: 'comum'}]);
  c.sincronizarExpositores([tv('p', 'premium')]); c.abrirDia(); reporTudo(c);
  const r = c.reservar('c1', 'p');
  // panaflash premium: 200000*1.15-130000 = 100000 > tgl comum: 140000-90000 = 50000
  assert.equal(r.ofertaId, oid('panaflash', 'premium')); assert.equal(r.precoCentavos, 230000);
});

test('reserva única por cliente: mesma reserva no mesmo expositor; outro expositor libera a antiga', () => {
  const {c} = nova();
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a'), tv('b')]); c.abrirDia(); reporTudo(c);
  const r1 = c.reservar('c1', 'a'); const r1b = c.reservar('c1', 'a');
  assert.equal(r1b.ok, true); assert.equal(r1b.reservaId, r1.reservaId);
  assert.equal(c.painel('a').marcas.reduce((n, m) => n + m.reservadas, 0), 1);
  const r2 = c.reservar('c1', 'b');
  assert.notEqual(r2.reservaId, r1.reservaId);
  assert.equal(c.painel('a').marcas.reduce((n, m) => n + m.reservadas, 0), 0);
  assert.equal(c.painel('b').marcas.reduce((n, m) => n + m.reservadas, 0), 1);
  assert.equal(c.reservaDe('c1').objetoId, 'b');
});

test('liberar é idempotente e nunca lança; reserva liberada volta a ficar livre', () => {
  const {c} = nova();
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]); c.abrirDia(); reporTudo(c);
  assert.equal(c.liberar('ninguem').ok, true);
  const r = c.reservar('c1', 'a'); assert.equal(r.ok, true);
  assert.equal(c.liberar('c1').ok, true); assert.equal(c.liberar('c1').ok, true);
  assert.equal(c.reservaDe('c1'), null);
  assert.equal(c.reservar('c1', 'a').ok, true);
});

test('pagamento lança receita e CMV uma única vez; idempotente; saldo confere', () => {
  const {c, economia} = nova();
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]); c.abrirDia(); reporTudo(c);
  const saldo0 = economia.saldo();
  const r = c.reservar('c1', 'a');
  const livro0 = economia.estado().livro.length;
  const p = c.pagar('c1', 77);
  assert.equal(p.ok, true);
  assert.equal(p.recibo.faturamentoCentavos, r.precoCentavos);
  assert.equal(economia.saldo(), saldo0 + p.recibo.faturamentoCentavos - p.recibo.cmvCentavos);
  assert.equal(economia.estado().livro.length, livro0 + 2);
  const livro = economia.estado().livro;
  assert.ok(livro.some(l => l.id === 'venda-77' && l.origem === 'venda-mercadoria' && l.tipo === 'entrada'));
  assert.ok(livro.some(l => l.id === 'cmv-77' && l.origem === 'custo-mercadoria' && l.tipo === 'despesa'));
  const p2 = c.pagar('c1', 77);
  assert.equal(p2.ok, true); assert.equal(p2.duplicado, true);
  assert.equal(economia.estado().livro.length, livro0 + 2);
  assert.equal(c.pagar('outro', 77).ok, false); // id reutilizado por outro cliente
  assert.equal(c.reservaDe('c1'), null);
  assert.equal(c.pagar('c1', 78).motivo, 'sem_reserva'); // reserva já consumida
});

test('falha de pagamento não deixa efeito parcial', () => {
  const {c, economia} = nova();
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]); c.abrirDia(); reporTudo(c);
  c.reservar('c1', 'a');
  const antes = JSON.stringify([economia.estado(), c.resumo().ofertas]);
  assert.equal(c.pagar('c1', '').ok, false);
  assert.equal(c.pagar('fantasma', 1).ok, false);
  assert.equal(JSON.stringify([economia.estado(), c.resumo().ofertas]), antes);
  // dia fechado: fecharDia libera reserva, pagamento posterior falha sem efeito
  c.fecharDia();
  assert.equal(c.pagar('c1', 2).ok, false);
  assert.equal(economia.estado().livro.filter(l => l.id.startsWith('venda-')).length, 0);
});

test('fecharDia libera reservas, gera relatório com porOferta e estoqueFinal; idempotente', () => {
  const {c, economia} = nova();
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]); c.abrirDia(); reporTudo(c);
  c.reservar('c1', 'a'); c.reservar('c2', 'a'); c.pagar('c1', 1);
  const f = c.fecharDia();
  assert.equal(f.ok, true);
  const rel = f.relatorio;
  assert.equal(rel.dia, 1); assert.equal(rel.quantidadeVendida, 1);
  assert.equal(rel.mensalidadesCentavos, 30000);
  assert.equal(rel.saldoCentavos, economia.saldo());
  assert.equal(rel.porOferta.length, 9);
  const vend = rel.porOferta.filter(x => x.vendidas > 0);
  assert.equal(vend.length, 1);
  assert.equal(vend[0].faturamento - vend[0].cmv, vend[0].lucro);
  assert.equal(vend[0].faturamento, rel.faturamentoCentavos);
  assert.equal(rel.estoqueFinal.length, 9);
  assert.equal(rel.estoqueFinal.reduce((n, x) => n + x.geral + x.expostas, 0), 22 - 1);
  assert.equal(c.reservaDe('c2'), null);
  const f2 = c.fecharDia(); assert.equal(f2.ok, true); assert.equal(f2.duplicado, true);
  assert.equal(c.relatorios().length, 1);
  assert.equal(c.reservar('c3', 'a').ok, false); // dia fechado
});

test('fecharDia sem dia aberto antes de qualquer dia falha com motivo', () => {
  const {c} = nova();
  assert.equal(c.fecharDia().ok, false);
});

test('conservação de unidades por vários dias com vendas e reposições', () => {
  const {c, economia} = nova();
  c.confirmarMes(todas('simples'));
  c.sincronizarExpositores([tv('a'), tv('b')]);
  let vendidas = 0, entregues = 0, pag = 0, saldoEsperado = economia.saldo();
  for (let d = 1; d <= 10; d++) {
    const a = c.abrirDia(); assert.equal(a.ok, true);
    entregues += a.entregas.reduce((n, i) => n + (i.entregue ?? 0), 0);
    reporTudo(c);
    for (let k = 0; k < 6 + d; k++) {
      const alvo = k % 2 ? 'a' : 'b'; const cli = `c${d}-${k}`;
      if (!c.podeAtender(alvo)) continue;
      const r = c.reservar(cli, alvo); assert.equal(r.ok, true);
      if (k % 5 === 4) { c.liberar(cli); continue; } // desistência
      const p = c.pagar(cli, ++pag); assert.equal(p.ok, true);
      vendidas++; saldoEsperado += p.recibo.faturamentoCentavos - p.recibo.cmvCentavos;
      reporTudo(c);
    }
    const f = c.fecharDia(); assert.equal(f.ok, true);
    assert.equal(f.relatorio.estoqueFinal.reduce((n, x) => n + x.geral + x.expostas, 0), entregues - vendidas);
    assert.equal(Object.values(unidades(c)).reduce((x, y) => x + y, 0), entregues - vendidas);
  }
  assert.ok(vendidas > 0);
  assert.equal(economia.saldo(), saldoEsperado);
  assert.equal(c.relatorios().reduce((n, r) => n + r.quantidadeVendida, 0), vendidas);
  // reposição nunca excede a capacidade
  for (const id of ['a', 'b']) assert.ok(c.painel(id).expostas <= 15);
});

test('proximaTarefa só com dia aberto; concluirReposicao revalida sem efeito parcial', () => {
  const {c} = nova();
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]);
  assert.equal(c.proximaTarefa(), null);
  c.abrirDia();
  const t = c.proximaTarefa(); assert.equal(t.quantidade, 1);
  assert.equal(c.tarefasPendentes(), 15);
  assert.equal(c.concluirReposicao(t).ok, true);
  assert.equal(c.concluirReposicao({expositorId: 'zzz', ofertaId: t.ofertaId, quantidade: 1}).ok, false);
  assert.equal(c.painel('a').expostas, 1);
});

test('resumo expõe estado para UI/QA', () => {
  const {c} = nova();
  c.confirmarMes(todas('simples')); c.sincronizarExpositores([tv('a')]); c.abrirDia();
  const r = c.resumo();
  assert.equal(r.dia, 1); assert.equal(r.mes, 1); assert.equal(r.diaAberto, true); assert.equal(r.precisaConfirmar, false);
  assert.equal(r.reputacao, 2); assert.equal(r.contratos.length, 3); assert.equal(r.ofertas.length, 9); assert.equal(r.expositores.length, 1);
  assert.equal(typeof r.saldoCentavos, 'number');
});

test('revisão: prateleira removida com reserva ativa não trava a reposição e sai após o pagamento', () => {
  const {c} = nova();
  c.sincronizarExpositores([tv('a'), tv('b')]); c.confirmarMes(todas('simples')); c.abrirDia(); reporTudo(c);
  const r = c.reservar('cli-1', 'a'); assert.equal(r.ok, true);
  c.sincronizarExpositores([tv('b')]);                       // jogador remove 'a' durante a negociação
  assert.equal(c.comercial('a'), true);                        // remoção adiada pela reserva
  assert.equal(c.podeAtender('a'), false);
  for (let i = 0; i < 40; i++) { const t = c.proximaTarefa(); if (!t) break; assert.notEqual(t.expositorId, 'a', 'tarefa em expositor em remoção'); c.concluirReposicao(t); }
  const total0 = Object.values(unidades(c)).reduce((a, b) => a + b, 0);
  assert.equal(c.pagar('cli-1', 1).ok, true);
  assert.equal(c.comercial('a'), false, 'removido logo após o pagamento');
  assert.equal(Object.values(unidades(c)).reduce((a, b) => a + b, 0), total0 - 1, 'unidades de a voltam ao geral, só a vendida sai');
});
test('revisão: reserva de cliente ausente é liberada (liberarAusentes)', () => {
  const {c} = nova();
  c.sincronizarExpositores([tv('a')]); c.confirmarMes(todas('simples')); c.abrirDia(); reporTudo(c);
  assert.equal(c.reservar('cli-1', 'a').ok, true); assert.equal(c.reservar('cli-2', 'a').ok, true);
  assert.equal(c.liberarAusentes(new Set(['cli-2'])), 1);
  assert.equal(c.reservaDe('cli-1'), null); assert.notEqual(c.reservaDe('cli-2'), null);
  assert.equal(c.painel('a').marcas.reduce((s, m) => s + m.reservadas, 0), 1);
});

test('estoqueFisico: saldo geral real, sem expostas, somente leitura', () => {
  const {c} = nova();
  const vazio = c.estoqueFisico();
  assert.equal(vazio.teste, true);
  assert.equal(vazio.totalUnidades, 0);
  assert.equal(vazio.diaAberto, false);
  c.confirmarMes(todas('simples'));
  assert.equal(c.abrirDia().ok, true);
  c.sincronizarExpositores([tv('e1')]);
  const antes = c.estoqueFisico();
  assert.deepEqual(c.estoqueFisico(), antes); // idempotente
  const cat = antes.categorias.find(x => x.produtoId === 'televisor');
  assert.equal(cat.nome, 'Televisores');
  const geral = Object.fromEntries(c.resumo().ofertas.map(o => [o.ofertaId, o.geral]));
  for (const i of cat.itens) assert.equal(i.quantidade, geral[i.ofertaId]);
  assert.equal(cat.totalUnidades, cat.itens.reduce((a, i) => a + i.quantidade, 0));
  assert.equal(antes.totalUnidades, cat.totalUnidades);
  assert.equal(antes.dia, c.dia());
  const ord = ['simples', 'comum', 'premium'];
  for (let k = 1; k < cat.itens.length; k++) {
    const a = cat.itens[k - 1], b = cat.itens[k];
    assert.ok(a.nomeMarca < b.nomeMarca || (a.nomeMarca === b.nomeMarca && ord.indexOf(a.raridade) <= ord.indexOf(b.raridade)));
  }
  // reposição move do depósito para o expositor: total físico diminui
  const t = c.proximaTarefa();
  if (t) { assert.equal(c.concluirReposicao(t).ok, true); assert.ok(c.estoqueFisico().totalUnidades < antes.totalUnidades); }
});

test('estoqueFisico: só ofertas desbloqueadas e nomesCategorias opcional', () => {
  const {c} = nova({desbloquear: false});
  assert.deepEqual(c.estoqueFisico().categorias, []);
  const economia = criarEconomia({saldoInicial: 5000000});
  const c2 = criarComercio({marcas: MARCAS_TESTE, economia, config: {...COMERCIO_TESTE, entregaNovaNoDiaSeguinte: false, nomesCategorias: {televisor: 'TVs'}}});
  const o = c2.propostaMes().marcas[0].ofertas[0];
  assert.equal(c2.desbloquear(o.ofertaId).ok, true);
  const f = c2.estoqueFisico();
  assert.equal(f.categorias[0].nome, 'TVs');
  assert.equal(f.categorias[0].itens.length, 1);
  assert.equal(f.categorias[0].itens[0].quantidade, 0);
});
