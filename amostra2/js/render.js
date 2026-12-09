// Lojas 1000 — Amostra jogável 2 · desenho da loja (SVG)
// Identidade visual dos estudos [ESTUDO VISUAL]: blocos isométricos, linha tracejada azul com setas ligando
// os pavimentos, guias tracejadas nos cantos, escada constante. Sem poço translúcido.
// Leveza: a loja é desenhada UMA vez em <defs>; os gestos só mudam a transformação da câmera.
// A cena é remontada só ao trocar de nível ou de pavimento (nunca em laço).
(function () {
  const C = L2.CFG, M = L2.MUNDO;
  const I = (x, y, z = 0) => [(x - y) * 16, (x + y) * 8 - z];
  const n1 = v => Math.round(v * 10) / 10;
  const pts = a => a.map(p => n1(p[0]) + ',' + n1(p[1])).join(' ');
  const poly = (a, f, e = '') => `<polygon points="${pts(a)}" fill="${f}" ${e}/>`;
  const flat = (x, y, w, h, z, f, e = '') => poly([I(x, y, z), I(x + w, y, z), I(x + w, y + h, z), I(x, y + h, z)], f, e);
  const shade = (c, f) => { const n = parseInt(c.slice(1), 16), g = v => Math.min(255, Math.round(v * f)); return `rgb(${g(n >> 16)},${g(n >> 8 & 255)},${g(n & 255)})`; };
  const ED = 'stroke="#0002" stroke-width=".5"';
  function box(x, y, w, h, z0, ht, c, e = ED) {
    const z1 = z0 + ht;
    return poly([I(x + w, y, z1), I(x + w, y + h, z1), I(x + w, y + h, z0), I(x + w, y, z0)], shade(c, .8), e) +
      poly([I(x, y + h, z1), I(x + w, y + h, z1), I(x + w, y + h, z0), I(x, y + h, z0)], shade(c, .65), e) +
      poly([I(x, y, z1), I(x + w, y, z1), I(x + w, y + h, z1), I(x, y + h, z1)], c, e);
  }
  // faixa desenhada na face da frente (lado y+h se w>=h, senão lado x+w)
  function face(x, y, w, h, z0, f, z1, z2, fill) {
    if (w >= h) { const a = x + w * f[0], b = x + w * f[1]; return poly([I(a, y + h, z0 + z1), I(b, y + h, z0 + z1), I(b, y + h, z0 + z2), I(a, y + h, z0 + z2)], fill); }
    const a = y + h * f[0], b = y + h * f[1]; return poly([I(x + w, a, z0 + z1), I(x + w, b, z0 + z1), I(x + w, b, z0 + z2), I(x + w, a, z0 + z2)], fill);
  }
  function grade(x0, y0, w, h, cor = '#0000001f') {
    let g = '';
    for (let i = 1; i < w; i++) { const a = I(x0 + i, y0), b = I(x0 + i, y0 + h); g += `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`; }
    for (let j = 1; j < h; j++) { const a = I(x0, y0 + j), b = I(x0 + w, y0 + j); g += `M${n1(a[0])},${n1(a[1])}L${n1(b[0])},${n1(b[1])}`; }
    return `<path d="${g}" stroke="${cor}" stroke-width=".6" fill="none"/>`;
  }
  const contorno = (x, y, w, h, z = 0, cor = '#374151') => `<polygon points="${pts([I(x, y, z), I(x + w, y, z), I(x + w, y + h, z), I(x, y + h, z)])}" fill="none" stroke="${cor}" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  const ordenar = it => it.sort((a, b) => a.k - b.k).map(o => o.h()).join('');

  // ---------- móveis do refeitório (blocos do estudo; arte final em pixel art virá depois) ----------
  function cadeira(x, y, z, costas) {
    let s = box(x + .3, y + .3, .4, .4, z, 4, '#c0392b');
    const B = { n: [x + .3, y + .3, .4, .1], s: [x + .3, y + .6, .4, .1], w: [x + .3, y + .3, .1, .4], e: [x + .6, y + .3, .1, .4] }[costas];
    // encosto: atrás do assento se estiver no fundo (n/w), na frente se estiver na frente (s/e)
    const enc = box(B[0], B[1], B[2], B[3], z + 4, 6, '#a93226');
    return costas === 'n' || costas === 'w' ? enc + s : s + enc;
  }
  function movel(o, z = 0) {
    const { x, y, w, h } = o;
    switch (o.t) {
      case 'pia': return box(x + .08, y + .1, w - .16, h - .2, z, 9, '#cfd8dc') + box(x + .25, y + .28, w - .5, h - .56, z + 9, .6, '#4f86c6') + box(x + .45, y + .12, .1, .12, z + 9, 5, '#90a4ae');
      case 'bebedouro': return box(x + .22, y + .22, .56, .56, z, 11, '#eceff1') + face(x + .22, y + .22, .56, .56, z, [.35, .65], 7, 9, '#455a64') + box(x + .3, y + .3, .4, .4, z + 11, 7, '#64b5f6', 'stroke="#1e88e5" stroke-width=".5" fill-opacity=".9"');
      case 'armario': return box(x + .08, y + .08, w - .16, h - .16, z, 22, '#b07d4f') + face(x + .08, y + .08, w - .16, h - .16, z, [.48, .52], 2, 20, '#7a5230');
      case 'geladeira': return box(x + .12, y + .12, w - .24, h - .24, z, 17, '#e6efef') + face(x + .12, y + .12, w - .24, h - .24, z, [.4, .6], 2, 15, '#8fa5a8');
      case 'micro': return box(x + .06, y + .1, w - .12, h - .2, z, 9, '#9e9e9e') + box(x + .2, y + .25, w - .4, h - .5, z + 9, 6, '#e0e0e0') + face(x + .2, y + .25, w - .4, h - .5, z + 9, [.15, .7], 1, 5, '#333');
      case 'mesa': return box(x + .15, y + .15, w - .3, h - .3, z, 7, '#8b5a2b');
      case 'cadeira': return cadeira(x, y, z, o.costas);
    }
    return box(x, y, w, h, z, 8, '#999');
  }

  // ---------- térreo ----------
  function escada() {
    const E = M.escada, it = [];
    for (let i = 1; i <= E.degraus; i++) { const y = E.y + E.degraus - i; it.push({ k: E.x + y, h: () => box(E.x, y, E.w, 1, 0, i * C.ALT_ESCADA / E.degraus, '#a1887f') }); }
    // setas azuis subindo a escada [ESTUDO VISUAL]
    [13, 11, 9].forEach(y => it.push({
      k: E.x + y + .9, h: () => {
        const c = I(E.x + E.w / 2, y + .5, (E.y + E.degraus - y) * C.ALT_ESCADA / E.degraus + 1);
        return `<path d="M${n1(c[0] - 7)},${n1(c[1] + 3)}L${n1(c[0])},${n1(c[1] - 6)}L${n1(c[0] + 7)},${n1(c[1] + 3)}" fill="none" stroke="#1d4ed8" stroke-width="2.6" stroke-linejoin="round"/>`;
      }
    }));
    return it;
  }
  function terreo() {
    const T = C.TERREO, En = M.entrada, Tp = M.tapete;
    let s = flat(0, 0, T.w, T.d, 0, '#d9d2c3', 'stroke="#8a826f" stroke-width="1"') + grade(0, 0, T.w, T.d);
    // entrada: área livre 3×2 marcada + tapete vermelho fixo (D-262, D-363)
    s += flat(En.x, En.y, En.w, En.h, 0, '#ebe4d4') + flat(Tp.x, Tp.y, Tp.w, Tp.h, 0, '#b33a3a', 'stroke="#7f1d1d" stroke-width=".8"') +
      flat(Tp.x + .15, Tp.y + .15, Tp.w - .3, Tp.h - .3, 0, 'none', 'stroke="#f0b3b3" stroke-width=".6"') + contorno(En.x, En.y, En.w, En.h, 0, '#7f1d1d');
    const it = escada();
    // batentes da porta de entrada, na borda da frente [COMPOSIÇÃO]
    it.push({ k: En.x + T.d + .5, h: () => box(En.x - .2, T.d - .2, .2, .2, 0, 26, '#6b7280') });
    it.push({ k: En.x + En.w + T.d + .5, h: () => box(En.x + En.w, T.d - .2, .2, .2, 0, 26, '#6b7280') });
    return s + ordenar(it);
  }
  const pilarTerreo = () => { const P = M.pilar; return box(P.x, P.y, P.w, P.h, 0, C.ALT_ESCADA, '#8a8a8a'); };

  // ---------- andar superior ----------
  function superiorBase() {
    const S = C.SUPERIOR, x1 = S.x + S.w, y1 = S.y + S.d, L = C.LAJE, Ch = M.chegada, V = M.vao, Cx = M.caixaPendente, R = M.refeitorio;
    let s = poly([I(x1, S.y, 0), I(x1, y1, 0), I(x1, y1, -L), I(x1, S.y, -L)], '#a79b82') +
      poly([I(S.x, y1, 0), I(x1, y1, 0), I(x1, y1, -L), I(S.x, y1, -L)], '#8f846c') +
      flat(S.x, S.y, S.w, S.d, 0, '#efe8d8', 'stroke="#8a826f" stroke-width="1"') + grade(S.x, S.y, S.w, S.d);
    // faixa reservada ao caixa: tamanho e disposição do balcão PENDENTES (D-348 × D-360)
    s += flat(Cx.x, Cx.y, Cx.w, Cx.h, 0, 'url(#l2hach)') + contorno(Cx.x, Cx.y, Cx.w, Cx.h, 0, '#9a6700');
    // refeitório: piso próprio
    s += flat(R.x, R.y, R.w, R.h, 0, '#f3e1b5') + grade(R.x, R.y, R.w, R.h, '#0000001a');
    s += flat(Ch.x, Ch.y, Ch.w, Ch.h, 0, '#f2c94c') + flat(V.x, V.y, V.w, V.h, 0, '#262626');
    return s;
  }
  function estoque() {
    const E = M.estoque, ht = 28;
    // porta na face da frente, no tile (2,2) [GDD D-449], com a placa "Estoque" [GDD D-317]
    const f0 = (E.porta.x - E.x + .15) / E.w, f1 = (E.porta.x - E.x + .85) / E.w;
    const a = I(E.x + E.w * f0, E.y + E.h, 19), b = I(E.x + E.w * f1, E.y + E.h, 19);
    const placa = face(E.x, E.y, E.w, E.h, 0, [.12, .88], 20, 26, '#f4efe3');
    const m = I(E.x + E.w / 2, E.y + E.h, 21.6);
    const txt = `<text transform="matrix(1,.5,0,1,${n1(m[0])},${n1(m[1])})" text-anchor="middle" font-size="5.2" font-weight="700" fill="#2a2418" font-family="system-ui,sans-serif">ESTOQUE</text>`;
    return box(E.x, E.y, E.w, E.h, 0, ht, '#5b6575') + face(E.x, E.y, E.w, E.h, 0, [f0, f1], 0, 18, '#8d5524') + placa + txt;
  }
  function paredesFundo() {
    const R = M.refeitorio, P = R.porta, ht = 14, c = '#ece7dc', t = .15;
    // parede do fundo (y = R.y) com vão da porta no canto superior direito; parede esquerda (x = R.x)
    return box(R.x, R.y, P.x - R.x, t, 0, ht, c) + box(R.x, R.y, t, R.h, 0, ht, '#d6d0c2') +
      box(P.x + 1 - .12, R.y, .12, t, 0, ht, c); // batente ao lado da porta
  }
  function paredesFrente() {
    const R = M.refeitorio, ht = 4, t = .15;
    return box(R.x, R.y + R.h - t, R.w, t, 0, ht, '#e2dccd') + box(R.x + R.w - t, R.y, t, R.h - t, 0, ht, '#e2dccd');
  }
  function refeMoveis() { return ordenar(M.refeMoveis.map(o => ({ k: o.x + o.y + (o.w + o.h) / 2, h: () => movel(o) }))); }
  const pilarSup = () => { const P = M.pilar; return box(P.x, P.y, P.w, P.h, 0, 32, '#8a8a8a'); };

  // ---------- ligação entre os pavimentos [ESTUDO VISUAL] ----------
  function guias(z) {
    const S = C.SUPERIOR, Cn = [[S.x, S.y], [S.x + S.w, S.y], [S.x + S.w, S.y + S.d], [S.x, S.y + S.d]];
    let s = '';
    Cn.forEach(p => { const a = I(p[0], p[1], 0), b = I(p[0], p[1], z - C.LAJE); s += `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="#374151" stroke-width="1.6" stroke-dasharray="5 4"/>`; });
    return s + `<polygon points="${pts(Cn.map(p => I(p[0], p[1], 0)))}" fill="none" stroke="#374151" stroke-width="1.6" stroke-dasharray="5 4"/>`;
  }
  function ligacao(z) {
    const Ch = M.chegada, cx = Ch.x + Ch.w / 2, cy = Ch.y + .5;
    const a = I(cx, cy, C.ALT_ESCADA), b = I(cx, cy, z);
    let s = `<line x1="${n1(a[0])}" y1="${n1(a[1])}" x2="${n1(b[0])}" y2="${n1(b[1])}" stroke="#2563eb" stroke-width="2.6" stroke-dasharray="6 5"/>`;
    const n = Math.max(1, Math.floor((z - C.ALT_ESCADA) / 70));
    for (let i = 1; i <= n; i++) { const y = a[1] + (b[1] - a[1]) * i / (n + 1), x = a[0]; s += `<path d="M${n1(x - 6)},${n1(y + 4)}L${n1(x)},${n1(y - 5)}L${n1(x + 6)},${n1(y + 4)}" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linejoin="round"/>`; }
    return s + `<circle cx="${n1(a[0])}" cy="${n1(a[1])}" r="4.5" fill="#2563eb"/><circle cx="${n1(b[0])}" cy="${n1(b[1])}" r="4.5" fill="#f2c94c" stroke="#2563eb"/>`;
  }
  // ícone do refeitório no afastado [ESTUDO VISUAL]
  const iconeRefe = s => `<svg width="${s}" height="${s}" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="11" fill="#fff" stroke="#c8102e" stroke-width="2"/><path d="M-4,-6V6M-6,-6V-2Q-4,0 -2,-2V-6M3,6V-6Q6,-3 5,1H3" fill="none" stroke="#c8102e" stroke-width="1.6" stroke-linecap="round"/></svg>`;
  // etiqueta com tamanho fixo na tela (escala inversa ao zoom, refeita só ao trocar de nível)
  function etiqueta(x, y, z, zm, texto, fundo, cor) {
    const c = I(x, y, z), w = texto.length * 6.4 + 14;
    return `<g transform="translate(${n1(c[0])},${n1(c[1])}) scale(${(1 / zm).toFixed(4)})"><rect x="${-w / 2}" y="-10" width="${w}" height="20" rx="10" fill="${fundo}" stroke="#0003"/><text y="4" text-anchor="middle" font-size="11.5" font-weight="700" fill="${cor}" font-family="system-ui,sans-serif">${texto}</text></g>`;
  }

  // ---------- defs (uma vez) ----------
  L2.R = {
    I,
    montarDefs(el) {
      el.innerHTML =
        `<pattern id="l2hach" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" fill="#f6e7c1"/><line x1="0" y1="0" x2="0" y2="7" stroke="#e0b04a" stroke-width="2.4"/></pattern>` +
        `<g id="l2terreo">${terreo()}</g><g id="l2pilarT">${pilarTerreo()}</g>` +
        `<g id="l2supBase">${superiorBase()}</g><g id="l2estoque">${estoque()}</g><g id="l2paredesF">${paredesFundo()}</g>` +
        `<g id="l2moveis">${refeMoveis()}</g><g id="l2paredesN">${paredesFrente()}</g><g id="l2pilarS">${pilarSup()}</g>` +
        `<g id="l2guias">${guias(C.SEPARACAO)}</g><g id="l2lig">${ligacao(C.SEPARACAO)}</g>`;
    },
    // monta a cena do pavimento ativo; zm = escala atual (só para etiquetas e ícone)
    cena(fl, nivel, zm) {
      const S = C.SEPARACAO, R = M.refeitorio, Cx = M.caixaPendente;
      if (fl === 'g') {
        const a = nivel >= 2 ? C.PILAR_ALFA_PERTO : 1;
        return `<use href="#l2terreo"/><use href="#l2pilarT" opacity="${a}"/>`;
      }
      const tr = `transform="translate(0,${-S})"`;
      const icone = nivel === C.NIVEL_ICONE;
      let g = `<g opacity=".72"><use href="#l2terreo"/><use href="#l2pilarT"/></g><use href="#l2guias"/>`;
      g += `<g ${tr}><use href="#l2supBase"/><use href="#l2estoque"/><use href="#l2paredesF"/>`;
      if (!icone) g += `<use href="#l2moveis"/>`;
      g += `<use href="#l2paredesN"/>`; // pilar só no térreo (escolha do Ítalo, 09/12/2026)
      g += etiqueta(Cx.x + Cx.w / 2, Cx.y + Cx.h / 2, 0, zm, 'Caixa: pendente', '#f6b73c', '#201400');
      if (icone) { const c = I(R.x + R.w / 2, R.y + R.h / 2, 0); g += `<g transform="translate(${n1(c[0])},${n1(c[1])}) scale(${(1 / zm).toFixed(4)})"><g transform="translate(-14,-14)">${iconeRefe(28)}</g></g>`; }
      g += `</g><use href="#l2lig"/>`;
      return g;
    },
    // caixa envolvente da loja inteira (para enquadrar e limitar a câmera)
    limites() {
      const T = C.TERREO, Sp = C.SUPERIOR, Z = C.SEPARACAO;
      const P = [I(0, 0, 0), I(T.w, 0, 0), I(T.w, T.d, 0), I(0, T.d, 0), I(0, T.d, 30),
        I(Sp.x, Sp.y, Z + 34), I(Sp.x + Sp.w, Sp.y, Z + 34), I(Sp.x + Sp.w, Sp.y + Sp.d, Z - C.LAJE), I(Sp.x, Sp.y + Sp.d, Z - C.LAJE)];
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
      return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    }
  };
})();
