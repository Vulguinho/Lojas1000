// Lojas 1000 — Amostra jogável 2 · início
// Etapa 1 (M0 + M1 + M2): estrutura, dois pavimentos, composição inicial, câmera, 3 níveis por pinça
// e troca visual de pavimento. Sem construção, refeitório funcional, funcionários ou simulação.
{
  const app = document.getElementById('app'), jogo = document.getElementById('jogo');
  L2.R.montarDefs(document.getElementById('defs'));
  L2.HUD.iniciar(app);
  L2.CAM.iniciar(jogo, document.getElementById('cam'));
  const medir = () => { const r = jogo.getBoundingClientRect(); L2.CAM.tamanho(Math.max(1, r.width), Math.max(1, r.height)); };
  let rz = 0;
  const ro = new ResizeObserver(() => { if (rz) return; rz = requestAnimationFrame(() => { rz = 0; medir(); }); });
  ro.observe(jogo);
  medir();
}
