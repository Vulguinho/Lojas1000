// 3.12a — Kit 15 (interface visual), cartas aprovadas e Sr. Lima oficial no jogo. Define window.__k15 (só leitura/DOM; não altera código de produção).
(() => {
  const retang = n => { if (!n) return null; const b = n.getBoundingClientRect(); return b.width ? { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height } : null; };
  const carregada = i => !!i && i.complete && i.naturalWidth > 0;
  const esperar = (cond, ms = 6000) => new Promise((res, rej) => { const t0 = performance.now(); (function v() { let ok = false; try { ok = cond(); } catch { /* aguarda */ } if (ok) return res(true); if (performance.now() - t0 > ms) return rej(new Error('timeout: ' + cond)); setTimeout(v, 60); })(); });
  window.__k15 = {
    retang, carregada, esperar,
    avatar: () => { const r = document.querySelector('#tutorialLima .tl-rosto'), i = r?.querySelector('.tl-img');
      return { fonte: r?.dataset.fonte ?? null, src: i?.src ?? null, ok: carregada(i), w: i?.naturalWidth ?? 0, rosto: retang(r), css: r ? getComputedStyle(r.querySelector('.tl-cabelo')).display : null }; },
    passo: () => __tutorialLimaRef.estado(),
    gifIntacto: async (url, sha) => { const b = await (await fetch(url)).arrayBuffer(); const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join(''); return h === sha; },
    icones: sel => [...document.querySelectorAll(sel)].map(i => ({ ok: carregada(i), falha: !!i.closest('.k15-falha'), w: i.getBoundingClientRect().width, src: i.src })),
    cards: sel => [...document.querySelectorAll(sel)].filter(n => n.getClientRects().length).map(n => { const b = n.getBoundingClientRect(); return { w: b.width, h: b.height, txt: n.textContent.trim().slice(0, 30) }; }),
    categorias: () => [...document.querySelectorAll('#catalogo3d .cat-card[data-cat]')].map(b => ({ cat: b.dataset.cat, img: !!b.querySelector('img.k15-ico'), imgOk: carregada(b.querySelector('img.k15-ico')),
      falha: !!b.querySelector('.k15-falha'), svgVisivel: !!b.querySelector('svg') && getComputedStyle(b.querySelector('svg')).display !== 'none' && !!b.querySelector('svg').getClientRects().length, w: b.getBoundingClientRect().width, h: b.getBoundingClientRect().height })),
    hud: () => { const e = document.querySelector('#hudStatus .hs-equipe'), i = e?.querySelector('img.k15-ico'); return { txt: e?.textContent.trim(), img: !!i, ok: carregada(i), falha: !!e?.querySelector('.k15-falha'), w: i?.getBoundingClientRect().width ?? 0, caixa: retang(document.querySelector('#hudStatus')),
      outros: ['#selo', '#marca'].map(s => [s, retang(document.querySelector(s))]) }; },
    cartaVinculo: async (slug) => { const m = await import('/amostra2/dados/cartas-funcionarios.js'); m.PERSONAGENS_EXEMPLO[0].cartaOriginal = slug; return m.PERSONAGENS_EXEMPLO.filter(p => p.cartaOriginal).length; },
    carta: () => { const c = document.querySelector('#carta3d .carta'), o = c?.querySelector('img.ca-original'), f = c?.querySelector('.ca-foto'), px = c?.querySelector('.ca-pixel svg');
      const R = retang; return { carta: R(c), original: !!o, ok: carregada(o), nat: o ? [o.naturalWidth, o.naturalHeight] : null, imgR: R(o), retrato: R(c?.querySelector('.ca-retrato')), falha: !!f?.classList.contains('ca-orig-falha'),
        pixelVisivel: !!px && !!px.getClientRects().length, pers: c?.dataset.personagem ?? null }; },
  };
  return 'ok';
})()
