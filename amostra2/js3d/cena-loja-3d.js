// Lojas 1000 — Migração Three.js: cena da loja (dados reais da Amostra 2)
// [MIGRAÇÃO] Monta a geometria Three.js a partir de dados-loja-3d.js (que por sua vez lê direto de
// amostra2/js/mundo.js e config.js). Piso, pilar, escada, paredes (reconstrução não oficial, ver
// dados-loja-3d.js), estoque (marcador de porta, sem interior — mundo.js não define um), faixa
// reservada do caixa, refeitório com seus móveis fixos reais (não há geração de móveis de loja
// provisórios aqui — isso é M3/Etapa 4, fora de escopo). Mesma técnica de construção (caixas via
// THREE.BoxGeometry) já usada e aprovada no Estudo 3D experimental, reescrita aqui de forma
// independente para manter amostra2/js3d/ autocontido.
//
// [MIGRAÇÃO ETAPA 2] Acrescenta o que a transição de câmera (zoom magnético + inflar/desinflar +
// fade do andar superior) precisa animar em tempo real: paredes com userData.isParede/normalFora/
// centro (para a opacidade dinâmica por ângulo de câmera, D-462), grupoTerreo/grupoSuperior
// expostos para escala/posição (inflar/desinflar), a lista de paredes do andar de cima (para
// aplicar o fade acelerado só nelas) e o piso/pilar do térreo (para o "destaque alternado" já
// aprovado). Por isso os materiais do andar de cima agora nascem sempre com transparent:true —
// sem isso não dá pra animar a opacidade depois (réplica do mesmo comentário em cena-loja.js do
// Estudo 3D).

import * as THREE from './vendor/three.module.min.js';
import { lerDadosLoja, ALTURA_PAV } from './dados-loja-3d.js';

const PALETA = {
  pisoTerreo: 0xece7dc,
  pisoSuperior: 0xe7e2d4,
  parede: 0xe2dccd,
  pilar: 0x8a8a8a,
  escada: 0x9aa0a6,
  fundo: 0xf4f1ea,
  tapete: 0xb33b3b,
  estoque: 0xc9a86a,
  caixaPendente: 0x6ea8ae,
};

export function criarCenaLoja3D() {
  const dados = lerDadosLoja();
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(PALETA.fundo);
  scene.add(new THREE.AmbientLight(0xffffff, 0.65));
  const sol = new THREE.DirectionalLight(0xffffff, 0.9);
  sol.position.set(10, 16, 6);
  scene.add(sol);

  const grupoTerreo = new THREE.Group();
  const grupoSuperior = new THREE.Group();
  scene.add(grupoTerreo, grupoSuperior);

  // [AJUSTE VISUAL] azulejo de piso: 1 tile da grade = 1 azulejo, rejunte discreto. Só muda o
  // material/UV do piso; nenhuma coordenada, colisão ou lógica depende disso.
  let texAzulejo = null;
  function texturaAzulejo() {
    if (texAzulejo) return texAzulejo;
    const N = 128, c = document.createElement('canvas');
    c.width = c.height = N;
    const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, N, N);
    g.strokeStyle = '#d9d5c9'; g.lineWidth = 3; // ~1,5px de cada lado => rejunte de ~3px entre azulejos
    g.strokeRect(0, 0, N, N);
    texAzulejo = new THREE.CanvasTexture(c);
    texAzulejo.wrapS = texAzulejo.wrapT = THREE.RepeatWrapping;
    texAzulejo.colorSpace = THREE.SRGBColorSpace;
    texAzulejo.anisotropy = 8;
    return texAzulejo;
  }
  function aplicarAzulejo(geo, w, h) {
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      if (i >= 8 && i < 12) uv.setXY(i, uv.getX(i) * w, uv.getY(i) * h); // face de cima: 1 unidade UV = 1 tile
      else uv.setXY(i, 0.5, 0.5);                                         // laterais: cor lisa do azulejo
    }
    uv.needsUpdate = true;
  }

  function caixa(grupo, x, y, w, h, altBase, altTopo, cor, opts = {}) {
    const geo = new THREE.BoxGeometry(w, altTopo - altBase, h);
    if (opts.azulejo) aplicarAzulejo(geo, w, h);
    const opacidade = opts.opacidade ?? 1;
    const forcarTransparente = opts.transparente ?? (opacidade < 1);
    const mat = new THREE.MeshLambertMaterial({ color: cor, flatShading: true, transparent: forcarTransparente, opacity: opacidade, map: opts.azulejo ? texturaAzulejo() : null });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x + w / 2, altBase + (altTopo - altBase) / 2, y + h / 2);
    grupo.add(mesh);
    return mesh;
  }

  function construirParedes(grupo, paredes, baseY) {
    const ESP = 0.15;
    const out = [];
    for (const p of paredes) {
      let mesh;
      if (p.eixo === 'x') {
        mesh = caixa(grupo, p.x0, p.y - ESP / 2, p.x1 - p.x0, ESP, baseY, baseY + p.alt, PALETA.parede, { transparente: true });
        mesh.userData.normalFora = new THREE.Vector3(0, 0, p.normalForaZ);
        mesh.userData.centro = new THREE.Vector3((p.x0 + p.x1) / 2, baseY + p.alt / 2, p.y);
      } else {
        mesh = caixa(grupo, p.x - ESP / 2, p.y0, ESP, p.y1 - p.y0, baseY, baseY + p.alt, PALETA.parede, { transparente: true });
        mesh.userData.normalFora = new THREE.Vector3(p.normalForaX, 0, 0);
        mesh.userData.centro = new THREE.Vector3(p.x, baseY + p.alt / 2, (p.y0 + p.y1) / 2);
      }
      mesh.userData.isParede = true;
      // parede translúcida não grava profundidade: senão apaga o piso/móveis que ficam atrás dela (manchas brancas)
      mesh.material.depthWrite = false;
      out.push(mesh);
    }
    return out;
  }

  // ---------- TÉRREO (y de mundo = 0) ----------
  const T = dados.terreo;
  // piso e pilar nascem transparentes: o "destaque alternado" aprovado (réplica de amostra2/js/
  // camera.js: REF.tile e REF.pilarT) anima a opacidade dos dois em tempo real.
  const pisoTerreoMesh = caixa(grupoTerreo, T.piso.x, T.piso.y, T.piso.w, T.piso.h, -0.1, 0, PALETA.pisoTerreo, { transparente: true, azulejo: true });
  caixa(grupoTerreo, T.tapete.x, T.tapete.y, T.tapete.w, T.tapete.h, 0, 0.02, PALETA.tapete);
  const pilarMesh = caixa(grupoTerreo, T.pilar.x, T.pilar.y, T.pilar.w, T.pilar.h, 0, ALTURA_PAV, PALETA.pilar, { transparente: true });

  // escada: degraus subindo de baseY (térreo) até topoY (chegada no andar de cima)
  const esc = T.escada;
  const nDegraus = esc.degraus;
  for (let i = 0; i < nDegraus - 1; i++) {
    const y0 = esc.y + i, y1 = y0 + 1;
    const altoDegraus = ALTURA_PAV * (i + 1) / (nDegraus - 1);
    caixa(grupoTerreo, esc.x, y0, esc.w, 1, 0, Math.min(altoDegraus, ALTURA_PAV), PALETA.escada);
  }

  const paredesTerreo = construirParedes(grupoTerreo, T.paredes, 0);

  // [MIGRAÇÃO ETAPA 4] obstáculos fixos do térreo para a construção/navegação (não removíveis):
  // pilar e a área da escada (rampa inteira, do topo à base).
  const objetosTerreo = [
    { mesh: pilarMesh, grade: { x: T.pilar.x, y: T.pilar.y, w: T.pilar.w, h: T.pilar.h } },
    { mesh: null, grade: { x: esc.x, y: esc.topoY, w: esc.w, h: esc.baseY - esc.topoY } },
  ];

  // ---------- SUPERIOR (y de mundo = ALTURA_PAV) ----------
  const S = dados.superior;
  const baseSup = ALTURA_PAV;
  const vao = S.vao;
  // laje com buraco no vão da escada (duas faixas, sem geometria booleana). Todo o andar de cima
  // (laje incluída) nasce com transparent:true — a transição de câmera anima a opacidade de tudo
  // que não é parede (ver atualizarTransicaoPavimentos em amostra2/3d.html).
  if (vao.y > S.piso.y) caixa(grupoSuperior, S.piso.x, S.piso.y, S.piso.w, vao.y - S.piso.y, baseSup - 0.1, baseSup, PALETA.pisoSuperior, { transparente: true, azulejo: true });
  const fimVaoY = vao.y + vao.h;
  if (fimVaoY < S.piso.y + S.piso.h) caixa(grupoSuperior, S.piso.x, fimVaoY, S.piso.w, (S.piso.y + S.piso.h) - fimVaoY, baseSup - 0.1, baseSup, PALETA.pisoSuperior, { transparente: true, azulejo: true });
  const fimVaoX = vao.x + vao.w;
  if (fimVaoX < S.piso.x + S.piso.w) caixa(grupoSuperior, fimVaoX, vao.y, (S.piso.x + S.piso.w) - fimVaoX, vao.h, baseSup - 0.1, baseSup, PALETA.pisoSuperior, { transparente: true, azulejo: true });

  // marcador da faixa reservada do caixa (D-348 × D-360 ainda pendente — sem balcão desenhado)
  caixa(grupoSuperior, S.caixaPendente.x, S.caixaPendente.y, S.caixaPendente.w, S.caixaPendente.h, baseSup, baseSup + 0.03, PALETA.caixaPendente, { opacidade: 0.5, transparente: true });

  // estoque: só o contorno do piso (marcador), sem interior — mundo.js não define um [GDD D-317]
  caixa(grupoSuperior, S.estoque.x, S.estoque.y, S.estoque.w, S.estoque.h, baseSup, baseSup + 0.03, PALETA.estoque, { opacidade: 0.5, transparente: true });

  // refeitório: móveis fixos reais (de mundo.js: pia, bebedouro, armários, micro-ondas,
  // geladeira, mesa, 4 cadeiras — sem cor/altura em mundo.js, usamos valores de apresentação
  // iguais aos já aprovados no Estudo 3D, por tipo de móvel)
  const CORES_MOVEL = {
    pia: 0x9aa0a6, bebedouro: 0x7f8c8d, armario: 0xb07d4f, micro: 0x5b6672,
    geladeira: 0xe8e8e8, mesa: 0x8b5a2b, cadeira: 0xc0392b,
  };
  const ALT_MOVEL = {
    pia: 0.9, bebedouro: 1.1, armario: 1.8, micro: 1.0, geladeira: 1.8, mesa: 0.9, cadeira: 0.8,
  };
  // [MIGRAÇÃO ETAPA 4] obstáculos fixos do andar de cima: os móveis reais do refeitório (mundo.js:
  // refeMoveis) — não removíveis, igual ao térreo.
  const objetosSuperior = [];
  for (const m of S.refeitorioMoveis) {
    const cor = CORES_MOVEL[m.t] ?? 0x999999;
    const alt = ALT_MOVEL[m.t] ?? 1.0;
    const mesh = caixa(grupoSuperior, m.x, m.y, m.w, m.h, baseSup, baseSup + alt, cor, { transparente: true });
    objetosSuperior.push({ mesh, grade: { x: m.x, y: m.y, w: m.w, h: m.h } });
  }

  const paredesSuperior = construirParedes(grupoSuperior, S.paredes, baseSup);

  return {
    scene, dados, grupoTerreo, grupoSuperior,
    todasParedes: [...paredesTerreo, ...paredesSuperior],
    paredesSuperior,
    // expostos para o esmaecimento/destaque do térreo durante a transição de zoom (replica
    // amostra2/js/camera.js: REF.tile e REF.pilarT, igual em espírito ao Estudo 3D aprovado).
    pisoTerreoMesh, pilarMesh,
    // [MIGRAÇÃO ETAPA 4] estrutura que construcao.js/navegacao.js esperam: nome, altura (y) do
    // pavimento (a do térreo nunca muda; a do superior é atualizada ao vivo pela transição visual,
    // em amostra2/3d.html — mesma correção já aprovada no Estudo 3D para o raio de construção
    // acompanhar a elevação do inflar/desinflar), piso, áreas proibidas e obstáculos fixos reais.
    pisos: {
      terreo: { nome: 'terreo', y: 0, piso: T.piso, areasProibidas: T.areasProibidas, objetos: objetosTerreo },
      superior: { nome: 'superior', y: baseSup, piso: S.piso, areasProibidas: S.areasProibidas, objetos: objetosSuperior },
    },
  };
}
