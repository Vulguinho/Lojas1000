import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../amostra2/js3d/vendor/three.module.min.js';
import { criarPostosTrabalho, tilesDaFrente } from '../amostra2/js3d/postos-trabalho.js';
import { criarEstoqueVisual3D } from '../amostra2/js3d/estoque-visual-3d.js';

const FRENTE = { 0: [1, 0], 90: [0, -1], 180: [-1, 0], 270: [0, 1] };
const pegada = (x, y, r) => (r === 90 || r === 270) ? { x, y, w: 2, h: 1 } : { x, y, w: 1, h: 2 };
function postosCom(objs, bloqueados = new Set(), proibidos = new Set()) {
  const loja = { andavelEstatico: (p, x, y) => x >= 0 && y >= 0 && x < 30 && y < 30 && !bloqueados.has(x + ',' + y), emAreaProibida: (p, x, y) => proibidos.has(x + ',' + y) };
  const P = criarPostosTrabalho({ loja, objetos: () => objs }); P.sincronizar(); return P.lista();
}
const obj = (estruturaId, grade, rotacaoGraus) => ({ objetoId: 'o1', estruturaId, produtoId: 'televisor', pavimento: 'terreo', grade, rotacaoGraus });
const chaves = a => a.map(t => t.x + ',' + t.y).sort();

test('acessos da TV: 2 tiles pela frente nas 4 rotações', () => {
  const esp = { 0: ['11,10', '11,11'], 90: ['10,9', '11,9'], 180: ['9,10', '9,11'], 270: ['10,11', '11,11'] };
  for (const r of [0, 90, 180, 270]) {
    const g = pegada(10, 10, r);
    const [p] = postosCom([obj('setor_tv', g, r)]);
    assert.equal(p.acessos.length, 2, 'rot ' + r);
    if (r === 0) assert.deepEqual(chaves(p.acessos), ['11,10', '11,11']);
    if (r === 90) assert.deepEqual(chaves(p.acessos), ['10,9', '11,9']);
    if (r === 180) assert.deepEqual(chaves(p.acessos), ['9,10', '9,11']);
    if (r === 270) assert.deepEqual(chaves(p.acessos), ['10,11', '11,11']);
    // todos adjacentes à face longa da frente
    const [dx, dy] = FRENTE[r];
    for (const t of p.acessos) assert.ok(dx ? (t.x === (dx > 0 ? g.x + g.w : g.x - 1)) : (t.y === (dy > 0 ? g.y + g.h : g.y - 1)));
  }
  // frentes opostas
  const f = r => FRENTE[r].map(v => v + 0); assert.deepEqual(f(0).map(v => -v + 0), f(180)); assert.deepEqual(f(90).map(v => -v + 0), f(270));
});

test('encostada na parede com a frente livre: 2 acessos; frente contra a parede: 0', () => {
  // 0°: frente leste. Parede à esquerda (x=9 bloqueado) não atrapalha
  const parede = new Set(); for (let y = 0; y < 30; y++) parede.add('9,' + y);
  const [a] = postosCom([obj('setor_tv', pegada(10, 10, 0), 0)], parede);
  assert.equal(a.acessos.length, 2);
  // 180°: frente oeste, contra a parede -> 0
  const [b] = postosCom([obj('setor_tv', pegada(10, 10, 180), 180)], parede);
  assert.deepEqual(b.acessos, []);
  assert.equal(b.postoId, 'posto-o1');
  // um só tile da frente livre -> 1 acesso
  const [c] = postosCom([obj('setor_tv', pegada(10, 10, 0), 0)], new Set(['11,10']));
  assert.deepEqual(chaves(c.acessos), ['11,11']);
  // área proibida na frente
  const [d] = postosCom([obj('setor_tv', pegada(10, 10, 90), 90)], new Set(), new Set(['10,9', '11,9']));
  assert.deepEqual(d.acessos, []);
  // laterais livres não viram acessos
  const [e] = postosCom([obj('setor_tv', pegada(10, 10, 0), 0)], new Set(['11,10', '11,11']));
  assert.deepEqual(e.acessos, []);
});

test('outras estruturas: acessos inalterados (ordem sul, oeste/leste, norte)', () => {
  const [p] = postosCom([{ objetoId: 'o2', estruturaId: 'setor_refrigerador', produtoId: 'refrigerador', pavimento: 'terreo', grade: { x: 5, y: 5, w: 1, h: 2 }, rotacaoGraus: 0 }]);
  if (p) assert.deepEqual(p.acessos.map(t => t.x + ',' + t.y), ['5,7', '4,5', '6,5', '4,6', '6,6', '5,4']);
  else assert.fail('refrigerador deveria ter posto');
});

test('rotação indefinida assume 0°; tilesDaFrente normaliza ângulos', () => {
  assert.deepEqual(tilesDaFrente({ x: 1, y: 1, w: 1, h: 2 }), [{ x: 2, y: 1 }, { x: 2, y: 2 }]);
  assert.deepEqual(tilesDaFrente({ x: 1, y: 1, w: 2, h: 1 }, 270), [{ x: 1, y: 2 }, { x: 2, y: 2 }]);
});

// ---- visual: as telas apontam para a frente em cada rotação ----
function montarCena(rot) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1.8, 2), new THREE.MeshLambertMaterial());
  const g = pegada(10, 10, rot);
  mesh.scale.setScalar(2); mesh.position.set(g.x + g.w / 2, 1.8, g.y + g.h / 2); mesh.rotation.y = THREE.MathUtils.degToRad(rot);
  const grupoPiso = new THREE.Group(); grupoPiso.position.set(3, 0, 4); grupoPiso.add(mesh); grupoPiso.updateMatrixWorld(true);
  const comercio = { comercial: () => true, painel: () => ({ capacidade: 15, expostas: 15 }) };
  const ev = criarEstoqueVisual3D({ pisos: { terreo: { objetos: [{ objetoId: 'o1', mesh }] } }, comercio });
  ev.atualizar(); mesh.updateMatrixWorld(true);
  return { mesh, ev };
}
test('TVs filhas da malha, com telas voltadas para a frente nas 4 rotações', () => {
  for (const rot of [0, 90, 180, 270]) {
    const { mesh, ev } = montarCena(rot);
    assert.equal(ev.estagio('o1'), 6);
    const grupo = mesh.children.find(c => c.name === 'estoque-visual');
    assert.ok(grupo, 'grupo filho da malha');
    const caixaMesh = new THREE.Box3().setFromObject(mesh);
    const centroMesh = caixaMesh.getCenter(new THREE.Vector3());
    const [fx, fz] = FRENTE[rot];
    for (const tv of grupo.children) {
      const tela = tv.children[0];
      const normal = new THREE.Vector3(0, 0, 1).transformDirection(tela.matrixWorld);
      assert.ok(Math.abs(normal.x - fx) < 1e-6 && Math.abs(normal.z - fz) < 1e-6, `tela rot ${rot}: ${normal.toArray()}`);
      const pos = tela.getWorldPosition(new THREE.Vector3()).sub(centroMesh);
      // fora do móvel, do lado da frente
      assert.ok(pos.x * fx + pos.z * fz > 0.5 * 2, 'TV do lado da frente e fora do móvel (rot ' + rot + ')');
      // dentro da extensão longa do móvel
      const lateral = Math.abs(pos.x * fz) + Math.abs(pos.z * fx);
      assert.ok(lateral < 2, 'TV dentro do comprimento (rot ' + rot + ')');
    }
  }
});
test('indicador de frente existe com 0 TVs e marcarFrente é idempotente', () => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1.8, 2), new THREE.MeshLambertMaterial());
  const comercio = { comercial: () => true, painel: () => ({ capacidade: 15, expostas: 0 }) };
  const ev = criarEstoqueVisual3D({ pisos: { terreo: { objetos: [{ objetoId: 'o1', mesh }] } }, comercio });
  ev.atualizar(); ev.atualizar();
  assert.equal(ev.estagio('o1'), 0);
  assert.equal(mesh.children.filter(c => c.name === 'frente-tv').length, 1);
  ev.marcarFrente(mesh, 90); assert.equal(mesh.children.filter(c => c.name === 'frente-tv').length, 1);
  const prev = new THREE.Mesh(new THREE.BoxGeometry(1, 1.8, 2), new THREE.MeshLambertMaterial());
  const f = ev.marcarFrente(prev, 0); assert.ok(f && f.position.x === 0 && f.children[0].position.x > 0.5);
  // remoção da malha limpa o marcador
  const ev2 = criarEstoqueVisual3D({ pisos: { terreo: { objetos: [] } }, comercio }); ev2.atualizar(); assert.equal(ev2.quantidade(), 0);
});
