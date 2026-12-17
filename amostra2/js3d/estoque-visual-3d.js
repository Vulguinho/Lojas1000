// Etapa 3.10 — esvaziamento/preenchimento visual simples dos expositores comerciais (D-571/D-575/D-576, versão TESTE).
// Só representação: o número de TVs desenhadas é um ESTÁGIO (0–6) da fração exposta/capacidade, sem correspondência 1:1.
// Fonte de verdade = comercio.painel(objetoId). Nunca altera estoque.
//
// CONVENÇÃO DE FRENTE (setor_tv, pegada 1×2): a FRENTE é a face longa em +x LOCAL da malha (a caixa tem
// largura def.w=1 em x e profundidade def.h=2 em z). Com rotacaoGraus=0 a frente aponta para LESTE na grade; a malha gira com
// mesh.rotation.y = degToRad(rotacaoGraus) (construcao.js), então a frente gira junto: 0° leste (+x), 90° norte (-y),
// 180° oeste (-x), 270° sul (+y). Painel de frente, TVs e telas são FILHOS da malha (espaço local): acompanham mover,
// girar e trocar de andar sem recalcular nada, e nunca ficam dentro do móvel. Os acessos de clientes/vendedores usam a
// mesma convenção (postos-trabalho.js).
import * as THREE from './vendor/three.module.min.js';

const ESTAGIOS = 6; // TESTE: quantidade máxima de TVs desenhadas por prateleira
export function criarEstoqueVisual3D({ pisos, comercio }) {
  const marcadores = new Map(); // objetoId -> { grupo, estagio, mesh }
  const geo = new THREE.BoxGeometry(0.55, 0.36, 0.06);
  const mat = new THREE.MeshLambertMaterial({ color: 0x1b1f27 });
  const tela = new THREE.MeshBasicMaterial({ color: 0x5f8fb8 });
  const geoTela = new THREE.PlaneGeometry(0.47, 0.28);
  const geoFrente = new THREE.BoxGeometry(1, 1, 1);
  const matFrente = new THREE.MeshLambertMaterial({ color: 0x14181f });
  const matFaixa = new THREE.MeshBasicMaterial({ color: 0x5f8fb8 });
  const dimensoes = mesh => { const g = mesh.geometry?.parameters; return { larg: g?.width ?? 1, alt: g?.height ?? 1.8, prof: g?.depth ?? 2 }; };
  // indicador discreto da frente: painel escuro fino na face +x local, com faixa clara no topo (visível com 0 TVs)
  function marcarFrente(mesh, rotacaoGraus) {
    if (!mesh) return null;
    if (Number.isFinite(rotacaoGraus)) mesh.userData.frenteGraus = rotacaoGraus; // informativo; a rotação real vem de mesh.rotation.y
    let g = mesh.getObjectByName('frente-tv'); if (g) return g;
    const { larg, alt, prof } = dimensoes(mesh);
    g = new THREE.Group(); g.name = 'frente-tv';
    const painel = new THREE.Mesh(geoFrente, matFrente); painel.scale.set(0.04, alt * 0.8, prof * 0.92); painel.position.set(larg / 2 + 0.02, -alt * 0.04, 0);
    const faixa = new THREE.Mesh(geoFrente, matFaixa); faixa.scale.set(0.05, 0.05, prof * 0.92); faixa.position.set(larg / 2 + 0.02, alt * 0.36 + 0.04, 0);
    g.add(painel, faixa); mesh.add(g); return g;
  }
  const estagioDe = p => !p || !p.capacidade || p.expostas <= 0 ? 0 : Math.max(1, Math.ceil(ESTAGIOS * p.expostas / p.capacidade));
  function remover(id) {
    const m = marcadores.get(id); if (!m) return;
    m.grupo.parent?.remove(m.grupo); marcadores.delete(id);
  }
  function montar(m, n) {
    m.grupo.clear();
    for (let i = 0; i < n; i++) {
      const tv = new THREE.Mesh(geo, mat), t = new THREE.Mesh(geoTela, tela);
      t.position.z = 0.031; tv.add(t); // tela na face +z da TV
      tv.userData.slot = i; m.grupo.add(tv);
    }
    m.estagio = n;
  }
  // espaço local da malha: grupo girado de +90° em y leva o +z da TV (tela) para +x local = frente do expositor
  function posicionar(m) {
    const mesh = m.mesh; if (!mesh) return;
    if (m.grupo.parent !== mesh) mesh.add(m.grupo);
    marcarFrente(mesh);
    const { larg, alt, prof } = dimensoes(mesh);
    m.grupo.position.set(0, 0, 0); m.grupo.rotation.set(0, Math.PI / 2, 0); m.grupo.scale.set(1, 1, 1);
    const passo = Math.min(0.9, prof / 2.2);
    for (const tv of m.grupo.children) {
      const i = tv.userData.slot, col = i % 2, nivel = Math.floor(i / 2);
      // coluna ao longo do comprimento (z local da malha = x do grupo, invertido pela rotação: simétrico)
      tv.position.set((col - 0.5) * passo, -alt / 2 + 0.45 + nivel * 0.5, larg / 2 + 0.08);
    }
  }
  function atualizar() {
    const vistos = new Set();
    for (const nome of Object.keys(pisos)) for (const reg of pisos[nome].objetos ?? []) {
      if (reg.mesh && (reg.def?.estruturaId || reg.def?.tipo) === 'setor_tv') marcarFrente(reg.mesh); // frente visível em toda prateleira de TV (comercial ou não)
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
  return { atualizar, marcarFrente, estagio: id => marcadores.get(id)?.estagio ?? null, quantidade: () => marcadores.size };
}
