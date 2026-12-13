// Lojas 1000 — M4.6/M4.7: REPRESENTAÇÃO visual provisória dos funcionários (bonecos de caixas, sem acabamento).
// Só desenha o que funcionarios-loja.js manda. Reconcilia por `contratadoId`: cria quem entrou, remove quem saiu,
// não recria os demais. Fica num subgrupo do pavimento, para acompanhar a transição de câmera (inflar/desinflar).
import * as THREE from './vendor/three.module.min.js';
import { BONECO_PROVISORIO as B } from '../dados/funcionarios-loja.js';
import { ALTURA_PAV } from './dados-loja-3d.js';
import { visualAndar } from './tiles-andar.js';

export function criarFuncionarios3D({ grupos, alturaPav = ALTURA_PAV }) {
  const sub = {};
  for (const [pav, g] of Object.entries(grupos)) { sub[pav] = new THREE.Group(); sub[pav].name = 'funcionarios'; g.add(sub[pav]); }
  const bonecos = new Map(); // contratadoId -> { obj, assinatura }

  function criarBoneco(o) {
    const ret = { ...B.corPadrao, ...(o.retrato || {}) };
    const g = new THREE.Group(), mats = [], geos = [];
    const parte = (w, h, d, cor, y) => {
      const geo = new THREE.BoxGeometry(w, h, d), mat = new THREE.MeshLambertMaterial({ color: cor, flatShading: true });
      const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m); geos.push(geo); mats.push(mat); return m;
    };
    const { w, d, h } = B.corpo, c = B.cabeca;
    parte(w, h, d, ret.roupa, h / 2);
    parte(c, c, c, ret.pele, h + c / 2);
    parte(c + 0.02, B.cabelo.h, c + 0.02, ret.cabelo, h + c - B.cabelo.h / 2 + 0.01);
    parte(0.14, 0.06, 0.05, '#1b1b1b', h + c * 0.55).position.z = c / 2 + 0.02; // marca da frente (para ver a direção)
    parte(c + 0.06, B.marcador.altura, c + 0.06, B.marcador[o.especialidade] || '#888888', h + c + B.marcador.altura / 2 + 0.02);
    g.userData = { contratadoId: o.contratadoId, personagemId: o.personagemId, especialidade: o.especialidade, dispose: () => { geos.forEach(x => x.dispose()); mats.forEach(x => x.dispose()); } };
    return g;
  }
  // grupo do andar (e altura) onde o boneco aparece; quem sobe/desce a escada troca de grupo no meio do trajeto
  function posar(b, o, x, y, dx, dy) {
    const v = visualAndar(o, alturaPav);
    if (b.obj.parent !== sub[v.pav]) sub[v.pav].add(b.obj);
    b.obj.position.set(x, v.y, y); // grade (x, y) → mundo (x, z)
    if (!b.iniciado) { b.obj.rotation.y = Math.atan2(dx, dy); b.iniciado = true; }
  }
  function aplicar(ocupantes) {
    const ids = new Set(ocupantes.map(o => o.contratadoId));
    for (const [id, b] of bonecos) if (!ids.has(id)) { b.obj.parent && b.obj.parent.remove(b.obj); b.obj.userData.dispose(); bonecos.delete(id); }
    for (const o of ocupantes) {
      let b = bonecos.get(o.contratadoId);
      if (!b) { b = { obj: criarBoneco(o) }; bonecos.set(o.contratadoId, b); }
      posar(b, o, o.posicao.x, o.posicao.y, o.direcao.dx, o.direcao.dy);
    }
  }
  // M4.7: só pose (posição e direção) por quadro, sem recriar nada
  function atualizarPoses(poses) {
    for (const p of poses) {
      const b = bonecos.get(p.contratadoId); if (!b) continue;
      posar(b, p, p.x, p.y, p.dx, p.dy);
    }
  }
  // Raycast apenas nos bonecos visíveis (não seleciona móveis nem pessoas do outro andar).
  const raySelecao = new THREE.Raycaster();
  function selecionarNoPonto(ndc, camera, ocupantes) {
    const objs = [...bonecos.values()].map(b => b.obj).filter(o => o.visible && o.parent && o.parent.parent?.visible);
    camera.updateMatrixWorld();
    camera.parent?.updateMatrixWorld(true);
    const root = Object.values(sub)[0]?.parent?.parent;
    root?.updateMatrixWorld(true);
    raySelecao.setFromCamera(ndc, camera);
    for (const hit of raySelecao.intersectObjects(objs, true)) {
      let obj = hit.object;
      while (obj && obj.userData.contratadoId === undefined) obj = obj.parent;
      const id = obj?.userData.contratadoId;
      if (id != null && ocupantes.some(o => o.contratadoId === id)) return id;
    }
    return null;
  }
  return { aplicar, atualizarPoses, selecionarNoPonto, quantidade: () => bonecos.size, ids: () => [...bonecos.keys()], objeto: id => (bonecos.get(id) || {}).obj || null,
    andarDe: id => { const g = (bonecos.get(id) || {}).obj; if (!g) return null; return Object.keys(sub).find(p => sub[p] === g.parent) || null; } };
}
