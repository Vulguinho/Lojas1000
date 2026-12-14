// Lojas 1000 — M4.3–M4.7: tela de TESTES das campanhas, contratação, Equipe Ativa, presença e movimentação na loja (separada do HUD oficial).
// Só exibe e aciona js3d/recrutamento.js. A lista de contratados é separada da futura Equipe Ativa.
import { criarRecrutamento } from './recrutamento.js';
import { montarExibicao } from './cartas-funcionarios.js';
import { CONFIG_OFICIAL } from '../dados/campanhas-recrutamento.js';
import { configComValoresTeste } from '../dados/campanhas-testes.js';
import { PESOS_TESTE } from '../dados/geracao-cartas-teste.js';
import { CONTRATACAO_OFICIAL } from '../dados/contratacao.js';
import { contratacaoComValoresTeste } from '../dados/contratacao-testes.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const brl = v => 'R$ ' + v.toLocaleString('pt-BR');
const ROT_EV = { revelacao: 'Revelação', expiracao: 'Expirou', cobranca: 'Cobrança no fechamento', salario: 'Salário pago' };

export function criarRecrutamentoUI({ raiz, economia = null, aoFecharMes, aoMudar = null, ocupantes = () => [], movimento = null, construidos = () => [], rotinas = () => [], clientesUI = null }) {
  const fundo = document.createElement('div');
  fundo.id = 'recr3d'; fundo.hidden = true;
  fundo.innerHTML = `
    <div class="rc-janela" role="dialog" aria-modal="true" aria-label="Campanhas e contratação (teste M4.4)">
      <div class="rc-barra"><h2>Campanhas, contratação e equipe · TESTE M5.1</h2>
        <select class="rc-dados" aria-label="Dados"><option value="teste">Valores de TESTE</option><option value="oficial">Dados oficiais</option></select>
        <button type="button" class="rc-fechar" aria-label="Fechar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/></svg></button></div>
      <div class="rc-corpo">
        <p class="rc-aviso-teste"></p>
        <div class="rc-relogio"><b class="rc-data"></b><button type="button" data-a="dia">+1 dia</button><button type="button" data-a="mes">+1 mês</button><button type="button" data-a="reset">Reiniciar</button></div>
        <div class="rc-modalidades"></div>
        <p class="rc-financeiro"></p><p class="rc-msg" aria-live="polite"></p>
        <h3>Campanha em andamento</h3><div class="rc-andamento"></div>
        <h3>Candidatos disponíveis</h3><ul class="rc-cands"></ul>
        <h3 class="rc-h-ativa">Equipe Ativa</h3><div class="rc-mov-barra"><button type="button" data-a="passeio"></button></div><ul class="rc-ativa"></ul>
        <h3 class="rc-h-equipe">Contratados</h3><ul class="rc-equipe"></ul>
        <h3>Registros do recrutamento (incluem simulações TESTE)</h3><ul class="rc-livro"></ul>
        <h3 class="rc-h-obras">Loja construída</h3><ul class="rc-obras"></ul>
        <h3>Rotinas (teste M5.0)</h3><ul class="rc-rotinas"></ul>
        <h3>Clientes (teste M5.1)</h3><div class="rc-mov-barra"><label>Abordagem · TESTE <select class="rc-abordagem"><option value="automatico">Comportamento: Automático (TESTE)</option><option value="produto">A — Procurar produto</option><option value="aguardar">B — Aguardar abordagem</option><option value="vendedor">C — Procurar vendedor</option></select></label><button type="button" data-a="chamarcli">Chamar cliente</button><button type="button" data-a="autocli"></button></div><ul class="rc-clientes"></ul>
        <h3>Acontecimentos</h3><ul class="rc-log"></ul>
      </div>
    </div>`;
  raiz.appendChild(fundo);
  const q = s => fundo.querySelector(s);
  let rec, cfg, cfgC, aberto = false, log = [], confirmacao=null;

  function novo(preservar=false) {
    const anterior=preservar && rec ? rec.estado() : null;
    confirmacao=null;
    const teste = q('.rc-dados').value === 'teste';
    cfg = teste ? configComValoresTeste() : CONFIG_OFICIAL;
    cfgC = teste ? contratacaoComValoresTeste() : CONTRATACAO_OFICIAL;
    rec = criarRecrutamento({ economia, estado:anterior, aoFecharMes, config: cfg, pesos: teste ? PESOS_TESTE : null, contratacao: cfgC });
    log = []; q('.rc-msg').textContent = '';
    q('.rc-aviso-teste').textContent = teste ? 'Custos, prazos, validade, pesos de raridade, taxas e salário da Lendária abaixo são valores de TESTE, não oficiais.' : 'Dados oficiais: custos, prazos, validade e taxas de contratação ainda "A definir"; campanhas e contratações recusam.';
    desenhar();
  }
  // texto de movimentação: atualizado sem recriar o DOM (para não perder toques nos botões)
  function atualizarObras() {
    const l = construidos(), el = q('.rc-obras'); if (!el) return;
    q('.rc-h-obras').textContent = `Loja construída (${l.length})`;
    const html = l.length ? l.map(o => `<li><b>${esc(o.objetoId)}</b> ${esc(o.estruturaId)} · produto: ${o.produtoId ? esc(o.produtoId) : 'nenhum'} · ${esc(o.pavimento)} (${o.grade.x}, ${o.grade.y}) ${o.grade.w}×${o.grade.h} · ${o.rotacaoGraus}°<small>${o.versao ? 'versão ' + esc(o.versao) : 'paleta de teste'}${o.origemCatalogo ? ' · catálogo: ' + esc(o.origemCatalogo) : ''}</small></li>`).join('') : '<li class="vazio">Nada construído</li>';
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
  }
  function atualizarRotinas() {
    const el = q('.rc-rotinas'); if (!el) return;
    const l = rotinas();
    const html = l.length ? l.map(r => `<li><b>${esc(r.contratadoId)}</b> (${esc(r.especialidade)}) · ${esc(r.estado)}${r.postoId ? ' · ' + esc(r.postoId) + ' ' + esc(r.estrutura) + (r.foraDaEspecialidade ? ' · fora da especialidade' : '') : ''}</li>`).join('') : '<li>Nenhum funcionário na loja.</li>';
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
  }
  function atualizarClientes() {
    const el = q('.rc-clientes'); if (!el || !clientesUI) return;
    const l = clientesUI.resumo(), a = q('[data-a="autocli"]');
    if (a) a.textContent = 'Chegada automática (teste): ' + (clientesUI.auto() ? 'LIGADA' : 'desligada');
    const html = l.length ? l.map(c => `<li><b>${esc(c.clienteId)}</b> (${esc(c.tipo)}) · ${esc(c.estado)}${c.postoId ? ' · ' + esc(c.postoId) : ''} · paciência ${c.paciencia}s</li>`).join('') : '<li>Nenhum cliente na loja.</li>';
    if (el.dataset.h !== html) { el.innerHTML = html; el.dataset.h = html; }
  }
  function atualizarMov() {
    atualizarObras(); atualizarRotinas(); atualizarClientes();
    if (!movimento) return;
    const pass = q('[data-a="passeio"]'); if (pass) pass.textContent = 'Passeio aleatório (teste): ' + (movimento.passeioLigado() ? 'LIGADO' : 'desligado');
    const mapa = Object.fromEntries(ocupantes().map(o => [o.contratadoId, o]));
    fundo.querySelectorAll('[data-mov]').forEach(el => {
      const o = mapa[el.dataset.mov]; if (!o) return;
      el.textContent = `${o.estado} · tile (${o.tile.x}, ${o.tile.y})${o.destino ? ` → (${o.destino.x}, ${o.destino.y})` : ''}${o.motivoFalha ? ` · falha: ${o.motivoFalha}` : ''}`;
    });
  }
  function desenhar() {
    const st = rec.estado();
    if(economia) {
      const financeiro=economia.estado();
      const pend=financeiro.obrigacoes.filter(o=>o.estado!=='paga').concat(financeiro.folhas.filter(f=>f.estado!=='paga').map(f=>({...f,origem:'salarios-operadoras'})));
      const saldo=brl(financeiro.saldo/100);
      q('.rc-financeiro').textContent='Saldo real: '+saldo+
        '. Obrigações mensais: '+(pend.map(o=>o.origem+' — '+brl(o.centavos/100)+' (mês '+o.mes+', '+o.estado+')').join('; ') || 'nenhuma')+
        '. Lançamentos reais: '+(financeiro.livro.slice(-4).map(l=>l.origem+' '+brl(l.centavos/100)).join('; ') || 'nenhum')+'. Taxas de vendedores e custos de campanhas oficiais: A definir. A simulação TESTE não desconta esses custos. Salários cadastrados com valor oficial serão cobrados no fechamento; salário da Lendária permanece A definir.';
    }
    if (aoMudar) aoMudar(st); // M4.6: a loja 3D acompanha a Equipe Ativa
    const pos = Object.fromEntries(ocupantes().map(o => [o.contratadoId, o]));
    q('.rc-data').textContent = `Dia ${st.dia} · Mês ${rec.mes()} (dia ${rec.diaDoMes()}/${cfg.diasPorMes})`;
    const val = (v, f) => v == null ? 'A definir' : f(v);
    q('.rc-modalidades').innerHTML = Object.entries(cfg.modalidades).map(([k, m]) =>
      `<button type="button" data-mod="${k}" ${!cfg.teste && m.custo==null?'disabled':''}><b>${esc(m.rotulo)}${cfg.teste?' · TESTE sem cobrança':''}</b><small>${val(m.custo, brl)} · ${val(m.diasParaRevelar, d => d + ' d')} · ${m.pagamento === 'imediato' ? 'paga ao iniciar' : 'cobrada no fechamento'}${m.limitePorMes ? ' · 1/mês' : ''}</small></button>`).join('');
    if(confirmacao?.tipo==='campanha') {
      const b=document.createElement('button');b.type='button';b.dataset.confirmar='campanha';
      const m=cfg.modalidades[confirmacao.id];
      b.textContent='Confirmar campanha por '+brl(m.custo)+(m.pagamento==='fechamento'?' no fechamento mensal':' agora');
      q('.rc-modalidades').append(b);
    }
    const and = st.campanhas.find(c => c.estado === 'andamento');
    q('.rc-andamento').textContent = and ? `${cfg.modalidades[and.modalidade].rotulo}: revela no dia ${and.diaRevelacao} (faltam ${and.diaRevelacao - st.dia})` : 'Nenhuma';
    q('.rc-cands').innerHTML = st.candidatos.length ? st.candidatos.map(c => {
      const d = montarExibicao(c.carta), at = d.atributos.map(a => a.nome[0] + a.valor).join(' ');
      return `<li style="--rar:${d.cor}" data-cand="${esc(c.candidatoId)}"><b>${esc(d.raridadeRotulo)}</b> ${esc(d.nome)} · ${esc(d.especialidade)}<span>${at}</span><small>${esc(cfg.modalidades[c.modalidade].rotulo)} · revelado dia ${c.reveladoEmDia} · expira dia ${c.expiraEmDia}${d.exemplo ? ' · EXEMPLO DE TESTE' : ''}</small>
        <small>Taxa ${val(cfgC.taxaPorRaridade[c.carta.raridade], brl)} · salário ${val(cfgC.salarioPorRaridade[c.carta.raridade], v => brl(v) + '/mês')}</small>
        <button type="button" class="rc-contratar" data-contratar="${esc(c.candidatoId)}"
          ${!cfgC.teste && (cfgC.taxaPorRaridade[c.carta.raridade]==null || cfgC.salarioPorRaridade[c.carta.raridade]==null || (economia && cfgC.taxaPorRaridade[c.carta.raridade]*100>economia.saldo()))?'disabled':''}>${cfgC.teste?'Contratar · TESTE sem cobrança':'Contratar'}</button>
        ${!cfgC.teste && economia && cfgC.taxaPorRaridade[c.carta.raridade]!=null && cfgC.taxaPorRaridade[c.carta.raridade]*100>economia.saldo()?'<small>Saldo insuficiente</small>':''}
        ${confirmacao?.tipo==='contratar' && confirmacao.id===c.candidatoId?'<button type="button" data-confirmar="contratar">Confirmar contratação por '+brl(cfgC.taxaPorRaridade[c.carta.raridade])+'</button>':''}</li>`;
    }).join('') : '<li class="vazio">Nenhum</li>';
    q('.rc-h-equipe').textContent = `Contratados (${st.contratados.length}/${cfgC.limiteVendedores}) · lista separada da futura Equipe Ativa`;
    q('.rc-equipe').innerHTML = st.contratados.length ? st.contratados.map(h => {
      const d = montarExibicao(h.carta);
      return `<li style="--rar:${d.cor}"><b>${esc(d.raridadeRotulo)}</b> ${esc(d.nome)} · ${esc(d.especialidade)}<small>Contratado no dia ${h.contratadoEmDia} · taxa registrada ${brl(h.taxa)} · salário ${brl(h.salario)}/mês${d.exemplo ? ' · EXEMPLO DE TESTE' : ''}${h.financeiroTeste ? ' · contratação TESTE: taxa sem desconto real' : ''}</small>
        <button type="button" class="rc-escalar" data-escalar="${esc(h.contratadoId)}">${st.equipe.includes(h.contratadoId) ? 'Retirar da equipe' : 'Escalar'}</button>
        <button type="button" class="rc-dispensar" data-dispensar="${esc(h.contratadoId)}">Dispensar (teste)</button></li>`;
    }).join('') : '<li class="vazio">Nenhum</li>';
    const rs = rec.resumoEquipe();
    q('.rc-h-ativa').textContent = `Equipe Ativa (${rs.total}) · Geral ${rs.geral} · Portátil ${rs.portatil}`;
    q('.rc-ativa').innerHTML = st.equipe.length ? st.equipe.map(id => {
      const h = st.contratados.find(c => c.contratadoId === id), d = montarExibicao(h.carta);
      return `<li style="--rar:${d.cor}"><b>${esc(d.raridadeRotulo)}</b> ${esc(d.nome)} · ${esc(d.especialidade)}<small>Referência ${esc(id)} · ${pos[id] ? `na loja: ${pos[id].pavimento === 'terreo' ? 'térreo' : esc(pos[id].pavimento)}` : 'SEM posição livre na loja'}${d.exemplo ? ' · EXEMPLO DE TESTE' : ''}</small>
        <small class="rc-mov" data-mov="${esc(id)}"></small>
        <button type="button" class="rc-ir" data-ir="${esc(id)}">Ir para…</button><button type="button" class="rc-ir" data-parar="${esc(id)}">Parar</button>
        <button type="button" class="rc-escalar" data-escalar="${esc(id)}">Retirar da equipe</button></li>`;
    }).join('') : '<li class="vazio">Ninguém escalado</li>';
    const pend = st.programadas.filter(p => !p.paga).map(p => `<li class="prog">A pagar no fechamento do mês ${p.mesCobranca}: ${brl(p.valor)} — ${esc(p.descricao)}</li>`);
    const pagos = st.livro.map(l => `<li>Dia ${l.dia}: −${brl(l.valor)} — ${esc(l.descricao)}</li>`);
    q('.rc-livro').innerHTML = pend.concat(pagos).join('') || '<li class="vazio">Nenhum lançamento</li>';
    q('.rc-log').innerHTML = log.slice(-8).reverse().map(e => `<li>Dia ${e.dia}: ${ROT_EV[e.tipo] || e.tipo}${e.valor ? ' ' + brl(e.valor) : ''}${e.candidatos ? ' (' + e.candidatos.length + ' candidatos)' : ''}</li>`).join('') || '<li class="vazio">—</li>';
    atualizarMov();
  }
  fundo.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const msg = q('.rc-msg'); msg.textContent = '';
    if(b.dataset.confirmar) {
      const c=confirmacao;confirmacao=null;
      try {
        if(c?.tipo==='contratar')rec.contratar(c.id);
        else if(c?.tipo==='campanha')rec.iniciarCampanha(c.id);
      }catch(er){msg.textContent=er.message;}
      desenhar();return;
    }
    if (b.dataset.a === 'chamarcli') { if (clientesUI) { const r = clientesUI.chamar(q('.rc-abordagem').value); if (!r.ok) msg.textContent = r.motivo; } }
    else if (b.dataset.a === 'autocli') { if (clientesUI) clientesUI.definirAuto(!clientesUI.auto()); }
    else if (b.dataset.a === 'passeio') { if (movimento) movimento.passeio(!movimento.passeioLigado()); }
    else if (b.dataset.ir) { const r = movimento ? movimento.ordenarAleatorio(b.dataset.ir) : { ok: false, motivo: 'sem movimentação' }; if (!r.ok) msg.textContent = r.motivo; }
    else if (b.dataset.parar) { if (movimento) movimento.parar(b.dataset.parar); }
    else if (b.dataset.contratar) { try { if(cfgC.teste)rec.contratar(b.dataset.contratar);else confirmacao={tipo:'contratar',id:b.dataset.contratar}; } catch (er) { msg.textContent = er.message; } }
    else if (b.dataset.escalar) { try { rec.estado().equipe.includes(b.dataset.escalar) ? rec.retirar(b.dataset.escalar) : rec.escalar(b.dataset.escalar); } catch (er) { msg.textContent = er.message; } }
    else if (b.dataset.dispensar) { try { rec.dispensar(b.dataset.dispensar); } catch (er) { msg.textContent = er.message; } }
    else if (b.dataset.mod) { try { if(cfg.teste)rec.iniciarCampanha(b.dataset.mod);else confirmacao={tipo:'campanha',id:b.dataset.mod}; } catch (er) { msg.textContent = er.message; } }
    else if (b.dataset.a === 'dia') log.push(...rec.avancarDia());
    else if (b.dataset.a === 'mes') log.push(...rec.avancarMes());
    else if (b.dataset.a === 'reset') return novo();
    desenhar();
  });
  q('.rc-dados').addEventListener('change', ()=>novo(true));
  let timer = null;
  const abrir = () => { aberto = true; clearInterval(timer); timer = setInterval(atualizarMov, 250); fundo.hidden = false; if (!rec) novo(); else desenhar(); aoMudarClasse(true); };
  const fechar = () => { confirmacao=null;aberto = false; clearInterval(timer); fundo.hidden = true; aoMudarClasse(false); };
  const aoMudarClasse = v => fundo.classList.toggle('vis', v);
  q('.rc-fechar').addEventListener('click', fechar);
  window.addEventListener('keydown', e => { if (aberto && e.key === 'Escape') fechar(); });
  for (const ev of ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel']) fundo.addEventListener(ev, e => e.stopPropagation(), { passive: true });
  novo();
  return { abrir, fechar, alternar: () => (aberto ? fechar() : abrir()), aberto: () => aberto, api: () => rec };
}
