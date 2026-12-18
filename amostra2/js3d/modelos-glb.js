// Lojas 1000 — 3.11c (D-656) / 3.12a: carregamento, com cache, dos GLBs dos kits 3D (02 TVs, 03 linha branca, 04 sala, 05 quarto, 07 portáteis).
// 3.12a: registro por kit (pasta, frente do GLB lida do manifesto.json do kit, medidas do próprio GLB) e `encaixar` (escala uniforme à pegada).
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
// Registro por kit: pasta em modelos/ + arquivos (sem .glb) + frente padrão (sobrescrita pelo `frente_glb` do manifesto.json do kit).
export const KITS = Object.freeze({
  tvs: { pasta: 'tvs', frente: '+X', arquivos: Object.keys(ARQUIVO_MODELO) },
  linha_branca: { pasta: 'linha_branca', frente: '+X', arquivos: ['fogao', 'lavadora', 'refrigerador'].flatMap(b => NIVEIS_MODELO.map(n => `${b}_${n}`)) },
  sala: { pasta: 'sala', frente: '+Z', arquivos: ['sofa', 'rack', 'painel_tv'].flatMap(b => NIVEIS_MODELO.map(n => `${b}_${n}`)) },
  quarto: { pasta: 'quarto', frente: '+Z', arquivos: ['cama', 'comoda', 'guarda_roupa'].flatMap(b => NIVEIS_MODELO.map(n => `${b}_${n}`)) },
  portateis_eletronicos: { pasta: 'portateis_eletronicos', frente: '+X', arquivos: [
    ...NIVEIS_MODELO.map(n => `expositor_portateis_${n}`), 'vitrine_eletronicos', 'cafeteira_filtro', 'cafeteira_capsula', 'liquidificador', 'chaleira', 'torradeira',
    'sanduicheira', 'aspirador', 'aspirador_robo', 'celular_basico', 'smartphone', 'chapinha', 'caixa_som'] },
});
export const kitDe = nome => Object.keys(KITS).find(k => KITS[k].arquivos.includes(nome)) || null;
// estrutura construída (balanceamento-teste) -> prefixo do modelo (nome final = prefixo_<raridade>)
export const MODELO_DE_ESTRUTURA = Object.freeze({ sofa: 'sofa', cama: 'cama', lavadora: 'lavadora', setor_refrigerador: 'refrigerador', prateleira_portateis: 'expositor_portateis' });
// produto individual -> modelo (só os que existem nos kits; ar-condicionado não tem modelo de unidade nestes kits)
export const MODELO_DE_PRODUTO = Object.freeze({ cafeteira: 'cafeteira_filtro', aspirador: 'aspirador', celular: 'celular_basico' });
export const nomeModeloEstrutura = (estruturaId, nivel) => MODELO_DE_ESTRUTURA[estruturaId] ? `${MODELO_DE_ESTRUTURA[estruturaId]}_${NIVEIS_MODELO.includes(nivel) ? nivel : 'simples'}` : null;
const VETOR_FRENTE = Object.freeze({ '+X': [1, 0], '-X': [-1, 0], '+Z': [0, 1], '-Z': [0, -1] });
export const nomeExpositorTV = nivel => 'expositor_tv_' + (NIVEIS_MODELO.includes(nivel) ? nivel : 'simples');
export const nomeTelevisor = nivel => 'televisor_' + (NIVEIS_MODELO.includes(nivel) ? nivel : 'simples');

// `base` = raiz de modelos/ (cada kit fica em base/<pasta>/). Só representação: nada aqui decide estoque ou regra.
export function criarModelosGLB({ base = new URL('../modelos/', import.meta.url).href, loader = new GLTFLoader(), buscar = u => fetch(u) } = {}) {
  const manifestos = new Map();   // kit -> Promise<Map(arquivo -> entrada do manifesto.json)>
  const nomeParaKit = new Map(); for (const k of Object.keys(KITS)) for (const n of KITS[k].arquivos) nomeParaKit.set(n, k);
  const carregados = new Map();   // nome -> { cena, slots:[{nome,posicao}] }
  const promessas = new Map();    // nome -> Promise
  const falhas = new Map();       // nome -> mensagem
  const materiaisPorPiso = new Map(); // `${piso}|${uuid}` -> material clonado (cada pavimento tem os seus: o fade de um não afeta o outro)

  const manifestoDe = kit => {
    if (!manifestos.has(kit)) manifestos.set(kit, (async () => {
      try {
        const resp = await buscar(`${base}${KITS[kit].pasta}/manifesto.json`); if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const lista = await resp.json(); return new Map((Array.isArray(lista) ? lista : []).map(e => [String(e.arquivo || '').split('/').pop().replace(/\.glb$/, ''), e]));
      } catch (e) { return new Map(); } // sem manifesto: vale o padrão do kit e as medidas do próprio GLB
    })());
    return manifestos.get(kit);
  };
  const carregar = nome => {
    const kit = nomeParaKit.get(nome);
    if (!kit) return Promise.resolve(null);
    if (promessas.has(nome)) return promessas.get(nome);
    const p = (async () => {
      try {
        const entrada = (await manifestoDe(kit)).get(nome) || null;
        const resp = await buscar(`${base}${KITS[kit].pasta}/${nome}.glb`);
        if (!resp.ok) throw new Error('HTTP ' + resp.status);
        const buf = await resp.arrayBuffer();
        const gltf = await new Promise((ok, erro) => loader.parse(buf, '', ok, erro));
        const cena = gltf.scene;
        cena.updateMatrixWorld(true);
        const slots = [];
        cena.traverse(o => { if (/^slot_\d+$/.test(o.name)) slots.push({ nome: o.name, posicao: o.getWorldPosition(new THREE.Vector3()) }); });
        // Portáteis têm pontos de apoio publicados no manifesto, não nós vazios no GLB.
        if (!slots.length && nome.startsWith('expositor_portateis_')) {
          const apoios = entrada?.slots_glb || [0.17, 0.66, 1.27].flatMap((y, j) => [0.55, 0, -0.55].map((z, i) => ({ name: 'n'+j+'_p'+i, position: [0.08, y, z] })));
          for (const a of apoios) if (Array.isArray(a.position) && a.position.length === 3 && a.position.every(Number.isFinite)) slots.push({ nome: a.name, posicao: new THREE.Vector3(...a.position) });
        }
        slots.sort((a, b) => a.nome.localeCompare(b.nome));
        // Tela ligada: iluminação emissiva apenas no vidro, sem luz dinâmica nem alterar a moldura.
        if (nome.startsWith('televisor_')) cena.traverse(o => {
          if (!o.isMesh) return;
          for (const mat of (Array.isArray(o.material) ? o.material : [o.material])) {
            if (/Display_vidro/i.test(mat?.name || '') && mat.emissive) { mat.emissive.set(0x65b5e7); mat.emissiveIntensity = 0.55; }
          }
        });
        cena.traverse(o => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
        const caixa = new THREE.Box3().setFromObject(cena), tamanho = caixa.getSize(new THREE.Vector3());
        const frente = VETOR_FRENTE[entrada?.frente_glb] || VETOR_FRENTE[KITS[kit].frente];
        const reg = { cena, slots, tamanho, minY: caixa.min.y, kit, frente, caixa, manifesto: entrada };
        carregados.set(nome, reg);
        return reg;
      } catch (e) { falhas.set(nome, String(e && e.message || e)); return null; }
    })();
    promessas.set(nome, p);
    return p;
  };

  // sem argumento: só o kit das TVs (comportamento da 3.11c). Os demais kits carregam sob demanda (`carregar`) ou por `precarregar(['sala', ...])` / `'todos'`.
  const precarregar = (kits = ['tvs']) => Promise.all((kits === 'todos' ? Object.keys(KITS) : kits).flatMap(k => KITS[k]?.arquivos || []).map(carregar)).then(() => estado());
  const falhou = nome => falhas.has(nome);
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
  // Encaixe à pegada lógica (larg × prof, no espaço local do objeto, já com a rotação aplicada pela malha): escala UNIFORME (min das razões, no máximo `escalaMax`),
  // centralizado em X/Z (pelo centro da caixa do modelo), apoiado em Y=0 e girado para que a frente do GLB (manifesto) aponte para `frente` ([x, z] local).
  // Devolve um Group (userData.encaixe = medidas) ou null se o modelo não carregou.
  function encaixar(nome, larg, prof, { frente = null, piso = 'terreo', escalaMax = 1.5, fatorEscala = 1, alturaMax = Infinity, profundidadeMax = Infinity } = {}) {
    const reg = carregados.get(nome); if (!reg) return null;
    const f = frente || reg.frente, m = reg.frente;
    const c = m[0] * f[0] + m[1] * f[1], sn = m[1] * f[0] - m[0] * f[1];
    const rot = Math.atan2(Math.abs(sn) < 1e-9 ? 0 : sn, Math.abs(c) < 1e-9 ? 0 : c), co = Math.cos(rot), si = Math.sin(rot);
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    for (const x of [reg.caixa.min.x, reg.caixa.max.x]) for (const z of [reg.caixa.min.z, reg.caixa.max.z]) {
      const xr = x * co + z * si, zr = -x * si + z * co; x0 = Math.min(x0, xr); x1 = Math.max(x1, xr); z0 = Math.min(z0, zr); z1 = Math.max(z1, zr);
    }
    const tx = x1 - x0, tz = z1 - z0, razao = Math.min(larg / tx, prof / tz), s = Math.min(Math.min(razao, escalaMax) * fatorEscala, alturaMax / reg.tamanho.y, profundidadeMax / tz);
    const inst = instanciar(nome, piso); if (!inst) return null;
    inst.rotation.y = rot; inst.scale.setScalar(s);
    inst.position.set(-(x0 + x1) / 2 * s, -reg.minY * s, -(z0 + z1) / 2 * s);
    const g = new THREE.Group(); g.name = 'modelo-encaixado'; g.add(inst);
    g.userData.modelo = nome;
    g.userData.encaixe = { modelo: nome, escala: s, razaoPegada: razao, limitadoPeloTeto: s < razao - 1e-9, rotGraus: Math.round(rot * 180 / Math.PI), original: [tx, reg.tamanho.y, tz], final: [tx * s, reg.tamanho.y * s, tz * s], pegada: [larg, prof] };
    return g;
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
  // `carregados`/`falhas`/`total` seguem descrevendo o kit das TVs (contrato da 3.11c); `todos` e `porKit` cobrem os demais kits.
  const estado = () => {
    const doKit = k => ({ carregados: KITS[k].arquivos.filter(n => carregados.has(n)), falhas: Object.fromEntries(KITS[k].arquivos.filter(n => falhas.has(n)).map(n => [n, falhas.get(n)])), total: KITS[k].arquivos.length });
    return { ...doKit('tvs'), porKit: Object.fromEntries(Object.keys(KITS).map(k => [k, doKit(k)])), todos: { carregados: [...carregados.keys()], falhas: Object.fromEntries(falhas) } };
  };
  return { precarregar, carregar, pronto, falhou, info, slotsDe, instanciar, encaixar, definirOpacidadePiso, estado };
}
