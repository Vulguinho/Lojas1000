// Lojas 1000 — M4.1: apresentação da carta de funcionário (pixel art). Só exibição: não contrata,
// não sorteia, não paga. Dados vêm de cartas-funcionarios.js; aqui só existe desenho.
import { montarExibicao, validarCartas, cartasExemplo } from './cartas-funcionarios.js';
import { criarGeradorCartas } from './gerador-cartas.js';
import { MODALIDADES_CAMPANHA } from '../dados/geracao-cartas.js';
import { PESOS_TESTE } from '../dados/geracao-cartas-teste.js';
import { urlCartaOriginal } from './ui-kit15.js';

// Ícones 8×8 (um bitmap por atributo). '#' = pixel preenchido.
const BITMAPS = {
  negociacao: ['..####..', '.#....#.', '#..##..#', '#.#..#.#', '#..##..#', '#.#..#.#', '.#....#.', '..####..'],
  fechamento: ['..####..', '.#....#.', '#..#...#', '#..#...#', '#..###.#', '#......#', '.#....#.', '..####..'],
  objecoes:   ['########', '#......#', '#......#', '#......#', '.#....#.', '.#....#.', '..#..#..', '...##...'],
  humor:      ['..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'],
};
const pix = (rows, fill, px = 1) => `<svg viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges" aria-hidden="true">${
  rows.map((r, y) => [...r].map((c, x) => c === '#' ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${fill}"/>` : '').join('')).join('')}</svg>`;

// Retrato PROVISÓRIO 12×12 (H cabelo, S pele, E olhos, M boca, C roupa).
const BUSTO = ['....HHHH....', '...HHHHHH...', '...HSSSSH...', '...SSSSSS...', '...SESSES...', '...SSSSSS...', '...SSMMSS...', '....SSSS....', '..CCCSSCCC..', '.CCCCCCCCCC.', 'CCCCCCCCCCCC', 'CCCCCCCCCCCC'];
const retrato = r => {
  const cor = { H: r.cabelo, S: r.pele, E: '#222', M: '#8a3b2e', C: r.roupa };
  return `<svg viewBox="0 0 12 12" shape-rendering="crispEdges" role="img" aria-label="Retrato provisório">${
    BUSTO.map((l, y) => [...l].map((c, x) => cor[c] ? `<rect x="${x}" y="${y}" width="1" height="1" fill="${cor[c]}"/>` : '').join('')).join('')}</svg>`;
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

function htmlCarta(d) {
  const attr = d.atributos.map(a => `
    <li class="ca-attr" data-attr="${a.id}">
      <span class="ca-ico">${pix(BITMAPS[a.id], '#fff')}</span>
      <span class="ca-txt"><b>${esc(a.nome)}</b><small>${esc(a.frase)}</small></span>
      ${a.id === 'humor' ? `<span class="ca-val ca-humor" aria-label="Humor ${a.valor} de 10"><i class="ca-emoji" aria-hidden="true">${d.humorEmoji || '☺️'}</i><span>${a.valor}/10</span></span>` : `<span class="ca-val" aria-label="${a.valor}">${a.valor}</span>`}
      <span class="ca-pips" aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<i class="${i < a.valor ? 'on' : ''}"></i>`).join('')}</span>
    </li>`).join('');
  return `
    <article class="carta" data-raridade="${d.raridade}" data-carta="${esc(d.cartaId)}" data-personagem="${esc(d.personagemId)}" style="--rar:${d.cor}">
      ${d.exemplo ? '<div class="ca-exemplo">EXEMPLO DE TESTE</div>' : ''}
      <header class="ca-topo"><h3 class="ca-nome">${esc(d.nome)}</h3><span class="ca-rar">${esc(d.raridadeRotulo)}</span></header>
      <div class="ca-retrato"><div class="ca-foto">${d.cartaOriginal ? `<img class="ca-original" src="${esc(urlCartaOriginal(d.cartaOriginal))}" alt="Carta original de ${esc(d.nome)}" loading="lazy" decoding="async" draggable="false">` : ''}${d.retrato ? `<span class="ca-pixel">${retrato(d.retrato)}</span>` : ''}</div><span class="ca-esp">${esc(d.especialidade)}</span></div>
      <ul class="ca-attrs">${attr}</ul>
      <footer class="ca-rodape">
        <span>Salário-base: <b class="${d.salario ? '' : 'def'}">${d.salario || 'A definir'}</b></span>
        <span>Atributos: <b>${esc(d.faixa)}</b></span>
      </footer>
    </article>`;
}

export function criarCartaUI({ raiz, aoMudar = () => {} }) {
  const fundo = document.createElement('div');
  fundo.id = 'carta3d'; fundo.hidden = true;
  fundo.innerHTML = `
    <div class="ca-janela" role="dialog" aria-modal="true" aria-label="Carta de funcionário (M4.1)">
      <div class="ca-barra"><div class="ca-abas" role="tablist"></div>
        <div class="ca-sorteio"><select class="ca-mod" aria-label="Modalidade (teste)">${Object.entries(MODALIDADES_CAMPANHA).map(([k, m]) => `<option value="${k}">${m.rotulo}</option>`).join('')}</select>
          <button type="button" class="ca-sortear">Sortear 3 (TESTE)</button><button type="button" class="ca-exemplos">Exemplos</button></div>
        <button type="button" class="ca-fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/></svg></button></div>
      <p class="ca-aviso" aria-live="polite"></p>
      <div class="ca-area"><div class="ca-slot"></div></div>
    </div>`;
  raiz.appendChild(fundo);
  const abas = fundo.querySelector('.ca-abas'), slot = fundo.querySelector('.ca-slot');
  const aviso = fundo.querySelector('.ca-aviso');
  let aberto = false, atual = null, cartas = cartasExemplo();
  const gerador = criarGeradorCartas({ pesos: PESOS_TESTE, prefixoId: 'ex-gen' }); // pesos de TESTE, só nesta tela
  const problemas = validarCartas(cartas);
  if (problemas.length) console.warn('[cartas] problemas nos dados:', problemas);

  function definirCartas(lista, msg) {
    cartas = lista; atual = null; aviso.textContent = msg || '';
    abas.innerHTML = cartas.map((c, i) => { const d = montarExibicao(c); return `<button type="button" role="tab" data-id="${esc(c.cartaId)}" style="--rar:${d.cor}">${esc(d.raridadeRotulo)}${c.origem ? ' ' + (i + 1) : ''}</button>`; }).join('');
  }
  definirCartas(cartas);
  function mostrar(id) {
    const c = cartas.find(x => x.cartaId === id) || cartas[0];
    atual = c.cartaId;
    slot.innerHTML = htmlCarta(montarExibicao(c));
    abas.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.id === atual)));
  }
  // carta original que falhar ao carregar: volta ao retrato desenhado por código (a imagem só é pedida quando existe vínculo cartaOriginal)
  fundo.addEventListener('error', e => { const i = e.target; if (i instanceof HTMLImageElement && i.classList.contains('ca-original')) i.closest('.ca-foto')?.classList.add('ca-orig-falha'); }, true);
  fundo.querySelector('.ca-sortear').addEventListener('click', () => {
    const mod = fundo.querySelector('.ca-mod').value;
    try {
      definirCartas(gerador.gerarLote(mod), `Sorteio de TESTE (${MODALIDADES_CAMPANHA[mod].rotulo}) com pesos provisórios, não oficiais.`);
      mostrar(cartas[0].cartaId);
    } catch (e) { aviso.textContent = 'Erro: ' + e.message; console.warn('[gerador]', e.message, e.problemas); }
  });
  fundo.querySelector('.ca-exemplos').addEventListener('click', () => { definirCartas(cartasExemplo()); mostrar(cartas[0].cartaId); });
  abas.addEventListener('click', e => { const b = e.target.closest('button[data-id]'); if (b) mostrar(b.dataset.id); });
  function abrir(id) { aberto = true; fundo.hidden = false; mostrar(id || atual || cartas[0].cartaId); requestAnimationFrame(() => fundo.classList.add('vis')); aoMudar(true); }
  function fechar() { aberto = false; fundo.classList.remove('vis'); fundo.hidden = true; aoMudar(false); }
  fundo.querySelector('.ca-fechar').addEventListener('click', fechar);
  window.addEventListener('keydown', e => { if (aberto && e.key === 'Escape') fechar(); });
  for (const ev of ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel', 'click']) fundo.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  return { abrir, fechar, alternar: () => (aberto ? fechar() : abrir()), aberto: () => aberto, mostrar };
}
