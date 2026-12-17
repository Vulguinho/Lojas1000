import test from 'node:test';
import assert from 'node:assert/strict';
import { verificarAcessos } from '../amostra2/js3d/validacao-acessos.js';

// Piso 10x10 por pavimento; andável = dentro do piso e fora de pegadas dos objetos.
function mundo(objetos, { w = 10, h = 10, proibidas = [] } = {}) {
  const ocupado = (pav, x, y) => objetos.some(o => o.pavimento === pav && x >= o.grade.x && x < o.grade.x + o.grade.w && y >= o.grade.y && y < o.grade.y + o.grade.h);
  const andavel = (pav, x, y) => x >= 0 && y >= 0 && x < w && y < h && !ocupado(pav, x, y);
  const proibida = (pav, x, y) => proibidas.some(a => a.pavimento === pav && x >= a.x && x < a.x + a.w && y >= a.y && y < a.y + a.h);
  return { andavel, proibida };
}
const obj = (objetoId, estruturaId, pavimento, x, y, w, h, rotacaoGraus = 0) => ({ objetoId, estruturaId, pavimento, grade: { x, y, w, h }, rotacaoGraus });
const cand = (estruturaId, pavimento, x, y, w, h, rotacaoGraus = 0, objetoId) => ({ estruturaId, pavimento, grade: { x, y, w, h }, rotacaoGraus, objetoId });
const rodar = (candidato, objetos, op) => verificarAcessos({ candidato, objetos, ...mundo(objetos, op) });

test('sem candidato/expositores: ok', () => {
  assert.equal(rodar(cand('setor_tv', 'terreo', 4, 4, 1, 2), []).ok, true);
});

test('tapar o único acesso de outro expositor bloqueia e pinta o tile', () => {
  // sofá 1x1 no canto (0,0): acessos (1,0) e (0,1); parede no entorno via piso. Bloqueia um e o outro por outro objeto.
  const objs = [obj('a', 'sofa', 'terreo', 0, 0, 1, 1), obj('b', 'cama', 'terreo', 0, 1, 1, 1)];
  const r = rodar(cand('lavadora', 'terreo', 1, 0, 1, 1), objs);
  assert.equal(r.ok, false);
  assert.deepEqual(r.tiles, [{ x: 1, y: 0 }]);
  assert.match(r.motivo, /acesso/);
});

test('tapar 1 de 2 acessos permite', () => {
  const objs = [obj('a', 'sofa', 'terreo', 0, 0, 1, 1)];
  assert.equal(rodar(cand('lavadora', 'terreo', 1, 0, 1, 1), objs).ok, true);
});

test('TV com a frente na parede bloqueia; girar para frente livre permite', () => {
  // TV 1x2 (w=1,h=2) em x=9: rot 0 = frente leste (x=10, fora do piso)
  const r0 = rodar(cand('setor_tv', 'terreo', 9, 4, 1, 2, 0), []);
  assert.equal(r0.ok, false);
  assert.equal(r0.tiles.length, 2);
  const r180 = rodar(cand('setor_tv', 'terreo', 9, 4, 1, 2, 180), []);
  assert.equal(r180.ok, true);
});

test('TV: só a frente conta (laterais livres não bastam)', () => {
  const objs = [obj('p', 'sofa', 'terreo', 5, 4, 1, 2)]; // bloqueia a frente leste de uma TV em x=4
  assert.equal(rodar(cand('setor_tv', 'terreo', 4, 4, 1, 2, 0), objs).ok, false);
});

test('tapar a frente de uma TV existente (único acesso útil) bloqueia', () => {
  const tv = obj('tv', 'setor_tv', 'terreo', 4, 4, 1, 2, 0); // frente (5,4),(5,5)
  const r = rodar(cand('sofa', 'terreo', 5, 4, 1, 2), [tv]);
  assert.equal(r.ok, false);
  assert.deepEqual(r.tiles, [{ x: 5, y: 4 }, { x: 5, y: 5 }]);
  assert.equal(rodar(cand('sofa', 'terreo', 5, 4, 1, 1), [tv]).ok, true); // sobra (5,5)
});

test('não expositores não exigem acesso, mas não podem tapar o de um expositor', () => {
  const tv = obj('tv', 'setor_tv', 'terreo', 4, 4, 1, 2, 0);
  const r = rodar(cand('decoracao', 'terreo', 5, 4, 1, 2), [tv]);
  assert.equal(r.ok, false); // qualquer coisa que tape o acesso é barrada
  assert.equal(rodar(cand('decoracao', 'terreo', 9, 9, 1, 1), [tv]).ok, true);
  assert.equal(rodar(cand('caixa', 'terreo', 9, 0, 1, 1), []).ok, true); // não-expositor nunca é exigido
});

test('edição: mover o próprio objeto libera a pegada antiga', () => {
  const tv = obj('tv', 'setor_tv', 'terreo', 4, 4, 1, 2, 0), sofa = obj('s', 'sofa', 'terreo', 5, 4, 1, 1);
  // TV tem frente (5,4) bloqueada por sofá e (5,5) livre. Mover a TV 1 tile a oeste mantendo frente livre:
  assert.equal(rodar(cand('setor_tv', 'terreo', 3, 4, 1, 2, 0, 'tv'), [tv, sofa]).ok, true);
  // A pegada antiga da TV (4,4..5) deve valer como livre ao calcular acessos do sofá: mover TV p/ longe não prejudica
  assert.equal(rodar(cand('setor_tv', 'terreo', 7, 7, 1, 2, 0, 'tv'), [tv, sofa]).ok, true);
  // girar a própria TV no lugar: o candidato não colide consigo mesmo
  assert.equal(rodar(cand('setor_tv', 'terreo', 4, 4, 2, 1, 90, 'tv'), [tv, sofa]).ok, true);
});

test('edição: pegada antiga liberada aumenta acessos de vizinho; mover para tapar acesso de vizinho bloqueia', () => {
  const a = obj('a', 'sofa', 'terreo', 0, 0, 1, 1), b = obj('b', 'cama', 'terreo', 0, 1, 1, 1), m = obj('m', 'lavadora', 'terreo', 1, 0, 1, 1);
  // a só tem acesso por (1,0) ocupado por m? (0,1) é b: a já tem 0 antes -> não conta como piora
  assert.equal(rodar(cand('lavadora', 'terreo', 1, 0, 1, 1, 0, 'm'), [a, b, m]).ok, true);
  // mover m para longe e depois tentar mover b de volta para tapar: outro cenário com objeto livre
  const livre = obj('l', 'sofa', 'terreo', 6, 6, 1, 1);
  const a2 = obj('a2', 'sofa', 'terreo', 0, 0, 1, 1), b2 = obj('b2', 'cama', 'terreo', 0, 1, 1, 1);
  assert.equal(rodar(cand('sofa', 'terreo', 1, 0, 1, 1, 0, 'l'), [a2, b2, livre]).ok, false); // mover 'l' p/ tapar o último acesso de a2
});

test('pavimentos independentes', () => {
  const a = obj('a', 'sofa', 'terreo', 0, 0, 1, 1), b = obj('b', 'cama', 'terreo', 0, 1, 1, 1);
  // mesma posição no superior não afeta o térreo
  assert.equal(rodar(cand('lavadora', 'superior', 1, 0, 1, 1), [a, b]).ok, true);
  // mas no térreo bloqueia o único acesso restante
  assert.equal(rodar(cand('lavadora', 'terreo', 1, 0, 1, 1), [a, b]).ok, false);
  // acessos do térreo não são contados com ocupação do superior
  const sup = obj('c', 'sofa', 'superior', 5, 5, 1, 1);
  assert.equal(rodar(cand('lavadora', 'terreo', 1, 0, 1, 1), [a, sup]).ok, true);
});

test('mudar de pavimento na edição: pegada antiga libera o piso de origem, candidato valida no destino', () => {
  const tv = obj('tv', 'setor_tv', 'terreo', 4, 4, 1, 2, 0);
  assert.equal(rodar(cand('setor_tv', 'superior', 9, 4, 1, 2, 0, 'tv'), [tv]).ok, false); // frente na parede do superior
  assert.equal(rodar(cand('setor_tv', 'superior', 4, 4, 1, 2, 0, 'tv'), [tv]).ok, true);
});

test('área proibida não conta como acesso', () => {
  const op = { proibidas: [{ pavimento: 'terreo', x: 5, y: 4, w: 1, h: 2 }] };
  assert.equal(rodar(cand('setor_tv', 'terreo', 4, 4, 1, 2, 0), [], op).ok, false);
});

test('tabela injetável', () => {
  const r = verificarAcessos({ candidato: cand('x', 'terreo', 9, 4, 1, 2, 0), objetos: [], ...mundo([]), tabela: { x: 'geral' } });
  assert.equal(r.ok, true); // perímetro tem lados livres
});
