// Lojas 1000 — 3.12b (ART-D): núcleo dos GLBs da CENA ESTÁTICA da loja (kits 10 refeitório, 11 operação, 01 estrutura).
// Só representação visual: não decide posição, colisão, nível, efeito nem regra. Cada peça nasce de uma pegada (tile) que o código da
// cena já usa e é encaixada com escala UNIFORME (nunca estica), centrada, apoiada no piso e girada para a frente desejada.
//  - cache de GLB (um fetch/parse por arquivo), geometrias compartilhadas, materiais compartilhados POR PAVIMENTO (clone único por material de origem);
//  - peças repetidas viram InstancedMesh (uma malha por parte do GLB), então os draw calls seguem o nº de modelos distintos, não o de peças;
//  - fade por pavimento: `definirOpacidade(piso, op)` (a cena também sincroniza sozinha com a opacidade que o 3d.html já aplica às lajes);
//  - falha de carregamento: `carregar` devolve null e quem chama mantém o desenho anterior (fallback).
// Convenções dos kits 10/11/01: frente +Z, Y para cima, 1 unidade = 1 tile, pivô no chão (kit 01 luminária: pivô no encaixe da parede).
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

export const NIVEIS_KIT10 = ['inicial', 'comum', 'premium'];
export const NIVEIS_KIT11 = ['simples', 'comum', 'premium'];
const VETOR = Object.freeze({ '+X': [1, 0], '-X': [-1, 0], '+Z': [0, 1], '-Z': [0, -1] });
export const frenteDe = d => Array.isArray(d) ? d : VETOR[d];
export const OPACIDADE_VIDRO = 0.38; // o vidro estilizado do kit 11 chega opaco: o motor aplica a transparência que o guarda-corpo atual já usa

export function criarKitsCena({ base = new URL('../modelos/', import.meta.url).href, loader = new GLTFLoader(), buscar = u => fetch(u) } = {}) {
  const regs = new Map();        // 'pasta/nome' -> Promise<reg|null>
  const prontos = new Map();     // 'pasta/nome' -> reg
  const falhas = new Map();      // 'pasta/nome' -> mensagem
  const matPorPiso = new Map();  // `${piso}|${uuid}` -> material
  const grupos = new Set();      // grupos de InstancedMesh vivos

  const carregar = (pasta, nome) => {
    const chave = pasta + '/' + nome;
    if (regs.has(chave)) return regs.get(chave);
    const p = (async () => {
      try {
        const resp = await buscar(`${base}${pasta}/${nome}.glb`);
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const buf = await resp.arrayBuffer();
        const gltf = await new Promise((ok, erro) => loader.parse(buf, '', ok, erro));
        const raiz = gltf.scene; raiz.updateMatrixWorld(true);
        const partes = []; let triangulos = 0;
        raiz.traverse(o => {
          if (!o.isMesh) return;
          partes.push({ geo: o.geometry, mat: Array.isArray(o.material) ? o.material[0] : o.material, matriz: o.matrixWorld.clone(), nome: o.name });
          triangulos += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
        });
        const caixa = new THREE.Box3().setFromObject(raiz);
        const reg = { chave, pasta, nome, partes, caixa, tamanho: caixa.getSize(new THREE.Vector3()), minY: caixa.min.y, triangulos };
        prontos.set(chave, reg); return reg;
      } catch (e) { falhas.set(chave, String(e && e.message || e)); return null; }
    })();
    regs.set(chave, p); return p;
  };
  const carregarVarios = lista => Promise.all(lista.map(([pasta, nome]) => carregar(pasta, nome)));
  const info = (pasta, nome) => prontos.get(pasta + '/' + nome) || null;

  // material próprio do pavimento (clone único por material de origem): geometrias/texturas continuam compartilhadas
  function materialDoPiso(mat, piso) {
    const chave = piso + '|' + mat.uuid;
    let m = matPorPiso.get(chave);
    if (!m) {
      m = mat.clone(); m.userData.pisoKit = piso; m.userData.opBase = 1;
      if (/vidro/i.test(mat.name)) { m.userData.opBase = OPACIDADE_VIDRO; m.transparent = true; m.opacity = OPACIDADE_VIDRO; m.depthWrite = false; }
      matPorPiso.set(chave, m);
    }
    return m;
  }
  // opacidade do pavimento (0..1) aplicada a todos os materiais do kit daquele pavimento; opaco => sem transparência (mantém depthWrite)
  const ultimaOp = { terreo: 1, superior: 1 };
  function definirOpacidade(piso, op) {
    ultimaOp[piso] = op;
    for (const m of matPorPiso.values()) {
      if (m.userData.pisoKit !== piso) continue;
      const b = m.userData.opBase, t = b < 1 || op < 0.999;
      m.opacity = b * op;
      if (m.transparent !== t) { m.transparent = t; m.needsUpdate = true; }
    }
  }
  const opacidadeDe = piso => ultimaOp[piso];

  // Encaixe de um modelo numa pegada (x,z = canto; larg × prof): matriz de colocação RELATIVA ao pai (inclui y0 = altura do piso).
  //  frente: direção desejada [x,z] (ou '+X'…); frenteGlb: frente do GLB (kits 10/11/01: +Z).
  //  escalaMax / altMax: tetos da escala uniforme (altMax = altura máxima de apresentação que o código já usa).
  //  encostar: se sobrar folga na direção da frente, cola a peça na face de TRÁS da pegada (móvel de parede).
  function encaixe(reg, { x, z, larg, prof, y0 = 0, frente = [0, 1], frenteGlb = '+Z', escalaMax = 1.5, altMax = null, encostar = false, deslocar = [0, 0], ancoraY = 0 }) {
    const f = frenteDe(frente), m = frenteDe(frenteGlb);
    const rot = Math.atan2(f[0], f[1]) - Math.atan2(m[0], m[1]);        // gira a frente do GLB até a frente desejada (rotation.y do three)
    const co = Math.cos(rot), si = Math.sin(rot);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const px of [reg.caixa.min.x, reg.caixa.max.x]) for (const pz of [reg.caixa.min.z, reg.caixa.max.z]) {
      const xr = px * co + pz * si, zr = -px * si + pz * co;
      x0 = Math.min(x0, xr); x1 = Math.max(x1, xr); z0 = Math.min(z0, zr); z1 = Math.max(z1, zr);
    }
    const tx = x1 - x0, tz = z1 - z0;
    const razao = Math.min(larg / tx, prof / tz);
    const s = Math.min(razao, escalaMax, altMax ? altMax / reg.tamanho.y : Infinity);
    let cx = x + larg / 2 + deslocar[0], cz = z + prof / 2 + deslocar[1];
    if (encostar) { cx -= Math.round(f[0]) * (larg - tx * s) / 2; cz -= Math.round(f[1]) * (prof - tz * s) / 2; }
    const matriz = new THREE.Matrix4()
      .makeTranslation(cx - (x0 + x1) / 2 * s, y0 + ancoraY - reg.minY * s, cz - (z0 + z1) / 2 * s)
      .multiply(new THREE.Matrix4().makeRotationY(rot))
      .multiply(new THREE.Matrix4().makeScale(s, s, s));
    return { matriz, escala: s, razaoPegada: razao, rotGraus: Math.round(rot * 180 / Math.PI), alturaFinal: reg.tamanho.y * s,
      caixaFinal: { x0: cx - tx * s / 2, x1: cx + tx * s / 2, z0: cz - tz * s / 2, z1: cz + tz * s / 2 } };
  }

  // Cria, dentro de um Group novo no `pai`, um InstancedMesh por parte de cada modelo usado. itens = [{ reg, matriz }].
  // `marcar` copia userData para as malhas (ex.: { caixaFisico: true } mantém o toque do caixa sobre a peça visível).
  function instanciar(pai, piso, itens, { nome = 'kit-glb', marcar = null } = {}) {
    const grupo = new THREE.Group(); grupo.name = nome; grupo.userData.kitGlb = true;
    const porModelo = new Map();
    for (const it of itens) { if (!porModelo.has(it.reg)) porModelo.set(it.reg, []); porModelo.get(it.reg).push(it.matriz); }
    const tmp = new THREE.Matrix4(); let triangulos = 0, malhas = 0;
    for (const [reg, matrizes] of porModelo) for (const parte of reg.partes) {
      const im = new THREE.InstancedMesh(parte.geo, materialDoPiso(parte.mat, piso), matrizes.length);
      matrizes.forEach((M, i) => im.setMatrixAt(i, tmp.multiplyMatrices(M, parte.matriz)));
      im.instanceMatrix.needsUpdate = true; im.name = `${reg.nome}:${parte.nome}`;
      im.userData.modeloKit = reg.nome; if (marcar) Object.assign(im.userData, marcar);
      im.computeBoundingSphere?.();
      grupo.add(im); malhas++;
      triangulos += (parte.geo.index ? parte.geo.index.count : parte.geo.attributes.position.count) / 3 * matrizes.length;
    }
    grupo.userData.triangulos = triangulos; grupo.userData.malhas = malhas; grupo.userData.pecas = itens.length;
    pai.add(grupo); grupos.add(grupo);
    return grupo;
  }
  function liberar(grupo) {
    if (!grupo) return;
    grupo.removeFromParent(); grupos.delete(grupo);
    grupo.traverse(o => o.isInstancedMesh && o.dispose());
  }
  // Sincroniza o fade com a opacidade que o 3d.html já aplica a um objeto de referência de cada pavimento (laje/piso), sem fiação extra.
  function vincularFade(scene, referencias) {
    const anterior = scene.onBeforeRender;
    scene.onBeforeRender = function (...a) {
      for (const piso of Object.keys(referencias)) { const op = referencias[piso].material.opacity; if (op !== ultimaOp[piso]) definirOpacidade(piso, op); }
      return anterior?.apply(this, a);
    };
  }
  const estado = () => ({ carregados: [...prontos.keys()], falhas: Object.fromEntries(falhas),
    materiais: matPorPiso.size, grupos: [...grupos].map(g => ({ nome: g.name, pecas: g.userData.pecas, malhas: g.userData.malhas, triangulos: g.userData.triangulos })) });
  return { carregar, carregarVarios, info, materialDoPiso, definirOpacidade, opacidadeDe, encaixe, instanciar, liberar, vincularFade, estado, falhou: (p, n) => falhas.has(p + '/' + n) };
}
