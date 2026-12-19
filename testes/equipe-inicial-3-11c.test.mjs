// Complementação 3.11 (D-648): equipe inicial gratuita + reposição para qualquer expositor + dados do tutorial. Node puro.
import test from 'node:test';
import assert from 'node:assert/strict';
import { criarEconomia } from '../amostra2/js3d/economia.js';
import { criarRecrutamento } from '../amostra2/js3d/recrutamento.js';
import { rngComSemente } from '../amostra2/js3d/gerador-cartas.js';
import { PERSONAGENS_EXEMPLO } from '../amostra2/dados/cartas-funcionarios.js';
import { validarCarta } from '../amostra2/js3d/cartas-funcionarios.js';
import { CONTRATACAO_OFICIAL } from '../amostra2/dados/contratacao.js';
import { criarReposicao, POSTOS_COMPLEMENTO_3_11 } from '../amostra2/js3d/reposicao-fisica.js';
import { PASSOS_LIMA_TEXTOS, montarPassosLima } from '../amostra2/dados/tutorial-lima.js';

test('partida nova: sem a concessão não há vendedores (causa raiz)', () => {
  const r = criarRecrutamento({ rng: rngComSemente(1) });
  assert.equal(r.estado().contratados.length, 0);
  assert.equal(r.estado().equipe.length, 0);
  assert.equal(r.equipeInicialConcedida(), false);
});

test('concederEquipeInicial: 3 vendedores Simples 2-1-1-1, taxa 0, salário R$ 300 (D-661), escalados, sem cobrança na contratação', () => {
  const e = criarEconomia(), saldo = e.saldo();
  const r = criarRecrutamento({ economia: e, rng: rngComSemente(7) });
  const res = r.concederEquipeInicial();
  assert.equal(res.criou, true); assert.equal(res.contratados.length, 3);
  const st = r.estado();
  assert.equal(st.contratados.length, 3); assert.equal(st.equipe.length, 3);
  assert.equal(new Set(st.contratados.map(h => h.personagemId)).size, 3);
  for (const h of st.contratados) {
    assert.equal(h.inicial, true); assert.equal(h.taxa, 0); assert.equal(h.salario, 300); assert.equal(h.raridade, 'simples');
    assert.ok(st.equipe.includes(h.contratadoId));
    const v = Object.values(h.carta.atributos).sort(); assert.deepEqual(v, [1, 1, 1, 2]);
    assert.deepEqual(validarCarta(h.carta), []);
  }
  assert.equal(e.saldo(), saldo); assert.equal(e.estado().livro.length, 0);
  assert.equal(st.livro.length, 0);
  assert.equal(r.resumoEquipe().total, 3);
});

test('idempotente: segunda chamada, restaurar e novo controlador a partir do estado não duplicam', () => {
  const r = criarRecrutamento({ rng: rngComSemente(3) });
  r.concederEquipeInicial();
  assert.equal(r.concederEquipeInicial().criou, false);
  assert.equal(r.estado().contratados.length, 3);
  const json = r.serializar();
  const r2 = criarRecrutamento({ rng: rngComSemente(3) }); r2.restaurar(json);
  assert.equal(r2.equipeInicialConcedida(), true);
  assert.equal(r2.concederEquipeInicial().criou, false); assert.equal(r2.estado().contratados.length, 3);
  const r3 = criarRecrutamento({ estado: JSON.parse(json), rng: rngComSemente(9) });
  assert.equal(r3.concederEquipeInicial().criou, false); assert.equal(r3.estado().equipe.length, 3);
  // dispensar um inicial não recria
  const id = r3.estado().contratados[0].contratadoId; r3.dispensar(id);
  assert.equal(r3.concederEquipeInicial().criou, false); assert.equal(r3.estado().contratados.length, 2);
});

test('D-661: a folha cobra R$ 300/mês de cada vendedor inicial (fim de mês, com economia)', () => {
  const e = criarEconomia(), saldo = e.saldo();
  const r = criarRecrutamento({ economia: e, rng: rngComSemente(5) });
  r.concederEquipeInicial();
  r.avancarMes(); r.avancarMes();
  assert.equal(saldo - e.saldo(), 2 * 3 * 30000); // 2 meses × 3 vendedores × R$ 300
  assert.equal(e.estado().obrigacoes.filter(o => /salario/.test(o.origem)).length, 6);
  assert.equal(r.estado().livro.filter(l => l.origem === 'salario').length, 6);
  // contratado pago continua com folha
  const est = r.estado(), usados = new Set(est.contratados.map(h => h.personagemId)), livre = PERSONAGENS_EXEMPLO.find(p => !usados.has(p.personagemId) && p.raridades.includes('simples'));
  est.candidatos.push({ candidatoId: 'c1', carta: { ...est.contratados[0].carta, cartaId: 'x1', personagemId: livre.personagemId, especialidade: livre.especialidade, raridade: 'simples' }, expiraEmDia: 999, modalidade: 'panfletagem' });
  const r2 = criarRecrutamento({ estado: est, contratacao: { ...CONTRATACAO_OFICIAL, taxaPorRaridade: { ...CONTRATACAO_OFICIAL.taxaPorRaridade, simples: 0 } }, teste: true });
  r2.contratar('c1'); r2.avancarMes();
  assert.equal(r2.estado().livro.filter(l => l.origem === 'salario').length, 10); // 6 anteriores + 3 iniciais + 1 contratado
});

test('apresentação: 4 cartas prontas (3 vendedores + operadora), só exibição', () => {
  const r = criarRecrutamento({ rng: rngComSemente(2) });
  r.concederEquipeInicial();
  const a = r.apresentacaoEquipeInicial(), antes = r.serializar();
  assert.equal(a.length, 4); assert.deepEqual(a.map(x => x.tipo), ['vendedor', 'vendedor', 'vendedor', 'operadora']);
  assert.ok(a.every(x => x.taxa === 0 && x.salario === 300));
  assert.equal(r.estado().contratados.some(h => h.funcao === 'operadora_caixa'), false);
  assert.equal(r.serializar(), antes);
});

// ---- reposição física para qualquer expositor ----
function cena({ expositores, tarefas }) {
  const postos = { lista: () => expositores };
  const concluidas = [], fila = [...tarefas];
  const comercio = {
    proximaTarefa: (excl) => fila.find(t => !(excl?.has(t.expositorId))) ?? null,
    concluirReposicao: t => { concluidas.push(t); const i = fila.indexOf(t); if (i >= 0) fila.splice(i, 1); return { ok: true }; },
  };
  const v = { contratadoId: 'v1', pavimento: 'terreo', tile: { x: 0, y: 0 }, estado: '' };
  const movimento = { planejarRota: () => [1], ordenar: (id, d) => { v.destino = d; return { ok: true }; }, parar() {} };
  const rep = criarReposicao({ loja: { andavelEstatico: () => true }, movimento, postos, comercio, vendedores: () => [v], config: { duracaoSeg: 1, intervaloTentativaSeg: 1 } });
  const passo = () => { if (v.destino) { v.tile = { x: v.destino.x, y: v.destino.y }; v.destino = null; } rep.tick(v, 0.25); if (!rep.ativo(v)) rep.tentar(v); };
  return { v, rep, concluidas, passo };
}
const posto = (objetoId, estruturaId, acessos) => ({ postoId: 'p-' + objetoId, objetoId, estruturaId, pavimento: 'terreo', acessos });

test('reposição atende TV, portáteis, celulares, ar e área de sofá', () => {
  const ids = ['setor_tv', 'prateleira_portateis', 'expositor_celulares', 'expositor_ar', 'sofa'];
  const expositores = ids.map((s, i) => posto('o' + i, s, [{ x: i + 1, y: 3 }]));
  const t = cena({ expositores, tarefas: ids.map((s, i) => ({ expositorId: 'o' + i, ofertaId: 'of' + i, quantidade: 1 })) });
  for (let i = 0; i < 200 && t.concluidas.length < 5; i++) t.passo();
  assert.deepEqual(t.concluidas.map(x => x.expositorId).sort(), ['o0', 'o1', 'o2', 'o3', 'o4']);
});

test('expositor sem posto ou sem acesso alcançável não prende a fila dos demais', () => {
  const expositores = [posto('a', 'expositor_ar', []), posto('c', 'sofa', [{ x: 2, y: 2 }])]; // b nem tem posto
  const t = cena({ expositores, tarefas: [{ expositorId: 'b', ofertaId: 'x', quantidade: 1 }, { expositorId: 'a', ofertaId: 'x', quantidade: 1 }, { expositorId: 'c', ofertaId: 'x', quantidade: 1 }] });
  for (let i = 0; i < 100; i++) t.passo();
  assert.deepEqual(t.concluidas.map(x => x.expositorId), ['c']);
});

test('nada muda antes de concluir: cancelar não chama concluirReposicao', () => {
  const t = cena({ expositores: [posto('a', 'sofa', [{ x: 4, y: 4 }])], tarefas: [{ expositorId: 'a', ofertaId: 'x', quantidade: 1 }] });
  assert.equal(t.rep.tentar(t.v), true); t.rep.cancelar(t.v);
  assert.equal(t.concluidas.length, 0); assert.equal(t.rep.ativo(t.v), false);
});

test('tabela de postos complementar cobre celulares e ar', () => {
  assert.equal(POSTOS_COMPLEMENTO_3_11.expositor_celulares, 'portatil'); assert.equal(POSTOS_COMPLEMENTO_3_11.expositor_ar, 'geral');
});

// ---- dados do tutorial ----
test('tutorial: 13 passos com textos pt-BR sem códigos técnicos; montarPassosLima combina ganchos', () => {
  assert.equal(PASSOS_LIMA_TEXTOS.length, 13);
  assert.equal(new Set(PASSOS_LIMA_TEXTOS.map(p => p.id)).size, 13);
  for (const p of PASSOS_LIMA_TEXTOS) { assert.ok(p.texto.length > 20 && p.texto.length < 200, p.id); assert.ok(!/TESTE|obj-|setor_|_/.test(p.texto), p.id); }
  assert.ok(PASSOS_LIMA_TEXTOS.some(p => p.tom === 'bravo'));
  let ok = false, exec = 0;
  const passos = montarPassosLima({ equipe: { concluido: () => ok, executar: () => exec++, destaque: '#x' } });
  assert.equal(passos.length, 13);
  const eq = passos.find(p => p.id === 'equipe'); assert.equal(eq.concluido(), false); ok = true; assert.equal(eq.concluido(), true);
  eq.acao.executar(); assert.equal(exec, 1); assert.equal(eq.destaque, '#x'); assert.equal(eq.manual, false);
  assert.equal(passos.find(p => p.id === 'estoque').manual, true); // sem gancho = manual
});
