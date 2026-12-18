// Lojas 1000 — Etapa 3.11: seções de Gestão para equipe e expediente (Funcionários, Campanhas, Expediente).
// Só leem e acionam os sistemas reais (recrutamento, expediente, modo de funcionários); nenhum estado de jogo é guardado aqui.
// Erros lançados pelo recrutamento aparecem como aviso ao jogador.
import { escHtml, brl, card, grade, linhas, vazio, botao } from './painel-gestao.js';
import { montarExibicao } from './cartas-funcionarios.js';

const col = h => `<div class="se-col">${h}</div>`;
const reais = v => v == null ? 'A definir' : brl(Math.round(v * 100));
const plural = (n, s, p) => n === 1 ? s : p;
const FASES = { fechado: 'Loja fechada', aberto: 'Loja aberta', encerrando: 'Encerrando o dia', pronto_para_encerrar: 'Pronta para encerrar' };
const mmss = s => { s = Math.max(0, Math.floor(s ?? 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const PAGAMENTO = { imediato: 'paga ao iniciar', fechamento: 'cobrada no fechamento do mês' };
// retrato provisório: inicial do nome na cor da raridade (sem arte definitiva)
const retrato = d => `<span style="display:flex;width:40px;height:40px;border-radius:50%;align-items:center;justify-content:center;background:${escHtml(d.cor)};color:#fff;font:900 20px/1 system-ui,sans-serif;border:2px solid #fff;box-shadow:0 0 0 2px ${escHtml(d.cor)}">${escHtml((d.nome || '?')[0])}</span>`;

export function registrarSecoesEquipe({ painel, recrutamento, expediente, modoFuncionarios = null, aoMudar = () => {} }) {
  const st = () => recrutamento.estado();
  const vendedores = s => s.contratados.filter(h => h.funcao !== 'operadora_caixa');
  const limite = () => recrutamento.contratacao().limiteVendedores;
  const dadosH = h => montarExibicao(h.carta);
  const atributos = d => linhas(d.atributos.map(a => [a.nome, String(a.valor ?? '—')]));
  const pessoaCard = (h, d, sub, extra = {}) => card({ ir: 'pessoa', params: { id: h.contratadoId }, icone: retrato(d), titulo: d.nome, sub, ...extra });

  // ───────────── Funcionários ─────────────
  painel.registrar({
    id: 'funcionarios', titulo: 'Funcionários', icone: '🧑‍💼', ordem: 30,
    sub: () => { const s = st(); return `Equipe ${s.equipe.length} · Contratados ${vendedores(s).length}/${limite()}`; },
    telas: {
      inicio: () => {
        const s = st(), r = recrutamento.resumoEquipe();
        const itens = [
          card({ ir: 'lista', params: { tipo: 'equipe' }, icone: '⭐', titulo: `Equipe ativa (${s.equipe.length})`, sub: `Geral ${r.geral} · Portátil ${r.portatil}` }),
          card({ ir: 'lista', params: { tipo: 'contratados' }, icone: '📋', titulo: `Contratados (${vendedores(s).length}/${limite()})`, sub: 'Todos os vendedores' }),
        ];
        itens.push(card({ acao: 'contratar', icone: '📣', titulo: 'Contratar funcionários', sub: 'Campanhas e candidatos', badge: s.candidatos?.length ? s.candidatos.length : null })); // [3.13] Campanhas ficam dentro de Funcionários
        if (modoFuncionarios) itens.push(card({ acao: 'ver', icone: '👀', titulo: 'Ver na loja', sub: 'Acompanhar a equipe' }));
        return { html: col(grade(itens)) };
      },
      lista: ({ tipo }) => {
        const s = st(), eq = tipo === 'equipe';
        const lista = eq ? s.equipe.map(id => s.contratados.find(h => h.contratadoId === id)).filter(Boolean) : vendedores(s);
        const html = lista.length ? col(grade(lista.map(h => { const d = dadosH(h); return pessoaCard(h, d, `${d.raridadeRotulo} · ${d.especialidade}`, { badge: !eq && s.equipe.includes(h.contratadoId) ? '★' : null }); })))
          : vazio(eq ? 'Ninguém escalado. Escale um contratado.' : 'Nenhum vendedor contratado. Inicie uma campanha em Campanhas.');
        return { titulo: eq ? 'Equipe ativa' : 'Contratados', html };
      },
      pessoa: ({ id }) => {
        const s = st(), h = s.contratados.find(c => c.contratadoId === id);
        if (!h) return { titulo: 'Funcionário', html: vazio('Este funcionário não está mais disponível.') };
        const d = dadosH(h), na = s.equipe.includes(id);
        return { titulo: d.nome, html: linhas([['Raridade', escHtml(d.raridadeRotulo)], ['Especialidade', escHtml(d.especialidade)],
            ['Salário', h.salario == null ? 'A definir' : reais(h.salario) + '/mês'], ['Contratado no dia', String(h.contratadoEmDia)],
            ['Situação', na ? 'Na equipe ativa' : 'Fora da equipe']]) + `<h3 class="pg-secao">Atributos</h3>` + atributos(d) +
          (na ? botao({ acao: 'retirar', dados: { id }, texto: 'Retirar da equipe' }) : botao({ acao: 'escalar', dados: { id }, texto: 'Escalar na equipe' })) +
          `<button type="button" class="pg-botao pg-perigo" data-ir="dispensar" data-params='${escHtml(JSON.stringify({ id }))}'>Dispensar</button>` };
      },
      dispensar: ({ id }) => {
        const h = st().contratados.find(c => c.contratadoId === id);
        if (!h) return { titulo: 'Dispensar', html: vazio('Este funcionário não está mais disponível.') };
        const d = dadosH(h);
        return { titulo: 'Dispensar?', html: `<p class="pg-nota">Dispensar <b>${escHtml(d.nome)}</b> libera a vaga, sem reembolso da taxa de contratação. Esta ação não pode ser desfeita.</p>` +
          botao({ acao: 'dispensar', dados: { id }, texto: 'Confirmar dispensa', perigo: true }) + botao({ acao: 'cancelar', texto: 'Cancelar' }) };
      },
    },
    acao: (nome, dados, ctx) => {
      if (nome === 'contratar') { painel.empilhar('campanhas'); return; }
      if (nome === 'ver') { if (modoFuncionarios) { ctx.fechar(); modoFuncionarios.entrar(); } return; }
      if (nome === 'cancelar') { ctx.voltar(); return; }
      const nomeDe = () => { const h = st().contratados.find(c => c.contratadoId === dados.id); return h ? dadosH(h).nome : 'Funcionário'; };
      if (nome === 'escalar') { const n = nomeDe(); recrutamento.escalar(dados.id); ctx.avisar(n + ' entrou na equipe.'); }
      else if (nome === 'retirar') { const n = nomeDe(); recrutamento.retirar(dados.id); ctx.avisar(n + ' saiu da equipe.'); }
      else if (nome === 'dispensar') { const n = nomeDe(); recrutamento.dispensar(dados.id); ctx.voltar(); ctx.voltar(); ctx.avisar(n + ' foi dispensado.'); }
      aoMudar();
    },
  });

  // ───────────── Campanhas ─────────────
  const emAndamento = s => s.campanhas.find(c => c.estado === 'andamento');
  painel.registrar({
    id: 'campanhas', titulo: 'Campanhas', icone: '📣', ordem: 40,
    sub: () => { const a = emAndamento(st()); return a ? 'Em andamento' : 'Contratar vendedores'; },
    badge: () => { const n = st().candidatos.length; return n ? String(n) : null; },
    telas: {
      inicio: () => {
        const s = st(), cfg = recrutamento.config(), a = emAndamento(s);
        let html = '';
        if (a) {
          const falta = a.diaRevelacao - s.dia;
          html += `<h3 class="pg-secao">Em andamento</h3>` + linhas([['Campanha', escHtml(cfg.modalidades[a.modalidade].rotulo)], ['Revela no dia', String(a.diaRevelacao)],
            ['Faltam', falta <= 0 ? 'Hoje' : `${falta} ${plural(falta, 'dia', 'dias')}`]]);
        }
        html += `<h3 class="pg-secao">Nova campanha</h3>` + col(grade(Object.entries(cfg.modalidades).map(([k, m]) => {
          const indef = m.custo == null || m.diasParaRevelar == null || cfg.validadeOfertaDias == null;
          return card({ ir: 'confirmar', params: { mod: k }, icone: { panfletagem: '📄', jornal: '📰', televisao: '📺' }[k] ?? '📣', titulo: m.rotulo,
            sub: indef ? 'A definir' : `${reais(m.custo)} · revela em ${m.diasParaRevelar} ${plural(m.diasParaRevelar, 'dia', 'dias')}`, desabilitado: indef || !!a });
        })));
        if (a) html += `<p class="pg-nota">Só uma campanha por vez. Aguarde a revelação dos candidatos.</p>`;
        html += `<h3 class="pg-secao">Candidatos</h3>` + col(grade([card({ ir: 'candidatos', icone: '🙋', titulo: `Candidatos (${s.candidatos.length})`, sub: s.candidatos.length ? 'Ver ofertas de contratação' : 'Nenhum no momento', destaque: s.candidatos.length > 0 })]));
        return { html };
      },
      confirmar: ({ mod }) => {
        const cfg = recrutamento.config(), m = cfg.modalidades[mod];
        if (!m) return { titulo: 'Campanha', html: vazio('Campanha indisponível.') };
        const indef = m.custo == null || m.diasParaRevelar == null || cfg.validadeOfertaDias == null, a = emAndamento(st());
        return { titulo: m.rotulo, html: linhas([['Custo', reais(m.custo)], ['Pagamento', escHtml(PAGAMENTO[m.pagamento] ?? '—')],
            ['Candidatos revelados em', m.diasParaRevelar == null ? 'A definir' : `${m.diasParaRevelar} ${plural(m.diasParaRevelar, 'dia', 'dias')}`],
            ['Candidatos por campanha', String(cfg.candidatosPorCampanha)], ...(m.limitePorMes ? [['Limite', `${m.limitePorMes} por mês`]] : [])]) +
          (a ? `<p class="pg-nota">Já há uma campanha em andamento.</p>` : '') + botao({ acao: 'iniciar', dados: { mod }, texto: 'Iniciar campanha', desabilitado: indef || !!a }) };
      },
      candidatos: () => {
        const s = st();
        const html = s.candidatos.length ? col(grade(s.candidatos.map(c => { const d = montarExibicao(c.carta);
          return card({ ir: 'candidato', params: { id: c.candidatoId }, icone: retrato(d), titulo: d.nome, sub: `${d.raridadeRotulo} · ${d.especialidade} · até o dia ${c.expiraEmDia - 1}` }); })))
          : vazio('Nenhum candidato no momento. Inicie uma campanha para receber ofertas.');
        return { titulo: 'Candidatos', html };
      },
      candidato: ({ id }) => {
        const s = st(), c = s.candidatos.find(x => x.candidatoId === id);
        if (!c) return { titulo: 'Candidato', html: vazio('Esta oferta não está mais disponível.') };
        const d = montarExibicao(c.carta), ct = recrutamento.contratacao(), taxa = ct.taxaPorRaridade[c.carta.raridade], sal = ct.salarioPorRaridade[c.carta.raridade];
        const cheio = vendedores(s).length >= limite(), indef = taxa == null || sal == null;
        return { titulo: d.nome, html: linhas([['Raridade', escHtml(d.raridadeRotulo)], ['Especialidade', escHtml(d.especialidade)],
            ['Taxa de contratação', reais(taxa)], ['Salário', sal == null ? 'A definir' : reais(sal) + '/mês'], ['Oferta válida até o dia', String(c.expiraEmDia - 1)]]) +
          `<h3 class="pg-secao">Atributos</h3>` + atributos(d) + (cheio ? `<p class="pg-nota">Sem vaga: limite de ${limite()} vendedores contratados.</p>` : '') +
          botao({ acao: 'contratar', dados: { id }, texto: 'Contratar', desabilitado: indef || cheio }) };
      },
    },
    acao: (nome, dados, ctx) => {
      if (nome === 'iniciar') { const m = recrutamento.config().modalidades[dados.mod]; recrutamento.iniciarCampanha(dados.mod); ctx.voltar(); ctx.avisar(`Campanha de ${m.rotulo} iniciada.`); }
      else if (nome === 'contratar') {
        const c = st().candidatos.find(x => x.candidatoId === dados.id), n = c ? montarExibicao(c.carta).nome : 'Candidato';
        recrutamento.contratar(dados.id); ctx.voltar(); ctx.avisar(n + ' foi contratado.');
      }
      aoMudar();
    },
  });

  // ───────────── Expediente ─────────────
  painel.registrar({
    id: 'expediente', titulo: 'Expediente', icone: '🏪', ordem: 5,
    sub: () => { const e = expediente.estado(); return `Dia ${e.dia} · ${FASES[e.fase] ?? ''}`; },
    badge: () => expediente.estado().motivo === 'confirmar_contratos' ? '!' : null,
    telas: {
      inicio: () => {
        const e = expediente.estado();
        let html = linhas([['Dia', String(e.dia)], ['Mês', `${e.mes} (dia ${e.diaDoMes}/${e.diasPorMes})`], ['Situação', escHtml(FASES[e.fase] ?? '—')],
          ['Clientes previstos', String(e.clientesPrevistos ?? '—')], ...(e.fase === 'fechado' ? [] : [['Tempo', `${mmss(e.tempoSeg)} / ${mmss(e.duracaoSeg)}`]])]);
        if (e.motivo === 'confirmar_contratos') html += col(grade([card({ acao: 'marcas', icone: '🏷️', titulo: 'Contratos do mês', sub: 'Confirme antes de abrir a loja', destaque: true })]));
        else if (e.mensagem) html += `<p class="pg-nota">${escHtml(e.mensagem)}</p>`;
        if (e.fase === 'fechado') html += botao({ acao: 'abrir', texto: 'Abrir loja', desabilitado: !e.podeAbrir });
        else if (e.fase === 'pronto_para_encerrar') html += botao({ acao: 'encerrar', texto: 'Encerrar dia' });
        else html += botao({ acao: 'encerrar', texto: e.fase === 'encerrando' ? 'Encerrando…' : 'Encerrar dia', desabilitado: true });
        return { titulo: 'Expediente', html };
      },
    },
    acao: (nome, _d, ctx) => {
      if (nome === 'marcas') { painel.abrir('marcas'); return; }
      const r = nome === 'abrir' ? expediente.abrir() : expediente.encerrar();
      if (!r?.ok) { if (r?.motivo === 'confirmar_contratos') { ctx.avisar('Confirme os contratos do mês.'); painel.abrir('marcas'); } else ctx.avisar(r?.mensagem || r?.motivo || 'Ação indisponível.'); }
      else ctx.avisar(nome === 'abrir' ? 'Loja aberta.' : 'Dia encerrado.');
      aoMudar();
    },
  });
}
