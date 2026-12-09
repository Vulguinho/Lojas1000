// Lojas 1000 — Amostra jogável 2 · câmera, pinça e zoom contínuo com pavimento acompanhando o gesto
// Correção de 08/12/2026, pedida pelo Ítalo: o zoom deixa de ter encaixe/animação ao soltar.
// Correção de 09/12/2026, pedida pelo Ítalo: pinça mais sensível e transição entre pavimentos
// bem mais rápida — ver DIVERGENCIAS.md e config.js (DESCE_INI/FIM, PINCA_SENS).
// Correção de 09/12/2026 (2), pedida pelo Ítalo: faixa estável para observar o andar superior
// antes da descida, pinça um pouco menos sensível, e os móveis do refeitório deixam de ter ícone
// de substituição — ver config.js (DESCE_INI/FIM e PINCA_SENS ajustados).
// Correção de 09/12/2026 (3), pedida pelo Ítalo: "ímã" da câmera, só na pinça — ver config.js
// (RESIST_FORCA/LARG, ATRAI_FRACAO/DUR):
//  - resistência ao entrar na transição (perto de DESCE_INI): sem estado entre quadros, só
//    reformata a resposta da pinça bem perto desse ponto, nos dois sentidos
//  - atração ao se aproximar de qualquer extremo da transição (80% do caminho, em qualquer
//    sentido): um deslize suave de duração própria (ATRAI_DUR) completa o lado mais perto
//    (andar superior ou térreo), mesmo que o gesto pare ou os dedos saiam da tela; nunca anda
//    para trás sozinho (nunca desfaz o que a própria pinça já alcançou) e é cancelado na hora
//    por uma reversão clara do gesto, devolvendo o controle total à pinça
// Correção de 09/12/2026 (4), pedida pelo Ítalo: ao soltar a pinça com a câmera parada no meio da
// transição (sem ter cruzado nenhum dos limiares de 80%/20% acima), identifica o pavimento mais
// próximo (corte de 50%, igual ao resto da câmera) e completa sozinha até lá, reaproveitando a
// mesma atração — nunca fica com os dois pavimentos sobrepostos como estado final da pinça.
// Correção de 09/12/2026 (5), pedida pelo Ítalo: limpeza visual — a linha de conexão entre os
// pavimentos e as guias tracejadas dos cantos do andar superior deixam de ser desenhadas (eram
// só decoração do estudo visual; nenhuma delas alimentava a câmera, a mistura mixG/sep ou os
// limites — a separação ao vivo entre os pavimentos continua existindo normalmente, só não tem
// mais nenhuma linha desenhada sobre ela). Ver render.js e config.js (PILAR_ALT, pilar mais alto).
// Regras [ORIENTAÇÃO A2 + ESTUDO VISUAL 65b37b69, ajustado nestas correções]:
//  - sem botões de zoom; câmera sempre livre (arraste com 1 dedo), zoom por pinça (2 dedos)
//  - zoom livre e contínuo: a escala acompanha os dedos o tempo todo, com o ponto de referência
//    do gesto preservado; ao soltar, a câmera fica exatamente na escala alcançada (só clampada
//    entre o mínimo e o máximo), sem encaixe nem animação corretiva
//  - só duas visualizações funcionais de pavimento (superior e térreo), sem parada fixa no meio:
//    de 1,0 (zoom mínimo) a DESCE_INI o andar superior fica parado e inteiro; entre DESCE_INI e
//    DESCE_FIM o pavimento ativo passa de superior para térreo em mistura contínua (crossfade por
//    opacidade) — faixa própria, independente dos extremos do zoom (NIVEIS)
//  - os móveis do refeitório não têm ícone de substituição nem faixa própria: ficam sempre no
//    desenho completo, com a mesma opacidade do resto do andar de cima — visíveis sempre que o
//    andar estiver visível, inclusive no zoom mínimo
//  - o andar de cima desce de verdade, ao vivo, conforme essa mesma mistura — a separação entre
//    os pavimentos encolhe continuamente até colar no térreo (e volta ao afastar), nos dois
//    sentidos (sem nenhuma linha ou guia desenhada marcando essa separação — Correção 09/12/2026 (5))
//  - a pinça usa uma sensibilidade própria (PINCA_SENS): a razão entre a distância atual e a
//    distância inicial dos dedos é elevada a esse expoente antes de virar zoom, simétrica para
//    aproximar e para afastar; o zoom por roda/trackpad do computador não usa esse expoente
//  - a cena inteira (os dois pavimentos) é montada UMA vez; a cada quadro mudam a transformação
//    da câmera, o deslocamento ao vivo do andar de cima, as opacidades da mistura, a escala
//    inversa das etiquetas — o resto nunca é redesenhado
//  - a partir do 2º dedo, o gesto nunca vira toque; trava curta de toque só quando o pavimento
//    ativo (térreo×superior) muda de identidade durante o próprio gesto
(function () {
  const C = L2.CFG, R = L2.R;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FMIN = C.NIVEIS[0], FMAX = C.NIVEIS[C.NIVEIS.length - 1];
  let B, FC, jogo, svgCam, view = { W: 1, H: 1 };
  const REF = {};
  const E = L2.E = { f: FMIN, cx: 0, cy: 0, trava: 0 };

  const base = () => Math.min(view.W / (B.x1 - B.x0), (view.H - C.HUD_H) / (B.y1 - B.y0)) * .97;
  const zm = (f = E.f) => base() * f;
  function cam() { const z = zm(); return { z, tx: view.W / 2 - E.cx * z, ty: (view.H - C.HUD_H) / 2 - E.cy * z }; }
  const nivelMaisPerto = f => C.NIVEIS.reduce((m, v, i) => Math.abs(v - f) < Math.abs(C.NIVEIS[m] - f) ? i : m, 0);
  const suave = t => t * t * (3 - 2 * t);
  // mistura térreo×superior (0 = superior ativo, 1 = térreo ativo), usando DESCE_INI e DESCE_FIM
  const mixG = f => suave(clamp((f - C.DESCE_INI) / (C.DESCE_FIM - C.DESCE_INI), 0, 1));
  const ativoDe = f => mixG(f) >= .5 ? 'g' : 'u';

  // ---------- "ímã" da câmera (só na pinça) ----------
  // bump suave em t ∈ [-1,1]: pico 1 em t=0, e já chega a 0 com derivada 0 em t=±1 (sem kink)
  const bump = t => (t <= -1 || t >= 1) ? 0 : (t < 0 ? suave(t + 1) : suave(1 - t));
  // resistência: sem estado, só "atrasa" o valor cru da pinça bem perto de DESCE_INI
  const resistir = f => f - C.RESIST_FORCA * bump((f - C.DESCE_INI) / C.RESIST_LARG);
  // atração: tem estado (ATR), dura ATRAI_DUR ms e conduz de ATR.de até ATR.destino
  let ATR = null; // { destino, de, t0 } ou null
  // valor final aplicado à câmera: combina o valor cru da pinça com o deslize em curso (se
  // houver), sem nunca andar para trás em relação a qualquer um dos dois
  function valorComAtracao(cru) {
    if (!ATR) return cru;
    const t = clamp((performance.now() - ATR.t0) / C.ATRAI_DUR, 0, 1);
    const indoPraTerreo = ATR.destino === C.DESCE_FIM;
    const deslize = ATR.de + (ATR.destino - ATR.de) * suave(t);
    if (t >= 1) ATR = null; // terminou: devolve o controle total à pinça a partir daqui
    return indoPraTerreo ? Math.max(cru, deslize) : Math.min(cru, deslize);
  }
  // dispara, continua ou cancela a atração, comparando o valor cru atual com o do quadro
  // anterior (direção do gesto); só mexe em ATR — nunca aplica nada na câmera diretamente
  function atracaoGesto(cruAgora, cruAntes) {
    const subindo = cruAgora > cruAntes, descendo = cruAgora < cruAntes, mg = mixG(cruAgora);
    if (ATR) {
      // reversão clara do gesto: cancela e devolve o controle, sem terminar o percurso à força
      if (ATR.destino === C.DESCE_FIM && descendo && mg < C.ATRAI_FRACAO) ATR = null;
      else if (ATR.destino === C.DESCE_INI && subindo && mg > (1 - C.ATRAI_FRACAO)) ATR = null;
      return;
    }
    if (subindo && mg >= C.ATRAI_FRACAO && cruAgora < C.DESCE_FIM) ATR = { destino: C.DESCE_FIM, de: cruAgora, t0: performance.now() };
    else if (descendo && mg <= (1 - C.ATRAI_FRACAO) && cruAgora > C.DESCE_INI) ATR = { destino: C.DESCE_INI, de: cruAgora, t0: performance.now() };
  }
  // último valor cru conhecido da pinça (e seu ponto de referência), para a atração continuar
  // sozinha mesmo sem novos eventos de toque (dedos parados ou já fora da tela)
  const ultimo = { cru: FMIN, tela: [0, 0], mundo: [0, 0] };
  // ao soltar a pinça com a câmera presa no meio da transição (mixG estritamente entre 0 e 1) e
  // sem nenhuma atração já em andamento, identifica o pavimento mais próximo (mesmo corte de 50%
  // já usado por ativoDe/HUD) e completa sozinha até lá, suave, com a mesma duração ATRAI_DUR —
  // a câmera nunca fica parada com os dois pavimentos sobrepostos
  function fecharNoMaisPerto() {
    const mg = mixG(E.f);
    if (!ATR && mg > 0 && mg < 1) ATR = { destino: mg >= .5 ? C.DESCE_FIM : C.DESCE_INI, de: E.f, t0: performance.now() };
    if (ATR) agendar(); // liga o laço: não há mais eventos de toque para fazer isso sozinho
  }

  function limitar() {
    // o centro da tela fica dentro da loja; o limite de cima acompanha a mistura do pavimento
    const y0 = B.y0 + (-C.ALT_ESCADA - B.y0) * mixG(E.f);
    E.cx = clamp(E.cx, B.x0, B.x1); E.cy = clamp(E.cy, y0, B.y1);
  }

  function aplicar() {
    // atração em curso: avança o zoom sozinha, usando o último ponto de referência da pinça,
    // mesmo sem novo evento de toque neste quadro
    if (ATR) zoomEm(valorComAtracao(ultimo.cru), ultimo.tela, ultimo.mundo);
    const p = cam();
    svgCam.setAttribute('transform', `translate(${p.tx.toFixed(1)},${p.ty.toFixed(1)}) scale(${p.z.toFixed(4)})`);
    const g = mixG(E.f), u = 1 - g;
    // separação ao vivo entre os pavimentos: some junto com o zoom, não só a opacidade
    const sep = C.SEPARACAO * u;
    REF.tile.setAttribute('opacity', (.72 + .28 * g).toFixed(3));
    REF.pilarT.setAttribute('opacity', (.72 + (C.PILAR_ALFA_PERTO - .72) * g).toFixed(3));
    REF.sup.setAttribute('opacity', u.toFixed(3));
    REF.sup.setAttribute('transform', `translate(0,${(-sep).toFixed(1)})`);
    // os móveis do refeitório não têm mais faixa própria: ficam sempre no desenho completo,
    // herdando a opacidade do grupo do andar de cima (REF.sup, acima) — sem ícone de substituição
    const inv = (1 / p.z).toFixed(4);
    REF.etiquetaEsc.setAttribute('transform', `scale(${inv})`);
    REF.iconeEsc.setAttribute('transform', `scale(${inv})`);
    L2.HUD.selo(ativoDe(E.f), nivelMaisPerto(E.f), Date.now() < E.trava);
    if (ATR) agendar(); // deslize ainda em curso: garante o próximo quadro sozinho
  }
  let rq = 0; const agendar = () => { if (!rq) rq = requestAnimationFrame(() => { rq = 0; aplicar(); }); };
  function construir() {
    svgCam.innerHTML = R.construirCena();
    const id = s => svgCam.querySelector('#' + s);
    REF.tile = id('l2-tile'); REF.pilarT = id('l2-pilarT');
    REF.sup = id('l2-sup'); REF.moveisFull = id('l2-moveis-full'); REF.icone = id('l2-icone');
    REF.iconeEsc = id('l2-icone-esc'); REF.etiquetaEsc = id('l2-etiqueta-esc');
    // móveis do refeitório: sempre no desenho completo (sem posição/tamanho/aparência alterados),
    // ícone genérico fora de uso — a visibilidade de ambos passa a vir só da opacidade do grupo
    // do andar de cima (REF.sup), ajustada a cada quadro em aplicar()
    REF.moveisFull.setAttribute('opacity', '1');
    REF.icone.setAttribute('opacity', '0');
  }
  // trava curta de toque: só quando o pavimento ativo (térreo×superior) muda de identidade durante o gesto
  function travarSeTrocouPavimento(antes) {
    if (antes === undefined || ativoDe(E.f) === antes) return;
    E.trava = Date.now() + C.TRAVA_MS;
    setTimeout(aplicar, C.TRAVA_MS + 20);
  }
  function zoomEm(f, tela, mundo) {
    E.f = clamp(f, FMIN, FMAX); const z = zm();
    E.cx = (view.W / 2 - tela[0]) / z + mundo[0]; E.cy = ((view.H - C.HUD_H) / 2 - tela[1]) / z + mundo[1]; limitar();
  }

  // ---------- gestos ----------
  const P = new Map(); let G = null, rodaT = 0, rodaFlIni = null;
  const loc = e => { const r = jogo.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  function iniciarPinca() {
    const a = [...P.values()], m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 1, p = cam();
    G.pin = { d, f: E.f, w: [(m[0] - p.tx) / p.z, (m[1] - p.ty) / p.z] }; G.re = null;
    if (G.flIni === undefined) G.flIni = ativoDe(E.f);
    ultimo.cru = E.f; // referência limpa para a direção do gesto, a partir deste reancoramento
  }
  function down(e) {
    if (rodaT) return;
    if (!G) G = { moveu: false, dois: false, zoom: false, pin: null, re: null };
    P.set(e.pointerId, loc(e)); try { jogo.setPointerCapture(e.pointerId); } catch (_) { }
    if (P.size === 1) { G.s = P.get(e.pointerId); G.cx = E.cx; G.cy = E.cy; }
    else if (P.size === 2) { G.dois = true; iniciarPinca(); }
  }
  function move(e) {
    if (!G || !P.has(e.pointerId)) return; P.set(e.pointerId, loc(e));
    if (P.size >= 2 && G.pin) {
      const a = [...P.values()], m = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2], d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 1;
      // sensibilidade da pinça: a razão de distância vai para o expoente PINCA_SENS antes de virar
      // zoom — simétrico para afastar (razão > 1) e aproximar (razão < 1) os dedos; não mexe no
      // ponto de referência do gesto (G.pin.w), só em quanto zoom cada movimento produz
      const cru = resistir(G.pin.f * Math.pow(d / G.pin.d, C.PINCA_SENS));
      atracaoGesto(cru, ultimo.cru); // dispara/continua/cancela a atração, antes de atualizar "ultimo"
      ultimo.cru = cru; ultimo.tela = m; ultimo.mundo = G.pin.w;
      zoomEm(valorComAtracao(cru), m, G.pin.w); G.zoom = true; agendar(); return;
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
    if (P.size === 1) { if (G.pin) fecharNoMaisPerto(); G.pin = null; G.re = null; return; }
    const g = G; G = null;
    if (g.zoom) { travarSeTrocouPavimento(g.flIni); aplicar(); return; }
    if (e.type !== 'pointercancel' && !g.dois && !g.moveu) toque(q);
  }
  // toque: nesta etapa não há o que selecionar; só respeita a trava (base para as próximas etapas)
  function toque() { if (Date.now() < E.trava) return; }
  function roda(e) {
    if (G) return; e.preventDefault();
    if (!rodaT) rodaFlIni = ativoDe(E.f);
    const m = loc(e), p = cam();
    zoomEm(E.f * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), m, [(m[0] - p.tx) / p.z, (m[1] - p.ty) / p.z]); agendar();
    clearTimeout(rodaT); rodaT = setTimeout(() => { rodaT = 0; travarSeTrocouPavimento(rodaFlIni); aplicar(); }, C.RODA_MS);
  }

  L2.CAM = {
    iniciar(elJogo, elCam) {
      jogo = elJogo; svgCam = elCam; B = R.limites(); FC = [(B.x0 + B.x1) / 2, (B.y0 + B.y1) / 2];
      E.cx = FC[0]; E.cy = FC[1];
      construir();
      jogo.addEventListener('pointerdown', down); jogo.addEventListener('pointermove', move);
      jogo.addEventListener('pointerup', up); jogo.addEventListener('pointercancel', up);
      jogo.addEventListener('wheel', roda, { passive: false });
      ['gesturestart', 'gesturechange'].forEach(t => jogo.addEventListener(t, e => e.preventDefault()));
    },
    tamanho(W, H) { view.W = W; view.H = H; limitar(); aplicar(); },
    // "Ver loja": volta ao afastado, loja inteira, andar superior ativo [ESTUDO VISUAL]
    verLoja() {
      const antes = ativoDe(E.f);
      ATR = null; // cancela qualquer atração em curso, para não "puxar" a câmera de volta
      E.f = FMIN; E.cx = FC[0]; E.cy = FC[1]; limitar();
      travarSeTrocouPavimento(antes); aplicar();
    }
  };
})();
