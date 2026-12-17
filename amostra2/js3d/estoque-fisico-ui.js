// Lojas 1000 — Etapa 3.10: painel "Estoque físico" (depósito). Dados TESTE.
// Só LÊ comercio.estoqueFisico() (saldo geral armazenado, ainda não exposto). Não guarda inventário próprio,
// não altera estoque e não mistura com o painel MARCAS nem com as informações de expositores.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const inteiro = v => Number.isFinite(v) ? Math.max(0, Math.trunc(v)) : null;
const q = v => inteiro(v) === null ? '—' : inteiro(v).toLocaleString('pt-BR');
const ROT = { simples: 'Simples', comum: 'Comum', premium: 'Premium' };
const ORDEM_ROT = { simples: 0, comum: 1, premium: 2 };
const rot = r => ROT[r] || (r ? String(r) : '—');
const MOTIVOS = { sem_estoque: 'sem estoque', sem_contrato_ativo: 'sem contrato ativo', categoria_nao_contratada: 'categoria não contratada', carencia_reposicao: 'carência de reposição' };
function motivos(l) {
  return (Array.isArray(l) ? l : l ? [l] : []).map(m => {
    const c = typeof m === 'string' ? m : (m?.codigo ?? m?.motivo ?? '');
    return MOTIVOS[c] || String(c).replace(/_/g, ' ');
  }).filter(Boolean).join('; ');
}

export function criarEstoqueFisicoUI({ raiz, comercio, aoMudar = () => {} }) {
  const fundo = document.createElement('div');
  fundo.id = 'estoque-fisico3d'; fundo.hidden = true;
  fundo.innerHTML = `
    <div class="ef-janela" role="dialog" aria-modal="true" aria-label="Estoque físico (TESTE)">
      <div class="ef-barra"><h2>Estoque físico</h2>
        <button type="button" class="ef-fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/></svg></button></div>
      <p class="ef-aviso">Dados TESTE — catálogo oficial a definir</p>
      <div class="ef-corpo"></div>
    </div>`;
  raiz.appendChild(fundo);
  const corpo = fundo.querySelector('.ef-corpo');
  let abertoFlag = false, ultimoHtml = '';

  function ler() {
    try { return typeof comercio?.estoqueFisico === 'function' ? comercio.estoqueFisico() : null; }
    catch { return null; }
  }
  function agrupar(itens) { // marca -> raridades (ordem simples/comum/premium)
    const m = new Map();
    for (const it of Array.isArray(itens) ? itens : []) {
      const k = it.marcaId ?? it.nomeMarca ?? it.ofertaId ?? '?';
      if (!m.has(k)) m.set(k, { nome: it.nomeMarca ?? it.marcaId ?? '?', linhas: [] });
      m.get(k).linhas.push(it);
    }
    for (const g of m.values()) g.linhas.sort((a, b) => (ORDEM_ROT[a.raridade] ?? 9) - (ORDEM_ROT[b.raridade] ?? 9));
    return [...m.values()];
  }
  function html() {
    const d = ler();
    if (!d || typeof d !== 'object') return '<p class="ef-vazio">Estoque indisponível no momento.</p>';
    const cats = Array.isArray(d.categorias) ? d.categorias : [];
    const total = inteiro(d.totalUnidades) ?? cats.reduce((s, c) => s + (inteiro(c.totalUnidades) ?? 0), 0);
    const estado = d.diaAberto ? 'Dia aberto' : 'Dia fechado';
    let h = `<div class="ef-cab"><span>Dia ${q(d.dia)}</span><span>${estado}</span><span class="ef-total">Total armazenado: <b>${q(total)}</b></span></div>
      <small class="ef-nota">Mercadoria no depósito, ainda não exposta nas prateleiras.</small>`;
    if (!cats.length || total === 0) {
      h += '<p class="ef-vazio">Depósito vazio — as entregas chegam no início do dia.</p>';
      if (!cats.length) return h;
    }
    for (const c of cats) {
      h += `<section class="ef-cat"><h3><span>${esc(c.nome ?? c.produtoId)}</span><b>${q(c.totalUnidades)}</b></h3>`;
      const marcas = agrupar(c.itens);
      if (!marcas.length) h += '<p class="ef-vazio">Nenhuma linha desbloqueada nesta categoria.</p>';
      for (const m of marcas) {
        h += `<div class="ef-marca"><h4>${esc(m.nome)}</h4><ul>`;
        for (const it of m.linhas) {
          const mot = motivos(it.motivos), zero = !(inteiro(it.quantidade) > 0);
          h += `<li class="${zero ? 'ef-zero' : ''}" data-rar="${esc(it.raridade)}"><span class="ef-rar ef-rar-${esc(it.raridade)}">${esc(rot(it.raridade))}</span><b class="ef-qtd">${q(it.quantidade)}</b>${mot ? `<small>${esc(mot)}</small>` : ''}</li>`;
        }
        h += '</ul></div>';
      }
      h += '</section>';
    }
    return h;
  }
  function atualizar() {
    if (!abertoFlag) return;
    const h = html();
    if (h === ultimoHtml) return;
    const rol = corpo.scrollTop; ultimoHtml = h; corpo.innerHTML = h; corpo.scrollTop = rol;
  }
  function abrir() {
    if (abertoFlag) { atualizar(); return; }
    abertoFlag = true; ultimoHtml = ''; fundo.hidden = false; atualizar(); corpo.scrollTop = 0;
    fundo.querySelector('.ef-fechar').focus({ preventScroll: true }); aoMudar(true);
  }
  function fechar() {
    if (!abertoFlag) return;
    abertoFlag = false; fundo.hidden = true; aoMudar(false);
  }
  const alternar = () => (abertoFlag ? fechar() : abrir());
  fundo.querySelector('.ef-fechar').addEventListener('click', fechar);
  fundo.addEventListener('click', e => { if (e.target === fundo) fechar(); });
  fundo.addEventListener('keydown', e => { if (e.key === 'Escape') fechar(); });
  return { abrir, fechar, alternar, aberto: () => abertoFlag, atualizar };
}
