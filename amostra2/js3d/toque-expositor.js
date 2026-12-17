// Etapa 3.11d — toque curto num expositor/área de exposição construído abre o painel de informações (D-579).
// Só detecta o gesto (mesmo padrão de toque-estoque.js: ≤ 450 ms, sem arrastar). Quem acha o objeto sob o dedo é `objetoNoPonto`
// (o mesmo do toque longo de edição) e quem decide se vale é `ehExpositor`. Não altera a cena nem o comércio.
export function criarToqueExpositor({ canvas, objetoNoPonto, ehExpositor = () => true, bloqueado = () => false, prioridade = () => false, aoTocar }) {
  let toque = null;
  canvas.addEventListener('pointerdown', e => {
    toque = null;
    if (!e.isPrimary || e.button !== 0 || bloqueado()) return;
    if (prioridade(e)) return; // funcionário e sala do estoque têm prioridade
    const o = objetoNoPonto(e.clientX, e.clientY);
    if (o && o.objetoId && ehExpositor(o)) toque = { id: e.pointerId, x: e.clientX, y: e.clientY, inicio: e.timeStamp, objetoId: o.objetoId };
  }, true);
  canvas.addEventListener('pointermove', e => { if (toque && Math.hypot(e.clientX - toque.x, e.clientY - toque.y) > 8) toque = null; }, true);
  canvas.addEventListener('pointercancel', () => { toque = null; }, true);
  canvas.addEventListener('pointerup', e => {
    const t = toque; toque = null;
    if (!t || t.id !== e.pointerId || e.timeStamp - t.inicio > 450 || bloqueado()) return;
    aoTocar(t.objetoId);
  }, true);
}
