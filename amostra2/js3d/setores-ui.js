// Lojas 1000 — 3.14 bloco 3: interface de SETORES (botão na HUD + painel). Criação manual (departamento → dois cantos no piso →
// confirmar), sugestão automática com confirmação, remoção e designação de setorista. Textos em pt-BR.
import { DEPARTAMENTOS, PARAMETROS_SETORISTA_POR_RARIDADE, VISUAL_RARIDADE } from '../dados/setores.js';

export function criarSetoresUI({ setores, setores3d, raiz, pegarTile, pavimentoAtual, vendedores, aoMudar, bloqueioAtivo = () => false, setorAtivo = () => false }) {
  const btn = document.createElement('button'); btn.id = 'btnsetores'; btn.type = 'button'; btn.textContent = 'Setores'; btn.setAttribute('aria-label', 'Setores');
  const ponto = document.createElement('i'); ponto.className = 'st-ponto'; ponto.hidden = true; btn.appendChild(ponto);
  const painel = document.createElement('div'); painel.id = 'setores3d'; painel.hidden = true; painel.setAttribute('role', 'dialog'); painel.setAttribute('aria-label', 'Setores');
  // [19/12] D-708: painel de informações do setor (toque na placa ou no piso)
  const info = document.createElement('div'); info.id = 'setorInfo'; info.hidden = true; info.setAttribute('role', 'dialog'); info.setAttribute('aria-label', 'Informações do setor');
  raiz.append(btn, painel, info);
  let infoId = null, infoHtml = '';
  let aberto = false, demarcando = null, cantoA = null, area = null, msg = '', ultimoHtml = '';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function validar() { if (!demarcando || !area) return { ok: false }; return setores.validarArea(demarcando.dep, demarcando.pav, area); }
  function areaDe(a, b) { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.abs(a.x - b.x) + 1, h: Math.abs(a.y - b.y) + 1 }; }
  function desenhar() {
    const sug = setores.sugestoes(); ponto.hidden = !sug.length;
    if (!aberto) { painel.hidden = true; ultimoHtml = ''; return; }
    painel.hidden = false;
    let h = '<header><strong>Setores</strong><button type="button" data-a="fechar" aria-label="Fechar">×</button></header>';
    if (demarcando) {
      const v = validar();
      h += `<p class="st-dica">${esc(DEPARTAMENTOS[demarcando.dep].nome)}: ${!cantoA ? 'toque no piso para marcar o primeiro canto.' : !area ? 'toque no piso para marcar o canto oposto.' : v.ok ? 'área válida. Confirme para criar o setor.' : esc(v.motivo ?? 'Área inválida.')}</p>`;
      h += `<div class="st-linha"><button type="button" data-a="cancelar">Cancelar</button><button type="button" data-a="refazer"${cantoA ? '' : ' disabled'}>Refazer</button><button type="button" class="st-ok" data-a="confirmar"${v.ok ? '' : ' disabled'}>Criar setor</button></div>`;
    } else {
      for (const s of sug) h += `<div class="st-sug"><span>${s.objetoIds.length} móveis de ${esc(DEPARTAMENTOS[s.departamento].nome)} juntos. Criar setor?</span><div><button type="button" class="st-ok" data-a="aceitar" data-k="${esc(s.chave)}">Criar</button><button type="button" data-a="recusar" data-k="${esc(s.chave)}">Agora não</button></div></div>`;
      h += '<div class="st-linha st-novo">' + Object.entries(DEPARTAMENTOS).map(([id, d]) => `<button type="button" data-a="novo" data-d="${id}">+ ${esc(d.nome)}</button>`).join('') + '</div>';
      const lista = setores.lista();
      if (!lista.length) h += '<p class="st-dica">Nenhum setor criado. Móveis fora de setor funcionam normalmente, sem bônus de organização.</p>';
      const vs = vendedores();
      for (const s of lista) {
        const atual = setores.setoristasDe(s.id);
        h += `<div class="st-item" data-s="${s.id}"><div><strong>${esc(DEPARTAMENTOS[s.departamento].nome)}</strong> <small>${s.pavimento === 'terreo' ? 'Térreo' : 'Superior'} · ${s.origem === 'automatico' ? 'automático' : 'manual'} · nível ${esc(s.nivel)}</small></div>`;
        h += `<label>Setorista <select data-a="setorista" data-s="${s.id}"><option value="">Nenhum</option>${vs.map(v => `<option value="${esc(v.id)}"${atual.includes(v.id) ? ' selected' : ''}>${esc(v.nome)}</option>`).join('')}</select></label>`;
        h += `<button type="button" data-a="remover" data-s="${s.id}">Remover</button></div>`;
      }
    }
    if (msg) h += `<p class="st-msg">${esc(msg)}</p>`;
    // [correção 18/12] a HUD chama atualizar() a cada 0,25 s: reescrever o painel fechava o <select> aberto e apagava o toque, e a escolha
    // do setorista ficava impossível. Só reescreve se o conteúdo mudou e nunca enquanto um campo do painel está em foco/aberto.
    if (h === ultimoHtml) return;
    if (painel.contains(document.activeElement) && document.activeElement?.tagName === 'SELECT') return;
    ultimoHtml = h; painel.innerHTML = h;
  }
  const pct = (f, inverso = false) => { const v = Math.round((inverso ? 1 - f : f - 1) * 100); return (inverso ? '−' : '+') + v + '%'; };
  function desenharInfo() {
    const st = infoId && setores.obter(infoId);
    if (!st) { infoId = null; info.hidden = true; infoHtml = ''; return; }
    const dep = DEPARTAMENTOS[st.departamento], vis = VISUAL_RARIDADE[st.nivel] ?? VISUAL_RARIDADE.simples, b = PARAMETROS_SETORISTA_POR_RARIDADE[st.nivel] ?? PARAMETROS_SETORISTA_POR_RARIDADE.simples;
    const nomes = vendedores().filter(v => setores.setoristasDe(st.id).includes(v.id)).map(v => v.nome), ativo = setorAtivo(st.id);
    const h = `<header><strong>${esc(dep.nome)}</strong><button type="button" data-i="fechar" aria-label="Fechar">×</button></header>`
      + `<p class="si-raridade" style="--cor:${vis.css}"><i></i>Raridade: <b>${esc(vis.rotulo)}</b></p>`
      + `<ul class="si-bonus"><li>Negociação <b>${pct(b.negociacao)}</b></li><li>Consumo de estamina <b>${pct(b.consumoEstamina, true)}</b></li><li>Perda de humor <b>${pct(b.perdaHumor, true)}</b></li><li>Velocidade de reposição <b>${pct(b.eficienciaReposicao)}</b></li></ul>`
      + `<p class="si-func">Setorista: <b>${nomes.length ? esc(nomes.join(', ')) : 'nenhum'}</b></p>`
      + `<p class="si-estado ${ativo ? 'on' : 'off'}">${ativo ? '● Bônus ativo' : '○ Bônus inativo'}<small>${ativo ? '' : nomes.length ? ' — setorista fora da área' : ' — sem setorista'}</small></p>`
      + `<div class="st-linha"><button type="button" class="st-ok" data-i="atribuir">${nomes.length ? 'Trocar setorista' : 'Atribuir setorista'}</button></div>`;
    info.hidden = false; if (h !== infoHtml) { infoHtml = h; info.innerHTML = h; }
  }
  function abrirInfo(id) { if (!setores.obter(id)) return false; infoId = id; infoHtml = ''; desenharInfo(); return true; }
  function fecharInfo() { infoId = null; desenharInfo(); }
  info.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (!b) return; if (b.dataset.i === 'fechar') fecharInfo(); else if (b.dataset.i === 'atribuir') { fecharInfo(); abrir(); } });
  const atualizar = () => { desenhar(); desenharInfo(); };
  function abrir() { aberto = true; desenhar(); } function fechar() { aberto = false; cancelarDemarcacao(); desenhar(); }
  function cancelarDemarcacao() { demarcando = null; cantoA = null; area = null; setores3d.ocultarPrevia(); }

  btn.addEventListener('click', () => { aberto ? fechar() : abrir(); });
  painel.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b || b.tagName === 'SELECT') return; const a = b.dataset.a; msg = '';
    if (a === 'fechar') return fechar();
    if (a === 'novo') { demarcando = { dep: b.dataset.d, pav: pavimentoAtual() }; cantoA = null; area = null; }
    else if (a === 'cancelar') cancelarDemarcacao();
    else if (a === 'refazer') { cantoA = null; area = null; setores3d.ocultarPrevia(); }
    else if (a === 'confirmar') { const r = setores.criar({ departamento: demarcando.dep, pavimento: demarcando.pav, area, origem: 'manual' }); if (r.ok) { cancelarDemarcacao(); aoMudar(r.setor); } else msg = r.motivo; }
    else if (a === 'aceitar') { const r = setores.aceitar(b.dataset.k); if (r.ok) aoMudar(r.setor); else msg = r.motivo; }
    else if (a === 'recusar') setores.recusar(b.dataset.k);
    else if (a === 'remover') { setores.remover(b.dataset.s); aoMudar(null); }
    desenhar();
  });
  painel.addEventListener('change', e => {
    const s = e.target.closest('select[data-a=setorista]'); if (!s) return;
    for (const v of vendedores()) if (setores.setoristasDe(s.dataset.s).includes(v.id) && v.id !== s.value) setores.designar(v.id, null);
    if (s.value) setores.designar(s.value, s.dataset.s);
    aoMudar(null); ultimoHtml = ''; s.blur(); desenhar();
  });
  // toque no piso durante a demarcação (o chamador entrega o toque só quando não foi arrasto)
  function toque(cx, cy) {
    if (!aberto || !demarcando) return false;
    const t = pegarTile(cx, cy, demarcando.pav); if (!t) return true;
    if (!cantoA) { cantoA = t; area = { x: t.x, y: t.y, w: 1, h: 1 }; }
    else area = areaDe(cantoA, t);
    const v = validar(); setores3d.mostrarPrevia(demarcando.pav, area, v.ok); desenhar(); return true;
  }
  return { abrirInfo, fecharInfo, infoAberta: () => infoId, atualizar, toque, abrir, fechar, aberto: () => aberto, demarcando: () => !!demarcando, estado: () => ({ aberto, demarcando, cantoA, area, sugestoes: setores.sugestoes().length }) };
}
