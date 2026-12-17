// Lojas 1000 — Migração Three.js, Etapa 5: ponte entre o HUD OFICIAL da Amostra 2 (js/hud.js +
// css/estilo.css, usados SEM nenhuma alteração) e a versão 3D (3d.html).
//
// O que faz:
//  - cria o contrato que hud.js espera da câmera SVG (L2.CAM.verLoja), apontando para a câmera 3D;
//  - inicia o HUD oficial (selo do pavimento, aviso e a barra de 5 botões);
//  - habilita o botão "Construir" (no HUD oficial ele só mostra "Disponível nas próximas etapas") e o
//    liga à paleta experimental (catálogo de teste — NÃO é o catálogo do M3);
//  - alimenta o selo (pavimento ativo, nível de zoom, "travado" durante a inspeção);
//  - informa à câmera 3D onde termina/começa a área livre da tela (barra, paleta e selo), para o
//    enquadramento da inspeção e os botões flutuantes nunca ficarem atrás da interface.
// 3.10: com o callback opcional aoEstoque, o botão "Estoque" também é habilitado (abre o painel do estoque físico).
// Os demais botões (+ Vendedor, + Caixa) seguem exatamente como no HUD oficial.

export function criarHud3D({ raiz, catalogo, aoEscolher, aoVerLoja, estado, aoMudarLayout, aoConstruir = null, aoEstoque = null, aoVendedor = null, aoCaixa = null }) {
  const L2 = window.L2;
  const $ = s => raiz.querySelector(s);
  const aviso = $('#aviso'), paleta = $('#paleta3d'), selo = $('#selo'), marca = $('#marca');
  let avisoT = 0;
  function avisar(txt) { // mesmo comportamento do aviso do hud.js
    aviso.textContent = txt; aviso.classList.add('on');
    clearTimeout(avisoT); avisoT = setTimeout(() => aviso.classList.remove('on'), 1800);
  }

  // contrato esperado por js/hud.js: "Ver loja" chama L2.CAM.verLoja()
  L2.CAM = { verLoja() { aoVerLoja(avisar); } };
  L2.HUD.iniciar(raiz);

  const barra = $('#barra');
  const btnConstruir = barra.querySelector('[data-b="construir"]');
  btnConstruir.classList.remove('off');
  btnConstruir.removeAttribute('aria-disabled');
  btnConstruir.setAttribute('aria-expanded', 'false');

  // 3.10: botão "Estoque" só é habilitado se houver callback (sem aoEstoque nada muda: segue desativado como no hud.js)
  const btnEstoque = aoEstoque ? barra.querySelector('[data-b="estoque"]') : null;
  if (btnEstoque) { btnEstoque.classList.remove('off'); btnEstoque.removeAttribute('aria-disabled'); btnEstoque.setAttribute('aria-expanded', 'false'); }
  // 3.11: "+ Vendedor" e "+ Caixa" só são habilitados quando há uma ação real ligada (contratação / gestão dos caixas)
  const extras = [['vend', aoVendedor], ['oper', aoCaixa]].map(([id, f]) => [barra.querySelector(`[data-b="${id}"]`), f]).filter(([b, f]) => b && f);
  for (const [b, f] of extras) {
    b.classList.remove('off'); b.removeAttribute('aria-disabled');
    barra.addEventListener('click', e => { if (!e.target.closest(`button[data-b="${b.dataset.b}"]`)) return; e.stopPropagation(); f(b); }, true);
  }
  paleta.innerHTML = catalogo.map((d, i) => `<button type="button" data-i="${i}">${d.nome}<small>${d.w}×${d.h}</small></button>`).join('');
  function paletaAberta() { return !paleta.hidden; }
  function alternarPaleta(abrir = paleta.hidden) {
    paleta.hidden = !abrir;
    btnConstruir.classList.toggle('on', abrir);
    btnConstruir.setAttribute('aria-expanded', String(abrir));
    aoMudarLayout();
  }
  // fase de captura: o clique em "Construir" não chega ao tratador do hud.js (que mostraria o aviso)
  barra.addEventListener('click', e => {
    if (!e.target.closest('button[data-b="construir"]')) return;
    e.stopPropagation();
    if (aoConstruir) aoConstruir(btnConstruir); // M3.1: abre o catálogo (a paleta experimental fica só em ?debug)
    else alternarPaleta();
  }, true);
  if (btnEstoque) barra.addEventListener('click', e => {
    if (!e.target.closest('button[data-b="estoque"]')) return;
    e.stopPropagation();
    aoEstoque(btnEstoque);
  }, true);
  paleta.addEventListener('click', e => {
    const b = e.target.closest('button[data-i]'); if (!b) return;
    alternarPaleta(false);          // libera a tela para a inspeção; "Construir" reabre a paleta
    aoEscolher(catalogo[+b.dataset.i]);
  });

  return {
    avisar, alternarPaleta, paletaAberta,
    marcarEstoque(on) { if (btnEstoque) { btnEstoque.classList.toggle('on', on); btnEstoque.setAttribute('aria-expanded', String(on)); } },
    marcarConstruir(on) { btnConstruir.classList.toggle('on', on); btnConstruir.setAttribute('aria-expanded', String(on)); },
    // chamado a cada quadro: o próprio selo do hud.js só mexe no DOM quando algo muda
    atualizar() { const s = estado(); L2.HUD.selo(s.fl, s.nivelIdx, s.travado); },
    // topo (px) da interface inferior visível: barra de 5 botões e, se aberta, a paleta
    topoInferiorPx() {
      let t = barra.getBoundingClientRect().top;
      if (!paleta.hidden) t = Math.min(t, paleta.getBoundingClientRect().top);
      return t;
    },
    // base (px) da interface superior visível: selo, marca e, se existir, o painel ?debug
    baseSuperiorPx() {
      let b = 0;
      for (const el of [selo, marca, $('#debug3d')]) if (el && !el.hidden) b = Math.max(b, el.getBoundingClientRect().bottom);
      return b;
    },
  };
}
