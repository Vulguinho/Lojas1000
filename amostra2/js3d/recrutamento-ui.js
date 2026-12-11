// Lojas 1000 — M4.3: tela de TESTES das campanhas de recrutamento (separada do HUD oficial).
// Só exibe e aciona js3d/recrutamento.js. Não contrata, não cria salários, não mexe na Equipe Ativa.
import { criarRecrutamento } from './recrutamento.js';
import { montarExibicao } from './cartas-funcionarios.js';
import { CONFIG_OFICIAL } from '../dados/campanhas-recrutamento.js';
import { configComValoresTeste } from '../dados/campanhas-testes.js';
import { PESOS_TESTE } from '../dados/geracao-cartas-teste.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const brl = v => 'R$ ' + v.toLocaleString('pt-BR');
const ROT_EV = { revelacao: 'Revelação', expiracao: 'Expirou', cobranca: 'Cobrança no fechamento' };

export function criarRecrutamentoUI({ raiz }) {
  const fundo = document.createElement('div');
  fundo.id = 'recr3d'; fundo.hidden = true;
  fundo.innerHTML = `
    <div class="rc-janela" role="dialog" aria-modal="true" aria-label="Campanhas de recrutamento (teste M4.3)">
      <div class="rc-barra"><h2>Campanhas · TESTE M4.3</h2>
        <select class="rc-dados" aria-label="Dados"><option value="teste">Valores de TESTE</option><option value="oficial">Dados oficiais</option></select>
        <button type="button" class="rc-fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/></svg></button></div>
      <div class="rc-corpo">
        <p class="rc-aviso-teste"></p>
        <div class="rc-relogio"><b class="rc-data"></b><button type="button" data-a="dia">+1 dia</button><button type="button" data-a="mes">+1 mês</button><button type="button" data-a="reset">Reiniciar</button></div>
        <div class="rc-modalidades"></div>
        <p class="rc-msg" aria-live="polite"></p>
        <h3>Campanha em andamento</h3><div class="rc-andamento"></div>
        <h3>Candidatos disponíveis</h3><ul class="rc-cands"></ul>
        <h3>Pagamentos</h3><ul class="rc-livro"></ul>
        <h3>Acontecimentos</h3><ul class="rc-log"></ul>
      </div>
    </div>`;
  raiz.appendChild(fundo);
  const q = s => fundo.querySelector(s);
  let rec, cfg, aberto = false, log = [];

  function novo() {
    const teste = q('.rc-dados').value === 'teste';
    cfg = teste ? configComValoresTeste() : CONFIG_OFICIAL;
    rec = criarRecrutamento({ config: cfg, pesos: teste ? PESOS_TESTE : null });
    log = []; q('.rc-msg').textContent = '';
    q('.rc-aviso-teste').textContent = teste ? 'Custos, prazos, validade e pesos de raridade abaixo são valores de TESTE, não oficiais.' : 'Dados oficiais: custos, prazos e validade ainda "A definir"; as campanhas recusam iniciar.';
    desenhar();
  }
  function desenhar() {
    const st = rec.estado();
    q('.rc-data').textContent = `Dia ${st.dia} · Mês ${rec.mes()} (dia ${rec.diaDoMes()}/${cfg.diasPorMes})`;
    const val = (v, f) => v == null ? 'A definir' : f(v);
    q('.rc-modalidades').innerHTML = Object.entries(cfg.modalidades).map(([k, m]) =>
      `<button type="button" data-mod="${k}"><b>${esc(m.rotulo)}</b><small>${val(m.custo, brl)} · ${val(m.diasParaRevelar, d => d + ' d')} · ${m.pagamento === 'imediato' ? 'paga ao iniciar' : 'cobrada no fechamento'}${m.limitePorMes ? ' · 1/mês' : ''}</small></button>`).join('');
    const and = st.campanhas.find(c => c.estado === 'andamento');
    q('.rc-andamento').textContent = and ? `${cfg.modalidades[and.modalidade].rotulo}: revela no dia ${and.diaRevelacao} (faltam ${and.diaRevelacao - st.dia})` : 'Nenhuma';
    q('.rc-cands').innerHTML = st.candidatos.length ? st.candidatos.map(c => {
      const d = montarExibicao(c.carta), at = d.atributos.map(a => a.nome[0] + a.valor).join(' ');
      return `<li style="--rar:${d.cor}" data-cand="${esc(c.candidatoId)}"><b>${esc(d.raridadeRotulo)}</b> ${esc(d.nome)} · ${esc(d.especialidade)}<span>${at}</span><small>${esc(cfg.modalidades[c.modalidade].rotulo)} · revelado dia ${c.reveladoEmDia} · expira dia ${c.expiraEmDia}${d.exemplo ? ' · EXEMPLO DE TESTE' : ''}</small></li>`;
    }).join('') : '<li class="vazio">Nenhum</li>';
    const pend = st.programadas.filter(p => !p.paga).map(p => `<li class="prog">A pagar no fechamento do mês ${p.mesCobranca}: ${brl(p.valor)} — ${esc(p.descricao)}</li>`);
    const pagos = st.livro.map(l => `<li>Dia ${l.dia}: −${brl(l.valor)} — ${esc(l.descricao)}</li>`);
    q('.rc-livro').innerHTML = pend.concat(pagos).join('') || '<li class="vazio">Nenhum lançamento</li>';
    q('.rc-log').innerHTML = log.slice(-8).reverse().map(e => `<li>Dia ${e.dia}: ${ROT_EV[e.tipo] || e.tipo}${e.valor ? ' ' + brl(e.valor) : ''}${e.candidatos ? ' (' + e.candidatos.length + ' candidatos)' : ''}</li>`).join('') || '<li class="vazio">—</li>';
  }
  fundo.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const msg = q('.rc-msg'); msg.textContent = '';
    if (b.dataset.mod) { try { rec.iniciarCampanha(b.dataset.mod); } catch (er) { msg.textContent = er.message; } }
    else if (b.dataset.a === 'dia') log.push(...rec.avancarDia());
    else if (b.dataset.a === 'mes') log.push(...rec.avancarMes());
    else if (b.dataset.a === 'reset') return novo();
    desenhar();
  });
  q('.rc-dados').addEventListener('change', novo);
  const abrir = () => { aberto = true; fundo.hidden = false; if (!rec) novo(); else desenhar(); aoMudarClasse(true); };
  const fechar = () => { aberto = false; fundo.hidden = true; aoMudarClasse(false); };
  const aoMudarClasse = v => fundo.classList.toggle('vis', v);
  q('.rc-fechar').addEventListener('click', fechar);
  window.addEventListener('keydown', e => { if (aberto && e.key === 'Escape') fechar(); });
  for (const ev of ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel']) fundo.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  return { abrir, fechar, alternar: () => (aberto ? fechar() : abrir()), aberto: () => aberto, api: () => rec };
}
