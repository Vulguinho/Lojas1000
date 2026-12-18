// Lojas 1000 — Etapa 3.11: barra superior de status (dia, saldo, vendedores, expediente e botão principal contextual).
// Só lê expediente/economia/recrutamento. A estrutura é criada uma vez; atualizar() apenas troca textos (não recria botões).
import { brl } from './painel-gestao.js';
import { iconeComFallback, urlKit15 } from './ui-kit15.js';

export function criarHudStatus({ raiz, expediente, economia, recrutamento, aoAbrirPainel = () => {} }) {
  const el = document.createElement('div');
  el.id = 'hudStatus';
  el.innerHTML = `${iconeComFallback(urlKit15('icones', 'calendario'), '', 'hs-ico hs-ico-x')}<button type="button" class="hs-dia" aria-label="Abrir expediente"></button>
    ${iconeComFallback(urlKit15('icones', 'caixa'), '', 'hs-ico hs-ico-x')}<span class="hs-saldo" aria-label="Saldo"></span><span class="hs-equipe" aria-label="Vendedores ativos">${iconeComFallback(urlKit15('icones', 'funcionarios'), '👤', 'hs-ico')}<span class="hs-n"></span></span>
    <button type="button" class="hs-principal"></button>
    <span class="hs-tempo" role="progressbar" aria-label="Tempo do expediente" aria-valuemin="0" aria-valuemax="100"><i></i></span>
    <span class="hs-tempoctl" hidden><button type="button" class="hs-pausa" aria-label="Pausar"></button><span class="hs-relogio" aria-label="Tempo do turno">${iconeComFallback(urlKit15('icones', 'relogio'), '⏱', 'hs-ico')}<span class="hs-t"></span></span><button type="button" class="hs-vel" aria-label="Acelerar 1,5 vezes" aria-pressed="false">&raquo;</button></span>
    <span class="hs-msg" role="status" aria-live="polite"></span>`;
  raiz.appendChild(el);
  const q = s => el.querySelector(s), btn = q('.hs-principal');
  let acaoAtual = null, timer = 0;
  const msg = (t, ms = 2600) => { const m = q('.hs-msg'); m.textContent = t; m.classList.toggle('gr', t === 'LOJA ABERTA'); m.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => m.classList.remove('on'), ms); };
  const set = (n, t) => { if (n.textContent !== t) n.textContent = t; };

  function atualizar() {
    const e = expediente.estado();
    set(q('.hs-dia'), `Dia ${e.dia} · Mês ${e.mes}`);
    set(q('.hs-saldo'), brl(economia.saldo()));
    set(q('.hs-n'), String(recrutamento.resumoEquipe().total)); // kit 15: o ícone de Funcionários substitui o emoji; fallback = 👤
    q('.hs-equipe').title = 'Vendedores ativos';
    let texto, acao, desab = false;
    if (e.fase === 'fechado') {
      if (e.motivo === 'confirmar_contratos') { texto = 'Contratos do mês'; acao = 'contratos'; }
      else { texto = 'Abrir loja'; acao = 'abrir'; desab = !e.podeAbrir; }
    } else if (e.fase === 'pronto_para_encerrar') { texto = 'Encerrar dia'; acao = 'encerrar'; }
    else { texto = e.fase === 'encerrando' ? 'Encerrando…' : 'Encerrar dia'; acao = 'encerrar'; desab = true; }
    set(btn, texto); btn.disabled = desab; acaoAtual = acao;
    btn.classList.toggle('hs-alerta', acao === 'contratos');
    const t = q('.hs-tempo'), aberto = e.fase !== 'fechado';
    t.hidden = !aberto;
    if (aberto) { const p = e.duracaoSeg > 0 ? Math.min(100, Math.max(0, Math.round(e.tempoSeg / e.duracaoSeg * 100))) : 0; t.firstElementChild.style.width = p + '%'; t.setAttribute('aria-valuenow', String(p)); }
    el.dataset.fase = e.fase;
    // [3.13] relógio do turno: tempo restante + fase; pausa (⏸/▶) e aceleração 1,5× (»)
    const ctl = q('.hs-tempoctl'); ctl.hidden = !aberto;
    if (aberto) {
      const rest = Math.max(0, Math.ceil(e.duracaoSeg - e.tempoSeg)), nomes = { preparacao: 'Preparação', aberta: 'Loja aberta', encerramento: 'Encerramento' };
      set(q('.hs-t'), `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')} · ${nomes[e.faseTurno] || ''}`);
      set(q('.hs-pausa'), e.pausado ? '▶' : '⏸'); q('.hs-pausa').setAttribute('aria-label', e.pausado ? 'Retomar' : 'Pausar');
      q('.hs-pausa').disabled = e.fase !== 'aberto';
      const v = q('.hs-vel'); v.classList.toggle('on', e.velocidade > 1); v.setAttribute('aria-pressed', e.velocidade > 1 ? 'true' : 'false'); v.disabled = e.fase === 'pronto_para_encerrar';
    }
  }
  el.addEventListener('click', ev => {
    if (ev.target.closest('.hs-pausa')) { expediente.alternarPausa(); atualizar(); return; }
    if (ev.target.closest('.hs-vel')) { expediente.alternarVelocidade(); atualizar(); return; }
    if (ev.target.closest('.hs-dia')) { aoAbrirPainel('expediente'); return; }
    if (ev.target.closest('.hs-principal') && !btn.disabled) {
      if (acaoAtual === 'contratos') { aoAbrirPainel('marcas'); return; }
      const r = acaoAtual === 'abrir' ? expediente.abrir() : expediente.encerrar();
      if (!r?.ok) { if (r?.motivo === 'confirmar_contratos') aoAbrirPainel('marcas'); else msg(r?.mensagem || r?.motivo || 'Ação indisponível.'); }
      atualizar();
    }
  });
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'touchstart', 'touchmove', 'wheel']) el.addEventListener(ev, e => e.stopPropagation());
  atualizar();
  return { atualizar, avisar: msg };
}
