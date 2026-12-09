// Lojas 1000 — Estudo experimental 2: cena da loja completa (2 pavimentos)
// [ESTUDO EXPERIMENTAL] Monta a cena Three.js a partir de mapa-loja.js. Mesma técnica do cena.js
// do Estudo 1 (nenhuma geometria hardcoded por ângulo de câmera, só por posição/tamanho de grade),
// estendida para dois pavimentos empilhados verticalmente (offset ALTURA_PAV no andar de cima).
//
// Ajuste de 09/12/2026 (3) — zoom magnético + transição visual entre pavimentos (replicando o
// comportamento da câmera da Amostra 2, config.js DESCE_INI/DESCE_FIM): o andar de cima agora vive
// num THREE.Group próprio (`grupoSuperior`), não solto direto na `scene` — assim o controlador de
// zoom (zoom-magnetico.js) pode mover o grupo inteiro (ele "desce") e esmaecer a opacidade de tudo
// que está dentro dele com 2 linhas, sem precisar navegar mesh por mesh toda hora. Por isso todo
// material do andar de cima agora nasce com `transparent: true` (preço baixo de desempenho, troca
// só o blend mode) — sem isso, não dá pra animar a opacidade depois.

import * as THREE from './vendor/three.module.min.js';
import { MAPA, ALTURA_PAV, gerarMoveisProvisorios } from './mapa-loja.js';

const PALETA = {
  pisoTerreo: 0xece7dc,
  pisoSuperior: 0xe7e2d4,
  parede: 0xe2dccd,
  pilar: 0x8a8a8a,
  escada: 0x9aa0a6,
  fundo: 0xf4f1ea,
  tapete: 0xb33b3b,
};

export function criarCenaLoja() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETA.fundo);
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const sol = new THREE.DirectionalLight(0xffffff, 0.9);
  sol.position.set(10, 16, 6);
  scene.add(sol);

  const grupoTerreo = new THREE.Group();
  const grupoSuperior = new THREE.Group();
  scene.add(grupoTerreo, grupoSuperior);

  function caixa(grupo, x, y, w, h, altBase, altTopo, cor, opts = {}) {
    const geo = new THREE.BoxGeometry(w, altTopo - altBase, h);
    const mat = new THREE.MeshLambertMaterial({ color: cor, flatShading: true, transparent: true, opacity: opts.opacidade ?? 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x + w / 2, altBase + (altTopo - altBase) / 2, y + h / 2);
    grupo.add(mesh);
    return mesh;
  }

  function construirParedes(grupo, paredes, baseY) {
    const ESP = 0.15;
    const out = [];
    for (const parede of paredes) {
      let mesh;
      if (parede.eixo === 'x') {
        mesh = caixa(grupo, parede.x0, parede.y - ESP / 2, parede.x1 - parede.x0, ESP, baseY, baseY + parede.alt, PALETA.parede);
        mesh.userData.normalFora = new THREE.Vector3(0, 0, parede.normalForaZ);
        mesh.userData.centro = new THREE.Vector3((parede.x0 + parede.x1) / 2, baseY + parede.alt / 2, parede.y);
      } else {
        mesh = caixa(grupo, parede.x - ESP / 2, parede.y0, ESP, parede.y1 - parede.y0, baseY, baseY + parede.alt, PALETA.parede);
        mesh.userData.normalFora = new THREE.Vector3(parede.normalForaX, 0, 0);
        mesh.userData.centro = new THREE.Vector3(parede.x, baseY + parede.alt / 2, (parede.y0 + parede.y1) / 2);
      }
      mesh.userData.isParede = true;
      out.push(mesh);
    }
    return out;
  }

  // ---------- TÉRREO (y de mundo = 0) ----------
  const T = MAPA.terreo;
  const pisoTerreoMesh = caixa(grupoTerreo, T.piso.x, T.piso.y, T.piso.w, T.piso.h, -0.1, 0, PALETA.pisoTerreo);
  pisoTerreoMesh.userData.isPiso = true;
  caixa(grupoTerreo, T.tapete.x, T.tapete.y, T.tapete.w, T.tapete.h, 0, 0.02, PALETA.tapete);

  const objetosTerreo = [];
  // pilar (obstáculo fixo, não removível)
  const pilarMesh = caixa(grupoTerreo, T.pilar.x, T.pilar.y, T.pilar.w, T.pilar.h, 0, ALTURA_PAV, PALETA.pilar);
  objetosTerreo.push({ mesh: null, grade: { x: T.pilar.x, y: T.pilar.y, w: T.pilar.w, h: T.pilar.h } });

  // escada: degraus simplificados subindo de y=baseY (0) até y=topoY (ALTURA_PAV) — fica no grupo
  // do térreo (é sempre visível, não esmaece com a transição do andar de cima)
  const esc = T.escada;
  const nDegraus = esc.baseY - esc.topoY; // 8 degraus visuais entre as 9 linhas de grade
  for (let i = 0; i < nDegraus; i++) {
    const y0 = esc.topoY + i, y1 = y0 + 1;
    const altoDegraus = ALTURA_PAV * (esc.baseY - y0) / (esc.baseY - esc.topoY);
    caixa(grupoTerreo, esc.x, y0, esc.w, 1, 0, altoDegraus, PALETA.escada);
  }
  objetosTerreo.push({ mesh: null, grade: { x: esc.x, y: esc.topoY, w: esc.w, h: esc.baseY - esc.topoY } });

  const paredesTerreo = construirParedes(grupoTerreo, T.paredes, 0);

  // móveis provisórios do térreo (área útil, evitando escada/pilar/entrada)
  const moveisProvTerreo = gerarMoveisProvisorios(
    T.piso, esc, T.pilar,
    [T.entrada, T.tapete], 12345
  );
  for (const m of moveisProvTerreo) {
    const mesh = caixa(grupoTerreo, m.x, m.y, m.w, m.h, 0, m.alt, m.cor);
    objetosTerreo.push({ mesh, grade: { x: m.x, y: m.y, w: m.w, h: m.h } });
  }

  // ---------- SUPERIOR (y de mundo = ALTURA_PAV), tudo dentro de grupoSuperior ----------
  const S = MAPA.superior;
  const baseSup = ALTURA_PAV;
  // laje do andar de cima, com buraco no vão da escada (desenhada como 2 faixas em vez de 1 caixa
  // só, pra abrir o buraco sem precisar de geometria booleana)
  const vao = S.vao;
  if (vao.y > 0) caixa(grupoSuperior, S.piso.x, S.piso.y, S.piso.w, vao.y, baseSup - 0.1, baseSup, PALETA.pisoSuperior);
  const fimVao = vao.y + vao.h;
  if (fimVao < S.piso.h) caixa(grupoSuperior, S.piso.x, fimVao, S.piso.w, S.piso.h - fimVao, baseSup - 0.1, baseSup, PALETA.pisoSuperior);
  const fimVaoX = vao.x + vao.w;
  if (fimVaoX < S.piso.w) caixa(grupoSuperior, fimVaoX, vao.y, S.piso.w - fimVaoX, vao.h, baseSup - 0.1, baseSup, PALETA.pisoSuperior);

  const objetosSuperior = [];
  // estoque: só a caixa da porta marcada como área proibida (sem interior) — tratado via
  // areasProibidas no mapa-loja.js, não como objeto físico aqui

  // refeitório: móveis fixos (obstáculo, não removíveis nesta etapa)
  for (const m of S.refeitorioMoveis) {
    const mesh = caixa(grupoSuperior, m.x, m.y, m.w, m.h, baseSup, baseSup + m.alt, m.cor);
    objetosSuperior.push({ mesh, grade: { x: m.x, y: m.y, w: m.w, h: m.h } });
  }

  const paredesSuperior = construirParedes(grupoSuperior, S.paredes, baseSup);

  const moveisProvSuperior = gerarMoveisProvisorios(
    S.piso, null, null,
    [S.estoque, S.caixaPendente, S.refeitorio, S.vao], 54321
  );
  for (const m of moveisProvSuperior) {
    const mesh = caixa(grupoSuperior, m.x, m.y, m.w, m.h, baseSup, baseSup + m.alt, m.cor);
    objetosSuperior.push({ mesh, grade: { x: m.x, y: m.y, w: m.w, h: m.h } });
  }

  return {
    scene,
    grupoTerreo, grupoSuperior,
    ALTURA_PAV,
    pisos: {
      terreo: { nome: 'terreo', y: 0, piso: T.piso, areasProibidas: T.areasProibidas, objetos: objetosTerreo, paredes: paredesTerreo },
      superior: { nome: 'superior', y: baseSup, piso: S.piso, areasProibidas: S.areasProibidas, objetos: objetosSuperior, paredes: paredesSuperior },
    },
    todasParedes: [...paredesTerreo, ...paredesSuperior],
    paredesSuperior,
    moveisProvTerreo, moveisProvSuperior,
    // expostos para o esmaecimento/destaque do térreo durante a transição de zoom (replica
    // amostra2/js/camera.js: REF.tile e REF.pilarT), igual em espírito ao que já existia para o
    // andar de cima (grupoSuperior)
    pisoTerreoMesh, pilarMesh,
  };
}
