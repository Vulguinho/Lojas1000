import test from 'node:test';
import assert from 'node:assert/strict';
import { criarClientesLoja } from '../amostra2/js3d/clientes-loja.js';
import { criarFuncionariosLoja } from '../amostra2/js3d/funcionarios-loja.js';
import { criarMovimentoLoja } from '../amostra2/js3d/movimento-loja.js';
import { criarRotinaClientes } from '../amostra2/js3d/rotina-clientes.js';
import { criarRotinas } from '../amostra2/js3d/rotinas-funcionarios.js';
import { criarReposicao } from '../amostra2/js3d/reposicao-fisica.js';
import { iniciarNegociacao } from '../amostra2/js3d/negociacao.js';

// ---- comercio falso (API da seção 1 do contrato) ----
function comercioFalso({ comerciais = ['o1'], livre = true, tarefas = [] } = {}) {
  const f = {
    reservas: new Map(), livre, comerciais: new Set(comerciais), tarefas: [...tarefas], concluidas: [], baixas: 0, falharReserva: false, falharConclusao: false,
    podeAtender(objetoId) { return !f.comerciais.has(objetoId) || f.livre; },
    comercial: objetoId => f.comerciais.has(objetoId),
    reservar(clienteId, objetoId) {
      if (f.falharReserva) return { ok: false, motivo: 'sem_unidade' };
      f.reservas.set(clienteId, { reservaId: 'res-' + clienteId, ofertaId: 'of1', objetoId, precoCentavos: 100 });
      return { ok: true, reservaId: 'res-' + clienteId, ofertaId: 'of1', precoCentavos: 100 };
    },
    liberar(clienteId) { f.reservas.delete(clienteId); },
    reservaDe: clienteId => f.reservas.get(clienteId) ?? null,
    proximaTarefa: () => f.tarefas[0] ?? null,
    concluirReposicao(t) { if (f.falharConclusao) return { ok: false }; f.concluidas.push(t); f.tarefas.shift(); return { ok: true }; },
  };
  return f;
}

// ---- cena de clientes ----
function cenaCliente({ comercio, objetoId = 'o1', sucesso = true, estado = 'sendo_atendido', posto = true } = {}) {
  const piso = { piso: { x: 0, y: 0, w: 15, h: 24 }, objetos: [], areasProibidas: [] };
  const base = criarFuncionariosLoja({ pisos: { terreo: piso, superior: { ...piso, objetos: [] } } });
  const clientes = criarClientesLoja({ base, fila: [{ x: 1, y: 7, h: 7 }, { x: 2, y: 7, w: 9 }, { x: 10, y: 5, h: 2 }], entrada: { x: 7, y: 23, w: 1, h: 1 } });
  clientes.criar();
  const [c] = clientes.ocupantesRef();
  const v = { contratadoId: 1, funcao: 'vendedor', pavimento: 'terreo', tile: { x: 6, y: 10 }, atendimento: 'atendendo', atributos: { objecoes: 10 }, especialidade: 'geral' };
  base.ocupantesRef().push(v);
  Object.assign(c, { tile: { x: 7, y: 10 }, posicao: { x: 7.5, y: 10.5 }, estadoCliente: estado });
  const p1 = { postoId: 'p1', objetoId, produtoId: null, categoria: 'geral', pavimento: 'terreo', acessos: [{ x: 7, y: 11 }] };
  const postos = { lista: () => (posto ? [p1] : []), obter: id => (posto && id === 'p1' ? p1 : null) };
  Object.assign(c.rotina, { vendedorId: 1, postoId: 'p1', tile: { x: 7, y: 10 }, pav: 'terreo' });
  if (estado === 'sendo_atendido') c.rotina.negociacao = iniciarNegociacao('simples', { objecoes: 10 }, false);
  const movimento = criarMovimentoLoja({ loja: clientes.loja, ligacoes: [{ terreo: { x: 0, y: 6 }, superior: { x: 0, y: 14 }, degraus: 6 }], lotacao: { podeSubir: () => true, podeDesembarcar: () => true } });
  const sorteios = [.99, 0, sucesso ? 0 : .99];
  const r = criarRotinaClientes({ clientes, base, movimento, postos, vendedores: base.ocupantesRef, movVendedores: { parar() {} }, sortearVenda: () => sorteios.shift(), comercio });
  const andar = s => { for (let i = 0; i < s * 20; i++) { r.tick(.05); movimento.tick(.05); } };
  return { c, v, r, clientes, comercio, andar, movimento };
}

test('marcarAtendimento: posto comercial reserva 1 unidade ao iniciar a negociação (sem baixa)', () => {
  const com = comercioFalso();
  const { c, r, v } = cenaCliente({ comercio: com, estado: 'aguardando_atendimento' });
  delete v.atendimento;
  assert.equal(r.marcarAtendimento(c.clienteId, 1), true);
  assert.equal(c.estadoCliente, 'sendo_atendido');
  assert.equal(com.reservaDe(c.clienteId).objetoId, 'o1');
  assert.equal(com.baixas, 0);
});

test('marcarAtendimento: posto não comercial não reserva (legado)', () => {
  const com = comercioFalso({ comerciais: [] });
  const { c, r, v } = cenaCliente({ comercio: com, estado: 'aguardando_atendimento' });
  delete v.atendimento;
  assert.equal(r.marcarAtendimento(c.clienteId, 1), true);
  assert.equal(com.reservaDe(c.clienteId), null);
});

test('marcarAtendimento: reserva recusada não inicia negociação, evita o posto e volta a procurar', () => {
  const com = comercioFalso(); com.falharReserva = true;
  const { c, r, v } = cenaCliente({ comercio: com, estado: 'aguardando_atendimento' });
  delete v.atendimento;
  assert.equal(r.marcarAtendimento(c.clienteId, 1), false);
  assert.equal(c.estadoCliente, 'procurando');
  assert.equal(c.rotina.postoId, null);
  assert.ok(c.rotina.bloqueios.get('p1') > 0);
  assert.equal(c.rotina.negociacao, undefined);
  assert.equal(com.reservaDe(c.clienteId), null);
});

test('sucesso mantém a reserva (segunda chance incluída) e marca a compra comercial sem teste', () => {
  const com = comercioFalso();
  const t = cenaCliente({ comercio: com, sucesso: true });
  com.reservar(t.c.clienteId, 'o1');
  t.andar(20); // primeira tentativa falha; segunda chance pendente
  assert.equal(t.c.estadoCliente, 'sendo_atendido');
  assert.ok(com.reservaDe(t.c.clienteId), 'reserva mantida na segunda chance');
  t.andar(20);
  assert.equal(t.c.rotina.resultado.sucesso, true);
  assert.deepEqual(t.c.rotina.compra, { unidades: 1, comercial: true, objetoId: 'o1', ofertaId: 'of1' });
  assert.equal(t.c.rotina.compra.teste, undefined);
  assert.ok(com.reservaDe(t.c.clienteId), 'reserva mantida até o pagamento');
  assert.equal(com.baixas, 0);
});

test('falha definitiva libera a reserva', () => {
  const com = comercioFalso();
  const t = cenaCliente({ comercio: com, sucesso: false });
  com.reservar(t.c.clienteId, 'o1');
  t.andar(40);
  assert.equal(t.c.rotina.resultado.sucesso, false);
  assert.equal(com.reservaDe(t.c.clienteId), null);
  assert.equal(t.c.rotina.compra, undefined);
});

test('encerramento do turno e saída liberam a reserva (idempotente)', () => {
  const com = comercioFalso();
  const t = cenaCliente({ comercio: com });
  t.r.iniciarTurnoTeste();
  com.reservar(t.c.clienteId, 'o1');
  t.r.encerrarTurnoTeste();
  assert.equal(t.c.estadoCliente, 'saindo');
  assert.equal(com.reservaDe(t.c.clienteId), null);
  com.liberar(t.c.clienteId); // idempotente
});

test('interrupção mantém a reserva no mesmo posto; remoção do expositor libera', () => {
  const com = comercioFalso();
  const t = cenaCliente({ comercio: com });
  com.reservar(t.c.clienteId, 'o1');
  t.v.atendimento = 'atendendo';
  t.r.reavaliar();
  assert.ok(com.reservaDe(t.c.clienteId), 'posto válido: reserva mantida');
  const com2 = comercioFalso();
  const t2 = cenaCliente({ comercio: com2, posto: false });
  com2.reservar(t2.c.clienteId, 'o1');
  t2.r.reavaliar();
  assert.equal(com2.reservaDe(t2.c.clienteId), null);
});

test('candidato: posto comercial sem unidade livre não é escolhido; com unidade é', () => {
  for (const livre of [false, true]) {
    const com = comercioFalso({ livre });
    const t = cenaCliente({ comercio: com, estado: 'procurando' });
    t.c.rotina.retentar = 0; t.c.rotina.postoId = null; t.c.rotina.tile = null; t.c.rotina.pav = null; delete t.c.rotina.vendedorId;
    t.v.tile = { x: 3, y: 3 }; delete t.v.atendimento;
    t.r.tick(.05);
    assert.equal(t.c.estadoCliente, livre ? 'indo_ao_setor' : 'procurando', 'livre=' + livre);
  }
});

test('sem comercio injetado o comportamento legado permanece (sem compra comercial)', () => {
  const t = cenaCliente({ comercio: null, sucesso: true });
  t.andar(40);
  assert.equal(t.c.rotina.resultado.sucesso, true);
  assert.equal(t.c.rotina.compra, undefined);
});

// ---- reposição física ----
function cenaRepo({ n = 2, tarefas, cfg } = {}) {
  const piso = { piso: { x: 0, y: 0, w: 14, h: 18 }, objetos: [], areasProibidas: [] };
  const loja = criarFuncionariosLoja({ pisos: { terreo: piso, superior: { ...piso, objetos: [] } } });
  const vs = Array.from({ length: n }, (_, i) => ({ contratadoId: i + 1, funcao: 'vendedor', especialidade: 'geral', pavimento: 'terreo', tile: { x: 2 + i * 2, y: 4 }, posicao: { x: 2.5 + i * 2, y: 4.5 }, direcao: { dx: 0, dy: 1 }, estado: 'parado', caminho: [] }));
  loja.ocupantesRef().push(...vs);
  const movimento = criarMovimentoLoja({ loja, ligacoes: [{ terreo: { x: 0, y: 14 }, superior: { x: 0, y: 6 } }] });
  const ps = [{ postoId: 'posto-e1', objetoId: 'e1', estruturaId: 'x', categoria: 'geral', pavimento: 'terreo', acessos: [{ x: 8, y: 9 }, { x: 9, y: 9 }] }];
  const postos = { lista: () => ps, obter: id => ps.find(p => p.postoId === id) };
  const comercio = comercioFalso({ tarefas: tarefas ?? [{ expositorId: 'e1', ofertaId: 'of1', quantidade: 1 }] });
  const baloes = [];
  const rep = criarReposicao({ loja, movimento, postos, comercio, vendedores: () => vs, balao: (id, s) => baloes.push([id, s]), config: cfg ?? { duracaoSeg: 2, intervaloTentativaSeg: 1 } });
  return { loja, vs, movimento, postos, comercio, rep, baloes, passo(dt = .05) { for (const o of vs) rep.tick(o, dt); movimento.tick(dt); } };
}

test('reposição: vai ao acesso, repõe por duracaoSeg e só então conclui (estoque intocado antes)', () => {
  const t = cenaRepo({ n: 1 }); const [v] = t.vs;
  assert.equal(t.rep.tentar(v), true);
  assert.equal(t.rep.estado(1), 'indo_repor');
  assert.equal(t.comercio.concluidas.length, 0);
  let chegou = false;
  for (let i = 0; i < 600 && t.rep.ativo(v); i++) { t.passo(); if (t.rep.fase(1) === 'repondo') chegou = true; assert.equal(chegou ? t.comercio.concluidas.length : 0, t.comercio.concluidas.length); if (chegou && t.comercio.concluidas.length) break; }
  assert.ok(chegou);
  assert.ok(t.postos.lista()[0].acessos.some(a => a.x === v.tile.x && a.y === v.tile.y));
  assert.ok(t.baloes.some(b => b[1] === '📦'));
  // duração: ainda não concluiu logo ao chegar
  const t2 = cenaRepo({ n: 1 }); t2.rep.tentar(t2.vs[0]);
  let s = 0; while (t2.rep.fase(1) !== 'repondo' && s++ < 600) t2.passo();
  for (let i = 0; i < 30; i++) t2.passo(); // 1,5 s < 2 s
  assert.equal(t2.comercio.concluidas.length, 0);
  for (let i = 0; i < 20; i++) t2.passo(); // passa de 2 s
  assert.equal(t2.comercio.concluidas.length, 1);
  assert.equal(t2.rep.ativo(t2.vs[0]), false);
  assert.equal(t2.baloes.at(-1)[1], null);
});

test('reposição: cancelar não conclui nem altera estoque; atendimento tem precedência', () => {
  const t = cenaRepo({ n: 1 }); const [v] = t.vs;
  t.rep.tentar(v);
  for (let i = 0; i < 10; i++) t.passo();
  t.rep.cancelar(v);
  assert.equal(t.rep.ativo(v), false);
  assert.equal(t.comercio.concluidas.length, 0);
  assert.equal(t.comercio.tarefas.length, 1);
  assert.equal(v.ordem ?? null, null);
  // atendimento no meio da reposição cancela em tick
  const u = cenaRepo({ n: 1 }); u.rep.tentar(u.vs[0]);
  let s = 0; while (u.rep.fase(1) !== 'repondo' && s++ < 600) u.passo();
  u.vs[0].atendimento = 'atendendo'; u.passo();
  assert.equal(u.rep.ativo(u.vs[0]), false);
  assert.equal(u.comercio.concluidas.length, 0);
});

test('reposição: tentar não atende vendedor em atendimento, ocupado ou sem tarefa', () => {
  const t = cenaRepo({ n: 1 }); const [v] = t.vs;
  v.atendimento = 'atendendo'; assert.equal(t.rep.tentar(v), false);
  delete v.atendimento; v.carga = {}; assert.equal(t.rep.tentar(v), false);
  delete v.carga;
  const w = cenaRepo({ n: 1, tarefas: [] }); assert.equal(w.rep.tentar(w.vs[0]), false);
});

test('reposição: dois vendedores nunca pegam a mesma tarefa simultaneamente', () => {
  const t = cenaRepo({ n: 2 }); const [a, b] = t.vs;
  assert.equal(t.rep.tentar(a), true);
  assert.equal(t.rep.tentar(b), false);
  assert.equal(t.rep.tarefas().length, 1);
  // após concluir, a próxima tarefa pode ser pega por quem estiver livre
  t.comercio.tarefas.push({ expositorId: 'e1', ofertaId: 'of1', quantidade: 1 });
  for (let i = 0; i < 1200 && t.comercio.concluidas.length < 1; i++) t.passo();
  assert.equal(t.comercio.concluidas.length, 1);
});

test('reposição: falha de revalidação não repete efeito e libera o vendedor', () => {
  const t = cenaRepo({ n: 1 }); const [v] = t.vs;
  t.comercio.falharConclusao = true; t.rep.tentar(v);
  for (let i = 0; i < 1200 && t.rep.ativo(v); i++) t.passo();
  assert.equal(t.rep.ativo(v), false);
  assert.equal(t.comercio.concluidas.length, 0);
});

test('patrulha: reposição ocorre via criarRotinas; atendimento interrompe sem alterar estoque', () => {
  const t = cenaRepo({ n: 1 }); const [v] = t.vs;
  const rotinas = criarRotinas({ loja: t.loja, movimento: t.movimento, postos: t.postos, rng: () => .5, reposicao: t.rep });
  v.estado = 'parado';
  let viu = false;
  for (let i = 0; i < 400 && !viu; i++) { rotinas.tick(.05); t.movimento.tick(.05); viu = t.rep.ativo(v); }
  assert.ok(viu, 'vendedor ocioso pega a tarefa');
  assert.match(rotinas.estadoDe(v), /repor|repondo/);
  v.atendimento = 'atendendo'; rotinas.tick(.05);
  assert.equal(t.rep.ativo(v), false);
  assert.equal(t.comercio.concluidas.length, 0);
});

test('patrulha sem reposicao permanece idêntica (nunca consulta tarefas)', () => {
  const t = cenaRepo({ n: 1 }); let consultas = 0;
  t.comercio.proximaTarefa = () => { consultas++; return null; };
  const rotinas = criarRotinas({ loja: t.loja, movimento: t.movimento, postos: t.postos, rng: () => .5 });
  for (let i = 0; i < 200; i++) { rotinas.tick(.05); t.movimento.tick(.05); }
  assert.equal(consultas, 0);
});

// Revisão 3.10b (B1): prateleira sem acesso não pode prender a fila de reposição das demais.
import {criarComercio as _cc} from '../amostra2/js3d/comercio.js';
import {criarEconomia as _ce} from '../amostra2/js3d/economia.js';
import {MARCAS_TESTE as _mt} from '../amostra2/dados/contratos-teste.js';
import {criarReposicao as _cr} from '../amostra2/js3d/reposicao-fisica.js';
test('3.10b reposição ignora prateleira sem acesso e abastece a acessível', () => {
  const c = _cc({marcas: _mt, economia: _ce({saldoInicial: 5000000}), config: {ativo: true, reputacaoTeste: 2, entregaNovaNoDiaSeguinte: false}});
  for (const m of c.propostaMes().marcas) for (const o of m.ofertas) if (o.raridade === 'simples') c.desbloquear(o.ofertaId);
  c.sincronizarExpositores([{objetoId: 'a', produtoId: 'televisor', versao: 'simples'}, {objetoId: 'b', produtoId: 'televisor', versao: 'simples'}]);
  c.confirmarMes(c.propostaMes().marcas.map(m => ({marcaId: m.marcaId, raridade: 'simples'})));
  assert.equal(c.abrirDia().ok, true);
  const postos = {lista: () => [{postoId: 'p-a', objetoId: 'a', pavimento: 'terreo', acessos: []}, {postoId: 'p-b', objetoId: 'b', pavimento: 'terreo', acessos: [{x: 1, y: 0}]}]};
  const v = {contratadoId: 1, pavimento: 'terreo', tile: {x: 1, y: 0}, estado: ''};
  const r = _cr({loja: {andavelEstatico: () => true}, movimento: {planejarRota: () => [1], ordenar: () => ({ok: true}), parar() {}}, postos, comercio: c, vendedores: () => [v], config: {duracaoSeg: 0.1, intervaloTentativaSeg: 0.1}});
  for (let i = 0; i < 400; i++) { if (!r.ativo(v)) r.tentar(v); r.tick(v, 0.05); }
  assert.ok(c.painel('b').expostas >= 10, 'b abastecida: ' + c.painel('b').expostas);
  assert.equal(c.painel('a').expostas, 0);
});
