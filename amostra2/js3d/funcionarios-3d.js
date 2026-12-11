// Lojas 1000 — M4.6: REPRESENTAÇÃO visual provisória dos funcionários (bonecos de caixas, sem acabamento).
// Só desenha o que funcionarios-loja.js manda. Reconcilia por `contratadoId`: cria quem entrou, remove quem saiu,
// não recria os demais. Fica num subgrupo do pavimento, para acompanhar a transição de câmera (inflar/desinflar).
import * as THREE from './vendor/three.module.min.js';
import { BONECO_PROVISORIO as B } from '../dados/funcionarios-loja.js';
import { ALTURA_PAV } from './dados-loja-3d.js';

export function criarFuncionarios3D({ grupos, baseY = { terreo: 0, superior: ALTURA_PAV } }) {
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
    parte(c + 0.06, B.marcador.altura, c + 0.06, B.marcador[o.especialidade] || '#888888', h + c + B.marcador.altura / 2 + 0.02);
    g.userData = { contratadoId: o.contratadoId, personagemId: o.personagemId, especialidade: o.especialidade, dispose: () => { geos.forEach(x => x.dispose()); mats.forEach(x => x.dispose()); } };
    return g;
  }
  function aplicar(ocupantes) {
    const ids = new Set(ocupantes.map(o => o.contratadoId));
    for (const [id, b] of bonecos) if (!ids.has(id)) { b.obj.parent && b.obj.parent.remove(b.obj); b.obj.userData.dispose(); bonecos.delete(id); }
    for (const o of ocupantes) {
      let b = bonecos.get(o.contratadoId);
      if (!b) { b = { obj: criarBoneco(o) }; bonecos.set(o.contratadoId, b); (sub[o.pavimento] || sub.terreo).add(b.obj); }
      b.obj.position.set(o.posicao.x, baseY[o.pavimento] ?? 0, o.posicao.y); // grade (x, y) → mundo (x, z)
    }
  }
  return { aplicar, quantidade: () => bonecos.size, ids: () => [...bonecos.keys()], objeto: id => (bonecos.get(id) || {}).obj || null };
}
