// Etapa 3.11d — seção oculta "expositor" do painel de Gestão: informações de um expositor ou área de exposição (D-579) e evolução.
// Só lê (`info(id)`) e aciona (`evoluir(id)`); não calcula custo, estoque nem capacidade. `info` devolve:
//   { objetoId, estruturaId, nome, categoria, exposicaoDireta, raridade, capacidade, expostas, deposito, produtos:[{produtoId,nome}],
//     proxima:{ raridade, custoCentavos, capacidade, liberada, requisitos:[{rotulo, ok}] } | null }
import { escHtml, brl, linhas as linhasBase, vazio, botao } from './painel-gestao.js';

const ROT = { simples: 'Simples', comum: 'Comum', premium: 'Premium' };
const rot = r => ROT[r] ?? (r ? String(r) : '—');
const n = v => Number.isFinite(v) ? v.toLocaleString('pt-BR') : '—';
const linhas = pares => linhasBase(pares.map(([k, v]) => [k, `<span style="white-space:nowrap">${v}</span>`]));

export function registrarSecaoExpositor({ painel, info, evoluir, saldo = () => null, aoMudar = () => {} }) {
  const lerInfo = id => { try { return info(id); } catch { return null; } };
  // motivo pelo qual "Evoluir" está desabilitado (null = pode)
  function motivoBloqueio(d) {
    const p = d.proxima; if (!p) return null;
    const falta = (p.requisitos ?? []).find(r => !r.ok);
    if (!p.liberada || falta) return falta?.rotulo ?? 'Requisito pendente';
    if (p.custoCentavos == null) return 'Custo a definir';
    const s = saldo(); if (s != null && s < p.custoCentavos) return 'Saldo insuficiente';
    return null;
  }
  painel.registrar({
    id: 'expositor', titulo: 'Expositor', icone: '🧱', ordem: 95, visivel: () => false,
    telas: {
      inicio: (params, ctx) => params?.id ? ctx.secao.telas.info(params, ctx) : ({ html: vazio('Toque em um expositor ou área de exposição da loja para ver os detalhes.') }),
      info: params => {
        const d = lerInfo(params.id);
        if (!d) return { titulo: 'Expositor', html: vazio('Este expositor não existe mais.') };
        const prods = (d.produtos ?? []).map(p => escHtml(p.nome)).join(', ') || '—';
        let h = `<p class="pg-nota"><b>${escHtml(d.nome)}</b> · ${escHtml(d.categoria)}</p>` + linhas([
          ['Raridade atual', escHtml(rot(d.raridade))],
          ['Marcas neste expositor', (d.marcas ?? []).length ? (d.marcas).map(m => `${escHtml(m.nome)} (${n(m.expostas)} un.)`).join('<br>') : 'Nenhuma exposta ainda'],
          ['Produtos aceitos', prods],
          ['No depósito', `${n(d.deposito)} un.`],
          [d.exposicaoDireta ? 'Em exposição' : 'Na exposição', `${n(d.expostas)} un.`],
          ['Capacidade máxima', `${n(d.capacidade)} un.`],
        ]);
        const p = d.proxima;
        if (!p) return { titulo: d.nome, html: h + `<h3 class="pg-secao">Evolução</h3>` + vazio('Já está na raridade máxima.') };
        const motivo = motivoBloqueio(d);
        h += `<h3 class="pg-secao">Evolução</h3>` + linhas([
          ['Próxima raridade', escHtml(rot(p.raridade))],
          ['Custo da evolução', escHtml(p.custoCentavos == null ? 'A definir' : brl(p.custoCentavos))],
          ['Nova capacidade', `${n(p.capacidade)} un.`],
        ]);
        h += `<ul class="pg-requisitos" style="list-style:none;margin:6px 0;padding:0">` + (p.requisitos ?? []).map(r =>
          `<li style="margin:3px 0">${r.ok ? '✅' : '🔒'} ${escHtml(r.rotulo)}</li>`).join('') + `</ul>`;
        h += botao({ acao: 'evoluir', dados: { id: d.objetoId }, texto: `Evoluir para ${rot(p.raridade)} · ${p.custoCentavos == null ? 'A definir' : brl(p.custoCentavos)}`, desabilitado: !!motivo });
        if (motivo) h += `<p class="pg-nota" data-motivo="1">${escHtml(motivo)}</p>`;
        return { titulo: d.nome, html: h };
      },
    },
    acao: (nome, dados, ctx) => {
      if (nome !== 'evoluir') return;
      const r = evoluir(dados.id) || { ok: true };
      if (r.ok === false) ctx.avisar(r.motivo || 'Não foi possível evoluir agora.'); // o sucesso já é avisado pela HUD
      aoMudar(dados.id);
    },
  });
}
