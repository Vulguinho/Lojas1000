// Lojas 1000 — Amostra jogável 2 · câmera, pinça, 3 níveis e troca automática de pavimento
// Regras [ORIENTAÇÃO A2 + ESTUDO VISUAL 65b37b69]:
//  - sem botões de zoom; câmera sempre livre (arraste com 1 dedo), zoom por pinça (2 dedos)
//  - 3 níveis: durante a pinça o zoom acompanha os dedos; ao soltar, encaixa no nível mais próximo
//  - afastado e intermediário = andar superior ativo; aproximado = térreo ativo
//  - a troca de pavimento só acontece ao soltar; o selo avisa antes ("ao soltar: térreo")
//  - a partir do 2º dedo, o gesto nunca vira toque; trava curta de toque após a troca
//  - durante o gesto só muda a transformação da câmera (no máximo 1 vez por quadro)
(function () {
  const C = L2.CFG, R = L2.R;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FMIN = C.NIVEIS[0], FMAX = C.NIVEIS[C.NIVEIS.length - 1];
  let B, FC, jogo, svgCam, view = { W: 1, H: 1 };
  const E = L2.E = { f: FMIN, nivel: 0, fl: C.PAV_NIVEL[0], cx: 0, cy: 0, trava: 0, anim: 0 };

  const base = () => Math.min(view.W / (B.x1 - B.x0), (view.H - C.HUD_H) / (B.y1 - B.y0)) * .97;
  const zm = (f = E.f) => base() * f;
  function cam() { const z = zm(); return { z, tx: view.W / 2 - E.cx * z, ty: (view.H - C.HUD_H) / 2 - E.cy * z }; }
  const nivelMaisPerto = f => C.NIVEIS.reduce((m, v, i) => Math.abs(v - f) < Math.abs(C.NIVEIS[m] - f) ? i : m, 0);
  function limitar() {
    // o centro da tela fica dentro da loja; o deslocamento do pavimento ativo é respeitado
    // térreo ativo: só a área do térreo conta (o andar de cima some)
    const y0 = E.fl === 'g' ? -C.ALT_ESCADA : B.y0;
    E.cx = clamp(E.cx, B.x0, B.x1); E.cy = clamp(E.cy, y0, B.y1);
  }

  function aplicar() {
    const p = cam();
    svgCam.setAttribute('transform', `translate(${p.tx.toFixed(1)},${p.ty.toFixed(1)}) scale(${p.z.toFixed(4)})`);
    L2.HUD.selo(E.fl, previsao(), Date.now() < E.trava);
  }
  let rq = 0; const agendar = () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; aplicar(); }); };
  function remontar() { svgCam.innerHTML = R.cena(E.fl, E.nivel, zm(C.NIVEIS[E.nivel])); aplicar(); }
  const previsao = () => C.PAV_NIVEL[nivelMaisPerto(E.f)];

  // encaixe ao soltar: escolhe o nível, troca o pavimento se preciso e anima só a escala
  function soltar() {
    const alvo = nivelMaisPerto(E.f), novoFl = C.PAV_NIVEL[alvo];
    const trocou = novoFl !== E.fl;
    if (trocou) {
      E.cy += novoFl === 'g' ? C.SEPARACAO : -C.SEPARACAO; // mesma região da planta no mesmo lugar da tela
      E.fl = novoFl; E.trava = Date.now() + C.TRAVA_MS;
      setTimeout(aplicar, C.TRAVA_MS + 20);
    }
    const mudouNivel = alvo !== E.nivel; E.nivel = alvo; limitar();
    if (trocou || mudouNivel) remontar();
    animarPara(C.NIVEIS[alvo]);
  }
  function animarPara(fAlvo) {
    cancelAnimationFrame(E.anim);
    const f0 = E.f, t0 = performance.now(), d = C.ANIM_MS;
    const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduzir || Math.abs(fAlvo - f0) < .001) { E.f = fAlvo; aplicar(); return; }
    const passo = t => { const u = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - u, 3); E.f = f0 + (fAlvo - f0) * e; limitar(); aplicar(); if (u < 1) E.anim = requestAnimationFrame(passo); };
    E.anim = requestAnimationFrame(passo);
  }
  function zoomEm(f, tela, mundo) {
    E.f = clamp(f, FMIN, FMAX); const z = zm();
    E.cx = (view.W / 2 - tela[0]) / z + mundo[0]; E.cy = ((view.H - C.HUD_H) / 2 - tela[1]) / z + mundo[1]; limitar();
  }

  // ---------- gestos ----------
  const P = new Map(); let G = null, rodaT = 0;
  const loc = e => { const r = jogo.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function iniciarPinca() {
    const a = [...P.values()], m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 1, p = cam();
    G.pin = { d, f: E.f, w: [(m[0] - p.tx) / p.z, (m[1] - p.ty) / p.z] }; G.re = null;
  }
  function down(e) {
    if (rodaT) return;
    cancelAnimationFrame(E.anim);
    if (!G) G = { moveu: false, dois: false, zoom: false, pin: null, re: null };
    P.set(e.pointerId, loc(e)); try { jogo.setPointerCapture(e.pointerId); } catch (_) { }
    if (P.size === 1) { G.s = P.get(e.pointerId); G.cx = E.cx; G.cy = E.cy; }
    else if (P.size === 2) { G.dois = true; iniciarPinca(); }
  }
  function move(e) {
    if (!G || !P.has(e.pointerId)) return; P.set(e.pointerId, loc(e));
    if (P.size >= 2 && G.pin) {
      const a = [...P.values()], m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 1;
      zoomEm(G.pin.f * d / G.pin.d, m, G.pin.w); G.zoom = true; agendar(); return;
    }
    if (P.size !== 1) return;
    const q = P.values().next().value, z = zm();
    if (G.dois) { if (!G.re) G.re = { s: q, cx: E.cx, cy: E.cy }; E.cx = G.re.cx - (q[0] - G.re.s[0]) / z; E.cy = G.re.cy - (q[1] - G.re.s[1]) / z; limitar(); agendar(); return; }
    const dx = q[0] - G.s[0], dy = q[1] - G.s[1];
    if (!G.moveu && Math.abs(dx) + Math.abs(dy) > C.TOQUE_DP) G.moveu = true;
    if (!G.moveu) return;
    E.cx = G.cx - dx / z; E.cy = G.cy - dy / z; limitar(); agendar();
  }
  function up(e) {
    if (!G || !P.has(e.pointerId)) return;
    const q = P.get(e.pointerId); P.delete(e.pointerId);
    if (P.size >= 2) { iniciarPinca(); return; }
    if (P.size === 1) { G.pin = null; G.re = null; return; }
    const g = G; G = null;
    if (g.zoom) { soltar(); return; }
    if (e.type !== 'pointercancel' && !g.dois && !g.moveu) toque(q);
  }
  // toque: nesta etapa não há o que selecionar; só respeita a trava (base para as próximas etapas)
  function toque() { if (Date.now() < E.trava) return; }
  function roda(e) {
    if (G) return; e.preventDefault();
    const m = loc(e), p = cam();
    zoomEm(E.f * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), m, [(m[0] - p.tx) / p.z, (m[1] - p.ty) / p.z]); agendar();
    clearTimeout(rodaT); rodaT = setTimeout(() => { rodaT = 0; soltar(); }, C.RODA_MS);
  }

  L2.CAM = {
    iniciar(elJogo, elCam) {
      jogo = elJogo; svgCam = elCam; B = R.limites(); FC = [(B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2];
      E.cx = FC[0]; E.cy = FC[1];
      jogo.addEventListener('pointerdown', down); jogo.addEventListener('pointermove', move);
      jogo.addEventListener('pointerup', up); jogo.addEventListener('pointercancel', up);
      jogo.addEventListener('wheel', roda, { passive: false });
      ['gesturestart', 'gesturechange'].forEach(t => jogo.addEventListener(t, e => e.preventDefault()));
    },
    tamanho(W, H) { view.W = W; view.H = H; limitar(); remontar(); },
    // "Ver loja": volta ao afastado, loja inteira, andar superior ativo [ESTUDO VISUAL]
    verLoja() {
      cancelAnimationFrame(E.anim);
      const trocou = E.fl !== C.PAV_NIVEL[0];
      E.f = FMIN; E.nivel = 0; E.fl = C.PAV_NIVEL[0]; E.cx = FC[0]; E.cy = FC[1];
      if (trocou) E.trava = Date.now() + C.TRAVA_MS;
      remontar();
    }
  };
})();
