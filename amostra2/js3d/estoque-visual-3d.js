// Etapa 3.10 — esvaziamento/preenchimento visual simples dos expositores comerciais (D-571/D-575/D-576, versão TESTE).
// Só representação: o número de TVs desenhadas é um ESTÁGIO (0–6) da fração exposta/capacidade, sem correspondência 1:1.
// Fonte de verdade = comercio.painel(objetoId). Nunca altera estoque.
import * as THREE from './vendor/three.module.min.js';

const ESTAGIOS = 6; // TESTE: quantidade máxima de TVs desenhadas por prateleira
export function criarEstoqueVisual3D({ pisos, comercio }) {
  const marcadores = new Map(); // objetoId -> { grupo, estagio, mesh }
  const geo = new THREE.BoxGeometry(0.55, 0.36, 0.06);
  const mat = new THREE.MeshLambertMaterial({ color: 0x1b1f27 });
  const tela = new THREE.MeshBasicMaterial({ color: 0x5f8fb8 });
  const geoTela = new THREE.PlaneGeometry(0.47, 0.28);
  const caixa = new THREE.Box3(), centro = new THREE.Vector3(), tam = new THREE.Vector3();

  const estagioDe = p => !p || !p.capacidade || p.expostas <= 0 ? 0 : Math.max(1, Math.ceil(ESTAGIOS * p.expostas / p.capacidade));
  function remover(id) {
    const m = marcadores.get(id); if (!m) return;
    m.grupo.parent?.remove(m.grupo); marcadores.delete(id);
  }
  function montar(m, n) {
    m.grupo.clear();
    // duas colunas × três níveis, preenchidas de baixo para cima
    for (let i = 0; i < n; i++) {
      const tv = new THREE.Mesh(geo, mat), t = new THREE.Mesh(geoTela, tela);
      t.position.z = 0.031; tv.add(t);
      tv.userData.slot = i; m.grupo.add(tv);
    }
    m.estagio = n;
  }
  function posicionar(m) {
    const mesh = m.mesh, pai = mesh.parent; if (!pai) return;
    caixa.setFromObject(mesh); caixa.getCenter(centro); caixa.getSize(tam);
    if (m.grupo.parent !== pai) pai.add(m.grupo);
    pai.worldToLocal(centro);
    const largo = tam.x >= tam.z, compr = largo ? tam.x : tam.z;
    m.grupo.position.copy(centro);
    m.grupo.rotation.y = largo ? 0 : Math.PI / 2;
    // frente do móvel: lado de +z local do grupo (aproximação TESTE; o móvel não tem lado de frente definido)
    for (const tv of m.grupo.children) {
      const i = tv.userData.slot, col = i % 2, nivel = Math.floor(i / 2);
      tv.position.set((col - 0.5) * Math.min(0.62, compr / 2.2), -tam.y / 2 + 0.45 + nivel * 0.5, (largo ? tam.z : tam.x) / 2 + 0.04);
    }
  }
  function atualizar() {
    const vistos = new Set();
    for (const nome of Object.keys(pisos)) for (const reg of pisos[nome].objetos ?? []) {
      if (!reg.objetoId || !reg.mesh || !comercio.comercial(reg.objetoId)) continue;
      vistos.add(reg.objetoId);
      let m = marcadores.get(reg.objetoId);
      if (!m || m.mesh !== reg.mesh) { remover(reg.objetoId); m = { grupo: new THREE.Group(), estagio: -1, mesh: reg.mesh }; m.grupo.name = 'estoque-visual'; marcadores.set(reg.objetoId, m); }
      const n = estagioDe(comercio.painel(reg.objetoId));
      if (n !== m.estagio) montar(m, n);
      posicionar(m);
    }
    for (const id of [...marcadores.keys()]) if (!vistos.has(id)) remover(id);
  }
  return { atualizar, estagio: id => marcadores.get(id)?.estagio ?? null, quantidade: () => marcadores.size };
}
