import test from 'node:test';
import assert from 'node:assert/strict';
// stub mínimo de DOM para o canvas das texturas dos botões
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => new Proxy({}, { get: () => () => {}, set: () => true }) }) };
const THREE = await import('../amostra2/js3d/vendor/three.module.min.js');
const { criarConstrucao } = await import('../amostra2/js3d/construcao.js');

function montar(validarExtra) {
  const scene = new THREE.Scene(), cam = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 100);
  cam.position.set(10, 20, 10); cam.lookAt(5, 0, 5); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const pisos = [{ nome: 'terreo', y: 0, piso: { x: 0, y: 0, w: 10, h: 10 }, areasProibidas: [], objetos: [] }];
  const c = criarConstrucao({ scene, camera: cam, camEstado: { zoom: 1 }, pisos, validarExtra });
  return { c, scene };
}
const def = { w: 1, h: 2, alt: 1, cor: 0x888888 };

test('sem validarExtra: idêntico (válido, sem motivo)', () => {
  const { c } = montar();
  c.iniciar(def); c.mover(0, 0);
  assert.equal(c.valido, true); assert.equal(c.motivoInvalido, null);
});
test('validarExtra invalida, pinta tiles e expõe motivo; girar reavalia; cancelar oculta', () => {
  let rot = [];
  const { c, scene } = montar(ctx => { rot.push(ctx.rotacaoGraus); return ctx.rotacaoGraus === 0 ? { ok: false, tiles: [{ x: 3, y: 3 }], motivo: 'sem acesso' } : { ok: true }; });
  c.iniciar(def); c.mover(0, 0);
  assert.equal(c.valido, false); assert.equal(c.motivoInvalido, 'sem acesso');
  assert.equal(c.confirmar(), false);
  const extra = scene.children.find(o => o.isGroup && o.children.length && o.position.y === 0 && o.visible && o.children[0].visible && o.children.length === 1);
  assert.ok(extra);
  c.girar();
  assert.equal(c.valido, true); assert.equal(c.motivoInvalido, null);
  assert.equal(rot.at(-1), 90);
  c.girar(); c.girar(); c.girar(); // volta a 0: inválido
  assert.equal(c.valido, false);
  c.cancelar();
  assert.equal(c.motivoInvalido, null);
  assert.equal(scene.children.filter(o => o.isGroup && o.visible && o.children.length).length, 0);
});
test('edição passa objetoId ao validarExtra', () => {
  let visto;
  const { c } = montar(ctx => { visto = ctx; return { ok: true }; });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 2), new THREE.MeshLambertMaterial());
  const entrada = { mesh, grade: { x: 2, y: 2, w: 1, h: 2 }, objetoId: 'obj-7' };
  c.editar(entrada, 'terreo', def, 0);
  assert.equal(visto.objetoId, 'obj-7'); assert.equal(visto.pavimento, 'terreo');
});
