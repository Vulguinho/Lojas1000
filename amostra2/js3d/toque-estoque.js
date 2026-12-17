// Etapa 3.10 — toque curto na sala do estoque (pavimento superior) abre o painel do estoque físico.
// Só detecta o gesto: raio contra os objetos do pavimento superior; o ponto atingido tem de cair dentro do retângulo
// do estoque da planta (dados.superior.estoque). Não altera a cena nem a planta.
import * as THREE from './vendor/three.module.min.js';

export function criarToqueEstoque({ canvas, cam, grupo, area, bloqueado = () => false, aoTocar, margem = 0.12, funcionarioNoPonto = () => null }) {
  const ray = new THREE.Raycaster(), local = new THREE.Vector3();
  let toque = null;
  const visivel = o => { for (let x = o; x; x = x.parent) if (!x.visible) return false; return true; };
  const dentro = p => p.x >= area.x - margem && p.x <= area.x + area.w + margem && p.z >= area.y - margem && p.z <= area.y + area.h + margem;
  function atingiu(e) {
    if (!grupo.visible) return false;
    cam.updateMatrixWorld(); grupo.updateWorldMatrix(true, true);
    const r = canvas.getBoundingClientRect();
    ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam);
    const hit = ray.intersectObjects(grupo.children, true).find(h => visivel(h.object) && !h.object.isSprite);
    if (!hit) return false;
    // o corpo do funcionário tem prioridade sobre a sala do estoque (mesmo critério da gestão de caixas)
    if (funcionarioNoPonto({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, { largura: r.width, altura: r.height }) != null) return false;
    local.copy(hit.point); grupo.worldToLocal(local);
    return dentro(local);
  }
  canvas.addEventListener('pointerdown', e => {
    toque = null;
    if (!e.isPrimary || e.button !== 0 || bloqueado()) return;
    if (atingiu(e)) toque = { id: e.pointerId, x: e.clientX, y: e.clientY, inicio: e.timeStamp };
  }, true);
  canvas.addEventListener('pointermove', e => { if (toque && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 8) toque = null; }, true);
  canvas.addEventListener('pointercancel', () => { toque = null; }, true);
  canvas.addEventListener('pointerup', e => {
    const t = toque; toque = null;
    if (!t || t.id !== e.pointerId || e.timeStamp - t.inicio > 450 || bloqueado()) return;
    aoTocar();
  }, true);
  return { atingiu };
}
