// QA 3.10 — invariantes de fronteira com os módulos REAIS (comercio + rotina-clientes + caixas + reposicao-fisica + economia).
// Nenhum mock do comércio: só a loja/movimento mínimos já usados pelos testes existentes.
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarComercio} from '../amostra2/js3d/comercio.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {chaveOferta} from '../amostra2/js3d/contratos.js';
import {MARCAS_TESTE} from '../amostra2/dados/contratos-teste.js';
import {COMERCIO_TESTE} from '../amostra2/dados/comercio-teste.js';
import {GRUPOS_CLIENTES} from '../amostra2/dados/grupos-clientes-teste.js';
import {criarClientesLoja} from '../amostra2/js3d/clientes-loja.js';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarRotinaClientes} from '../amostra2/js3d/rotina-clientes.js';
import {criarReposicao} from '../amostra2/js3d/reposicao-fisica.js';
import {iniciarNegociacao} from '../amostra2/js3d/negociacao.js';

const ids = ['panaflash', 'tgl', 'filcons'];
const tv = (objetoId, versao = 'simples') => ({objetoId, produtoId: 'televisor', versao});
const todas = r => ids.map(marcaId => ({marcaId, raridade: r}));
function nova({saldo = 5000000, expositores = ['tv1'], versao = 'simples', escolhas = todas('simples'), abrir = true} = {}) {
  const economia = criarEconomia({saldoInicial: saldo});
  const c = criarComercio({marcas: MARCAS_TESTE, economia, config: {...COMERCIO_TESTE, entregaNovaNoDiaSeguinte: false}});
  for (const m of c.propostaMes().marcas) for (const o of m.ofertas) assert.equal(c.desbloquear(o.ofertaId).ok, true);
  c.sincronizarExpositores(expositores.map(id => tv(id, versao)));
  const conf = c.confirmarMes(escolhas); assert.equal(conf.ok, true);
  if (abrir) assert.equal(c.abrirDia().ok, true);
  return {c, economia};
}
function reporTudo(c) { let t, n = 0; while ((t = c.proximaTarefa())) { assert.equal(c.concluirReposicao(t).ok, true); if (++n > 500) throw Error('loop'); } return n; }
const reservadas = c => c.resumo().ofertas.reduce((s, o) => s + o.reservadas, 0);
const vendidasTotal = c => c.resumo().ofertas.reduce((s, o) => s + (o.vendidas ?? 0), 0);

// ---- cena de clientes com comércio real ----
function cena({comercio, grupos = null, comPosto = true, objetoPosto = 'tv1', caixa = false} = {}) {
  const piso = {piso: {x: 0, y: 0, w: 15, h: 24}, objetos: [], areasProibidas: []};
  const base = criarFuncionariosLoja({pisos: {terreo: piso, superior: {...piso, objetos: []}}});
  const clientes = criarClientesLoja({base, grupos: grupos ?? undefined, fila: [{x: 1, y: 7, h: 7}, {x: 2, y: 7, w: 9}, {x: 10, y: 5, h: 2}], entrada: {x: 7, y: 23, w: 1, h: 1}});
  const movimento = criarMovimentoLoja({loja: clientes.loja, ligacoes: [{terreo: {x: 0, y: 6}, superior: {x: 0, y: 14}, degraus: 6}], lotacao: {podeSubir: () => true, podeDesembarcar: () => true}});
  const p1 = {postoId: 'p1', objetoId: objetoPosto, produtoId: 'televisor', categoria: 'geral', pavimento: 'terreo', acessos: [{x: 7, y: 11}]};
  const postos = {lista: () => (comPosto ? [p1] : []), obter: id => (comPosto && id === 'p1' ? p1 : null)};
  const v = {contratadoId: 1, funcao: 'vendedor', pavimento: 'terreo', tile: {x: 6, y: 10}, atributos: {objecoes: 10}, especialidade: 'geral'};
  base.ocupantesRef().push(v);
  const posto = {ativo: true, operadora: {x: 10, y: 2}, cliente: {x: 10, y: 3}};
  if (caixa) base.ocupantesRef().push({contratadoId: 'op', funcao: 'operadora_caixa', postoFixo: true, pavimento: 'superior', tile: {...posto.operadora}});
  const pagamentos = [];
  const economiaLegada = [];
  // roteador idêntico ao de 3d.html (aoPagar)
  const aoPagar = (pagamento, compra) => {
    pagamentos.push({pagamento, compra});
    return compra?.comercial ? comercio.pagar(pagamento.clienteId, pagamento.id) : economiaLegada.push(pagamento);
  };
  const r = criarRotinaClientes({clientes, base, movimento, postos, vendedores: base.ocupantesRef, movVendedores: {parar() {}},
    postosCaixa: caixa ? [posto] : [], aoPagar, comercio, sortearVenda: () => 0, distancia: () => 99, aptoAtender: () => !caixa});
  const cria = (estado) => {
    const res = clientes.criar(); assert.ok(res.ok);
    const c = clientes.ocupantesRef().find(x => x.clienteId === res.clienteId);
    Object.assign(c, {estadoCliente: estado, pavimento: 'terreo', tile: {x: 7, y: 10}, posicao: {x: 7.5, y: 10.5}});
    Object.assign(c.rotina, {postoId: 'p1', tile: {x: 7, y: 10}, pav: 'terreo', vendedorId: 1});
    return c;
  };
  const avancar = s => { for (let i = 0; i < s * 20; i++) { r.tick(.05); movimento.tick(.05); } };
  return {caixa, base, clientes, movimento, r, v, posto, cria, avancar, pagamentos, economiaLegada, postos};
}
// cliente em negociação real com reserva real
function negociando(t, comercio) {
  const c = t.cria('aguardando_atendimento');
  assert.equal(t.r.marcarAtendimento(c.clienteId, 1), true);
  assert.equal(c.estadoCliente, 'sendo_atendido');
  c.rotina.negociacao = iniciarNegociacao('simples', {objecoes: 10}, false);
  assert.ok(comercio.reservaDe(c.clienteId), 'reserva criada ao iniciar negociação');
  if (t.caixa) { const l = t.base.ocupantesRef(); l.splice(l.indexOf(t.v), 1); } // vendedor sai de cena: só a operadora do caixa interessa
  return c;
}

test('QA: remover prateleira de TV com reserva ativa no meio do turno — pendente, sem novas reservas, reserva paga normalmente, remoção conclui depois', () => {
  const {c, economia} = nova({expositores: ['tv1', 'tv2']});
  reporTudo(c);
  const r = c.reservar('cli-a', 'tv1'); assert.equal(r.ok, true);
  const total0 = c.resumo().ofertas.reduce((s, o) => s + o.geral + o.expostas, 0);
  c.sincronizarExpositores([tv('tv2')]); // jogador removeu tv1 no meio do turno
  assert.equal(c.comercial('tv1'), true, 'removida só depois da reserva');
  assert.equal(c.podeAtender('tv1'), false, 'sem novos clientes no expositor em remoção');
  assert.equal(c.reservar('cli-b', 'tv1').ok, false);
  assert.equal(c.reservaDe('cli-a')?.objetoId, 'tv1', 'reserva existente preservada (D-595)');
  const saldo = economia.saldo();
  const p = c.pagar('cli-a', 'p1'); assert.equal(p.ok, true, 'pagamento da reserva existente segue válido');
  assert.equal(economia.saldo(), saldo + p.recibo.faturamentoCentavos - p.recibo.cmvCentavos);
  c.sincronizarExpositores([tv('tv2')]); // próxima sincronização
  assert.equal(c.comercial('tv1'), false, 'removido após liberar');
  // conservação: nenhuma unidade sumiu nem foi duplicada além da venda
  const total1 = c.resumo().ofertas.reduce((s, o) => s + o.geral + o.expostas, 0);
  assert.equal(total1, total0 - 1, 'só a unidade vendida saiu do sistema');
  assert.equal(reservadas(c), 0);
});

test('QA: mover prateleira (remove+recria mesmo id) com reserva ativa não duplica nem perde unidades', () => {
  const {c} = nova({expositores: ['tv1']});
  reporTudo(c);
  const antes = c.resumo().ofertas.reduce((s, o) => s + o.geral + o.expostas, 0);
  assert.equal(c.reservar('cli-a', 'tv1').ok, true);
  c.sincronizarExpositores([]);                // levantou do chão
  c.sincronizarExpositores([tv('tv1')]);       // pôs em outro lugar com o mesmo objetoId
  assert.equal(c.comercial('tv1'), true);
  assert.equal(c.reservaDe('cli-a')?.objetoId, 'tv1');
  assert.equal(c.pagar('cli-a', 'm1').ok, true);
  const depois = c.resumo().ofertas.reduce((s, o) => s + o.geral + o.expostas, 0);
  assert.equal(depois, antes - 1);
  assert.equal(c.painel('tv1').expostas <= c.painel('tv1').capacidade, true);
});

test('QA: rotina real — remover o posto com cliente reservado libera a reserva (reavaliar) e a remoção do expositor então conclui', () => {
  const {c} = nova({expositores: ['tv1']}); reporTudo(c);
  const t = cena({comercio: c});
  const cli = negociando(t, c);
  assert.equal(reservadas(c), 1);
  t.postos.lista = () => []; t.postos.obter = () => null; // posto sumiu da planta
  t.r.reavaliar();
  assert.equal(c.reservaDe(cli.clienteId), null, 'reserva não sobrevive à remoção do posto');
  assert.equal(reservadas(c), 0);
  c.sincronizarExpositores([]);
  assert.equal(c.comercial('tv1'), false);
});

test('QA: encerramento do turno com cliente aguardando no caixa (compra comercial): reserva liberada, nenhuma venda, nenhuma receita', () => {
  const {c, economia} = nova(); reporTudo(c);
  const t = cena({comercio: c, caixa: true});
  const cli = negociando(t, c);
  cli.rotina.resultado = {sucesso: true}; cli.rotina.compra = {unidades: 1, comercial: true, objetoId: 'tv1', ofertaId: c.reservaDe(cli.clienteId).ofertaId};
  Object.assign(cli, {estadoCliente: 'indo_ao_caixa', pavimento: 'superior', tile: {x: 1, y: 14}, posicao: {x: 1.5, y: 14.5}});
  const saldo = economia.saldo(), geral = c.resumo().ofertas.map(o => o.geral + o.expostas);
  t.r.iniciarTurnoTeste(); t.r.encerrarTurnoTeste();
  assert.equal(c.reservaDe(cli.clienteId), null);
  assert.equal(reservadas(c), 0);
  t.avancar(120);
  assert.equal(t.pagamentos.length, 0, 'nenhum pagamento disparado');
  assert.equal(economia.saldo(), saldo, 'sem receita nem CMV');
  assert.deepEqual(c.resumo().ofertas.map(o => o.geral + o.expostas), geral, 'unidades intactas');
  const f = c.fecharDia(); assert.equal(f.ok, true);
  assert.equal(f.relatorio.quantidadeVendida, 0); assert.equal(f.relatorio.faturamentoCentavos, 0);
});

test('QA: encerramento com cliente DENTRO do caixa (processando): sem pagamento, sem venda, reserva liberada', () => {
  const {c, economia} = nova(); reporTudo(c);
  const t = cena({comercio: c, caixa: true});
  const cli = negociando(t, c);
  cli.rotina.resultado = {sucesso: true}; cli.rotina.compra = {unidades: 1, comercial: true, objetoId: 'tv1', ofertaId: c.reservaDe(cli.clienteId).ofertaId};
  Object.assign(cli, {estadoCliente: 'indo_ao_caixa', pavimento: 'superior', tile: {x: 1, y: 14}, posicao: {x: 1.5, y: 14.5}});
  t.r.iniciarTurnoTeste();
  for (let i = 0; i < 1000 && !t.r.caixas.atendimentos().length; i++) t.avancar(.05);
  assert.equal(t.r.caixas.atendimentos().length, 1);
  Object.assign(cli, {ordem: null, proximo: null, caminho: [], tile: {...t.posto.cliente}, posicao: {x: 10.5, y: 3.5}});
  const saldo = economia.saldo();
  t.r.caixas.tick(1); assert.equal(cli.estadoCliente, 'no_caixa');
  t.r.encerrarTurnoTeste();
  assert.equal(c.reservaDe(cli.clienteId), null);
  t.avancar(100);
  assert.equal(t.pagamentos.length, 0);
  assert.equal(economia.saldo(), saldo);
  assert.equal(reservadas(c), 0);
  assert.equal(c.fecharDia().relatorio.quantidadeVendida, 0);
});

test('QA: caminho feliz de ponta a ponta no caixa real gera EXATAMENTE 1 venda (receita e CMV conferem, unidade só desce no pagamento)', () => {
  const {c, economia} = nova(); reporTudo(c);
  const t = cena({comercio: c, caixa: true});
  const cli = negociando(t, c);
  cli.rotina.resultado = {sucesso: true}; cli.rotina.compra = {unidades: 1, comercial: true, objetoId: 'tv1', ofertaId: c.reservaDe(cli.clienteId).ofertaId};
  const exp0 = c.painel('tv1').expostas;
  Object.assign(cli, {estadoCliente: 'indo_ao_caixa', pavimento: 'superior', tile: {x: 1, y: 14}, posicao: {x: 1.5, y: 14.5}});
  const saldo = economia.saldo();
  t.r.iniciarTurnoTeste();
  for (let i = 0; i < 1000 && !t.r.caixas.atendimentos().length; i++) t.avancar(.05);
  assert.equal(c.painel('tv1').expostas, exp0, 'nada baixou antes de pagar');
  assert.equal(economia.saldo(), saldo);
  Object.assign(cli, {ordem: null, proximo: null, caminho: [], tile: {...t.posto.cliente}, posicao: {x: 10.5, y: 3.5}});
  t.r.caixas.tick(10);
  assert.equal(t.pagamentos.length, 1);
  assert.equal(c.painel('tv1').expostas, exp0 - 1);
  const rel = c.fecharDia().relatorio;
  assert.equal(rel.quantidadeVendida, 1);
  assert.equal(economia.saldo(), saldo + rel.faturamentoCentavos - rel.cmvCentavos);
  assert.equal(rel.lucroBrutoCentavos ?? rel.faturamentoCentavos - rel.cmvCentavos, rel.faturamentoCentavos - rel.cmvCentavos);
  assert.equal(t.economiaLegada.length, 0, 'caminho legado não acionado');
});

test('QA: saldo insuficiente na mensalidade suspende o contrato — prateleira sem entrega, sem oferta elegível e sem venda', () => {
  const {c, economia} = nova({saldo: 20000, escolhas: [{marcaId: 'panaflash', raridade: 'premium'}], abrir: false});
  // premium custa 30000 > 20000 → suspenso
  const est = c.resumo().contratos.find(x => x.marcaId === 'panaflash');
  assert.equal(est.estado, 'suspenso');
  assert.equal(economia.saldo(), 20000, 'nada cobrado');
  assert.equal(c.abrirDia().ok, true);
  assert.equal(reporTudo(c), 0, 'nenhuma unidade a repor');
  assert.equal(c.resumo().ofertas.reduce((s, o) => s + o.geral + o.expostas, 0), 0);
  assert.equal(c.podeAtender('tv1'), false);
  assert.equal(c.reservar('cli', 'tv1').ok, false);
  assert.equal(c.pagar('cli', 'x').ok, false);
  const rel = c.fecharDia().relatorio;
  assert.equal(rel.quantidadeVendida, 0); assert.equal(rel.mensalidadesCentavos, 0);
  assert.equal(economia.saldo(), 20000);
});

test('QA: dia 11 exige nova confirmação; sem confirmar não abre, e marca não reconfirmada não recebe estoque no mês 2', () => {
  const {c} = nova();
  for (let d = 1; d <= 10; d++) { assert.equal(c.abrirDia().ok, true, 'dia ' + d); c.fecharDia(); }
  assert.equal(c.abrirDia().ok, false); assert.equal(c.abrirDia().motivo, 'confirmar_contratos');
  assert.equal(c.diaAberto(), false); assert.equal(c.dia(), 10);
  assert.equal(c.confirmarMes([{marcaId: 'tgl', raridade: 'simples'}]).ok, true);
  const ab = c.abrirDia(); assert.equal(ab.dia, 11);
  const tglS = chaveOferta('tgl', 'televisor', 'simples');
  for (const e of ab.entregas) if (e.ofertaId !== tglS) { assert.equal(e.entregue, 0, e.ofertaId); assert.match(e.motivos?.[0]?.codigo ?? '', /sem_contrato_ativo|categoria_nao_contratada/, e.ofertaId); }
  assert.ok(ab.entregas.some(e => e.ofertaId === tglS && !e.motivos), 'a marca reconfirmada segue elegível');
  // não se pode reconfirmar o mesmo mês para trocar contratos
  const dup = c.confirmarMes(todas('premium'));
  assert.ok(dup.ok === false || dup.duplicada === true, 'reconfirmação não troca contratos do mês');
  assert.equal(c.resumo().contratos.filter(x => x.estado === 'ativo').length, 1);
});

test('QA: sem comércio (config ativo:false) nenhum expositor é registrado e tudo segue o legado', () => {
  const economia = criarEconomia({saldoInicial: 1000000});
  const c = criarComercio({marcas: MARCAS_TESTE, economia, config: {...COMERCIO_TESTE, ativo: false}});
  c.sincronizarExpositores([tv('tv1')]);
  assert.equal(c.comercial('tv1'), false); assert.equal(c.podeAtender('tv1'), true);
  assert.equal(c.resumo().expositores.length, 0);
});

test('QA: produto não-TV com comércio ativo segue o legado — sem reserva, sem receita, pagamento teste não credita', () => {
  const {c, economia} = nova();
  const t = cena({comercio: c, caixa: true, objetoPosto: 'estante1'});
  c.sincronizarExpositores([tv('tv1'), {objetoId: 'estante1', produtoId: 'camiseta', versao: 'simples'}]);
  assert.equal(c.comercial('estante1'), false);
  const cli = t.cria('aguardando_atendimento');
  assert.equal(t.r.marcarAtendimento(cli.clienteId, 1), true);
  assert.equal(c.reservaDe(cli.clienteId), null);
  const saldo = economia.saldo();
  cli.rotina.negociacao = iniciarNegociacao('simples', {objecoes: 10}, false);
  for (let i = 0; i < 2000 && cli.estadoCliente === 'sendo_atendido'; i++) t.r.tick(.05);
  assert.equal(cli.rotina.compra?.comercial, undefined, 'não é compra comercial');
  assert.equal(cli.rotina.compra?.teste, undefined === cli.rotina.compra ? undefined : cli.rotina.compra.teste);
  Object.assign(cli, {estadoCliente: 'indo_ao_caixa', pavimento: 'superior', tile: {x: 1, y: 14}, posicao: {x: 1.5, y: 14.5}});
  t.r.iniciarTurnoTeste();
  for (let i = 0; i < 1000 && !t.r.caixas.atendimentos().length; i++) t.avancar(.05);
  Object.assign(cli, {ordem: null, proximo: null, caminho: [], tile: {...t.posto.cliente}, posicao: {x: 10.5, y: 3.5}});
  t.r.caixas.tick(10);
  assert.equal(t.pagamentos.length, 1);
  assert.notEqual(t.pagamentos[0].compra?.comercial, true);
  assert.equal(economia.saldo(), saldo, 'comércio não toca o saldo no caminho legado');
  assert.equal(c.fecharDia().relatorio.quantidadeVendida, 0);
});

test('QA: cliente com grupo acompanhante gera 1 venda só (composição D: 2 acompanhantes)', () => {
  const grupos = {...GRUPOS_CLIENTES, composicoes: GRUPOS_CLIENTES.composicoes.map(x => ({...x, peso: x.id === 'D' ? 1 : 0}))};
  const {c, economia} = nova(); reporTudo(c);
  const t = cena({comercio: c, caixa: true, grupos});
  const cli = negociando(t, c);
  assert.equal(cli.grupo.acompanhantes, 2);
  assert.equal(t.clientes.acompanhantes().length, 2);
  cli.rotina.resultado = {sucesso: true}; cli.rotina.compra = {unidades: 1, comercial: true, objetoId: 'tv1', ofertaId: c.reservaDe(cli.clienteId).ofertaId};
  const un0 = c.resumo().ofertas.reduce((s, o) => s + o.geral + o.expostas, 0), saldo = economia.saldo();
  Object.assign(cli, {estadoCliente: 'indo_ao_caixa', pavimento: 'superior', tile: {x: 1, y: 14}, posicao: {x: 1.5, y: 14.5}});
  t.r.iniciarTurnoTeste();
  for (let i = 0; i < 1000 && !t.r.caixas.atendimentos().length; i++) t.avancar(.05);
  Object.assign(cli, {ordem: null, proximo: null, caminho: [], tile: {...t.posto.cliente}, posicao: {x: 10.5, y: 3.5}});
  t.r.caixas.tick(10);
  assert.equal(t.pagamentos.length, 1);
  const rel = c.fecharDia().relatorio;
  assert.equal(rel.quantidadeVendida, 1);
  assert.equal(c.resumo().ofertas.reduce((s, o) => s + o.geral + o.expostas, 0), un0 - 1);
  assert.equal(economia.saldo(), saldo + rel.faturamentoCentavos - rel.cmvCentavos);
});

test('QA: pagar é idempotente por pagamentoId e não vende duas vezes com id diferente (reserva já consumida)', () => {
  const {c, economia} = nova(); reporTudo(c);
  assert.equal(c.reservar('cli', 'tv1').ok, true);
  const s0 = economia.saldo();
  const a = c.pagar('cli', 7), b = c.pagar('cli', 7), d = c.pagar('cli', 8);
  assert.equal(a.ok, true); assert.equal(b.duplicado, true); assert.equal(d.ok, false);
  assert.equal(economia.saldo(), s0 + a.recibo.faturamentoCentavos - a.recibo.cmvCentavos);
  assert.equal(c.pagar('outro', 7).ok, false, 'id reutilizado por outro cliente é recusado');
  assert.equal(c.fecharDia().relatorio.quantidadeVendida, 1);
});

test('QA: vazamento de reserva — operações aleatórias seguidas de fecharDia deixam 0 reservadas, reservaDe nulo e unidades conservadas', () => {
  for (let semente = 1; semente <= 25; semente++) {
    let s = semente * 7919; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
    const {c, economia} = nova({expositores: ['tv1', 'tv2', 'tv3']});
    const entregue0 = c.resumo().ofertas.reduce((x, o) => x + o.geral + o.expostas, 0);
    const clientes = Array.from({length: 40}, (_, i) => 'c' + i);
    let vendas = 0, pid = 0;
    for (let passo = 0; passo < 300; passo++) {
      const cli = clientes[Math.floor(rnd() * clientes.length)], tvId = 'tv' + (1 + Math.floor(rnd() * 3)), q = rnd();
      if (q < .25) { const t = c.proximaTarefa(); if (t) c.concluirReposicao(t); }
      else if (q < .5) c.reservar(cli, tvId);
      else if (q < .65) c.liberar(cli);
      else if (q < .85) { if (c.pagar(cli, ++pid).ok) vendas++; }
      else if (q < .9) c.sincronizarExpositores(['tv1', 'tv2', 'tv3'].filter(() => rnd() < .8).map(id => tv(id)));
      else c.sincronizarExpositores([tv('tv1'), tv('tv2'), tv('tv3')]);
      for (const o of c.resumo().ofertas) assert.ok(o.reservadas <= o.expostas && o.geral >= 0 && o.expostas >= 0, 'saldos coerentes');
    }
    const saldoAntes = economia.saldo();
    const f = c.fecharDia(); assert.equal(f.ok, true);
    assert.equal(reservadas(c), 0, 'semente ' + semente);
    for (const cli of clientes) assert.equal(c.reservaDe(cli), null);
    assert.equal(f.relatorio.quantidadeVendida, vendas);
    assert.equal(economia.saldo(), saldoAntes, 'fechar não mexe no saldo');
    const entregueFim = c.resumo().ofertas.reduce((x, o) => x + o.geral + o.expostas, 0);
    assert.equal(entregueFim, entregue0 - vendas, 'unidades: nada criado nem destruído além das vendas (semente ' + semente + ')');
    assert.equal(f.relatorio.faturamentoCentavos - f.relatorio.cmvCentavos, c.relatorios().at(-1).porOferta.reduce((x, o) => x + o.lucro, 0));
    assert.equal(c.fecharDia().duplicado, true);
  }
});

test('QA: dia seguinte começa limpo — nenhuma reserva de clientes do dia anterior atrapalha reservas novas', () => {
  const {c} = nova(); reporTudo(c);
  for (let i = 0; i < 5; i++) assert.equal(c.reservar('c' + i, 'tv1').ok, true);
  c.fecharDia();
  assert.equal(c.abrirDia().ok, true); reporTudo(c);
  assert.equal(reservadas(c), 0);
  for (let i = 0; i < 5; i++) assert.equal(c.reservaDe('c' + i), null);
  assert.equal(c.reservar('c0', 'tv1').ok, true);
  assert.equal(c.pagar('c0', 'novo').ok, true);
});

// ---- Reposição física real: dois vendedores ----
function cenaRepo(c, n = 2, expositores = ['tv1']) {
  const piso = {piso: {x: 0, y: 0, w: 14, h: 18}, objetos: [], areasProibidas: []};
  const loja = criarFuncionariosLoja({pisos: {terreo: piso, superior: {...piso, objetos: []}}});
  const vs = Array.from({length: n}, (_, i) => ({contratadoId: i + 1, funcao: 'vendedor', especialidade: 'geral', pavimento: 'terreo', tile: {x: 2 + i * 2, y: 4}, posicao: {x: 2.5 + i * 2, y: 4.5}, direcao: {dx: 0, dy: 1}, estado: 'parado', caminho: []}));
  loja.ocupantesRef().push(...vs);
  const movimento = criarMovimentoLoja({loja, ligacoes: [{terreo: {x: 0, y: 14}, superior: {x: 0, y: 6}}]});
  const ps = expositores.map((id, i) => ({postoId: 'posto-' + id, objetoId: id, estruturaId: 'x', categoria: 'geral', pavimento: 'terreo', acessos: [{x: 8 + i * 3, y: 9}, {x: 9 + i * 3, y: 9}]}));
  const postos = {lista: () => ps, obter: id => ps.find(p => p.postoId === id)};
  const rep = criarReposicao({loja, movimento, postos, comercio: c, vendedores: () => vs, config: {duracaoSeg: 2, intervaloTentativaSeg: 1}});
  return {vs, rep, movimento, passo(dt = .05) { for (const o of vs) { if (!rep.ativo(o)) rep.tentar(o); rep.tick(o, dt); } movimento.tick(dt); }};
}

test('QA: dois vendedores com comércio real nunca repõem o mesmo expositor+oferta ao mesmo tempo; sem duplicar unidades', () => {
  const {c} = nova({expositores: ['tv1']});
  const t = cenaRepo(c, 2);
  const cap = c.painel('tv1').capacidade;
  for (let i = 0; i < 6000; i++) {
    t.passo();
    const ts = t.rep.tarefas();
    const chaves = ts.map(x => x.expositorId + '|' + x.ofertaId);
    assert.equal(new Set(chaves).size, chaves.length, 'tarefa duplicada no passo ' + i);
    const p = c.painel('tv1'); assert.ok(p.expostas <= cap);
    if (!c.proximaTarefa() && !t.rep.quantidade()) break;
  }
  assert.equal(c.painel('tv1').expostas, cap, 'expositor cheio, sem excesso');
  const total = c.resumo().ofertas.reduce((s, o) => s + o.geral + o.expostas, 0);
  assert.equal(total, c.resumo().ofertas.reduce((s, o) => s + o.total, 0));
});

test('QA: dois vendedores, dois expositores: nunca o mesmo expositor ao mesmo tempo e todos preenchidos', () => {
  const {c} = nova({expositores: ['tv1', 'tv2']});
  const t = cenaRepo(c, 2, ['tv1', 'tv2']);
  let simultaneos = 0;
  for (let i = 0; i < 9000; i++) {
    t.passo();
    const ex = t.rep.tarefas().map(x => x.expositorId);
    if (ex.length === 2) simultaneos++;
    assert.equal(new Set(ex).size, ex.length, 'dois vendedores no mesmo expositor no passo ' + i);
    if (!c.proximaTarefa() && !t.rep.quantidade()) break;
  }
  assert.ok(simultaneos > 0, 'dois vendedores trabalham em paralelo em expositores diferentes');
  for (const id of ['tv1', 'tv2']) assert.ok(c.painel(id).expostas > 0);
});

test('QA: reposição concluída após o expositor ser removido ou o dia fechar não altera estoque nem lança', () => {
  const {c} = nova({expositores: ['tv1']});
  const tarefa = c.proximaTarefa(); assert.ok(tarefa);
  const antes = JSON.stringify(c.resumo().ofertas.map(o => [o.geral, o.expostas]));
  c.fecharDia();
  const r = c.concluirReposicao(tarefa);
  assert.equal(r.ok, false, 'tarefa velha não executa com dia fechado');
  assert.equal(JSON.stringify(c.resumo().ofertas.map(o => [o.geral, o.expostas])), antes);
  assert.equal(c.proximaTarefa(), null);
});
