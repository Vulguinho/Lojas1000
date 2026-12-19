// Lojas 1000 — 3.12a (kits 08, 09 e 14): carregador, com cache, dos GLBs de personagens (rígidos por junta, frente +Z, 1 unidade = 1 tile,
// pivô no centro da base, Y=0) + instanciação barata + mixer de animação por instância (clips `idle` e `walk` do próprio modelo).
// Só representação visual: não decide comportamento, atendimento, estamina nem regra. Se o GLB falhar (ou estiver distante / fora de tela / fora do
// orçamento), quem usa mantém o BLOCO provisório anterior (fallback). Geometria, materiais e clips são compartilhados entre instâncias
// (`Object3D.clone` reaproveita geometria e material; os materiais iguais entre modelos são unificados por nome+cor).
// Rotinas do kit 09 (`animacoes_rotina/rotinas.glb`, 20 clipes por nome de junta) e as 6 de `personagens_especiais/rotinas_especiais.glb` ficam
// DISPONÍVEIS por `tocarRotina(nome)`, mas NADA no jogo as dispara hoje: não há estado visual existente que as indique (ver relatório).
import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

const PASTA = { personagens: 'personagens/', especiais: 'personagens_especiais/', rotinas: 'animacoes_rotina/' };
// categoria, paleta (manifesto.json do kit: pele, cabelo, camisa) e altura do modelo (bounds_glb.max.y)
export const MODELOS = Object.freeze({
  vendedor_01: ['vendedor', 'D49A6B', '39291F', 'ED927E', 1.1939], vendedor_02: ['vendedor', '945A3E', '28201F', 'ED927E', 1.2237],
  vendedor_03: ['vendedor', 'E8B38B', '533628', 'ED927E', 1.1588], caixa_01: ['caixa', 'D19B70', '292326', '292B30', 1.1583],
  caixa_02: ['caixa', '70482F', '201D1C', '292B30', 1.1705], auxiliar_01: ['auxiliar', 'AA704D', '302723', '3A5676', 1.1705],
  cliente_01: ['cliente', 'E5B090', '9C673D', '6C8B70', 1.1934], cliente_02: ['cliente', '65432E', '211D20', 'E3AF49', 1.1471],
  cliente_idoso: ['cliente', 'D9AB87', 'A5A1A0', '6C718D', 1.1069], crianca_01: ['crianca', 'BC8057', '382622', '3C94B8', 0.8193],
  crianca_02: ['crianca', '744D3A', '262021', 'C56881', 0.8477], cliente_vip: ['cliente', 'BA845D', '201C22', '9B56A0', 1.17],
  sr_lima_3d: ['gerente', 'B8753F', '252222', '85BAEF', 1.2], funcionaria_limpeza: ['limpeza', '956449', '262223', '2863A0', 1.2],
});
const PASTA_DE = n => (n === 'sr_lima_3d' || n === 'funcionaria_limpeza') ? PASTA.especiais : PASTA.personagens;
const ARQ_ROTINAS = { rotinas: PASTA.rotinas + 'rotinas.glb', especiais: PASTA.especiais + 'rotinas_especiais.glb' };
export const ORCAMENTO_PADRAO = Object.freeze({
  // [19/12] D-700 (correção): a skin 3D NÃO some mais ao afastar a câmera. Antes: máx. 14 GLB e altura mínima de 20 px (o zoom-out máximo trocava funcionários e clientes por blocos).
  // Agora sem corte por distância/tamanho (pxMin 0) e com orçamento alto (80 > máx. de personagens previstos). Qualquer limite deve vir de testes de desempenho no celular real.
  maxGLB: 80,          // máx. de personagens com o GLB ao mesmo tempo (cada um tem ~24 malhas = ~24 draw calls) — TESTE, a calibrar no aparelho real
  pxMin: 0,            // altura mínima na tela (px CSS) para trocar o bloco pelo GLB; 0 = sem corte por distância
  histerese: 0.8,      // para voltar ao bloco exige pxMin * histerese
  intervaloLodSeg: 0.2,
  velocidadeAndandoTilesSeg: 0.15, // abaixo disso o clip é `idle`
});

// ---- escolha do modelo pela aparência já definida hoje (determinística; não consome sorteio do jogo) ----
const hash = v => { let h = 2166136261; for (const c of String(v)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; };
const rgb = hex => { const s = String(hex || '').replace('#', ''); const n = parseInt(s.length === 3 ? s.replace(/./g, '$&$&') : s, 16); return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : null; };
const dist = (a, b) => { const x = rgb(a), y = rgb(b); return x && y ? Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]) : 0; };
const porCategoria = c => Object.keys(MODELOS).filter(n => MODELOS[n][0] === c);
// funcionário: função → categoria; entre os modelos da categoria vale o de paleta mais próxima do retrato (pele ×1, roupa ×.5, cabelo ×.5); sem retrato, hash do id
export function modeloFuncionario({ funcao = 'vendedor', retrato = null, personagemId = null, contratadoId = 0 } = {}) {
  const pool = porCategoria(funcao === 'operadora_caixa' ? 'caixa' : funcao === 'auxiliar' ? 'auxiliar' : 'vendedor');
  if (!retrato || !retrato.pele) return pool[hash(personagemId ?? contratadoId) % pool.length];
  const custo = n => dist(retrato.pele, '#' + MODELOS[n][1]) + 0.5 * dist(retrato.roupa, '#' + MODELOS[n][3]) + 0.5 * dist(retrato.cabelo, '#' + MODELOS[n][2]);
  return pool.slice().sort((a, b) => custo(a) - custo(b) || (a < b ? -1 : 1))[0];
}
// cliente: criança → crianca_01/02; tipo vip → cliente_vip; demais → cliente_01/02 e, 1 em cada 5, cliente_idoso (TESTE: sem regra de idade no jogo)
export function modeloCliente({ tipo = 'simples', crianca = false, id = 0 } = {}) {
  const h = hash(id);
  if (crianca) return ['crianca_01', 'crianca_02'][h % 2];
  if (tipo === 'vip') return 'cliente_vip';
  const r = h % 10; return r >= 8 ? 'cliente_idoso' : r < 4 ? 'cliente_01' : 'cliente_02';
}

export function criarPersonagensGLB({ base = new URL('../modelos/', import.meta.url).href, loader = new GLTFLoader(), buscar = u => fetch(u), orcamento = {}, agora = () => performance.now() } = {}) {
  const cfg = { ...ORCAMENTO_PADRAO, ...orcamento };
  const carregados = new Map(), promessas = new Map(), falhas = new Map();
  const clipsRotina = new Map(); // nome -> AnimationClip (rotinas + especiais)
  const rotinasEstado = { rotinas: null, especiais: null };
  const materiais = new Map();   // chave -> material compartilhado entre modelos
  const handles = new Set();
  const sentinelas = new Map();
  let camera = null, viewport = { w: globalThis.innerWidth || 800, h: globalThis.innerHeight || 600 };
  let tUltimo = null, tLod = 0, sujo = true;
  const metricas = { ticks: 0, msTickTotal: 0, msTickMax: 0, msMixerTotal: 0, ultimoGLB: 0, mixers: 0 };

  const ler = async arquivo => {
    const resp = await buscar(base + arquivo);
    if (!resp.ok) throw new Error('HTTP ' + resp.status);
    const buf = await resp.arrayBuffer();
    return new Promise((ok, erro) => loader.parse(buf, '', ok, erro));
  };
  function unificar(m) {
    const chave = [m.type, m.name, m.color?.getHexString?.(), m.roughness, m.metalness, m.side, m.transparent, m.opacity].join('|');
    let c = materiais.get(chave); if (!c) { c = m; materiais.set(chave, m); }
    return c;
  }
  const carregar = nome => {
    if (!MODELOS[nome]) return Promise.resolve(null);
    if (promessas.has(nome)) return promessas.get(nome);
    const p = (async () => {
      try {
        const gltf = await ler(PASTA_DE(nome) + nome + '.glb');
        const cena = gltf.scene; let tris = 0, malhas = 0;
        cena.traverse(o => {
          if (!o.isMesh) return;
          o.castShadow = o.receiveShadow = false; malhas++;
          o.material = Array.isArray(o.material) ? o.material.map(unificar) : unificar(o.material);
          const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
        });
        cena.updateMatrixWorld(true);
        const caixa = new THREE.Box3().setFromObject(cena);
        const reg = { cena, clips: Object.fromEntries(gltf.animations.map(a => [a.name, a])), triangulos: tris, malhas, altura: caixa.max.y, caixa };
        carregados.set(nome, reg); sujo = true;
        return reg;
      } catch (e) { falhas.set(nome, String(e && e.message || e)); return null; }
    })();
    promessas.set(nome, p); return p;
  };
  const carregarRotinas = (qual = 'rotinas') => {
    if (rotinasEstado[qual]) return rotinasEstado[qual];
    return (rotinasEstado[qual] = (async () => {
      try { const g = await ler(ARQ_ROTINAS[qual]); g.animations.forEach(a => clipsRotina.set(a.name, a)); return g.animations.map(a => a.name); }
      catch (e) { falhas.set('rotinas:' + qual, String(e && e.message || e)); return null; }
    })());
  };
  const precarregar = (nomes = Object.keys(MODELOS)) => Promise.all(nomes.map(carregar)).then(() => estado());

  // ---- instância: raiz clonada (geometria e material compartilhados) + mixer próprio, criado só quando precisa animar ----
  function criarInstancia(nome) {
    const reg = carregados.get(nome); if (!reg) return null;
    const raiz = reg.cena.clone(true); raiz.name = 'glb:' + nome; raiz.userData.personagemGLB = nome;
    let mixer = null, acaoAtual = null, nomeAtual = null;
    const garantir = () => mixer || (mixer = new THREE.AnimationMixer(raiz));
    const inst = {
      nome, raiz, altura: reg.altura, triangulos: reg.triangulos, malhas: reg.malhas,
      get clipAtual() { return nomeAtual; }, get mixer() { return mixer; },
      tocar(clip, { fade = 0.15, velocidade = 1, loop = true } = {}) {
        const c = reg.clips[clip] || clipsRotina.get(clip); if (!c) return false;
        const m = garantir();
        if (nomeAtual === clip) { acaoAtual.timeScale = velocidade; return true; }
        const a = m.clipAction(c); a.reset(); a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = !loop; a.timeScale = velocidade;
        if (acaoAtual) a.crossFadeFrom(acaoAtual, fade, false);
        a.play(); acaoAtual = a; nomeAtual = clip; return true;
      },
      tocarRotina(clip, opcoes = {}) { return clipsRotina.has(clip) ? inst.tocar(clip, { loop: opcoes.loop ?? true, ...opcoes }) : false; },
      atualizar(dt) { if (mixer) mixer.update(dt); },
      dispose() { mixer?.stopAllAction(); mixer?.uncacheRoot(raiz); raiz.removeFromParent(); }, // geometria/material são do cache
    };
    inst.tocar('idle', { fade: 0 });
    return inst;
  }
  const instanciar = nome => criarInstancia(nome);

  // ---- LOD: qual personagem exibe o GLB (perto, visível, dentro do orçamento) e qual fica no bloco ----
  // aoMudar(modo: 'glb'|'bloco', handle): quem usa liga/desliga o bloco. `pai`: grupo do personagem (posição/rotação do jogo).
  function anexar(pai, nome, { aoMudar = () => {}, altura = null } = {}) {
    if (!MODELOS[nome]) return null;
    const h = { pai, nome, modo: 'bloco', inst: null, aoMudar, altura: altura ?? MODELOS[nome][4], px: 0, falhou: false, vel: 0, ultimoX: pai.position.x, ultimoZ: pai.position.z,
      soltar() { handles.delete(h); h.inst?.dispose(); h.inst = null; }, tocarRotina: (c, o) => h.inst ? h.inst.tocarRotina(c, o) : false };
    handles.add(h); sujo = true;
    carregar(nome); // dispara a carga (assíncrona); enquanto isso o bloco aparece
    return h;
  }
  const visivelAteORaiz = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const _v = new THREE.Vector3(), _w = new THREE.Vector3();
  function mudar(h, modo) {
    if (h.modo === modo) return;
    if (modo === 'glb') {
      if (!h.inst) { h.inst = criarInstancia(h.nome); if (!h.inst) { h.falhou = true; return; } h.pai.add(h.inst.raiz); }
      h.inst.raiz.visible = true;
    } else if (h.inst) h.inst.raiz.visible = false;
    h.modo = modo; h.aoMudar(modo, h);
  }
  function recalcularLod() {
    const cand = [];
    for (const h of handles) {
      const reg = carregados.get(h.nome);
      let elegivel = !!reg && visivelAteORaiz(h.pai), rank = 0;
      if (elegivel && camera) {
        h.pai.updateWorldMatrix(true, false);
        _v.setFromMatrixPosition(h.pai.matrixWorld);
        const topo = _w.copy(_v); topo.y += h.altura * (h.pai.matrixWorld.elements[5] || 1);
        _v.project(camera); topo.project(camera);
        h.px = Math.abs(topo.y - _v.y) * viewport.h / 2;
        const dentro = Math.abs(_v.x) <= 1.1 && _v.y >= -1.1 && _v.y <= 1.2 && _v.z >= -1 && _v.z <= 1;
        const limiar = cfg.pxMin * (h.modo === 'glb' ? cfg.histerese : 1);
        elegivel = dentro && h.px >= limiar; rank = Math.hypot(_v.x, _v.y) * (h.modo === 'glb' ? 0.85 : 1);
      }
      if (elegivel) cand.push([rank, h]); else mudar(h, 'bloco');
    }
    cand.sort((a, b) => a[0] - b[0] || (a[1].nome < b[1].nome ? -1 : 1));
    cand.forEach(([, h], i) => mudar(h, i < cfg.maxGLB ? 'glb' : 'bloco'));
    sujo = false;
  }
  // um tick por quadro (vários chamadores no mesmo quadro, < 4 ms: só o primeiro age). dt vem de `agora()` (ms).
  function tick() {
    const t = agora(); if (tUltimo !== null && t - tUltimo < 4) return; // mesmo quadro (outro chamador)
    const t0 = performance.now();
    const dt = tUltimo === null ? 0 : Math.min(0.1, Math.max(0, (t - tUltimo) / 1000)); tUltimo = t;
    tLod += dt;
    if (sujo || tLod >= cfg.intervaloLodSeg) { tLod = 0; recalcularLod(); }
    let n = 0, tm = 0;
    for (const h of handles) {
      if (dt > 0) {
        const dx = h.pai.position.x - h.ultimoX, dz = h.pai.position.z - h.ultimoZ; h.ultimoX = h.pai.position.x; h.ultimoZ = h.pai.position.z;
        h.vel = h.vel * 0.6 + (Math.hypot(dx, dz) / dt) * 0.4; // suaviza o tremor de quadros sem movimento
      }
      if (h.modo !== 'glb' || !h.inst) continue;
      const anda = h.vel > cfg.velocidadeAndandoTilesSeg;
      if (!h.rotina) h.inst.tocar(anda ? 'walk' : 'idle', { velocidade: anda ? Math.min(1.6, Math.max(0.6, h.vel / 1.5)) : 1 });
      const m0 = performance.now(); h.inst.atualizar(dt); tm += performance.now() - m0; n++;
    }
    const dtMs = performance.now() - t0;
    metricas.ticks++; metricas.msTickTotal += dtMs; metricas.msTickMax = Math.max(metricas.msTickMax, dtMs); metricas.msMixerTotal += tm; metricas.ultimoGLB = n; metricas.mixers = n;
  }
  // captura a câmera usada de fato no render (objeto invisível de 1 triângulo, sem escrita de cor/profundidade) — sem fiação em 3d.html
  function garantirSentinela(grupo) {
    if (sentinelas.get(grupo)?.parent === grupo) return;
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    const mat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false });
    const s = new THREE.Mesh(geo, mat); s.name = 'sentinela-lod-personagens'; s.frustumCulled = false; s.renderOrder = -1;
    s.onBeforeRender = (r, _s, cam) => { camera = cam; const d = r.getSize(_w2); viewport = { w: d.x, h: d.y }; };
    grupo.add(s); sentinelas.set(grupo, s);
  }
  const _w2 = new THREE.Vector2();
  const definirCamera = (cam, altura) => { camera = cam; if (altura) viewport.h = altura; sujo = true; };
  const estado = () => ({ carregados: [...carregados.keys()], falhas: Object.fromEntries(falhas), total: Object.keys(MODELOS).length, rotinas: [...clipsRotina.keys()] });
  const resumo = () => {
    const por = {}; let glb = 0, tris = 0, malhas = 0;
    for (const h of handles) { por[h.modo] = (por[h.modo] || 0) + 1; if (h.modo === 'glb' && h.inst) { glb++; tris += h.inst.triangulos; malhas += h.inst.malhas; } }
    return { handles: handles.size, modos: por, glb, triangulosGLB: tris, malhasGLB: malhas, materiaisUnicos: materiais.size, ...metricas, orcamento: { ...cfg } };
  };
  return { carregar, precarregar, carregarRotinas, pronto: n => carregados.has(n), info: n => carregados.get(n) || null, instanciar, anexar, tick, definirCamera, garantirSentinela,
    estado, resumo, handles: () => [...handles], clipsRotina: () => [...clipsRotina.keys()], configuracao: cfg, recalcular: () => { sujo = true; } };
}

// instância compartilhada por funcionarios-3d.js e clientes-3d.js (mesmo cache de GLB, mesmo orçamento de LOD)
let padrao = null;
export function personagensGLBPadrao() { return padrao || (padrao = criarPersonagensGLB()); }
export function redefinirPersonagensGLBPadrao(lib = null) { padrao = lib; }

// ---- kit 14: personagens especiais. FIXOS e cosméticos; NÃO estão ligados a nenhum sistema de regras (ver relatório) ----
// Devolvem, depois de carregar, uma instância { raiz, tocar('idle'|'walk'), tocarRotina('manager_*'|'clean_*'), atualizar(dt) } ou null se o GLB falhar.
export async function criarSrLima3D(lib = personagensGLBPadrao()) { await Promise.all([lib.carregar('sr_lima_3d'), lib.carregarRotinas('especiais')]); return lib.instanciar('sr_lima_3d'); }
export async function criarFuncionariaLimpeza3D(lib = personagensGLBPadrao()) { await Promise.all([lib.carregar('funcionaria_limpeza'), lib.carregarRotinas('especiais')]); return lib.instanciar('funcionaria_limpeza'); }
