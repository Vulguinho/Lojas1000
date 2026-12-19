// Lojas 1000 — Etapa 3.11: seções comerciais do painel de Gestão (Marcas, Estoque e Relatórios).
// Só leem/acionam js3d/comercio.js. Não calculam cobrança, vendas nem estoque. A única memória local é o RASCUNHO
// de planos escolhidos para o mês ainda não confirmado (descartado quando o mês muda).
import { escHtml, brl, card, grade, linhas as linhasBase, vazio, botao } from './painel-gestao.js';
const linhas = pares => linhasBase(pares.map(([k, v]) => [k, `<span style="white-space:nowrap">${v}</span>`])); // valores não quebram no meio

const ROT = { simples: 'Simples', comum: 'Comum', premium: 'Premium' };
const PRODUTO = { televisor: ['📺', 'TV', 'Televisores'], sofa: ['🛋️', 'Sofá', 'Sofás'], cafeteira: ['☕', 'Cafeteira', 'Cafeteiras'],
  aspirador: ['🧹', 'Aspirador', 'Aspiradores'], celular: ['📱', 'Celular', 'Celulares'], 'ar-condicionado': ['❄️', 'Ar-condicionado', 'Ares-condicionados'],
  refrigerador: ['🧊', 'Refrigerador', 'Refrigeradores'], lavadora: ['🫧', 'Lavadora', 'Lavadoras'], cama: ['🛏️', 'Cama', 'Camas'] };
const icoProd = p => PRODUTO[p]?.[0] ?? '📦';
const nomeProd = p => PRODUTO[p]?.[1] ?? String(p ?? '');
const ICONE_RAR = { simples: '🥉', comum: '🥈', premium: '🥇' };
const rot = r => ROT[r] || (r ? String(r) : '—');
const num = v => Number.isFinite(v) ? v : null;
const qtd = v => num(v) === null ? '—' : v.toLocaleString('pt-BR');
const dinheiro = c => num(c) === null ? 'A definir' : brl(c);
const MOTIVOS = {
  reputacao_insuficiente: 'reputação insuficiente', requisito_reputacao_a_definir: 'requisito a definir', bloqueio_contratual: 'bloqueio contratual',
  plano_a_definir: 'plano a definir', plano_desconhecido: 'plano desconhecido', requisitos_a_definir: 'requisitos a definir',
  marcos_pendentes: 'marcos pendentes', saldo_insuficiente: 'saldo insuficiente', saldo_insuficiente_ou_cobranca_recusada: 'saldo insuficiente',
  linha_nao_desbloqueada: 'linha não desbloqueada', sem_contrato_ativo: 'sem contrato ativo', categoria_nao_contratada: 'categoria não contratada',
  carencia_reposicao: 'carência de reposição', sem_estoque: 'sem estoque', unidades_reservadas: 'unidades reservadas', nao_renovado: 'não renovado',
  mes_ja_confirmado: 'mês já confirmado', mes_anterior_nao_fechado: 'mês anterior não fechado', confirmacao_invalida: 'confirmação inválida',
  escolha_invalida_ou_duplicada: 'escolha inválida', requisitos_pendentes: 'requisitos não atingidos', sem_dia_com_entrega: 'não há mais dias de entrega neste mês', contrato_ja_ativo: 'contrato já ativo',
  confirmar_contratos: 'confirme primeiro os contratos do mês', contratacao_invalida: 'contratação inválida', entrega_a_partir_do_dia: 'entrega a partir do dia seguinte', oferta_desconhecida: 'linha desconhecida', financeiro_nao_integrado: 'financeiro indisponível',
};
function motivo(m) {
  if (!m) return '';
  const cod = typeof m === 'string' ? m : (m.codigo ?? m.motivo ?? '');
  let t = MOTIVOS[cod] || String(cod).replace(/_/g, ' ');
  if (typeof m === 'object') {
    if (num(m.minima) !== null) t += ` (mínimo ${m.minima})`;
    if (num(m.ateDia) !== null) t += ` (até o dia ${m.ateDia})`;
  }
  return t;
}
const motivos = l => (Array.isArray(l) ? l : l ? [l] : []).map(motivo).filter(Boolean).join('; ');
const ESTADO = { ativo: 'Ativo', suspenso: 'Suspenso', sem_contrato: 'Sem contrato' };
const pc = (...a) => `<p class="pg-nota">${escHtml(a.join(' '))}</p>`;
const secao = t => `<h3 class="pg-secao">${escHtml(t)}</h3>`;

export function registrarSecoesComercio({ painel, comercio, aoMudar = () => {} }) {
  const ler = (f, padrao = null) => { try { const r = comercio?.[f]?.(); return r ?? padrao; } catch { return padrao; } };
  // rascunho de planos do mês pendente
  let mesRascunho = null, rascunho = new Map(), resultado = null;
  function sincronizarRascunho(prop) {
    if (!prop || mesRascunho === prop.mes) return;
    mesRascunho = prop.mes; rascunho = new Map(); resultado = null;
    for (const m of prop.marcas ?? []) if (m.preSelecionada) rascunho.set(m.marcaId, m.preSelecionada);
  }
  const dadosMarcas = () => {
    const prop = ler('propostaMes', { mes: null, marcas: [] }), r = ler('resumo', {});
    sincronizarRascunho(prop);
    const precisa = !!(r.precisaConfirmar ?? ler('precisaConfirmar', false));
    return { prop, r, precisa, ativos: new Map((r.contratos ?? []).map(c => [c.marcaId, c])) };
  };
  const planoDe = (m, rar) => (m?.planos ?? []).find(p => p.raridade === rar);
  const totalRascunho = prop => [...rascunho].reduce((s, [id, rar]) => s + (planoDe((prop.marcas ?? []).find(m => m.marcaId === id), rar)?.mensalidadeCentavos ?? 0), 0);

  let abaMarca = null;
  function conteudoMarca(id) {
    const { prop, precisa, ativos } = dadosMarcas();
    const m = (prop.marcas ?? []).find(x => x.marcaId === id);
    if (!m) return vazio('Fabricante não encontrada.');
    const c = ativos.get(id), sel = rascunho.get(id) ?? null, dia = ler('resumo', {}).dia ?? 0;
    const av = ler('propostaAvulsa', null), mAv = (av?.marcas ?? []).find(x => x.marcaId === id);
    let h = pc('Contrato do mês: ' + (c ? `${ESTADO[c.estado] || c.estado}${c.raridade ? ' · ' + rot(c.raridade) : ''}${c.primeiraEntregaDia > Math.max(dia, 1) ? ` · entrega a partir do dia ${c.primeiraEntregaDia}` : ''}` : 'sem contrato'));
    h += secao(precisa ? 'Contratos · mês ' + prop.mes : 'Contratos') + grade((m.planos ?? []).map(p => {
      const pend = (p.requisitos ?? []).filter(r => !r.ok).map(r => r.rotulo);
      if (p.bloqueado) return card({ ir: 'requisitos', params: { marca: id, rar: p.raridade }, icone: '🔒', titulo: rot(p.raridade), sub: 'Falta: ' + (pend.join(' · ') || 'requisitos') });
      const outroBloq = p.ok === false ? (motivos(p.bloqueios?.length ? p.bloqueios.map(b => b.codigo ?? b) : (p.motivo ? [{ codigo: p.motivo, minima: p.minima }] : [])) || 'indisponível') : '';
      if (precisa) {
        const marcado = sel === p.raridade;
        return card({ acao: 'plano', dados: { marca: id, rar: p.raridade }, icone: outroBloq ? '🔒' : ICONE_RAR[p.raridade], titulo: rot(p.raridade), desabilitado: !!outroBloq,
          sub: outroBloq ? `Bloqueado: ${outroBloq}` : `${dinheiro(p.mensalidadeCentavos)}/mês · ${marcado ? 'escolhido' : 'toque para escolher'}`, badge: marcado ? '✓' : null, destaque: marcado });
      }
      if (c?.estado === 'ativo') return card({ icone: ICONE_RAR[p.raridade], titulo: rot(p.raridade), desabilitado: true,
        sub: c.raridade === p.raridade ? 'Contrato ativo' : 'Muda na renovação do mês' });
      const pa = (mAv?.planos ?? []).find(x => x.raridade === p.raridade), ok = pa && pa.ok !== false && num(pa.valorCentavos) !== null;
      return card({ ir: ok ? 'avulsoConfirmar' : null, params: { marca: id, rar: p.raridade }, icone: ok ? ICONE_RAR[p.raridade] : '🔒', titulo: rot(p.raridade), desabilitado: !ok,
        sub: ok ? `Contratar: ${brl(pa.valorCentavos)} agora · entrega no dia ${pa.primeiraEntregaDia ?? av?.primeiraEntregaDia ?? '—'}` : `Indisponível: ${motivo(pa?.motivo ?? av?.motivo) || 'aguarde a renovação do mês'}` });
    }));
    if (!precisa) h += pc('Contrato novo: pago na hora, mercadorias a partir do dia seguinte. Trocar de plano só na renovação do mês.');
    else if (sel) h += botao({ acao: 'plano', dados: { marca: id, rar: sel }, texto: 'Remover escolha', perigo: true });
    if ((m.ofertas ?? []).length) h += grade([card({ ir: 'linhas', params: { marca: id }, icone: '📦', titulo: 'Linhas de produtos',
      sub: `${m.ofertas.filter(o => o.desbloqueada).length}/${m.ofertas.length} desbloqueada(s)` })]); // [3.13] sub-tela: a aba da marca cabe sem rolagem
    return h;
  }
  // ============ MARCAS ============
  const marcas = {
    id: 'marcas', titulo: 'Marcas', icone: '🏷️', ordem: 30,
    sub: () => { const { precisa, prop } = dadosMarcas(); return precisa ? `Confirmar contratos do mês ${prop.mes}` : `${(prop.marcas ?? []).length} fabricantes`; },
    badge: () => dadosMarcas().precisa ? '!' : null,
    telas: {
      // D-659: uma aba por fabricante, cada uma só com os seus contratos (planos) e linhas. D-660: cadeado + requisitos pendentes.
      inicio: () => {
        const { prop, precisa, ativos } = dadosMarcas();
        const lista = prop.marcas ?? [];
        let h = '';
        if (precisa) h += grade([card({ ir: 'confirmar', icone: '📝', titulo: `Confirmar contratos do mês ${prop.mes}`,
          sub: rascunho.size ? `${rascunho.size} plano(s) escolhido(s)` : 'Nenhum plano escolhido', destaque: true })]);
        if (!lista.length) return { titulo: 'Marcas', html: h + vazio('Nenhuma fabricante disponível.') };
        // [3.13] seleção de marcas; ao tocar numa marca abre a aba dedicada à contratação dela (Voltar retorna aqui)
        h += grade(lista.map(m => {
          const c = ativos.get(m.marcaId), liv = (m.planos ?? []).some(pl => !pl.bloqueado), esc0 = rascunho.get(m.marcaId);
          return card({ ir: 'marca', params: { id: m.marcaId }, icone: liv ? '🏷️' : '🔒', titulo: m.nome,
            sub: c?.estado === 'ativo' ? `Ativo · ${rot(c.raridade)}` : esc0 ? `Escolhido: ${rot(esc0)}` : liv ? 'Sem contrato' : 'Bloqueada', badge: esc0 ? '✓' : null });
        }));
        return { titulo: 'Marcas', html: h };
      },
      marca: ({ id }) => { const { prop } = dadosMarcas(); abaMarca = id; const m = (prop.marcas ?? []).find(x => x.marcaId === id); return { titulo: m?.nome ?? 'Marca', html: conteudoMarca(id) }; },
      linhas: ({ marca }) => { // [3.13] linhas de produtos da marca (antes ficavam abaixo dos contratos)
        const { prop } = dadosMarcas(), m = (prop.marcas ?? []).find(x => x.marcaId === marca);
        if (!m) return { titulo: 'Linhas', html: vazio('Fabricante não encontrada.') };
        return { titulo: `${m.nome} · Linhas`, html: grade((m.ofertas ?? []).map(o =>
          card({ ir: 'oferta', params: { marca, oferta: o.ofertaId }, icone: o.desbloqueada ? icoProd(o.produtoId) : '🔒', titulo: `${nomeProd(o.produtoId)} ${rot(o.raridade)}`,
            sub: o.desbloqueada ? `Desbloqueada · cota ${qtd(o.cotaDiaria)}/dia` : 'Bloqueada' }))) };
      },
      requisitos: ({ marca, rar }) => {
        const { prop } = dadosMarcas(), m = (prop.marcas ?? []).find(x => x.marcaId === marca), pl = planoDe(m, rar);
        if (!pl) return { titulo: 'Requisitos', html: vazio('Plano não encontrado.') };
        const itens = pl.requisitos ?? [];
        let h = pc(pl.bloqueado ? 'Este contrato ainda está bloqueado. Faltam os itens marcados com ✗.' : 'Todos os requisitos foram atingidos.');
        h += linhas(itens.map(r => [r.ok ? '✓' : '✗', escHtml(r.rotulo)]));
        return { titulo: `${m.nome} · ${rot(rar)}`, html: h };
      },
      oferta: ({ marca, oferta }) => {
        const { prop } = dadosMarcas();
        const m = (prop.marcas ?? []).find(x => x.marcaId === marca), o = (m?.ofertas ?? []).find(x => x.ofertaId === oferta);
        if (!o) return { html: vazio('Linha não encontrada.') };
        let h = linhas([
          ['Situação', o.desbloqueada ? 'Desbloqueada' : 'Bloqueada'],
          ['Cota diária', qtd(o.cotaDiaria)], ['Preço de venda', dinheiro(o.precoCentavos)], ['Custo por unidade', dinheiro(o.custoCentavos)],
          ...(o.desbloqueada ? [] : [['Custo do desbloqueio', dinheiro(o.custoDesbloqueioCentavos)],
            ...(num(o.requisitos?.reputacaoMinima) !== null ? [['Reputação necessária', String(o.requisitos.reputacaoMinima)]] : [])]),
        ]);
        if (!o.desbloqueada) h += botao({ acao: 'desbloquear', dados: { oferta: o.ofertaId }, texto: `Desbloquear${num(o.custoDesbloqueioCentavos) !== null ? ' · ' + brl(o.custoDesbloqueioCentavos) : ''}` });
        return { titulo: `${m.nome} · ${nomeProd(o.produtoId)} ${rot(o.raridade)}`, html: h };
      },
      confirmar: () => {
        const { prop, precisa } = dadosMarcas();
        if (!precisa) return { titulo: 'Contratos', html: vazio(`Os contratos do mês ${prop.mes} já estão confirmados.`) };
        const nomes = prop.marcas ?? [];
        let h = pc('Cada mensalidade é cobrada no momento da confirmação. Marcas sem plano ficam sem contrato no mês.');
        h += linhas(nomes.map(m => { const r = rascunho.get(m.marcaId), p = planoDe(m, r); return [m.nome, r ? `${escHtml(rot(r))} · ${escHtml(dinheiro(p?.mensalidadeCentavos))}` : 'Sem contrato']; }));
        h += linhas([['Total das mensalidades', escHtml(brl(totalRascunho(prop)))], ['Saldo atual', escHtml(brl(ler('resumo', {}).saldoCentavos))]]);
        if (!rascunho.size) h += pc('Nenhum plano escolhido: a loja ficará sem contratos neste mês.');
        h += botao({ acao: 'confirmar', texto: `Confirmar mês ${prop.mes}` });
        return { titulo: `Confirmar mês ${prop.mes}`, html: h };
      },
      avulso: () => ({ titulo: 'Marcas', html: pc('Escolha a fabricante na aba dela, em Marcas.') }), // a lista misturada foi substituída pelas abas (D-659)
      avulsoConfirmar: ({ marca, rar }) => {
        const p = ler('propostaAvulsa', null), m = (p?.marcas ?? []).find(x => x.marcaId === marca), pl = (m?.planos ?? []).find(x => x.raridade === rar);
        if (!pl) return { titulo: 'Contratar', html: vazio('Plano indisponível.') };
        let h = linhas([['Fabricante', escHtml(m.nome)], ['Plano', escHtml(rot(rar))], ['Valor agora', escHtml(dinheiro(pl.valorCentavos))],
          ['Primeira entrega', `dia ${escHtml(String(pl.primeiraEntregaDia ?? p.primeiraEntregaDia ?? '—'))}`], ['Saldo atual', escHtml(brl(ler('resumo', {}).saldoCentavos))]]);
        const linhas0 = (ler('propostaMes', { marcas: [] }).marcas.find(x => x.marcaId === marca)?.ofertas ?? []).filter(o => ({ simples: 1, comum: 2, premium: 3 })[o.raridade] <= ({ simples: 1, comum: 2, premium: 3 })[rar]);
        if (linhas0.length && !linhas0.some(o => o.desbloqueada)) h += pc('Atenção: nenhuma linha desta fabricante está desbloqueada. Desbloqueie uma linha na tela da marca para receber mercadorias.');
        h += botao({ acao: 'avulso', dados: { marca, rar }, texto: `Contratar · ${dinheiro(pl.valorCentavos)}` });
        return { titulo: `Contratar ${m.nome}`, html: h };
      },
      resultado: () => {
        const { prop } = dadosMarcas();
        if (!resultado) return { titulo: 'Contratos', html: vazio('Sem resultado para mostrar.') };
        const nomes = Object.fromEntries((prop.marcas ?? []).map(m => [m.marcaId, m.nome]));
        let h = grade((resultado.contratos ?? []).map(c => card({ icone: c.estado === 'ativo' ? '✅' : c.estado === 'suspenso' ? '⛔' : '➖',
          titulo: nomes[c.marcaId] ?? c.marcaId, desabilitado: false,
          sub: `${ESTADO[c.estado] || c.estado}${c.raridade ? ' · ' + rot(c.raridade) : ''}${c.estado === 'ativo' && num(c.mensalidadeCentavos) !== null ? ' · ' + brl(c.mensalidadeCentavos) : ''}${c.motivo ? ' · ' + motivo(c.motivo) : ''}` })));
        h += linhas([['Mensalidades cobradas', escHtml(brl(resultado.mensalidadesCentavos ?? 0))]]);
        return { titulo: `Contratos do mês ${resultado.mes ?? prop.mes}`, html: h };
      },
    },
    acao: (nome, d, ctx) => {
      if (nome === 'aba') { abaMarca = d.id; return; }
      if (nome === 'plano') {
        const { precisa } = dadosMarcas(); if (!precisa) return;
        if (rascunho.get(d.marca) === d.rar) rascunho.delete(d.marca); else rascunho.set(d.marca, d.rar);
      } else if (nome === 'desbloquear') {
        let r; try { r = comercio.desbloquear(d.oferta); } catch (e) { r = { ok: false, motivo: 'erro' }; }
        ctx.avisar(r?.ok ? 'Linha desbloqueada.' : 'Não desbloqueou: ' + (motivo(r?.motivo ? { codigo: r.motivo, minima: r.minima } : null) || 'erro'));
        aoMudar();
      } else if (nome === 'avulso') {
        let r; try { r = comercio.contratarAvulso({ marcaId: d.marca, raridade: d.rar }); } catch (e) { r = { ok: false, motivo: 'erro' }; }
        if (r?.ok) { ctx.avisar(`Contrato assinado. Mercadorias a partir do dia ${r.primeiraEntregaDia ?? r.contrato?.primeiraEntregaDia ?? 'seguinte'}.`); ctx.voltar(); aoMudar(); }
        else ctx.avisar('Não contratado: ' + (motivo(r?.motivo ? { codigo: r.motivo, minima: r.minima } : null) || 'erro'));
      } else if (nome === 'confirmar') {
        const lista = [...rascunho].map(([marcaId, raridade]) => ({ marcaId, raridade }));
        let r; try { r = comercio.confirmarMes(lista); } catch (e) { r = { ok: false, motivo: 'erro' }; }
        if (r?.ok) { resultado = r; ctx.voltar(); ctx.ir('resultado'); aoMudar(); }
        else ctx.avisar('Não confirmado: ' + (motivo(r?.motivo) || 'erro'));
      }
    },
  };

  // ============ ESTOQUE ============
  const nomeExpositor = (e, i) => `${e.nome ?? (e.produtoId ? nomeProd(e.produtoId) : 'Expositor')} ${rot(e.raridade)} #${i + 1}`;
  const dep = i => num(i.deposito) ?? num(i.quantidade) ?? 0;
  const estoque = {
    id: 'estoque', titulo: 'Estoque', icone: '📦', ordem: 40, badge: () => dadosMarcas().precisa ? '!' : null,
    acao: (nome) => { if (nome === 'marcas') painel.empilhar('marcas'); },
    sub: () => { const f = ler('estoqueFisico'); return f ? `${qtd(f.totalUnidades)} no depósito` : ''; },
    telas: {
      inicio: () => {
        const f = ler('estoqueFisico'), r = ler('resumo', {});
        return { titulo: 'Estoque', html: grade([
          card({ ir: 'deposito', icone: '🏬', titulo: 'Depósito', sub: f ? `${qtd(f.totalUnidades)} unidades guardadas` : 'Indisponível' }),
          card({ ir: 'prateleiras', icone: '🗄️', titulo: 'Prateleiras', sub: `${(r.expositores ?? []).length} expositor(es)` }),
          // [3.13] Marcas e contratos ficam dentro de Estoque (a Gestão tem só Funcionários, Estoque e Relatórios)
          card({ acao: 'marcas', icone: '🏷️', titulo: 'Marcas e contratos', sub: dadosMarcas().precisa ? `Confirmar contratos do mês ${dadosMarcas().prop.mes}` : 'Fabricantes e planos', badge: dadosMarcas().precisa ? '!' : null, destaque: dadosMarcas().precisa })]) };
      },
      deposito: () => {
        const f = ler('estoqueFisico');
        if (!f) return { titulo: 'Depósito', html: vazio('Estoque indisponível.') };
        const nota = pc(`Dia ${f.dia} · ${f.diaAberto ? 'loja aberta' : 'loja fechada'}`);
        if (!f.categorias.length) return { titulo: 'Depósito', html: nota + vazio('Depósito vazio — as entregas chegam no início do dia.') };
        return { titulo: 'Depósito', html: nota + grade(f.categorias.map(c => card({ ir: 'categoria', params: { p: c.produtoId }, icone: icoProd(c.produtoId), titulo: c.nome,
          sub: `${qtd(c.totalUnidades)} no depósito${num(c.totalExpostas) ? ` · ${qtd(c.totalExpostas)} expostas` : ''}` }))) };
      },
      categoria: ({ p }) => {
        const c = ler('estoqueFisico')?.categorias.find(x => x.produtoId === p);
        if (!c) return { html: vazio('Categoria indisponível.') };
        const porMarca = new Map();
        for (const i of c.itens) { if (!porMarca.has(i.marcaId)) porMarca.set(i.marcaId, { nome: i.nomeMarca, total: 0, exp: 0 }); const x = porMarca.get(i.marcaId); x.total += dep(i); x.exp += num(i.expostas) ?? 0; }
        return { titulo: c.nome, html: grade([...porMarca].map(([id, x]) => card({ ir: 'marcaEstoque', params: { p, m: id }, icone: '🏭', titulo: x.nome, sub: `${qtd(x.total)} no depósito · ${qtd(x.exp)} expostas` }))) };
      },
      marcaEstoque: ({ p, m }) => {
        const c = ler('estoqueFisico')?.categorias.find(x => x.produtoId === p);
        const its = (c?.itens ?? []).filter(i => i.marcaId === m);
        if (!its.length) return { html: vazio('Sem itens desta marca.') };
        const ordem = ['simples', 'comum', 'premium'];
        its.sort((a, b) => ordem.indexOf(a.raridade) - ordem.indexOf(b.raridade));
        return { titulo: `${its[0].nomeMarca} · ${nomeProd(p)}`, html: grade(its.map(i => card({ icone: ICONE_RAR[i.raridade] ?? icoProd(p), titulo: rot(i.raridade),
          sub: `${qtd(dep(i))} no depósito · ${qtd(num(i.expostas) ?? 0)} expostas${num(i.gratuitas) ? ` · ${qtd(i.gratuitas)} grátis` : ''}` }))) };
      },
      prateleiras: () => {
        const ex = ler('resumo', {}).expositores ?? [];
        if (!ex.length) return { titulo: 'Prateleiras', html: vazio('Nenhum expositor ou área de exposição construído.') };
        return { titulo: 'Prateleiras', html: grade(ex.map((e, i) => {
          const res = (e.marcas ?? []).reduce((s, k) => s + (k.reservadas ?? 0), 0);
          return card({ ir: 'expositor', params: { id: e.id }, icone: icoProd(e.produtoId ?? e.produtos?.[0]), titulo: nomeExpositor(e, i), sub: `${qtd(e.expostas)}/${qtd(e.capacidade)} expostas · ${qtd(e.vagas)} vagas${res ? ` · ${res} reservada(s)` : ''}` });
        })) };
      },
      expositor: ({ id }) => {
        const ex = ler('resumo', {}).expositores ?? [], i = ex.findIndex(e => e.id === id), e = ex[i];
        if (!e) return { html: vazio('Expositor não encontrado.') };
        const res = (e.marcas ?? []).reduce((s, k) => s + (k.reservadas ?? 0), 0);
        let h = linhas([['Capacidade', qtd(e.capacidade)], ['Expostas', qtd(e.expostas)], ['Vagas', qtd(e.vagas)], ['Reservadas', qtd(res)]]);
        h += secao('Por marca');
        h += (e.marcas ?? []).length ? grade(e.marcas.map(k => card({ icone: '🏭', titulo: k.nomeMarca ?? k.marcaId,
          sub: `${qtd(k.expostas)} expostas · ${qtd(k.reservadas)} reservadas · ${qtd(k.livres)} livres${k.motivos?.length ? ' — ' + motivos(k.motivos) : ''}` }))) : vazio('Sem marcas neste expositor.');
        return { titulo: nomeExpositor(e, i), html: h };
      },
    },
  };

  // ============ RELATÓRIOS ============
  const relatorios = {
    id: 'relatorios', titulo: 'Relatórios', icone: '📊', ordem: 60,
    sub: () => { const l = ler('relatorios', []); return l.length ? `${l.length} dia(s) fechado(s)` : 'Nenhum dia fechado'; },
    telas: {
      inicio: () => {
        const l = [...ler('relatorios', [])].reverse();
        if (!l.length) return { titulo: 'Relatórios', html: vazio('Ainda não há dia fechado. O relatório aparece ao fim do expediente.') };
        return { titulo: 'Relatórios', html: grade(l.map(r => card({ ir: 'dia', params: { dia: r.dia }, icone: '🗓️', titulo: `Dia ${r.dia}`,
          sub: `${qtd(r.quantidadeVendida)} vendas · lucro bruto ${dinheiro(r.lucroBrutoCentavos)}` }))) };
      },
      dia: ({ dia }) => {
        const r = ler('relatorios', []).find(x => x.dia === dia);
        if (!r) return { html: vazio('Relatório indisponível.') };
        const par = [['Unidades vendidas', qtd(r.quantidadeVendida)], ['Faturamento', dinheiro(r.faturamentoCentavos)], ['Custo da mercadoria', dinheiro(r.cmvCentavos)],
          ['Lucro bruto', dinheiro(r.lucroBrutoCentavos)]];
        if (num(r.descarteCentavos)) par.push(['Descarte', dinheiro(r.descarteCentavos)]);
        if (num(r.mensalidadesCentavos) !== null) par.push(['Mensalidades das marcas', dinheiro(r.mensalidadesCentavos)]);
        if (num(r.saldoCentavos) !== null) par.push(['Saldo ao fechar', dinheiro(r.saldoCentavos)]);
        return { titulo: `Dia ${r.dia}`, html: linhas(par.map(([k, v]) => [k, escHtml(v)])) + grade([
          card({ ir: 'vendas', params: { dia }, icone: '🏷️', titulo: 'Vendas por marca', sub: 'Quantidade, faturamento e lucro' }),
          card({ ir: 'estoqueFinal', params: { dia }, icone: '📦', titulo: 'Estoque ao fechar', sub: 'Depósito e prateleiras' })]) };
      },
      vendas: ({ dia }) => {
        const r = ler('relatorios', []).find(x => x.dia === dia);
        const po = (r?.porOferta ?? []).filter(o => o.vendidas > 0);
        if (!po.length) return { titulo: `Vendas · dia ${dia}`, html: vazio('Nenhuma venda de marca neste dia.') };
        return { titulo: `Vendas · dia ${dia}`, html: grade(po.map(o => card({ ir: 'vendaMarca', params: { dia, oferta: o.ofertaId }, icone: ICONE_RAR[o.raridade] ?? '📺',
          titulo: `${o.nomeMarca ?? o.marcaId} · ${rot(o.raridade)}`, sub: `${qtd(o.vendidas)} vendas · lucro ${dinheiro(o.lucro)}` }))) };
      },
      vendaMarca: ({ dia, oferta }) => {
        const o = (ler('relatorios', []).find(x => x.dia === dia)?.porOferta ?? []).find(x => x.ofertaId === oferta);
        if (!o) return { html: vazio('Indisponível.') };
        return { titulo: `${o.nomeMarca ?? o.marcaId} · ${rot(o.raridade)}`, html: linhas([['Unidades vendidas', qtd(o.vendidas)],
          ['Faturamento', escHtml(dinheiro(o.faturamento))], ['Custo da mercadoria', escHtml(dinheiro(o.cmv))], ['Lucro', escHtml(dinheiro(o.lucro))]]) };
      },
      estoqueFinal: ({ dia }) => {
        const r = ler('relatorios', []).find(x => x.dia === dia);
        // [19/12] D-710: só ofertas com estoque (depósito/prateleiras) ou de marcas com contrato ativo; sem listar o catálogo inteiro
        const marcasAtivas = new Set((ler('resumo', {}).contratos ?? []).filter(c => c.estado === 'ativo').map(c => c.marcaId));
        const marcaDe = id => (r?.porOferta ?? []).find(x => x.ofertaId === id)?.marcaId;
        const ef = (r?.estoqueFinal ?? []).filter(o => (o.geral ?? 0) + (o.expostas ?? 0) > 0 || marcasAtivas.has(marcaDe(o.ofertaId)));
        if (!ef.length) return { titulo: `Estoque · dia ${dia}`, html: vazio('Sem dados de estoque.') };
        const nome = id => { const o = (r.porOferta ?? []).find(x => x.ofertaId === id); return o ? `${o.nomeMarca ?? o.marcaId} · ${rot(o.raridade)}` : id; };
        return { titulo: `Estoque · dia ${dia}`, html: grade(ef.map(o => card({ icone: icoProd((r.porOferta ?? []).find(x => x.ofertaId === o.ofertaId)?.produtoId), titulo: nome(o.ofertaId), sub: `Depósito ${qtd(o.geral)} · prateleiras ${qtd(o.expostas)}` }))) };
      },
    },
  };

  for (const s of [marcas, estoque, relatorios]) painel.registrar(s);
  return { marcas, estoque, relatorios };
}
