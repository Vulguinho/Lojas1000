// Lojas 1000 — Migração Three.js: cena da loja (dados reais da Amostra 2)
// [MIGRAÇÃO] Monta a geometria Three.js a partir de dados-loja-3d.js (que por sua vez lê direto de
// amostra2/js/mundo.js e config.js). Piso, pilar, escada, paredes (reconstrução não oficial, ver
// dados-loja-3d.js), estoque (marcador de porta, sem interior — mundo.js não define um), balcão
// e fila visual, refeitório com seus móveis fixos reais (não há geração de móveis de loja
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
import { criarKitsCena } from './kits-cena-glb.js';
import { integrarRefeitorio } from './kit10-refeitorio.js';
import { integrarOperacao } from './kit11-operacao.js';

const PALETA = {
  pisoTerreo: 0xece7dc,
  pisoSuperior: 0xe7e2d4,
  parede: 0xe2dccd,
  pilar: 0x8a8a8a,
  escada: 0x98a9b5,
  fundo: 0xf4f1ea,
  tapete: 0xb33b3b,
  estoque: 0xc9a86a,
  comercial: 0xbec5cd,
  balcao: 0x3f9d8f,      // [3.14] balcão de portáteis (cor da prateleira de portáteis)
  balcaoTampo: 0xe9eef0,
};

export function criarCenaLoja3D({ kits = criarKitsCena() } = {}) {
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
      mesh.userData.isParede = true; mesh.userData.parede = p; // [Kit 17] dados da parede (ids/normal) para as condensadoras externas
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
  // [3.14] D-673: sem pilastra; `pilarMesh` vira um objeto solto (fora da cena) para quem ainda ajusta a opacidade dele
  const pilarMesh = T.pilar ? caixa(grupoTerreo, T.pilar.x, T.pilar.y, T.pilar.w, T.pilar.h, 0, ALTURA_PAV, PALETA.pilar, { transparente: true })
    : new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.01), new THREE.MeshBasicMaterial({ transparent: true, visible: false }));
  // [3.14] balcão em U do departamento de portáteis (representação provisória: caixas simples, sem GLB)
  const balcaoMeshes = [];
  if (T.balcaoPortateis) for (const b of T.balcaoPortateis.partes) {
    const corpo = caixa(grupoTerreo, b.x, b.y, b.w, b.h, 0, 0.9, PALETA.balcao);
    const tampo = caixa(grupoTerreo, b.x - 0.04, b.y - 0.04, b.w + 0.08, b.h + 0.08, 0.9, 0.98, PALETA.balcaoTampo);
    corpo.userData.balcao = tampo.userData.balcao = T.balcaoPortateis.id; balcaoMeshes.push(corpo, tampo);
  }

  // Vidro e perfis inclinados na mesma prumada, dentro da largura da escada.
  function guardaCorpo(grupo, x, z, comprimento, altura, desnivel = 0) {
    const perfil = 0x486378;
    const barra = (y, h, largura, cor, vidro = false) => {
      const m = caixa(grupo, x - largura / 2, z, largura, comprimento,
        y - desnivel / 2, y + h - desnivel / 2, cor,
        vidro ? { transparente: true, opacidade: 0.38 } : {});
      if (vidro) m.material.depthWrite = false;
      if (desnivel) m.geometry.applyMatrix4(new THREE.Matrix4().makeShear(0, 0, 0, 0, 0, -desnivel / comprimento));
    };
    barra(altura + 0.08, 0.82, 0.045, 0x74dbed, true);
    barra(altura + 0.05, 0.055, 0.065, perfil);
    barra(altura + 0.9, 0.085, 0.1, perfil);
    barra(altura + 0.985, 0.025, 0.1, 0xcfe6ec);
    for (let i = 0; i <= comprimento; i++) {
      const y = altura - desnivel * i / comprimento;
      caixa(grupo, x - 0.035, z + i - 0.035, 0.07, 0.07, y - 0.04 - desnivel / comprimento, y + 0.94, perfil);
    }
  }

  const esc = T.escada;
  const espelho = ALTURA_PAV / esc.degraus;
  function degraus(grupo, x, z, quantidade, recorte = false) {
    for (let i = 0; i < quantidade; i++) {
      const topo = ALTURA_PAV - i * espelho;
      caixa(grupo, x, z + i, esc.w, 1, recorte ? topo - espelho : 0, topo - 0.08, PALETA.escada);
      caixa(grupo, x, z + i, esc.w, 1, topo - 0.08, topo, 0xe1e9eb);
    }
  }
  const lance = new THREE.Group();
  lance.name = 'escada';
  grupoTerreo.add(lance);
  degraus(lance, esc.x, esc.topoY, esc.degraus);
  for (const x of [esc.x + 0.06, esc.x + esc.w - 0.06])
    guardaCorpo(lance, x, esc.topoY, esc.degraus, ALTURA_PAV + espelho, ALTURA_PAV);

  const paredesTerreo = construirParedes(grupoTerreo, T.paredes, 0);

  // [MIGRAÇÃO ETAPA 4] obstáculos fixos do térreo para a construção/navegação (não removíveis):
  // pilar e a área da escada (rampa inteira, do topo à base).
  const objetosTerreo = [
    ...(T.pilar ? [{ mesh: pilarMesh, grade: { x: T.pilar.x, y: T.pilar.y, w: T.pilar.w, h: T.pilar.h } }] : []),
    ...(T.balcaoPortateis?.partes ?? []).map((b, i) => ({ mesh: balcaoMeshes[i * 2] ?? null, grade: { x: b.x, y: b.y, w: b.w, h: b.h } })), // [3.14]
    { mesh: null, grade: { x: esc.x, y: esc.topoY, w: esc.w, h: esc.baseY - esc.topoY } },
  ];

  // ---------- SUPERIOR (y de mundo = ALTURA_PAV) ----------
  const S = dados.superior;
  const baseSup = ALTURA_PAV;
  const vao = S.vao;
  // Vista dos últimos degraus pelo recorte da laje, no referencial superior.
  const abertura = new THREE.Group();
  abertura.name = 'vao-escada';
  grupoSuperior.add(abertura);
  degraus(abertura, vao.x, vao.y, vao.h, true);
  guardaCorpo(abertura, vao.x + vao.w - 0.06, vao.y, vao.h, baseSup);
  guardaCorpo(abertura, vao.x + 0.06, vao.y, vao.h, baseSup + espelho / 2, vao.h * espelho);
  const frente = new THREE.Group();
  frente.name = 'vidro-frontal';
  frente.position.set(vao.x + vao.w, 0, S.piso.h - 0.05);
  frente.rotation.y = Math.PI / 2;
  grupoSuperior.add(frente);
  guardaCorpo(frente, 0, 0, S.piso.w - vao.w, baseSup);

  // Lajes adjacentes, sem sobreposição nem desnível.
  function laje({ x, y, w, h }, cor) {
    const m = caixa(grupoSuperior, x, y, w, h, baseSup - 0.1, baseSup, cor, { transparente: true, azulejo: true });
    (lajesSup ||= []).push(m); retLajes.push({ x, y, w, h });
    lajeRef ||= m; // referência do fade do pavimento superior (3d.html aplica a opacidade a todas as lajes)
    return m;
  }
  let lajeRef = null, lajesSup = null; const retLajes = [];
  laje(S.refeitorio, 0xb4d3c3);
  laje({ x: 0, y: 0, w: S.piso.w, h: S.comercial.y }, PALETA.pisoSuperior);
  laje({ x: 0, y: S.comercial.y, w: vao.w, h: vao.y - S.comercial.y }, PALETA.pisoSuperior);
  laje(S.comercial, PALETA.comercial);

  const setor = new THREE.Group();
  setor.name = 'caixas';
  grupoSuperior.add(setor);
  const metal = 0x36495a, tampo = 0xd8e5e8;
  const bloco = (x, y, w, h, baixo, alto, cor) =>
    caixa(setor, x, y, w, h, baseSup + baixo, baseSup + alto, cor);
  const b = S.balcao;
  // [3.12b ART-D, kit 11] desenho atual dos 4 postos (balcão + terminais) guardado para fallback; os GLBs ocultam estas peças só quando entram.
  const postosOrig = [], balcao12 = [];
  const fis = m => { m.userData.caixaFisico = true; return m; };
  postosOrig.push(fis(bloco(b.x, b.y, b.w, b.h, 0, 0.83, 0x237880)), fis(bloco(b.x, b.y, b.w, b.h, 0.83, 0.94, tampo)));
  for (let x = b.x; x < b.x + b.w - 1; x++) {
    postosOrig.push(
      fis(bloco(x + 0.23, 3.25, 0.54, 0.4, 0.94, 1.06, metal)),
      fis(bloco(x + 0.27, 3.5, 0.46, 0.08, 1.06, 1.39, metal)),
      fis(bloco(x + 0.31, 3.49, 0.38, 0.02, 1.1, 1.35, 0x75d3dc)));
  }
  // o 5º espaço (registradora administrativa) segue no desenho atual: quando o balcão antigo some, este trecho de 1 tile o substitui
  const xAdm = b.x + b.w - 1;
  balcao12.push(fis(bloco(xAdm, b.y, 1, b.h, 0, 0.83, 0x237880)), fis(bloco(xAdm, b.y, 1, b.h, 0.83, 0.94, tampo)));
  balcao12.forEach(m => { m.visible = false; });
  // Quinto espaço visual: registradora administrativa, sem operadora/posto.
  const registradora=new THREE.Group();
  registradora.name='registradora-administrativa';setor.add(registradora);
  const administrativo=(x,y,w,h,baixo,alto,cor)=>{
    const m=caixa(registradora,x,y,w,h,baseSup+baixo,baseSup+alto,cor);
    m.userData.caixaFisico=true;m.userData.registradoraAdministrativa=true;return m;
  };
  administrativo(12.07,3.08,.86,.82,.94,1.22,0xfafafa);
  administrativo(12.19,3.20,.62,.25,1.22,1.85,0xffffff);
  administrativo(12.25,3.46,.50,.035,1.35,1.72,0x526875);
  administrativo(12.20,3.57,.60,.23,1.22,1.27,0xdce2e5);
  administrativo(12.12,3.88,.76,.035,1.02,1.06,0x9ca8ad);
  // Fechamento dentro da reserva do caixa. A parede do prédio fecha a direita.
  function painel(x, y, w, h) {
    bloco(x, y, w, h, 0, 1.13, 0x237880);
    bloco(x, y, w, h, 1.13, 1.23, tampo);
  }
  painel(7, 3, 1, 1);
  painel(13, 3, 1, 1);
  painel(7, 0, .15, 1);
  painel(7, 2, .15, 1);
  painel(13.85, 0, .15, 3);
  // Portinhola lateral cenográfica, com moldura e puxador.
  bloco(7.04, 1, .08, 1, .06, 1.13, metal);
  bloco(7.02, 1.06, .12, .88, .14, 1.04, 0x45949b);
  bloco(7, 1.73, .16, .11, .74, .86, tampo);

  // Mesa, impressora com bandeja de papel e equipamentos de valores.
  bloco(8.1, 0.15, 2.9, 0.8, 0, 0.73, 0x926342);
  bloco(8.1, 0.15, 2.9, 0.8, 0.73, 0.84, 0xe4b57e);
  bloco(10.27, 0.24, 0.7, 0.6, 0.84, 1.24, metal);
  bloco(10.37, 0.49, 0.5, 0.42, 1.24, 1.28, 0xffffff);
  for (const x of [11, 12]) {
    bloco(x, 0.1, 0.9, 0.84, 0, 1.3, metal);
    bloco(x + 0.1, 0.94, 0.7, 0.04, 0.15, 0.85, 0x81959e);
    bloco(x + 0.2, 0.94, 0.5, 0.04, 1, 1.12, 0x83d4ba);
  }

  // Bordas da fila, abertas no desembarque e no balcão.
  const [lateral, curva, final] = S.fila;
  function delimitador(x, y, dx, dy) {
    bloco(x - .025, y - .025, dx + .05, dy + .05, .42, .51, 0x9a4336);
    const n = Math.ceil((dx + dy) / 2);
    for (let i = 0; i <= n; i++)
      bloco(x + dx * i / n - .045, y + dy * i / n - .045, .09, .09, 0, .54, metal);
  }
  const filaIni = setor.children.length, filaRuns = [];
  for (const lado of [0.06, 0.94]) {
    const y = curva.y + lado;
    delimitador(lateral.x + lado, y, 0, lateral.y + lateral.h - y - .1);
    delimitador(lateral.x + lado, y, final.x - lateral.x, 0);
    delimitador(final.x + lado, final.y, 0, y - final.y);
    filaRuns.push({ x: lateral.x + lado, y, dx: 0, dy: lateral.y + lateral.h - y - .1 }, { x: lateral.x + lado, y, dx: final.x - lateral.x, dy: 0 }, { x: final.x + lado, y: final.y, dx: 0, dy: y - final.y });
  }
  const filaOrig = setor.children.slice(filaIni);
  // Volume fechado, sem interior jogável. A porta termina antes da passagem y=3.
  const e = S.estoque;
  caixa(grupoSuperior, e.x + .08, e.y + .08, e.w - .16, e.h - .16, baseSup, baseSup + 2, PALETA.estoque);
  caixa(grupoSuperior, e.x, e.y, e.w, e.h, baseSup + 2, baseSup + 2.1, 0xe6d2ab);
  const portaEstoqueOrig = [
    caixa(grupoSuperior, e.porta.x, e.porta.y + .92, 1, .06, baseSup, baseSup + 1.72, metal),
    caixa(grupoSuperior, e.porta.x + .12, e.porta.y + .98, .76, .02, baseSup + 1, baseSup + 1.55, 0x9bc6d1),
    caixa(grupoSuperior, e.porta.x + .8, e.porta.y + .98, .08, .02, baseSup + .65, baseSup + .85, tampo)];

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
  const objetosSuperior = [], refeMoveis = [];
  for (const m of S.refeitorioMoveis) {
    const cor = CORES_MOVEL[m.t] ?? 0x999999;
    const alt = ALT_MOVEL[m.t] ?? 1.0;
    const mesh = caixa(grupoSuperior, m.x, m.y, m.w, m.h, baseSup, baseSup + alt, cor, { transparente: true });
    objetosSuperior.push({ mesh, grade: { x: m.x, y: m.y, w: m.w, h: m.h } });
    refeMoveis.push({ t: m.t, x: m.x, y: m.y, w: m.w, h: m.h, costas: m.costas, mesh });
  }
  // [3.12b ART-D, kit 10] GLBs do refeitório sobre as mesmas pegadas; a caixa antiga segue como fallback (visible=false só quando o GLB entra).
  const refeitorioKit = integrarRefeitorio({ kits, pai: grupoSuperior, baseY: baseSup, moveis: refeMoveis, R: S.refeitorio, altMovel: ALT_MOVEL });

  // A folha corre pelo lado interno da parede, sem ocupar o corredor.
  const porta = new THREE.Group();
  porta.name = 'porta-refeitorio';
  const entrada = S.refeitorio.porta;
  porta.position.set(S.refeitorio.x + S.refeitorio.w, baseSup, entrada.y);
  grupoSuperior.add(porta);
  caixa(porta, -.15, 0, .065, 1, 0, 1.95, 0x247d80);
  caixa(porta, -.16, .13, .085, .74, .94, 1.73, 0xb2e0e5);
  caixa(porta, -.19, .83, .15, .055, .55, .88, metal);
  let manterAberta = 0;
  function atualizarPorta(dt, equipe) {
    const cruzando = equipe.some(o => o.funcao === 'vendedor' && o.pavimento === 'superior' &&
      o.proximo?.y === entrada.y && o.tile.y === entrada.y &&
      Math.min(o.tile.x, o.proximo.x) === entrada.x && o.tile.x !== o.proximo.x);
    manterAberta = cruzando ? .25 : Math.max(0, manterAberta - dt);
    const alvo = entrada.y - (manterAberta > 0 ? 1 : 0);
    porta.position.z += THREE.MathUtils.clamp(alvo - porta.position.z, -dt * 8, dt * 4);
  }

  const paredesSuperior = construirParedes(grupoSuperior, S.paredes, baseSup);

  // [3.12b ART-D, kit 11] postos de caixa, escada modular, parapeito de vidro, organizador de fila e porta do estoque. Nada muda em posição, fila,
  // portas, escada ou colisão; o desenho antigo fica oculto só quando o GLB correspondente entra (fallback).
  const operacaoKit = integrarOperacao({ kits, grupoTerreo, grupoSuperior, baseSup, dados, esc, S, ALTURA_PAV, lance, abertura, frente,
    origem: { postos: postosOrig, balcao12, fila: filaOrig, filaRuns, portaEstoque: portaEstoqueOrig } });

  // fade por pavimento dos GLBs de cena: acompanha a opacidade que o 3d.html já aplica à laje superior e ao piso do térreo
  kits.vincularFade(scene, { superior: lajeRef, terreo: pisoTerreoMesh });

  return {
    kitsGLB: kits, refeitorioKit, operacaoKit,
    scene, dados, grupoTerreo, grupoSuperior, atualizarPorta,
    todasParedes: [...paredesTerreo, ...paredesSuperior],
    paredesTerreo,
    // [Kit 17] retângulos de piso (células que recebem o GLB branco/cinza), caixas antigas (fallback) e ambientes vizinhos
    retangulosPiso: { terreo: [{ x: T.piso.x, y: T.piso.y, w: T.piso.w, h: T.piso.h }], superior: retLajes },
    caixasPisoAntigas: { terreo: [pisoTerreoMesh], superior: lajesSup },
    ambientesVizinhos: { terreo: [], superior: [{ x: S.refeitorio.x, y: S.refeitorio.y, w: S.refeitorio.w, h: S.refeitorio.h }] },
    paredesSuperior,
    // expostos para o esmaecimento/destaque do térreo durante a transição de zoom (replica
    // amostra2/js/camera.js: REF.tile e REF.pilarT, igual em espírito ao Estudo 3D aprovado).
    pisoTerreoMesh, pilarMesh,
    // [MIGRAÇÃO ETAPA 4] estrutura que construcao.js/navegacao.js esperam: nome, altura (y) do
    // pavimento (a do térreo nunca muda; a do superior é atualizada ao vivo pela transição visual,
    // em amostra2/3d.html — mesma correção já aprovada no Estudo 3D para o raio de construção
    // acompanhar a elevação do inflar/desinflar), piso, áreas proibidas e obstáculos fixos reais.
    pisos: {
      terreo: { nome: 'terreo', reservasConstrucao: [{ x: esc.x, y: esc.baseY, w: esc.w, h: 1 }], y: 0, piso: T.piso, areasProibidas: T.areasProibidas, objetos: objetosTerreo },
      superior: { nome: 'superior', reservasConstrucao: S.reservasConstrucao, y: baseSup, piso: S.piso, areasProibidas: S.areasProibidas, areasLiberadasVendedor: S.areasLiberadasVendedor, objetos: objetosSuperior },
    },
  };
}
