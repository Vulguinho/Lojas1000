// Lojas 1000 — Etapa 3.11: painel de GESTÃO (navegação progressiva). Mesma linguagem visual do catálogo (M3.x):
// janela com cabeçalho azul, corpo bege, cards com ícone. Telas se substituem (D-130), com Voltar e Fechar padronizados;
// a tela inicial mostra as seções como cards. As seções são registradas por módulos próprios (secoes-*.js) e só
// leem/acionam os sistemas reais (comércio, recrutamento, expediente) — o painel não guarda estado de jogo.
//
// Contrato de seção:
//   registrar({ id, titulo, icone, ordem, aoEntrar?(ctx) (card inicial executa ação direta), sub?:()=>string, badge?:()=>string|null, visivel?:()=>bool,
//               telas: { inicio:(params, ctx)=>({titulo?, html}), outra:(params, ctx)=>({...}) },
//               acao?: (nome, dados, ctx) => void })
//   No HTML das telas, elementos com data-acao="nome" (e data-* extras) disparam secao.acao(nome, dataset, ctx);
//   data-ir="tela" + data-params='{"json":1}' navega para outra tela da mesma seção.
//   ctx = { ir(tela, params), voltar(), fechar(), atualizar(), avisar(texto), secao }
import { ICONE_POR_EMOJI, iconeComFallback, urlKit15 } from './ui-kit15.js';
// Kit 15: emoji com significado idêntico ao de um ícone do kit vira imagem (fallback = o emoji). Os demais ícones ficam como estão.
const iconeKit15 = i => { const k = ICONE_POR_EMOJI[i]; return k ? iconeComFallback(urlKit15(k[0], k[1]), i) : i; };
export const escHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const brl = centavos => centavos == null ? '—' : (centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
// card padrão (botão grande com ícone, título, linha secundária e selo opcional)
export function card({ acao = null, ir = null, params = null, dados = {}, icone = '', titulo, sub = '', badge = null, desabilitado = false, destaque = false }) {
  const extra = Object.entries(dados).map(([k, v]) => ` data-${k}="${escHtml(v)}"`).join('');
  const alvo = ir ? ` data-ir="${escHtml(ir)}"${params ? ` data-params="${escHtml(JSON.stringify(params))}"` : ''}` : acao ? ` data-acao="${escHtml(acao)}"` : '';
  return `<button type="button" class="pg-card${destaque ? ' pg-destaque' : ''}"${alvo}${extra}${desabilitado ? ' disabled' : ''}>` +
    `<span class="pg-icone" aria-hidden="true">${iconeKit15(icone)}</span><span class="pg-txt"><b>${escHtml(titulo)}</b>${sub ? `<small>${escHtml(sub)}</small>` : ''}</span>` +
    `${badge != null && badge !== '' ? `<span class="pg-badge">${escHtml(badge)}</span>` : ''}</button>`;
}
export const grade = itens => `<div class="pg-grade">${itens.join('')}</div>`;
export const linhas = pares => `<dl class="pg-linhas">${pares.map(([k, v]) => `<dt>${escHtml(k)}</dt><dd>${v}</dd>`).join('')}</dl>`;
export const vazio = texto => `<p class="pg-vazio">${escHtml(texto)}</p>`;
export const botao = ({ acao, dados = {}, texto, desabilitado = false, perigo = false }) =>
  `<button type="button" class="pg-botao${perigo ? ' pg-perigo' : ''}" data-acao="${escHtml(acao)}"${Object.entries(dados).map(([k, v]) => ` data-${k}="${escHtml(v)}"`).join('')}${desabilitado ? ' disabled' : ''}>${escHtml(texto)}</button>`;

export function criarPainelGestao({ raiz, aoMudar = () => {} }) {
  const secoes = [];
  let pilha = [];      // [{secaoId, tela, params}]; vazia = tela inicial
  let aberto = false, ultimoHtml = '', avisoTimer = 0, abertoEm = 0;
  const fundo = document.createElement('div');
  fundo.id = 'painelGestao'; fundo.hidden = true;
  fundo.innerHTML = `<div class="pg-janela" role="dialog" aria-modal="true" aria-labelledby="pgTitulo">
    <div class="pg-topo"><button type="button" class="pg-voltar" aria-label="Voltar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <h2 id="pgTitulo">Gestão</h2>
      <button type="button" class="pg-fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/></svg></button></div>
    <div class="pg-corpo"></div><p class="pg-aviso" aria-live="polite"></p></div>`;
  raiz.appendChild(fundo);
  const $ = s => fundo.querySelector(s);
  const corpo = $('.pg-corpo');
  const atual = () => pilha.at(-1) ?? null;
  const secaoDe = id => secoes.find(s => s.id === id);
  const visiveis = () => secoes.filter(s => !s.visivel || s.visivel()).sort((a, b) => (a.ordem ?? 99) - (b.ordem ?? 99));

  function ctxDe(secao) {
    return { secao, ir: (tela, params = {}) => { pilha.push({ secaoId: secao.id, tela, params }); desenhar(true); },
      voltar, fechar, atualizar: () => desenhar(true), avisar };
  }
  function avisar(texto) {
    const a = $('.pg-aviso'); a.textContent = texto; a.classList.add('on');
    clearTimeout(avisoTimer); avisoTimer = setTimeout(() => a.classList.remove('on'), 2600);
  }
  function conteudo() {
    const p = atual();
    if (!p) return { titulo: 'Gestão da loja', html: grade(visiveis().map(s => card({ ir: '__secao', params: { id: s.id }, icone: s.icone, titulo: s.titulo, sub: s.sub?.() ?? '', badge: s.badge?.() ?? null }))) };
    const s = secaoDe(p.secaoId), f = s?.telas?.[p.tela];
    if (!f) return { titulo: s?.titulo ?? 'Gestão', html: vazio('Tela indisponível.') };
    try { const r = f(p.params ?? {}, ctxDe(s)); return { titulo: r.titulo ?? s.titulo, html: r.html }; }
    catch (e) { console.error(e); return { titulo: s.titulo, html: vazio('Não foi possível carregar esta tela.') }; }
  }
  let tocando = false; // não refaz a tela entre pointerdown e click (o toque não se perde)
  function desenhar(forcar = false) {
    if (!aberto || (!forcar && tocando)) return;
    const { titulo, html } = conteudo();
    const chave = titulo + '\u0000' + html;
    if (!forcar && chave === ultimoHtml) return;
    const rolagem = corpo.scrollTop, mesmaTela = ultimoHtml.split('\u0000')[0] === titulo;
    ultimoHtml = chave;
    $('#pgTitulo').textContent = titulo;
    corpo.innerHTML = html;
    if (mesmaTela) corpo.scrollTop = rolagem; else corpo.scrollTop = 0;
    $('.pg-voltar').hidden = !pilha.length;
  }
  function abrir(secaoId = null, tela = 'inicio', params = {}) {
    pilha = [];
    if (secaoId && secaoDe(secaoId)) { if (tela !== 'inicio') pilha.push({ secaoId, tela: 'inicio', params: {} }); pilha.push({ secaoId, tela, params }); } // Voltar sobe um nível
    aberto = true; tocando = false; abertoEm = Date.now(); fundo.hidden = false; ultimoHtml = ''; desenhar(true);
    requestAnimationFrame?.(() => fundo.classList.add('vis'));
    aoMudar(true);
  }
  function fechar() { if (!aberto) return; aberto = false; tocando = false; fundo.classList.remove('vis'); fundo.hidden = true; pilha = []; aoMudar(false); }
  // [3.13] abre outra seção EMPILHADA sobre a atual (Voltar retorna à tela de origem, p.ex. Estoque → Marcas e contratos → Voltar → Estoque)
  function empilhar(secaoId, tela = 'inicio', params = {}) {
    if (!aberto || !secaoDe(secaoId)) return abrir(secaoId, tela, params);
    pilha.push({ secaoId, tela, params }); desenhar(true);
  }
  function voltar() { if (pilha.length) { pilha.pop(); desenhar(true); } else fechar(); }

  fundo.addEventListener('click', e => {
    if (e.target === fundo) { if (Date.now() - abertoEm > 450) fechar(); return; } // o clique do próprio toque que abriu o painel não o fecha
    if (e.target.closest('.pg-fechar')) { fechar(); return; }
    if (e.target.closest('.pg-voltar')) { voltar(); return; }
    const b = e.target.closest('[data-ir],[data-acao]'); if (!b || b.disabled) return;
    if (b.dataset.ir === '__secao') { const p = JSON.parse(b.dataset.params), sec = secaoDe(p.id); if (sec?.aoEntrar) { sec.aoEntrar(ctxDe(sec)); return; } pilha.push({ secaoId: p.id, tela: 'inicio', params: {} }); desenhar(true); return; }
    const p = atual(), s = p ? secaoDe(p.secaoId) : null; if (!s) return;
    if (b.dataset.ir) { pilha.push({ secaoId: s.id, tela: b.dataset.ir, params: b.dataset.params ? JSON.parse(b.dataset.params) : {} }); desenhar(true); return; }
    try { s.acao?.(b.dataset.acao, { ...b.dataset }, ctxDe(s)); } catch (er) { avisar(er.message || 'Ação indisponível.'); }
    desenhar(true);
  });
  document.addEventListener('keydown', e => { if (aberto && e.key === 'Escape') fechar(); });
  fundo.addEventListener('pointerdown', () => { tocando = true; }, true);
  for (const ev of ['pointerup', 'pointercancel']) fundo.addEventListener(ev, () => setTimeout(() => { tocando = false; }, 350), true);
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'wheel'])
    fundo.addEventListener(ev, e => e.stopPropagation()); // gestos do painel não movem a câmera

  return { registrar: s => { secoes.push(s); desenhar(true); }, abrir, empilhar, fechar, voltar, aberto: () => aberto,
    alternar: (id) => (aberto ? fechar() : abrir(id)), atualizar: () => desenhar(false), avisar,
    estado: () => ({ aberto, pilha: pilha.map(p => ({ ...p })) }) };
}
