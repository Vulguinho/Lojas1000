// Lojas 1000 — D-646: o jogo é exclusivamente HORIZONTAL (celular e tablet). Na vertical, uma tela cobre o jogo
// pedindo para girar o aparelho; nenhum toque chega ao jogo enquanto ela está visível. Tenta travar a orientação
// quando o navegador permite (só em tela cheia; falha silenciosa).
export function criarAvisoOrientacao({ raiz, aoMudar = () => {} }) {
  const el = document.createElement('div');
  el.id = 'avisoOrientacao'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'avisoOrientacaoTitulo');
  el.innerHTML = `<div class="ao-cartao"><svg class="ao-icone" viewBox="0 0 64 64" aria-hidden="true">
      <rect x="20" y="6" width="24" height="42" rx="5" fill="#fffaf0" stroke="#1f4f9c" stroke-width="4"/>
      <path d="M12 44a22 22 0 0 0 26 14" fill="none" stroke="#ee7d12" stroke-width="4" stroke-linecap="round"/><path d="M36 52l3 6-6 2" fill="none" stroke="#ee7d12" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>
    <h2 id="avisoOrientacaoTitulo">Gire o aparelho</h2><p>O Lojas 1000 é jogado na horizontal.</p></div>`;
  raiz.appendChild(el);
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'wheel', 'click', 'mousedown', 'mousemove', 'mouseup', 'contextmenu']) el.addEventListener(ev, e => { e.stopPropagation(); e.preventDefault(); }, { passive: false });
  let vertical = null;
  function avaliar() {
    const v = window.innerHeight > window.innerWidth;
    if (v === vertical) return;
    vertical = v; el.classList.toggle('on', v); document.documentElement.classList.toggle('orientacao-vertical', v); aoMudar(v);
  }
  window.addEventListener('resize', avaliar); window.addEventListener('orientationchange', avaliar);
  try { screen.orientation?.lock?.('landscape')?.catch?.(() => {}); } catch { /* sem suporte */ }
  avaliar();
  return { vertical: () => !!vertical, avaliar };
}
