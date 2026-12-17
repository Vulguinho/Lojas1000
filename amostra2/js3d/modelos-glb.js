// Lojas 1000 — 3.11c (D-656): carregamento, com cache, dos 6 GLBs do kit 3D 02 (televisores e expositores de TV).
// Só representação visual: não decide estoque, preço, capacidade nem regra. Se algum arquivo falhar, `instanciar` devolve null e quem
// chama mantém o placeholder anterior.
// Convenção do kit (modelos/tvs/README.md): 1 tile = 1 unidade; frente +X; Y para cima; pivô no centro da base (Y=0).
// O expositor ocupa 1×2 (X × Z). Slots `slot_NN` são nós vazios (posição local do pivô de cada TV).
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

export const NIVEIS_MODELO = ['simples', 'comum', 'premium'];
export const ARQUIVO_MODELO = Object.freeze({
  expositor_tv_simples: 'expositor_tv_simples.glb', expositor_tv_comum: 'expositor_tv_comum.glb', expositor_tv_premium: 'expositor_tv_premium.glb',
  televisor_simples: 'televisor_simples.glb', televisor_comum: 'televisor_comum.glb', televisor_premium: 'televisor_premium.glb',
});
export const nomeExpositorTV = nivel => 'expositor_tv_' + (NIVEIS_MODELO.includes(nivel) ? nivel : 'simples');
export const nomeTelevisor = nivel => 'televisor_' + (NIVEIS_MODELO.includes(nivel) ? nivel : 'simples');

export function criarModelosGLB({ base = new URL('../modelos/tvs/', import.meta.url).href, loader = new GLTFLoader(), buscar = u => fetch(u) } = {}) {
  const carregados = new Map();   // nome -> { cena, slots:[{nome,posicao}] }
  const promessas = new Map();    // nome -> Promise
  const falhas = new Map();       // nome -> mensagem
  const materiaisPorPiso = new Map(); // `${piso}|${uuid}` -> material clonado (cada pavimento tem os seus: o fade de um não afeta o outro)

  const carregar = nome => {
    if (!ARQUIVO_MODELO[nome]) return Promise.resolve(null);
    if (promessas.has(nome)) return promessas.get(nome);
    const p = (async () => {
      try {
        const resp = await buscar(base + ARQUIVO_MODELO[nome]);
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const buf = await resp.arrayBuffer();
        const gltf = await new Promise((ok, erro) => loader.parse(buf, '', ok, erro));
        const cena = gltf.scene;
        cena.updateMatrixWorld(true);
        const slots = [];
        cena.traverse(o => { if (/^slot_\d+$/.test(o.name)) slots.push({ nome: o.name, posicao: o.getWorldPosition(new THREE.Vector3()) }); });
        slots.sort((a, b) => a.nome.localeCompare(b.nome));
        cena.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        const caixa = new THREE.Box3().setFromObject(cena), tamanho = caixa.getSize(new THREE.Vector3());
        const reg = { cena, slots, tamanho, minY: caixa.min.y };
        carregados.set(nome, reg);
        return reg;
      } catch (e) { falhas.set(nome, String(e && e.message || e)); return null; }
    })();
    promessas.set(nome, p);
    return p;
  };

  const precarregar = () => Promise.all(Object.keys(ARQUIVO_MODELO).map(carregar)).then(() => estado());
  const pronto = nome => carregados.has(nome);
  const info = nome => carregados.get(nome) || null;
  const slotsDe = nome => (carregados.get(nome)?.slots || []).map(s => ({ nome: s.nome, posicao: s.posicao.clone() }));

  // material próprio de um pavimento (clone único por material de origem): geometrias e texturas são compartilhadas
  function materialDoPiso(mat, piso) {
    const chave = piso + '|' + mat.uuid;
    let m = materiaisPorPiso.get(chave);
    if (!m) { m = mat.clone(); m.userData.pisoModelo = piso; materiaisPorPiso.set(chave, m); }
    return m;
  }
  // nova instância independente (cada TV/expositor é um objeto próprio); null se o modelo não carregou
  function instanciar(nome, piso = 'terreo') {
    const reg = carregados.get(nome); if (!reg) return null;
    const c = reg.cena.clone(true);
    c.traverse(o => {
      if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map(m => materialDoPiso(m, piso)) : materialDoPiso(o.material, piso);
    });
    c.userData.modelo = nome;
    return c;
  }
  // acompanha o esmaecimento do pavimento (mesma lógica do fade dos móveis construídos)
  function definirOpacidadePiso(piso, opacidade) {
    for (const m of materiaisPorPiso.values()) {
      if (m.userData.pisoModelo !== piso) continue;
      const t = opacidade < 0.999;
      if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
      m.opacity = opacidade;
    }
  }
  const estado = () => ({ carregados: [...carregados.keys()], falhas: Object.fromEntries(falhas), total: Object.keys(ARQUIVO_MODELO).length });
  return { precarregar, carregar, pronto, info, slotsDe, instanciar, definirOpacidadePiso, estado };
}
