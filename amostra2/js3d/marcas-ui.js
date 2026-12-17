// Lojas 1000 — Etapa 3.10: painel MARCAS (contratos, estoque) e relatório diário do Sr. Lima (dados TESTE).
// Só exibe e aciona js3d/comercio.js. Não calcula cobrança, vendas nem estoque; não guarda cópia autoritativa
// (a única memória local é a ESCOLHA de planos ainda não confirmada e o último relatório recebido).
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => Number.isFinite(v) ? v : null;
const brl = c => num(c) === null ? 'A definir' : 'R$ ' + (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const n = v => num(v) === null ? '—' : String(v);
const ROT = { simples: 'Simples', comum: 'Comum', premium: 'Premium' };
const rot = r => ROT[r] || (r ? String(r) : '—');
const MOTIVOS = {
  reputacao_insuficiente: 'reputação insuficiente', requisito_reputacao_a_definir: 'requisito de reputação a definir',
  bloqueio_contratual: 'bloqueio contratual', plano_a_definir: 'plano a definir', plano_desconhecido: 'plano desconhecido',
  requisitos_a_definir: 'requisitos a definir', marcos_pendentes: 'marcos pendentes', saldo_insuficiente: 'saldo insuficiente',
  linha_nao_desbloqueada: 'linha não desbloqueada', sem_contrato_ativo: 'sem contrato ativo', categoria_nao_contratada: 'categoria não contratada',
  carencia_reposicao: 'carência de reposição', sem_estoque: 'sem estoque', unidades_reservadas: 'unidades reservadas',
  nao_renovado: 'não renovado', mes_ja_confirmado: 'mês já confirmado', mes_anterior_nao_fechado: 'mês anterior não fechado',
  confirmacao_invalida: 'confirmação inválida', escolha_invalida_ou_duplicada: 'escolha inválida ou duplicada', reputacao_invalida: 'reputação inválida',
};
function motivo(m) {
  if (!m) return '';
  const cod = typeof m === 'string' ? m : (m.codigo ?? m.motivo ?? '');
  let t = MOTIVOS[cod] || String(cod).replace(/_/g, ' ');
  if (typeof m === 'object') {
    if (num(m.minima) !== null) t += ` (mín. ${m.minima}${num(m.atual) !== null ? `, atual ${m.atual}` : ''})`;
    if (num(m.ateDia) !== null) t += ` (até o dia ${m.ateDia})`;
  }
  return t;
}
const motivos = l => (Array.isArray(l) ? l : l ? [l] : []).map(motivo).filter(Boolean).join('; ');
const ESTADO_CONTRATO = { ativo: 'ATIVO', suspenso: 'SUSPENSO', sem_contrato: 'sem contrato' };
// ofertaId = JSON.stringify([marcaId, produtoId, raridade]) (contratos.chaveOferta); usado só como rótulo reserva.
function rotuloOferta(o, nomes = {}) {
  let marca = o.nomeMarca ?? nomes[o.marcaId], r = o.raridade, prod = o.produtoId;
  try { const [m, p, ra] = JSON.parse(o.ofertaId); marca ??= nomes[m] ?? m; prod ??= p; r ??= ra; } catch { /* id opaco */ }
  return `${marca ?? o.ofertaId ?? '?'} · ${rot(r)}${prod && prod !== 'televisor' ? ' · ' + prod : prod ? ' · TV' : ''}`;
}

export function criarMarcasUI({ raiz, comercio, aoMudar = () => {} }) {
  const botao = document.createElement('button');
  botao.id = 'btnMarcas'; botao.type = 'button'; botao.textContent = 'MARCAS';
  botao.setAttribute('aria-haspopup', 'dialog');
  const fundo = document.createElement('div');
  fundo.id = 'marcas3d'; fundo.hidden = true;
  fundo.innerHTML = `
    <div class="mc-janela" role="dialog" aria-modal="true" aria-label="Marcas, estoque e relatório diário (TESTE)">
      <div class="mc-barra"><h2>MARCAS</h2>
        <div class="mc-abas" role="tablist">
          <button type="button" role="tab" data-aba="contratos">Contratos</button>
          <button type="button" role="tab" data-aba="estoque">Estoque</button>
          <button type="button" role="tab" data-aba="relatorio">Relatório</button></div>
        <button type="button" class="mc-fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/></svg></button></div>
      <p class="mc-aviso">Dados TESTE — catálogo oficial a definir</p>
      <div class="mc-corpo" role="tabpanel"></div>
    </div>`;
  raiz.appendChild(botao); raiz.appendChild(fundo);
  const corpo = fundo.querySelector('.mc-corpo'), abas = [...fundo.querySelectorAll('[data-aba]')];
  let aba = 'contratos', abertoFlag = false, escolhas = new Map(), mesEscolhas = null, confirmando = false;
  let msg = { txt: '', ok: false }, resultado = null, relatorioLocal = null, ultimoHtml = '';

  const chamar = (f, ...a) => { try { return typeof comercio?.[f] === 'function' ? comercio[f](...a) : undefined; } catch (e) { return { ok: false, motivo: 'erro_interno', erro: String(e?.message ?? e) }; } };

  // --- Contratos ---
  function htmlContratos() {
    const r = chamar('resumo') || {}, prop = chamar('propostaMes') || {};
    const mes = prop.mes ?? r.mes;
    if (mesEscolhas !== mes) { // nova proposta: escolha inicial = pré-selecionada; nada local sobrevive a outro mês
      mesEscolhas = mes; escolhas = new Map(); confirmando = false; resultado = null; msg = { txt: '', ok: false };
      for (const m of prop.marcas ?? []) if (m.preSelecionada) escolhas.set(m.marcaId, m.preSelecionada);
    }
    const precisa = !!(r.precisaConfirmar ?? chamar('precisaConfirmar'));
    const nomes = Object.fromEntries((prop.marcas ?? []).map(m => [m.marcaId, m.nome]));
    const ativos = new Map((r.contratos ?? []).map(c => [c.marcaId, c]));
    let h = `<div class="mc-cab"><span>Mês ${n(mes)}</span><span>Dia ${n(r.dia)}${r.diaAberto ? ' (aberto)' : ''}</span>
      <span>Reputação TESTE: ${n(prop.reputacao ?? r.reputacao)}</span><span>Saldo: ${brl(r.saldoCentavos)}</span></div>`;
    h += `<p class="mc-lima">${precisa ? `Sr. Lima: os contratos do mês ${n(mes)} ainda precisam ser confirmados. Sem confirmar, a loja não abre o dia.` : `Contratos do mês ${n(mes)} confirmados.`}</p>`;
    if (!(prop.marcas ?? []).length) h += '<p class="mc-vazio">Nenhuma marca disponível (catálogo a definir).</p>';
    for (const m of prop.marcas ?? []) {
      const sel = escolhas.get(m.marcaId) ?? null, c = ativos.get(m.marcaId);
      h += `<section class="mc-marca" data-marca="${esc(m.marcaId)}"><h4>${esc(m.nome)}</h4>`;
      if (c) h += `<small>Contrato do mês: ${esc(ESTADO_CONTRATO[c.estado] || c.estado)}${c.raridade ? ' · ' + esc(rot(c.raridade)) : ''}${c.motivo ? ' · ' + esc(motivo(c.motivo)) : ''}</small>`;
      h += '<div class="mc-planos">';
      for (const p of m.planos ?? []) {
        const bloq = !p.ok ? motivos(p.bloqueios?.length ? p.bloqueios.map(b => b.codigo ?? b) : (p.motivo ? [{ codigo: p.motivo, minima: p.minima }] : [])) || 'indisponível' : '';
        h += `<button type="button" class="mc-plano" data-marca="${esc(m.marcaId)}" data-rar="${esc(p.raridade)}" aria-pressed="${sel === p.raridade}"${p.ok ? '' : ' disabled'}>
          <span>${esc(rot(p.raridade))}${m.preSelecionada === p.raridade ? ' · atual' : ''}</span>
          <span>${p.ok || num(p.mensalidadeCentavos) !== null ? brl(p.mensalidadeCentavos) + '/mês' : 'A definir'}</span>
          <small${p.ok ? '' : ' class="mc-bloq"'}>${p.ok ? (sel === p.raridade ? 'selecionado — toque para remover' : 'disponível') : 'bloqueado: ' + esc(bloq)}</small></button>`;
      }
      h += '</div>';
      if ((m.ofertas ?? []).length) {
        h += '<ul class="mc-ofertas">';
        for (const o of m.ofertas) {
          const id = o.ofertaId, livre = o.desbloqueada ?? o.desbloqueio?.ok ?? o.estado === 'desbloqueada';
          const mot = motivos(o.motivos ?? o.motivo);
          h += `<li><span><b>TV ${esc(rot(o.raridade))}</b> · cota ${n(o.cotaDiaria ?? o.cota)}/dia<small>Preço ${brl(o.precoCentavos)} · custo ${brl(o.custoCentavos)}${o.pagamentoCentavos != null ? ' · desbloqueio ' + brl(o.pagamentoCentavos) : ''}</small>
            ${livre ? '<small>Linha desbloqueada</small>' : `<small class="mc-bloq">${esc(mot || 'Linha bloqueada')}</small>`}</span>
            ${livre ? '' : `<button type="button" class="mc-btn" data-desbloquear="${esc(id)}"${o.podeDesbloquear === false ? ' disabled' : ''}>Desbloquear${o.pagamentoCentavos != null ? ' ' + brl(o.pagamentoCentavos) : ''}</button>`}</li>`;
        }
        h += '</ul>';
      }
      h += '</section>';
    }
    const dis = !precisa || !(prop.marcas ?? []).length ? ' disabled' : '';
    h += `<button type="button" class="mc-btn destaque mc-confirmar" data-confirmar${dis}>${confirmando ? `TOQUE DE NOVO para cobrar e confirmar o mês ${n(mes)}` : `Confirmar contratos do mês ${n(mes)}`}</button>`;
    h += `<p class="mc-msg${msg.ok ? ' ok' : ''}" aria-live="polite">${esc(msg.txt)}</p>`;
    if (!escolhas.size && precisa) h += '<small>Nenhum plano selecionado: confirmar assim deixa a loja sem contratos neste mês.</small>';
    if (resultado) {
      h += '<div class="mc-res"><b>Resultado da confirmação</b><ul>';
      for (const c of resultado.contratos ?? []) h += `<li><b>${esc(nomes[c.marcaId] ?? c.marcaId)}</b> ${esc(ESTADO_CONTRATO[c.estado] || c.estado)}${c.raridade ? ' · ' + esc(rot(c.raridade)) : ''}${num(c.mensalidadeCentavos) !== null && c.estado === 'ativo' ? ' · ' + brl(c.mensalidadeCentavos) : ''}${c.motivo ? ' · ' + esc(motivo(c.motivo)) : ''}</li>`;
      h += '</ul>';
      if (num(resultado.mensalidadesCentavos) !== null) h += `<b>Mensalidades cobradas: ${brl(resultado.mensalidadesCentavos)}</b>`;
      h += '</div>';
    }
    return h;
  }

  // --- Estoque ---
  function htmlEstoque() {
    const r = chamar('resumo') || {}, prop = chamar('propostaMes') || {};
    const nomes = Object.fromEntries((prop.marcas ?? []).map(m => [m.marcaId, m.nome]));
    let h = `<div class="mc-cab"><span>Dia ${n(r.dia)}${r.diaAberto ? ' (aberto)' : ' (fechado)'}</span><span>Mês ${n(r.mes)}</span><span>Reputação TESTE: ${n(r.reputacao)}</span></div>`;
    h += '<h3>Por oferta (marca / categoria)</h3>';
    const of = r.ofertas ?? [];
    h += of.length ? '<ul class="mc-est">' + of.map(o => `<li><b>${esc(rotuloOferta(o, nomes))}</b>
      <span>Geral: ${n(o.geral)}</span><span>Expostas: ${n(o.expostas)}</span><span>Reservadas: ${n(o.reservadas)}</span><span>Livres: ${n(o.livres)}</span>
      ${o.motivos?.length ? `<small class="mc-bloq">${esc(motivos(o.motivos))}</small>` : ''}</li>`).join('') + '</ul>' : '<p class="mc-vazio">Sem ofertas contratadas.</p>';
    h += '<h3>Por expositor</h3>';
    const ex = r.expositores ?? [];
    h += ex.length ? '<ul class="mc-exp">' + ex.map(e => `<li><b>${esc(e.id)} · TV ${esc(rot(e.raridade))}</b>
      <span>Capacidade: ${n(e.capacidade)}</span><span>Expostas: ${n(e.expostas)}</span><span>Vagas: ${n(e.vagas)}</span>
      ${(e.marcas ?? []).map(k => `<small>${esc(k.nomeMarca ?? nomes[k.marcaId] ?? k.marcaId)}: ${n(k.expostas)} expostas, ${n(k.reservadas)} reservadas, ${n(k.livres)} livres${k.motivos?.length ? ' — ' + esc(motivos(k.motivos)) : ''}</small>`).join('')}</li>`).join('') + '</ul>'
      : '<p class="mc-vazio">Nenhum expositor comercial (construa televisores simples, comuns ou premium).</p>';
    return h;
  }

  // --- Relatório ---
  function relatorioAtual() {
    if (relatorioLocal) return relatorioLocal;
    const l = chamar('relatorios');
    return Array.isArray(l) && l.length ? l[l.length - 1] : null;
  }
  function htmlRelatorio() {
    const r = relatorioAtual();
    if (!r) return '<p class="mc-lima">Sr. Lima: ainda não há dia fechado. O relatório aparece ao fim do turno.</p>';
    let h = `<p class="mc-lima">Sr. Lima — Relatório do dia ${n(r.dia)} (dados TESTE)</p>`;
    h += `<table class="mc-tabela"><tbody>
      <tr><td>Unidades vendidas</td><td>${n(r.quantidadeVendida)}</td></tr>
      <tr><td>Faturamento</td><td>${brl(r.faturamentoCentavos)}</td></tr>
      <tr><td>CMV (custo da mercadoria)</td><td>${brl(r.cmvCentavos)}</td></tr>
      <tr><td>Lucro bruto</td><td>${brl(r.lucroBrutoCentavos)}</td></tr>
      ${num(r.descarteCentavos) !== null ? `<tr><td>Descarte</td><td>${brl(r.descarteCentavos)}</td></tr>` : ''}
      ${num(r.mensalidadesCentavos) !== null ? `<tr><td>Mensalidades das marcas</td><td>${brl(r.mensalidadesCentavos)}</td></tr>` : ''}
      ${num(r.saldoCentavos) !== null ? `<tr><td><b>Saldo</b></td><td><b>${brl(r.saldoCentavos)}</b></td></tr>` : ''}</tbody></table>`;
    h += '<h3>Por marca e categoria</h3>';
    const po = r.porOferta ?? [];
    h += po.length ? `<div class="mc-tab-rol"><table class="mc-tabela"><thead><tr><th>Marca</th><th>Vend.</th><th>Fatur.</th><th>CMV</th><th>Lucro</th></tr></thead><tbody>${
      po.map(o => `<tr><td>${esc(o.nomeMarca ?? o.marcaId)} · ${esc(rot(o.raridade))}</td><td>${n(o.vendidas)}</td><td>${brl(o.faturamento)}</td><td>${brl(o.cmv)}</td><td>${brl(o.lucro)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="mc-vazio">Nenhuma venda de marca neste dia.</p>';
    const ef = r.estoqueFinal ?? [];
    if (ef.length) h += '<h3>Estoque ao fechar</h3><ul class="mc-est">' + ef.map(o => `<li><b>${esc(rotuloOferta(o))}</b><span>Geral: ${n(o.geral)}</span><span>Expostas: ${n(o.expostas)}</span></li>`).join('') + '</ul>';
    return h;
  }

  function desenharAbas() {
    abas.forEach(b => { const s = b.dataset.aba === aba; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; });
  }
  function atualizar() {
    const precisa = !!chamar('precisaConfirmar');
    botao.classList.toggle('pendente', precisa);
    botao.setAttribute('aria-label', precisa ? 'MARCAS — contratos do mês pendentes' : 'MARCAS');
    if (!abertoFlag) return;
    desenharAbas();
    const h = aba === 'contratos' ? htmlContratos() : aba === 'estoque' ? htmlEstoque() : htmlRelatorio();
    if (h !== ultimoHtml) { // não recria o DOM sem mudança (preserva toques e rolagem)
      const y = corpo.scrollTop; corpo.innerHTML = h; ultimoHtml = h; corpo.scrollTop = y;
    }
  }
  const redesenhar = () => { ultimoHtml = ''; atualizar(); };

  function abrir(a = 'contratos') {
    aba = ['contratos', 'estoque', 'relatorio'].includes(a) ? a : 'contratos';
    abertoFlag = true; fundo.hidden = false; confirmando = false; corpo.scrollTop = 0; redesenhar();
  }
  function fechar() { abertoFlag = false; fundo.hidden = true; confirmando = false; }
  const alternar = () => (abertoFlag ? fechar() : abrir(aba));

  function confirmar() {
    const prop = chamar('propostaMes') || {};
    const lista = [...escolhas].map(([marcaId, raridade]) => ({ marcaId, raridade }));
    const r = chamar('confirmarMes', lista);
    confirmando = false;
    if (r?.ok) {
      resultado = r; msg = { txt: `Contratos do mês ${n(prop.mes)} confirmados.`, ok: true };
    } else msg = { txt: 'Não confirmado: ' + (motivo(r?.motivo) || 'erro'), ok: false };
    redesenhar(); aoMudar(); atualizar();
  }
  fundo.addEventListener('click', ev => {
    const t = ev.target.closest('button'); if (!t) return;
    if (t.classList.contains('mc-fechar')) return fechar();
    if (t.dataset.aba) { aba = t.dataset.aba; confirmando = false; corpo.scrollTop = 0; return redesenhar(); }
    if (t.dataset.rar) {
      const m = t.dataset.marca; confirmando = false;
      if (escolhas.get(m) === t.dataset.rar) escolhas.delete(m); else escolhas.set(m, t.dataset.rar);
      return redesenhar();
    }
    if (t.dataset.desbloquear !== undefined) {
      const r = chamar('desbloquear', t.dataset.desbloquear);
      msg = r?.ok ? { txt: 'Linha desbloqueada.', ok: true } : { txt: 'Não desbloqueou: ' + (motivo(r?.motivo) || 'erro'), ok: false };
      redesenhar(); return aoMudar();
    }
    if ('confirmar' in t.dataset) {
      if (!confirmando) { confirmando = true; msg = { txt: 'A mensalidade de cada marca será cobrada agora.', ok: false }; return redesenhar(); }
      confirmar();
    }
  });
  fundo.addEventListener('pointerdown', ev => { if (ev.target === fundo) fechar(); });
  botao.addEventListener('click', alternar);
  fundo.addEventListener('keydown', ev => { if (ev.key === 'Escape') fechar(); });
  atualizar();
  return { abrir, fechar, alternar, aberto: () => abertoFlag, atualizar, mostrarRelatorio(r) { relatorioLocal = r ?? null; abrir('relatorio'); } };
}
