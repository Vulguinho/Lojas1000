// Lojas 1000 — 3.14 bloco 3: visual dos SETORES (plataforma levemente elevada + placa suspensa + prévia de demarcação).
// Os meshes entram nos grupos de cada pavimento, então a visibilidade por andar segue a da cena. Nada move móveis.
import * as THREE from './vendor/three.module.min.js';
import { DEPARTAMENTOS, ALTURA_PLATAFORMA, ALTURA_PLACA } from '../dados/setores.js';

function texturaPlaca(texto, cor) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 80; const g = c.getContext('2d');
  g.fillStyle = '#' + cor.toString(16).padStart(6, '0'); g.fillRect(0, 0, 256, 80);
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.strokeRect(4, 4, 248, 72);
  g.fillStyle = '#ffffff'; g.font = 'bold 34px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, 128, 42, 232);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const caixa = (w, h, d, cor, op = 1) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: cor, transparent: op < 1, opacity: op }));

export function criarSetores3D({ grupos, baseY, semPlataforma = () => false, aoSincronizar = null }) { // grupos: {terreo, superior}; baseY(pav) → altura do piso no grupo
  const porId = new Map(); let previa = null;
  function montar(s) {
    const dep = DEPARTAMENTOS[s.departamento], g = new THREE.Group(), { x, y, w, h } = s.area, b = baseY(s.pavimento);
    g.name = 'setor-' + s.id; g.userData.setorId = s.id;
    const cx = x + w / 2, cz = y + h / 2;
    const piso17 = semPlataforma();      // Kit 17: o piso cinza em GLB (no nível do piso) substitui a plataforma elevada; friso e placa seguem
    if (piso17) {
      if (dep.plataforma === 'retangular-elevada') { const f = caixa(w - 0.2, 0.012, h - 0.2, 0xdfe4e8); f.position.set(cx, b + 0.012, cz); g.add(f); }
      else if (dep.plataforma !== 'cinza-comercial') { const f = caixa(w - 0.12, 0.012, 0.12, dep.placa); f.position.set(cx, b + 0.012, y + h - 0.06); g.add(f); }
    } else if (dep.plataforma === 'cinza-comercial') {           // sofás: plataforma cinza comercial
      const p = caixa(w, ALTURA_PLATAFORMA, h, dep.cor); p.position.set(cx, b + ALTURA_PLATAFORMA / 2, cz); g.add(p);
    } else if (dep.plataforma === 'retangular-elevada') { // refrigeradores: retangular, um pouco mais alta, com friso
      const p = caixa(w, ALTURA_PLATAFORMA * 1.6, h, dep.cor); p.position.set(cx, b + ALTURA_PLATAFORMA * 0.8, cz); g.add(p);
      const f = caixa(w - 0.2, 0.012, h - 0.2, 0xdfe4e8); f.position.set(cx, b + ALTURA_PLATAFORMA * 1.6 + 0.006, cz); g.add(f);
    } else {                                               // portáteis: piso do departamento ao redor da estrutura (balcão em U + expositores)
      const p = caixa(w, ALTURA_PLATAFORMA * 0.7, h, dep.cor); p.position.set(cx, b + ALTURA_PLATAFORMA * 0.35, cz); g.add(p);
      const f = caixa(w - 0.12, 0.012, 0.12, dep.placa); f.position.set(cx, b + ALTURA_PLATAFORMA * 0.7 + 0.006, y + h - 0.06); g.add(f);
    }
    // placa suspensa: duas hastes finas + painel com o nome (visível dos dois lados)
    const px = s.placa.x + 0.5, pz = s.placa.y + 0.5, topo = b + ALTURA_PLACA + 0.55;
    for (const dx of [-0.7, 0.7]) { const h2 = caixa(0.025, 0.5, 0.025, 0x555b61); h2.position.set(px + dx, topo - 0.25, pz); g.add(h2); }
    const mat = new THREE.MeshBasicMaterial({ map: texturaPlaca(dep.nome, dep.placa), side: THREE.DoubleSide });
    const painel = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.53), mat); painel.position.set(px, b + ALTURA_PLACA, pz); painel.name = 'placa'; g.add(painel);
    grupos[s.pavimento].add(g); porId.set(s.id, { g, s }); return g;
  }
  function limpar(id) { const e = porId.get(id); if (!e) return; e.g.parent?.remove(e.g); e.g.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); }); porId.delete(id); }
  function sincronizar(lista) {
    const ids = new Set(lista.map(s => s.id));
    for (const id of [...porId.keys()]) if (!ids.has(id)) limpar(id);
    for (const s of lista) if (!porId.has(s.id)) montar(s);
    aoSincronizar?.(lista);
  }
  function recriar(lista) { for (const id of [...porId.keys()]) limpar(id); sincronizar(lista); }
  // prévia da demarcação manual (verde = válido, vermelho = inválido)
  function mostrarPrevia(pav, area, valido) {
    ocultarPrevia(); if (!area) return;
    const b = baseY(pav), m = caixa(area.w, 0.05, area.h, valido ? 0x35c46a : 0xd9473f, 0.45);
    m.position.set(area.x + area.w / 2, b + 0.08, area.y + area.h / 2); m.renderOrder = 5; grupos[pav].add(m); previa = m;
  }
  function ocultarPrevia() { if (previa) { previa.parent?.remove(previa); previa.geometry.dispose(); previa.material.dispose(); previa = null; } }
  // brilho breve (bônus de setor, bloco 5)
  const brilhos = [];
  function brilhar(id, dur = 0.9) {
    const e = porId.get(id); if (!e) return false;
    const { x, y, w, h } = e.s.area, m = caixa(w, 0.04, h, 0xfff3b0, 0.0); m.position.set(x + w / 2, baseY(e.s.pavimento) + 0.12, y + h / 2); m.renderOrder = 6;
    grupos[e.s.pavimento].add(m); brilhos.push({ m, t: 0, dur }); return true;
  }
  function atualizar(dt) {
    for (let i = brilhos.length - 1; i >= 0; i--) { const b = brilhos[i]; b.t += dt; const k = b.t / b.dur; if (k >= 1) { b.m.parent?.remove(b.m); b.m.geometry.dispose(); b.m.material.dispose(); brilhos.splice(i, 1); } else b.m.material.opacity = 0.55 * Math.sin(Math.PI * k); }
  }
  return { sincronizar, recriar, mostrarPrevia, ocultarPrevia, brilhar, atualizar, quantidade: () => porId.size, existe: id => porId.has(id), brilhosAtivos: () => brilhos.length, grupoDe: id => porId.get(id)?.g ?? null };
}
