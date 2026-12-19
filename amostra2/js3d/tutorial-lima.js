// Lojas 1000 — Complementação 3.11 (D-092, D-389, D-655): componente do tutorial do Sr. Lima. SÓ interface: não conhece o jogo.
// Cada passo = { id, texto, tom?:'neutro'|'bravo', acao?:{rotulo, executar()}, concluido():bool, destaque?:seletorCSS, manual?:bool }.
// O tutorial avança sozinho quando `concluido()` fica verdadeiro (verificado em `atualizar()`, chamada pelo laço do jogo).
// D-657 (tutorial guiado): `destaque` (seletor CSS, lista de seletores ou função → elementos) recebe brilho pulsante; `permitir`
// (lista de seletores) acrescenta o que pode ser tocado além do próprio destaque (sempre tocável); `rolar` libera só a rolagem — todo o resto é bloqueado (captura de pointer/touch/mouse/click/wheel)
// e o balão "chama" o jogador. Não há "pular passo": só avança fazendo a ação (passos manuais têm "Entendi"). Ao concluir ou sair
// do tutorial (confirmação em dois toques), o bloqueio é removido e tudo volta ao normal.
// API: criarTutorialLima({raiz, passos, aoConcluir, armazenamento?, chave?}) → {iniciar, estado, pular, avancar, atualizar, reiniciar}
//  - iniciar(): mostra o balão no passo salvo (ou no 1º). Devolve false se já foi concluído/pulado (armazenamento) ou se não há passos.
//  - atualizar(): avança enquanto o passo atual estiver concluído; reaplica o destaque. Seguro para chamar a cada quadro.
//  - avancar(): vai ao próximo passo manualmente (ao fim, conclui). pular(): encerra. reiniciar(): apaga o progresso salvo e recomeça.
//  - aoConcluir({pulado, passosConcluidos}) é chamado uma única vez.
// `armazenamento` (opcional) = { getItem, setItem, removeItem? } (ex.: localStorage); sem ele, o estado vive só na memória.
// Kit 15 / Sr. Lima oficial: o balão mostra o RETRATO oficial (reduzido, sem recorte) e, nos passos que declaram `animacao`, o GIF ORIGINAL correspondente
// (assets-ui/sr_lima/*.gif, sem edição). Carregamento sob demanda: só o arquivo do passo atual é pedido; falha → retrato → rosto desenhado por CSS (como antes).
// Quem pede menos movimento (prefers-reduced-motion) vê só o retrato. `imagens` (opcional) = { retrato, gifs:{id:url}, aoErro(info) } para testes/ajustes.
import { urlUI } from './ui-kit15.js';
export const GIFS_LIMA = Object.freeze({ escrevendo1: '01_escrevendo.gif', escrevendo2: '02_escrevendo.gif', papeis: '03_alinhando_papeis.gif', retomando: '04_retomando_escrita.gif' });
const imagensPadrao = () => ({ retrato: urlUI('sr_lima/retrato_balao.webp'), gifs: Object.fromEntries(Object.entries(GIFS_LIMA).map(([k, f]) => [k, urlUI('sr_lima/' + f)])) });
const CHAVE_PADRAO = 'lojas1000-tutorial-lima';
const LIMITE_CASCATA = 20;

export function criarTutorialLima({ raiz, passos = [], aoConcluir = () => {}, armazenamento = null, chave = CHAVE_PADRAO, imagens = null } = {}) {
  if (!raiz) throw new Error('raiz obrigatória');
  const img = { ...imagensPadrao(), ...(imagens ?? {}) }, falhas = new Set();
  let el = null, ativo = false, finalizado = false, pulado = false, indice = 0, recolhido = false, avisado = false;
  const feitos = new Set();
  let marcados = [], confirmandoSaida = false, bloqueioLigado = false, chamarTimer = 0;
  const TIPOS_BLOQUEIO = ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'dblclick', 'wheel', 'contextmenu'];
  function permitido(alvo) {
    if (!alvo || !(alvo instanceof Element)) return true;
    if (el && el.contains(alvo)) return true;
    if (alvo.closest?.('#modoFuncionarioFechar, #modoFuncionarioBarra, #modoFuncionarioPainel')) return true; // sair/trocar do modo funcionário nunca fica preso no tutorial
    if (alvo.closest?.('#avisoOrientacao, .ao-raiz')) return true; // aviso de girar o aparelho tem prioridade própria
    if ([...marcados, ...alvosDestaque()].some(n => n === alvo || n.contains(alvo))) { queueMicrotask?.(destacar); return true; } // o destacado (inclusive o recém-aparecido) é sempre tocável
    const p = passo(), lista = p?.permitir ?? [];
    if (lista.some(sel => { try { return !!alvo.closest(sel); } catch { return false; } })) return true;
    // `rolar`: áreas onde só arrastar/rolar é livre (toques em botões e cartões continuam bloqueados)
    const interativo = alvo.closest('button,a,input,select,label,[data-ir],[data-acao],[role="button"]');
    return !interativo && (p?.rolar ?? []).some(sel => { try { return !!alvo.closest(sel); } catch { return false; } });
  }
  function filtro(ev) {
    if (!ativo || permitido(ev.target)) return;
    ev.stopImmediatePropagation(); if (ev.cancelable) ev.preventDefault();
    if (ev.type === 'pointerdown' || ev.type === 'touchstart') chamar();
  }
  function chamar() {
    const b = el?.querySelector('.tl-balao'); if (!b) return;
    b.classList.remove('tl-chamar'); void b.offsetWidth; b.classList.add('tl-chamar');
    clearTimeout(chamarTimer); chamarTimer = setTimeout(() => b.classList.remove('tl-chamar'), 700);
    if (recolhido) { recolhido = false; desenhar(); }
  }
  function ligarBloqueio(on) {
    if (on === bloqueioLigado || typeof window === 'undefined') return;
    bloqueioLigado = on;
    for (const t of TIPOS_BLOQUEIO) (on ? window.addEventListener : window.removeEventListener).call(window, t, filtro, { capture: true, passive: false });
  }

  const ler = () => { try { const s = armazenamento?.getItem(chave); return s ? JSON.parse(s) : null; } catch { return null; } };
  const gravar = () => { try { armazenamento?.setItem(chave, JSON.stringify({ indice, finalizado, pulado, feitos: [...feitos] })); } catch { /* sem armazenamento */ } };
  const seguro = (fn, padrao = false) => { try { return fn() ?? padrao; } catch { return padrao; } };
  const passo = () => passos[indice] ?? null;

  function montar() {
    if (el) return;
    el = document.createElement('div');
    el.id = 'tutorialLima'; el.className = 'tl-raiz'; el.hidden = true;
    el.innerHTML = `<div class="tl-balao" role="status" aria-live="polite">
      <div class="tl-rosto" aria-hidden="true"><i class="tl-cabelo"></i></div>
      <div class="tl-corpo">
        <div class="tl-topo"><b class="tl-nome">Sr. Lima</b><span class="tl-prog"></span><button type="button" class="tl-recolher" aria-label="Recolher balão" data-tl="recolher">–</button></div>
        <p class="tl-texto"></p>
        <div class="tl-botoes">
          <button type="button" class="tl-acao" data-tl="acao" hidden></button>
          <button type="button" class="tl-ok" data-tl="ok" hidden>Entendi</button>
          <button type="button" class="tl-link" data-tl="pular">Pular tutorial</button>
        </div>
      </div></div>`;
    raiz.appendChild(el);
    el.addEventListener('click', ev => {
      const b = ev.target.closest('[data-tl]'); if (!b) return;
      const a = b.dataset.tl;
      if (a === 'acao') { const p = passo(); if (p?.acao?.executar) seguro(() => p.acao.executar()); desenhar(); atualizar(); }
      else if (a === 'ok') avancar();
      else if (a === 'pular') { if (confirmandoSaida) pular(); else { confirmandoSaida = true; b.textContent = 'Toque de novo para sair do tutorial'; setTimeout(() => { confirmandoSaida = false; if (b.isConnected) b.textContent = 'Pular tutorial'; }, 3000); } }
      else if (a === 'recolher') { recolhido = !recolhido; desenhar(); }
    });
  }
  function limparDestaque() { for (const n of marcados) n.classList.remove('tl-destaque'); marcados = []; }
  const visivel = n => !!(n && n.isConnected && n.getClientRects().length && !n.closest('[hidden]'));
  function alvosDestaque() {
    const d = passo()?.destaque; if (!d) return [];
    let lista = [];
    try {
      if (typeof d === 'function') lista = [].concat(d() ?? []);
      else for (const sel of [].concat(d)) { const achados = [...document.querySelectorAll(sel)].filter(visivel); if (achados.length) { lista = achados; break; } } // 1º seletor visível
    } catch { lista = []; }
    return lista.filter(visivel);
  }
  function destacar() {
    if (!ativo) { limparDestaque(); return; }
    let novos = alvosDestaque();
    const bAcao = el?.querySelector('[data-tl="acao"]');
    if (!novos.length && bAcao && !bAcao.hidden) novos = [bAcao]; // sem alvo visível: a próxima ação é o botão do balão
    if (novos.length === marcados.length && novos.every((n, i) => n === marcados[i])) return;
    limparDestaque(); marcados = novos;
    for (const n of marcados) n.classList.add('tl-destaque');
  }
  // avatar do balão: retrato oficial por padrão; GIF original do passo quando existir (só se carregar de fato)
  function avatar(p) {
    const rosto = el.querySelector('.tl-rosto'); if (!rosto) return;
    const quer = p?.animacao && !falhas.has(p.animacao) && !movimentoReduzido() ? p.animacao : null;
    if (rosto.dataset.fonte === (quer ?? 'retrato') || rosto.dataset.pedindo === (quer ?? 'retrato') || (!quer && rosto.dataset.fonte === 'falha')) return;
    const url = quer ? img.gifs?.[quer] : img.retrato;
    if (!url) { if (quer) falhas.add(quer); return; }
    const novo = new Image(); novo.alt = ''; novo.decoding = 'async'; novo.draggable = false;
    const alvo = quer ?? 'retrato'; rosto.dataset.pedindo = alvo;
    novo.onload = () => { delete rosto.dataset.pedindo; // só troca depois de carregar: o avatar anterior continua visível durante o pedido
      if ((passo()?.animacao && !falhas.has(passo().animacao) && !movimentoReduzido() ? passo().animacao : 'retrato') !== alvo) return; // passo mudou no meio do caminho
      rosto.querySelector('.tl-img')?.remove(); novo.className = 'tl-img'; rosto.prepend(novo);
      rosto.dataset.fonte = alvo; rosto.classList.toggle('tl-rosto-gif', !!quer); rosto.classList.add('tl-rosto-img');
    };
    novo.onerror = () => {
      delete rosto.dataset.pedindo;
      try { img.aoErro?.({ alvo, url }); } catch { /* ignora */ }
      if (quer) { falhas.add(quer); avatar(passo()); } // GIF falhou → retrato
      else { rosto.classList.remove('tl-rosto-img'); rosto.dataset.fonte = 'falha'; } // retrato falhou → rosto desenhado por CSS
    };
    novo.src = url;
  }
  const movimentoReduzido = () => { try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; } };
  function desenhar() {
    if (!el) return;
    el.hidden = !ativo;
    ligarBloqueio(ativo);
    if (!ativo) { limparDestaque(); return; }
    const p = passo(); if (!p) return;
    const balao = el.querySelector('.tl-balao');
    el.dataset.passo = p.id; // [19/12] D-702: o CSS reposiciona o balão por etapa (ex.: Setores)
    balao.classList.toggle('tl-bravo', p.tom === 'bravo');
    balao.classList.toggle('tl-recolhido', recolhido);
    el.querySelector('.tl-texto').textContent = p.texto ?? '';
    el.querySelector('.tl-prog').textContent = `${indice + 1}/${passos.length}`;
    const bAcao = el.querySelector('[data-tl="acao"]'), bOk = el.querySelector('[data-tl="ok"]');
    bAcao.hidden = !p.acao; if (p.acao) bAcao.textContent = p.acao.rotulo ?? 'Mostrar';
    bOk.hidden = !(p.manual === true);
    el.querySelector('.tl-recolher').textContent = recolhido ? '+' : '–';
    avatar(p);
    destacar();
  }
  function encerrar(foiPulado) {
    if (finalizado) return;
    finalizado = true; pulado = !!foiPulado; ativo = false; gravar(); desenhar(); ligarBloqueio(false);
    aoConcluir({ pulado, passosConcluidos: [...feitos] });
  }
  function irPara(i) {
    if (i >= passos.length) { encerrar(false); return; }
    indice = i; confirmandoSaida = false; gravar(); desenhar();
  }
  function avancar() {
    if (!ativo) return false;
    const p = passo(); if (p) feitos.add(p.id);
    irPara(indice + 1); return true;
  }
  function pular() { if (finalizado) return false; encerrar(true); return true; }
  function atualizar() {
    if (!ativo) return;
    for (let n = 0; n < LIMITE_CASCATA && ativo; n++) {
      const p = passo(); if (!p) break;
      if (p.manual === true || !seguro(() => p.concluido?.())) break;
      feitos.add(p.id); irPara(indice + 1);
    }
    if (ativo) destacar();
  }
  function iniciar() {
    if (!passos.length) return false;
    const salvo = ler();
    if (salvo?.finalizado) { finalizado = true; pulado = !!salvo.pulado; return false; }
    if (salvo) { indice = Math.min(Math.max(0, salvo.indice | 0), passos.length - 1); (salvo.feitos ?? []).forEach(id => feitos.add(id)); }
    finalizado = false; ativo = true; montar(); desenhar(); atualizar();
    return true;
  }
  function reiniciar() {
    try { armazenamento?.removeItem?.(chave); } catch { /* ignora */ }
    feitos.clear(); indice = 0; finalizado = false; pulado = false; recolhido = false; ativo = false;
    return iniciar();
  }
  const estado = () => ({ ativo, finalizado, pulado, indice, total: passos.length, passoId: passo()?.id ?? null, texto: passo()?.texto ?? null,
    tom: passo()?.tom ?? 'neutro', concluidos: [...feitos], recolhido, animacao: passo()?.animacao ?? null,
    avatar: el?.querySelector('.tl-rosto')?.dataset.fonte ?? null });
  return { iniciar, estado, pular, avancar, atualizar, reiniciar };
}
