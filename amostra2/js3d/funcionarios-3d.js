// Lojas 1000 — M4.6/M4.7: REPRESENTAÇÃO visual provisória dos funcionários (bonecos de caixas, sem acabamento).
// Só desenha o que funcionarios-loja.js manda. Reconcilia por `contratadoId`: cria quem entrou, remove quem saiu,
// não recria os demais. Fica num subgrupo do pavimento, para acompanhar a transição de câmera (inflar/desinflar).
import * as THREE from './vendor/three.module.min.js';
import { BONECO_PROVISORIO as B } from '../dados/funcionarios-loja.js';
import { ALTURA_PAV } from './dados-loja-3d.js';
import { retanguloProjetado, avaliarToque } from './selecao-tela.js';
import { visualAndar } from './tiles-andar.js';
import { personagensGLBPadrao, modeloFuncionario } from './personagens-glb.js';

// 3.12a: `personagens` = carregador de GLB (kit 08); null desliga e mantém só o boneco de caixas. O bloco continua sendo o fallback (GLB falhou/distante/fora de tela).
export function criarFuncionarios3D({ grupos, alturaPav = ALTURA_PAV, personagens = personagensGLBPadrao() }) {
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
    const blocos = [];
    const { w, d, h } = B.corpo, c = B.cabeca;
    blocos.push(parte(w, h, d, ret.roupa, h / 2));
    blocos.push(parte(c, c, c, ret.pele, h + c / 2));
    blocos.push(parte(c + 0.02, B.cabelo.h, c + 0.02, ret.cabelo, h + c - B.cabelo.h / 2 + 0.01));
    blocos.push(parte(0.14, 0.06, 0.05, '#1b1b1b', h + c * 0.55)); blocos[3].position.z = c / 2 + 0.02; // marca da frente (para ver a direção)
    const marcador = parte(c + 0.06, B.marcador.altura, c + 0.06, B.marcador[o.especialidade] || '#888888', h + c + B.marcador.altura / 2 + 0.02);
    const yMarcador = marcador.position.y;
    g.userData = { contratadoId: o.contratadoId, personagemId: o.personagemId, especialidade: o.especialidade, dispose: () => { g.userData.glb?.soltar(); geos.forEach(x => x.dispose()); mats.forEach(x => x.dispose()); } };
    // GLB do kit 08: o bloco continua como filho direto (área de toque/seleção, fallback); no modo GLB só fica invisível (material.visible=false),
    // e o marcador de especialidade (indicador de jogo) sobe para cima da cabeça do modelo.
    const nome = personagens && modeloFuncionario(o);
    g.userData.modeloGLB = nome || null;
    if (nome) g.userData.glb = personagens.anexar(g, nome, { aoMudar: (modo, hd) => {
      const glb = modo === 'glb'; blocos.forEach(m => { m.material.visible = !glb; });
      // no GLB o marcador deixa de ser uma faixa larga (parecia um livro na cabeça): vira uma pedrinha flutuando acima dela
      marcador.position.y = glb ? hd.altura + B.marcador.altura * 0.6 + 0.16 : yMarcador;
      marcador.scale.set(glb ? 0.4 : 1, glb ? 1.3 : 1, glb ? 0.4 : 1); marcador.rotation.y = glb ? Math.PI / 4 : 0;
    } });
    return g;
  }
  // grupo do andar (e altura) onde o boneco aparece; quem sobe/desce a escada troca de grupo no meio do trajeto
  function posar(b, o, x, y, dx, dy) {
    const v = visualAndar(o, alturaPav);
    if (b.obj.parent !== sub[v.pav]) sub[v.pav].add(b.obj);
    b.obj.position.set(x, v.y, y); // grade (x, y) → mundo (x, z)
    if (!b.iniciado) { b.obj.rotation.y = Math.atan2(dx, dy); b.iniciado = true; }
  }
  function aplicar(ocupantes) {
    const ids = new Set(ocupantes.map(o => o.contratadoId));
    for (const [id, b] of bonecos) if (!ids.has(id)) { b.obj.parent && b.obj.parent.remove(b.obj); b.obj.userData.dispose(); bonecos.delete(id); }
    for (const o of ocupantes) {
      let b = bonecos.get(o.contratadoId);
      if (!b) { b = { obj: criarBoneco(o) }; bonecos.set(o.contratadoId, b); }
      posar(b, o, o.posicao.x, o.posicao.y, o.direcao.dx, o.direcao.dy);
    }
    gancho();
  }
  function gancho() { if (!personagens) return; for (const g of Object.values(sub)) if (g.children.length) personagens.garantirSentinela(g); personagens.tick(); }
  // M4.7: só pose (posição e direção) por quadro, sem recriar nada
  function atualizarPoses(poses) {
    for (const p of poses) {
      const b = bonecos.get(p.contratadoId); if (!b) continue;
      posar(b, p, p.x, p.y, p.dx, p.dy);
    }
    personagens?.tick();
  }
  // Área visual completa mais margem em pixels CSS, sem malha de colisão.
  function selecionarNoPonto(ndc,camera,ocupantes,viewport={}){
    const largura=viewport.largura || globalThis.innerWidth || 1;
    const altura=viewport.altura || globalThis.innerHeight || 1;
    camera.updateMatrixWorld();
    const x=(ndc.x+1)*largura/2,y=(1-ndc.y)*altura/2;
    let melhor=null;
    for(const o of ocupantes){
      const obj=bonecos.get(o.contratadoId)?.obj;if(!obj)continue;
      const r=retanguloProjetado(obj,camera,largura,altura,true);
      const toque=avaliarToque(r,x,y);if(!toque)continue;
      if(!melhor || toque.distancia<melhor.distancia ||
        (toque.distancia===melhor.distancia && toque.centro<melhor.centro) ||
        (toque.distancia===melhor.distancia && toque.centro===melhor.centro && r.profundidade<melhor.profundidade))
        melhor={id:o.contratadoId,...toque,profundidade:r.profundidade};
    }
    return melhor?.id ?? null;
  }
  // Etapa 2.9: balão curto (emoji) sobre o vendedor; null remove
  const texFala = new Map();
  function texturaFala(simbolo) {
    if (texFala.has(simbolo)) return texFala.get(simbolo);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const g = cv.getContext('2d'); g.font = '44px system-ui,"Apple Color Emoji","Segoe UI Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(simbolo, 32, 36);
    const t = new THREE.CanvasTexture(cv); texFala.set(simbolo, t); return t;
  }
  function balao(id, simbolo) {
    const obj = (bonecos.get(id) || {}).obj; if (!obj) return;
    let sp = obj.userData.fala;
    if (!simbolo) { if (sp) sp.visible = false; return; }
    if (!sp) {
      sp = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, depthWrite: false })); sp.position.y = 1.55; sp.scale.set(0.8, 0.8, 1); sp.renderOrder = 902;
      obj.add(sp); obj.userData.fala = sp;
    }
    sp.material.map = texturaFala(simbolo); sp.material.needsUpdate = true; sp.visible = true; sp.userData.simbolo = simbolo;
  }
  // [3.14 b5] caixa nas mãos durante a reposição (vem de o.transportando; some ao entregar)
  let geoCaixa = null, matCaixa = null;
  function carregar(id, ativo) {
    const obj = (bonecos.get(id) || {}).obj; if (!obj) return false;
    let c = obj.userData.caixaCarga;
    if (!ativo) { if (c) c.visible = false; return false; }
    if (!c) {
      geoCaixa ??= new THREE.BoxGeometry(0.34, 0.26, 0.3); matCaixa ??= new THREE.MeshLambertMaterial({ color: 0xc89a5a });
      c = new THREE.Mesh(geoCaixa, matCaixa); c.position.set(0, 0.78, 0.3); c.name = 'caixa-carga'; obj.add(c); obj.userData.caixaCarga = c;
    }
    c.visible = true; return true;
  }
  return { personagens, aplicar, atualizarPoses, balao, carregar, carregando: id => !!(bonecos.get(id)?.obj.userData.caixaCarga?.visible), falaDe: id => { const sp = (bonecos.get(id) || {}).obj?.userData.fala; return sp && sp.visible ? sp.userData.simbolo : null; }, selecionarNoPonto, quantidade: () => bonecos.size, ids: () => [...bonecos.keys()], objeto: id => (bonecos.get(id) || {}).obj || null,
    andarDe: id => { const g = (bonecos.get(id) || {}).obj; if (!g) return null; return Object.keys(sub).find(p => sub[p] === g.parent) || null; } };
}
