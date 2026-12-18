// Lojas 1000 — M5.1: REPRESENTAÇÃO visual provisória dos clientes: boneco de caixas + balão "?" com anel de paciência.
// Anel: canvas pequeno por cliente, redesenhado só quando muda de degrau (leve no celular). Na última tentativa só o "?" treme.
import * as THREE from './vendor/three.module.min.js';
import { TIPOS_CLIENTE, CLIENTES } from '../dados/clientes.js';
import { visualAndar } from './tiles-andar.js';
import { criarInteracaoCaixa } from './interacao-caixa.js';
import { ALTURA_PAV } from './dados-loja-3d.js';
import { personagensGLBPadrao, modeloCliente } from './personagens-glb.js';

export function criarClientes3D({ grupos, objetoVendedor = () => null, atendimentosCaixa = () => [], alturaPav = ALTURA_PAV, cores = CLIENTES.coresPaciencia, escalaCrianca = 0.68, sortearVisual = Math.random, personagens = personagensGLBPadrao() }) {
  // 3.12a: `personagens` = carregador de GLB (kit 08); null desliga. O bloco continua sendo o fallback e a área de toque; a escolha do modelo é por hash do id (não consome sorteio).
  // um subgrupo por pavimento: acompanha a transição de câmera e a ocultação do andar (o boneco herda do grupo)
  const sub = {};
  for (const [pav, g] of Object.entries(grupos)) { sub[pav] = new THREE.Group(); sub[pav].name = 'clientes'; g.add(sub[pav]); }
  const bonecos = new Map();
  const bonecosAc = new Map(); // 3.8: acompanhantes (só visual; não são compradores)
  const falantes = new WeakMap(); // fala → id de quem fala (sorteado uma vez por fala; não altera a quantidade de balões)
  const interacaoCaixa = criarInteracaoCaixa();
  const texInterrog = {};
  function interrogTex(urgente) {
    const ch = urgente ? 'u' : 'n'; if (texInterrog[ch]) return texInterrog[ch];
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d');
    g.fillStyle = urgente ? '#ff1a1a' : '#fff'; g.beginPath(); g.arc(32, 32, 21, 0, Math.PI * 2); g.fill();
    g.fillStyle = urgente ? '#fff' : '#1b1b1b'; g.font = 'bold 34px system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 32, 34);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return (texInterrog[ch] = t);
  }
  const corDe = f => cores.find(c => f >= c.min) || cores[cores.length - 1];
  function desenharAnel(b, fracao) {
    const d = b.userData, passo = Math.ceil(fracao * 40), cor = corDe(fracao);
    if (d.passo === passo && d.cor === cor.cor) return;
    d.passo = passo; d.cor = cor.cor;
    const g = d.ctx; g.clearRect(0, 0, 64, 64);
    g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.arc(32, 32, 27, 0, Math.PI * 2); g.stroke();
    if (passo > 0) { g.strokeStyle = cor.cor; g.beginPath(); g.arc(32, 32, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * passo / 40); g.stroke(); }
    d.texAnel.needsUpdate = true;
  }
  const texturas = new Map();
  function texturaFala(simbolo) {
    if (texturas.has(simbolo)) return texturas.get(simbolo);
    const cv = document.createElement('canvas');
    cv.width = cv.height = 128;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.strokeStyle = '#283449';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(6, 5, 116, 101, 32);
    ctx.stroke();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(49, 103); ctx.lineTo(64, 124); ctx.lineTo(79, 103);
    ctx.stroke(); ctx.fill();
    ctx.fillStyle = '#283449';
    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(simbolo, 64, 57);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    texturas.set(simbolo, tex);
    return tex;
  }
  function escolherFalante(b, o, fala, membros) {
    if (!fala || fala.vendedor || fala.operadora || !membros.length) return b;
    let id = falantes.get(fala);
    if (id === undefined) {
      const d = b.userData, cont = d.falasPorMembro ??= new Map();
      const lider = [o.clienteId, b], viaveis = [lider, ...membros.map(m => [m.clienteId, m.boneco])];
      const min = Math.min(...viaveis.map(([k]) => cont.get(k) || 0));
      const menos = viaveis.filter(([k]) => (cont.get(k) || 0) === min);
      id = menos[Math.floor(sortearVisual() * menos.length)][0];
      cont.set(id, (cont.get(id) || 0) + 1); falantes.set(fala, id);
    }
    if (id === o.clienteId) return b;
    return membros.find(m => m.clienteId === id)?.boneco || b; // falante já saiu/ficou longe: o comprador fala
  }
  function conversa(b, o, acompanhando, falaCaixa, membros = []) {
    const d = b.userData;
    const fala = falaCaixa || o.rotina.falaAbordagem || (o.estadoCliente === 'sendo_atendido' && o.rotina.negociacao?.fala);
    const simbolo = (o.rotina.encerramento?.reacao==='triste'?'😞':null) || fala?.simbolo || (o.estadoCliente === 'resultado' && o.rotina.resultado.emoji);
    const alvo = fala?.operadora ? objetoVendedor(fala.operadoraId) : fala?.vendedor ? objetoVendedor(o.rotina.vendedorId) : (o.estadoCliente === 'sendo_atendido' && fala === o.rotina.negociacao?.fala ? escolherFalante(b, o, fala, membros) : b);
    if (!simbolo || !alvo) {
      d.fala?.removeFromParent();
      return;
    }
    const map = texturaFala(simbolo);
    if (!d.fala) {
      d.fala = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false, depthWrite: false }));
      d.fala.position.y = 1.88;
      d.fala.renderOrder = 902;
    }
    const tamanho = 1.2 * (acompanhando ? 0.65 : 0.83) / (alvo.scale?.x || 1);
    d.fala.scale.set(tamanho, tamanho, 1);
    d.fala.userData.simbolo=simbolo;
    d.fala.userData.interacaoCaixa=!!falaCaixa;
    d.fala.material.map = map;
    if (d.fala.parent !== alvo) alvo.add(d.fala);
  }
  function criar(o) {
    const g = new THREE.Group(), geos = [], mats = [];
    const cor = o.cor || (TIPOS_CLIENTE[o.tipo] || {}).cor || '#888';
    if (o.crianca) g.scale.setScalar(escalaCrianca);
    const parte = (w, h, d, c, y) => { const geo = new THREE.BoxGeometry(w, h, d), mat = new THREE.MeshLambertMaterial({ color: c, flatShading: true }); const m = new THREE.Mesh(geo, mat); m.position.y = y; g.add(m); geos.push(geo); mats.push(mat); return m; };
    const blocos = [parte(0.46, 0.7, 0.3, cor, 0.35), parte(0.32, 0.32, 0.32, '#e8c9a8', 0.86), parte(0.12, 0.05, 0.05, '#1b1b1b', 0.88)];
    blocos[2].position.z = 0.17; // frente
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const texAnel = new THREE.CanvasTexture(cv); texAnel.colorSpace = THREE.SRGBColorSpace;
    const anel = new THREE.Sprite(new THREE.SpriteMaterial({ map: texAnel, transparent: true, depthTest: false }));
    anel.scale.set(0.72, 0.72, 1); anel.position.y = 1.5; anel.renderOrder = 900;
    const interrog = new THREE.Sprite(new THREE.SpriteMaterial({ map: interrogTex(false), transparent: true, depthTest: false }));
    interrog.scale.set(0.72, 0.72, 1); interrog.position.y = 1.5; interrog.renderOrder = 901;
    const balao = new THREE.Group(); balao.add(anel, interrog); balao.visible = false; g.add(balao);
    g.userData = { balao, anel, interrog, ctx: cv.getContext('2d'), texAnel, passo: -1, cor: null, urgente: false,
      dispose: () => { g.userData.glb?.soltar(); g.userData.fala?.removeFromParent().material.dispose(); geos.forEach(x => x.dispose()); mats.forEach(x => x.dispose()); anel.material.dispose(); interrog.material.dispose(); texAnel.dispose(); } };
    // GLB do kit 08 (criança_01/02, cliente_01/02/idoso, vip). Criança: o grupo já tem escala 0.68 (bloco); o modelo infantil nasce na altura certa,
    // então a escala do grupo é compensada na raiz do GLB (a proporção criança/adulto do modelo é a do kit).
    const nome = personagens && modeloCliente({ tipo: o.tipo, crianca: !!o.crianca, id: o.clienteId ?? o.cor });
    g.userData.modeloGLB = nome || null;
    if (nome) g.userData.glb = personagens.anexar(g, nome, { aoMudar: (modo, hd) => {
      blocos.forEach(m => { m.material.visible = modo !== 'glb'; });
      if (modo === 'glb') hd.inst.raiz.scale.setScalar(o.crianca ? 1 / escalaCrianca : 1);
    } });
    return g;
  }
  // acompanhantes elegíveis a falar: mesmo andar do comprador, a até 3 tiles, fora de escada (nunca distantes/invisíveis)
  const membrosPerto = (o, lista) => lista.filter(m => m.liderId === o.clienteId && !m.transito && !o.transito && m.pavimento === o.pavimento &&
    Math.hypot(m.posicao.x - o.posicao.x, m.posicao.y - o.posicao.y) <= 3).map(m => ({ clienteId: m.clienteId, boneco: bonecosAc.get(m.clienteId) })).filter(m => m.boneco);
  function aplicarAcompanhantes(ocupantes, lista) {
    const ids = new Set(lista.map(m => m.clienteId));
    for (const [id, b] of bonecosAc) if (!ids.has(id)) { b.userData.dispose(); b.parent && b.parent.remove(b); bonecosAc.delete(id); }
    for (const m of lista) {
      let b = bonecosAc.get(m.clienteId);
      const v = visualAndar(m, alturaPav);
      if (!b) { b = criar({ cor: m.cor, crianca: m.crianca, clienteId: m.clienteId }); b.userData.balao.visible = false; b.userData.acompanhante = true; b.rotation.y = Math.atan2(m.direcao.dx, m.direcao.dy); bonecosAc.set(m.clienteId, b); sub[v.pav].add(b); }
      else if (b.parent !== sub[v.pav]) sub[v.pav].add(b);
      b.userData.andar = v.pav;
      b.position.set(m.posicao.x, v.y, m.posicao.y);
      const alvo = Math.atan2(m.direcao.dx, m.direcao.dy);
      if (m.direcao.dx || m.direcao.dy) b.rotation.y += Math.atan2(Math.sin(alvo - b.rotation.y), Math.cos(alvo - b.rotation.y)) * 0.25;
    }
  }
  // `indicador(o)` → null (sem balão) | { fracao, ultima }. `t` = segundos (para piscar/tremer).
  function aplicar(ocupantes, indicador = () => null, t = 0, acompanhando = false, acompanhantes = []) {
    aplicarAcompanhantes(ocupantes, acompanhantes);
    const falasCaixa=interacaoCaixa.atualizar(ocupantes,atendimentosCaixa(),t);
    const ids = new Set(ocupantes.map(o => o.clienteId));
    for (const [id, b] of bonecos) if (!ids.has(id)) { b.parent && b.parent.remove(b); b.userData.dispose(); bonecos.delete(id); }
    for (const o of ocupantes) {
      let b = bonecos.get(o.clienteId);
      const v = visualAndar(o, alturaPav);
      if (!b) { b = criar(o); b.rotation.y = Math.atan2(o.direcao.dx, o.direcao.dy); bonecos.set(o.clienteId, b); sub[v.pav].add(b); }
      else if (b.parent !== sub[v.pav]) sub[v.pav].add(b); // subiu/desceu a escada: passa para o grupo do andar onde aparece
      b.userData.andar = v.pav;
      b.position.set(o.posicao.x, v.y, o.posicao.y);
      const d = b.userData, ind = indicador(o);
      d.balao.visible = !!ind; d.ind = ind;
      conversa(b, o, acompanhando, falasCaixa.get(o.clienteId), membrosPerto(o, acompanhantes));
      if (!ind) continue;
      desenharAnel(b, ind.fracao);
      const pisca = ind.ultima || corDe(ind.fracao).pisca;
      d.anel.visible = !pisca || Math.floor(t * 4) % 2 === 0;           // vermelho piscando (≤ 9% e na última tentativa)
      if (d.urgente !== ind.ultima) { d.urgente = ind.ultima; d.interrog.material.map = interrogTex(ind.ultima); d.interrog.material.needsUpdate = true; }
      d.interrog.position.x = ind.ultima ? Math.sin(t * 45) * 0.05 : 0; // só o "?" treme
    }
    if (personagens) { for (const g of Object.values(sub)) if (g.children.length) personagens.garantirSentinela(g); personagens.tick(); }
  }
  const info = id => { const b = bonecos.get(id); if (!b) return null; const d = b.userData; return { andar: d.andar, balao: d.balao.visible, cor: d.cor, passo: d.passo, anelVisivel: d.anel.visible, urgente: d.urgente, tremorX: d.interrog.position.x, bonecoX: b.position.x }; };
  return { personagens, aplicar, objeto: id => bonecos.get(id), quantidade: () => bonecos.size, quantidadeAcompanhantes: () => bonecosAc.size, objetoAcompanhante: id => bonecosAc.get(id), balaoVisivel: id => !!(bonecos.get(id) && bonecos.get(id).userData.balao.visible), info };
}
