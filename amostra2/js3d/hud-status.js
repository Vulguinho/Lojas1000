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
    <span class="hs-tempoctl" hidden>
      <span class="hs-tempo hs-analogico" role="progressbar" aria-label="Tempo do expediente" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i class="hs-fill"></i><i class="hs-ponteiro"></i><i class="hs-centro"></i></span>
      <span class="hs-t" aria-live="off"></span>
      <span class="hs-botoes"><button type="button" class="hs-pausa" aria-label="Pausar"></button><button type="button" class="hs-vel" aria-label="Acelerar 2 vezes" aria-pressed="false">&raquo;</button></span>
    </span>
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
    const aberto = e.fase !== 'fechado';
    el.dataset.fase = e.fase;
    // [3.13] relógio do turno: tempo restante + fase; pausa (⏸/▶) e aceleração 2× (»)
    const ctl = q('.hs-tempoctl'); ctl.hidden = !aberto;
    if (aberto) {
      const rest = Math.max(0, Math.ceil(e.duracaoSeg - e.tempoSeg)), nomes = { preparacao: 'Preparação', aberta: 'Loja aberta', encerramento: 'Encerramento' };
      set(q('.hs-t'), `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')} · ${nomes[e.faseTurno] || ''}`); relogio(e.tempoSeg, e.duracaoSeg);
      set(q('.hs-pausa'), e.pausado ? '▶' : '⏸'); q('.hs-pausa').setAttribute('aria-label', e.pausado ? 'Retomar' : 'Pausar');
      q('.hs-pausa').disabled = e.fase !== 'aberto';
      const v = q('.hs-vel'); v.classList.toggle('on', e.velocidade > 1); v.setAttribute('aria-pressed', e.velocidade > 1 ? 'true' : 'false'); v.disabled = e.fase === 'pronto_para_encerrar';
    }
  }
  // [correção 18/12] relógio ANALÓGICO: o ponteiro parte das 12 h e dá UMA volta no turno (270 s de simulação); a fatia percorrida fica vermelha.
  // Lê o tempo de simulação a cada quadro (quadro()), então acompanha 2× e para na pausa sem depender do ciclo de 0,25 s da barra.
  let grauAnterior = -1;
  function relogio(tempo, duracao) {
    const f = duracao > 0 ? Math.min(1, Math.max(0, tempo / duracao)) : 0, grau = Math.round(f * 3600) / 10;
    if (grau === grauAnterior) return; grauAnterior = grau;
    const d = q('.hs-tempo'); d.style.setProperty('--grau', grau + 'deg'); d.setAttribute('aria-valuenow', String(Math.round(f * 100)));
  }
  function quadro() { const r = expediente.tempo?.(); if (r) relogio(r.tempoSeg, r.duracaoSeg); }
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
  return { atualizar, quadro, avisar: msg };
}
