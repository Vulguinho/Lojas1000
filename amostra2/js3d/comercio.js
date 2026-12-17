// Integrador comercial TESTE de televisores (Etapa 3.10). Reutiliza contratos, estoque e economia;
// não cria relógio, caixa ou inventário próprios. Avança só por chamadas (abrirDia/fecharDia).
import {criarContratos, mesDoDia, reputacaoValida, RARIDADES_COMERCIAIS} from './contratos.js';
import {criarEstoque} from './estoque.js';

const copia = v => structuredClone(v);
const falha = (motivo, extra = {}) => ({ok: false, motivo, ...extra});
const soma = xs => xs.reduce((a, b) => a + b, 0);
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;

export function criarComercio({marcas, economia, config}) {
  if (!economia?.registrar || !economia?.saldo) throw Error('Economia obrigatória');
  const cfg = config ?? {};
  const reputacao = cfg.reputacaoTeste ?? 2;
  if (!reputacaoValida(reputacao)) throw Error('reputacaoTeste inválida');
  const ativo = cfg.ativo !== false;
  const produtos = new Set(cfg.produtosComerciais ?? ['televisor']);

  // Adaptador de cobrança: economia lança exceção em entrada inválida; aqui vira {ok:false}.
  const cobrar = m => { try { return economia.registrar(m); } catch { return {ok: false}; } };
  const contratos = criarContratos({marcas, cobrar});
  const estoque = criarEstoque({contratos});

  let dia = 0, aberto = false, entregasAtuais = [], seqReserva = 0;
  const expositores = new Map();          // objetoId -> raridade registrada
  const remocoesPendentes = new Set();    // objetoIds sumidos cuja remoção falhou (reserva ativa)
  const reservasCliente = new Map();      // clienteId -> {reservaId, ofertaId, objetoId, precoCentavos, custoCentavos}
  const pagamentosFeitos = new Map();     // pagamentoId -> {clienteId, recibo}
  const mensalidadesPorDia = new Map();   // dia -> centavos cobrados na confirmação desse dia
  const listaRelatorios = [];

  const proximoDia = () => aberto ? dia : dia + 1;
  const mes = () => mesDoDia(proximoDia());
  const precisaConfirmar = () => contratos.mesAtual() !== mes();
  const desbloqueadas = () => new Set(contratos.estado().desbloqueios);
  const ofertasComerciais = () => contratos.ofertas().filter(o => produtos.has(o.produtoId));

  // D-533 (já aplicado em estoque.js): usado só para ESCOLHER a oferta (D-593); o preço cobrado é o do estoque.
  function precoEfetivo(o) {
    const fator = o.raridade === 'premium' && contratos.contrato(o.marcaId)?.raridade === 'premium' ? 115 : 100;
    return Math.floor((o.precoCentavos * fator + 50) / 100);
  }

  // ---- Calendário e contratos ----
  function propostaMes() {
    const m = mes(), liberadas = desbloqueadas();
    const base = contratos.propostaRenovacao(m, reputacao);
    return {mes: m, reputacao, teste: true, marcas: base.map(b => ({
      ...b,
      ofertas: ofertasComerciais().filter(o => o.marcaId === b.marcaId).map(o => ({
        ofertaId: o.id, produtoId: o.produtoId, raridade: o.raridade, desbloqueada: liberadas.has(o.id),
        custoDesbloqueioCentavos: o.requisitos?.pagamentoCentavos ?? null, pagamentoCentavos: o.requisitos?.pagamentoCentavos ?? null,
        requisitos: copia(o.requisitos ?? null), cotaDiaria: o.cotaDiaria ?? null,
        precoCentavos: o.precoCentavos ?? null, custoCentavos: o.custoCentavos ?? null,
      })),
    }))};
  }
  const desbloquear = ofertaId => contratos.desbloquear(ofertaId, reputacao);

  function confirmarMes(escolhas) {
    const m = mes();
    const atual = contratos.mesAtual();
    if (atual > 0 && atual < m) {
      const f = contratos.fecharMes(atual); // metas não existem nesta etapa
      if (!f.ok) return f;
    }
    const r = contratos.confirmarMes({mes: m, escolhas, reputacao});
    if (!r.ok) return r;
    const cobradas = r.duplicada ? 0 : soma(r.contratos.filter(c => c.estado === 'ativo').map(c => c.mensalidadeCentavos));
    if (cobradas) mensalidadesPorDia.set(proximoDia(), (mensalidadesPorDia.get(proximoDia()) ?? 0) + cobradas);
    return {...r, mensalidadesCentavos: cobradas};
  }

  function abrirDia() {
    if (aberto) return {ok: true, duplicado: true, dia, mes: mesDoDia(dia), entregas: copia(entregasAtuais)};
    if (precisaConfirmar()) return falha('confirmar_contratos');
    const d = dia + 1;
    const r = estoque.iniciarDia({dia: d, reputacao});
    if (!r.ok) return r;
    dia = d; aberto = true; entregasAtuais = r.itens;
    return {ok: true, dia, mes: mesDoDia(dia), entregas: copia(entregasAtuais)};
  }

  // ---- Expositores ----
  function retentarRemocoes() { for (const id of [...remocoesPendentes]) if (!expositores.has(id) || estoque.painelExpositor(id)?.marcas.every(m => !m.reservadas)) tentarRemover(id); }
  function tentarRemover(id) {
    const r = estoque.removerExpositor(id);
    if (r.ok || r.motivo === 'expositor_desconhecido') {
      expositores.delete(id); remocoesPendentes.delete(id); return true;
    }
    remocoesPendentes.add(id); return false;
  }
  function sincronizarExpositores(objetos) {
    if (!ativo) return;
    const vistos = new Map();
    for (const o of objetos ?? []) {
      if (produtos.has(o?.produtoId) && RARIDADES_COMERCIAIS.includes(o.versao) && typeof o.objetoId === 'string') vistos.set(o.objetoId, o.versao);
    }
    for (const id of [...expositores.keys()]) {
      if (!vistos.has(id)) tentarRemover(id);
      else if (expositores.get(id) !== vistos.get(id)) { // versão mudou: troca se possível
        if (tentarRemover(id)) { remocoesPendentes.delete(id); }
      } else remocoesPendentes.delete(id);               // voltou a existir
    }
    for (const [id, raridade] of vistos) {
      if (expositores.has(id)) continue;
      const o = objetos.find(x => x.objetoId === id);
      const r = estoque.registrarExpositor({id, produtoId: o.produtoId, raridade});
      if (r.ok) expositores.set(id, raridade);
    }
  }
  const comercial = id => expositores.has(id);
  const painel = id => expositores.has(id) ? estoque.painelExpositor(id) : null;

  // ---- Venda ----
  function candidatas(objetoId) {
    const p = painel(objetoId);
    if (!p) return [];
    return p.marcas.filter(m => m.livres > 0).map(m => {
      const o = contratos.oferta(m.ofertaId);
      return {ofertaId: o.id, marcaId: o.marcaId, lucro: precoEfetivo(o) - o.custoCentavos};
    });
  }
  function podeAtender(objetoId) {
    if (!comercial(objetoId)) return true; // legado
    if (!aberto || remocoesPendentes.has(objetoId)) return false;
    return candidatas(objetoId).length > 0;
  }
  function reservar(clienteId, objetoId) {
    if (typeof clienteId !== 'string' || !clienteId) return falha('cliente_invalido');
    if (!comercial(objetoId)) return falha('nao_comercial');
    if (!aberto) return falha('dia_fechado');
    if (remocoesPendentes.has(objetoId)) return falha('expositor_em_remocao');
    const antiga = reservasCliente.get(clienteId);
    if (antiga) {
      if (antiga.objetoId === objetoId) return {ok: true, duplicada: true, reservaId: antiga.reservaId, ofertaId: antiga.ofertaId, precoCentavos: antiga.precoCentavos};
      liberar(clienteId);
    }
    const c = candidatas(objetoId).sort((a, b) => b.lucro - a.lucro || cmp(a.marcaId, b.marcaId) || cmp(a.ofertaId, b.ofertaId))[0];
    if (!c) return falha('sem_unidade_livre');
    const reservaId = 'res-' + clienteId + '-' + (++seqReserva);
    const r = estoque.reservar({id: reservaId, clienteId, expositorId: objetoId, ofertaId: c.ofertaId});
    if (!r.ok) return r;
    const x = r.reserva;
    reservasCliente.set(clienteId, {reservaId, ofertaId: x.ofertaId, objetoId, precoCentavos: x.precoUnitarioCentavos, custoCentavos: x.custoUnitarioCentavos});
    return {ok: true, reservaId, ofertaId: x.ofertaId, precoCentavos: x.precoUnitarioCentavos};
  }
  function liberar(clienteId) {
    const r = reservasCliente.get(clienteId);
    if (!r) return {ok: true, duplicada: true};
    reservasCliente.delete(clienteId);
    try { estoque.liberar(r.reservaId); } catch { /* idempotente */ }
    retentarRemocoes();
    return {ok: true};
  }
  function liberarAusentes(presentes) {
    let n = 0;
    for (const id of [...reservasCliente.keys()]) if (!presentes.has(id)) { liberar(id); n++; }
    return n;
  }
  function reservaDe(clienteId) {
    const r = reservasCliente.get(clienteId);
    return r ? {reservaId: r.reservaId, ofertaId: r.ofertaId, objetoId: r.objetoId, precoCentavos: r.precoCentavos} : null;
  }
  function pagar(clienteId, pagamentoId) {
    if (pagamentoId == null || pagamentoId === '') return falha('pagamento_invalido');
    const feito = pagamentosFeitos.get(String(pagamentoId));
    if (feito) return feito.clienteId === clienteId ? {ok: true, duplicado: true, recibo: copia(feito.recibo)} : falha('id_pagamento_reutilizado');
    const r = reservasCliente.get(clienteId);
    if (!r) return falha('sem_reserva');
    // Pré-checagem: a despesa de CMV só ocorre depois da entrada; garante atomicidade do par.
    if (economia.saldo() + r.precoCentavos < r.custoCentavos) return falha('saldo_insuficiente_cmv');
    const p = estoque.confirmarPagamento({id: 'pag-' + pagamentoId, clienteId, reservaIds: [r.reservaId], concluido: true});
    if (!p.ok) return p;
    const rec = p.recibo;
    const entrada = cobrar({id: 'venda-' + pagamentoId, origem: 'venda-mercadoria', centavos: rec.faturamentoCentavos, tipo: 'entrada'});
    const cmv = entrada?.ok ? cobrar({id: 'cmv-' + pagamentoId, origem: 'custo-mercadoria', centavos: rec.cmvCentavos, tipo: 'despesa'}) : {ok: false};
    if (!entrada?.ok || !cmv?.ok) console.error('[comércio] lançamento financeiro inconsistente no pagamento', pagamentoId, {entrada, cmv});
    reservasCliente.delete(clienteId);
    retentarRemocoes();
    pagamentosFeitos.set(String(pagamentoId), {clienteId, recibo: copia(rec)});
    return {ok: true, recibo: copia(rec)};
  }

  // ---- Reposição ----
  // `excluir`: expositores que já têm repositor a caminho. Permite vários vendedores repondo prateleiras DIFERENTES ao mesmo tempo;
  // a melhor tarefa continua vindo do estoque (D-583/584) e cada `repor` revalida (sem duplicar unidades).
  function proximaTarefa(excluir = null) {
    if (!aberto) return null;
    excluir = new Set([...(excluir ?? []), ...remocoesPendentes]);
    const t = estoque.proximaReposicao();
    if (!t || !excluir.has(t.expositorId)) return t;
    let melhor = null;
    for (const id of expositores.keys()) {
      if (excluir.has(id) || remocoesPendentes.has(id)) continue;
      const p = estoque.painelExpositor(id);
      if (!p || p.vagas <= 0) continue;
      for (const m of p.marcas) {
        if (m.motivos?.length || estoque.resumoOferta(m.ofertaId).geral <= 0) continue;
        const c = {expositorId: id, ofertaId: m.ofertaId, quantidade: 1, deficit: m.parcelaInicial - m.expostas, ocup: p.expostas / p.capacidade};
        if (!melhor || c.deficit > melhor.deficit || (c.deficit === melhor.deficit && (c.ocup < melhor.ocup || (c.ocup === melhor.ocup && cmp(c.expositorId + c.ofertaId, melhor.expositorId + melhor.ofertaId) < 0)))) melhor = c;
      }
    }
    return melhor ? {expositorId: melhor.expositorId, ofertaId: melhor.ofertaId, quantidade: 1} : null;
  }
  const concluirReposicao = t => estoque.repor(t);
  function tarefasPendentes() {
    if (!aberto) return 0;
    const geral = soma(ofertasComerciais().map(o => estoque.resumoOferta(o.id).geral));
    const vagas = soma([...expositores.keys()].map(id => estoque.painelExpositor(id).vagas));
    return Math.min(geral, vagas); // limite superior: unidades no geral que ainda cabem nos expositores
  }

  // ---- Fechamento e relatórios ----
  function fecharDia() {
    if (!aberto) {
      const u = listaRelatorios[listaRelatorios.length - 1];
      return u ? {ok: true, duplicado: true, relatorio: copia(u)} : falha('dia_nao_iniciado');
    }
    for (const c of [...reservasCliente.keys()]) liberar(c);
    const f = estoque.fecharDia();
    if (!f.ok) return f;
    aberto = false;
    for (const id of [...remocoesPendentes]) tentarRemover(id);
    const base = f.relatorio;
    const itens = base.vendas.flatMap(v => v.itens);
    const ofertas = ofertasComerciais();
    const porOferta = ofertas.map(o => {
      const xs = itens.filter(i => i.ofertaId === o.id);
      const faturamento = soma(xs.map(i => i.precoUnitarioCentavos)), cmv = soma(xs.map(i => i.custoUnitarioCentavos));
      return {ofertaId: o.id, marcaId: o.marcaId, nomeMarca: o.nomeMarca, raridade: o.raridade, vendidas: xs.length, faturamento, cmv, lucro: faturamento - cmv};
    });
    const estoqueFinal = ofertas.map(o => { const r = estoque.resumoOferta(o.id); return {ofertaId: o.id, geral: r.geral, expostas: r.expostas}; });
    const relatorio = {...base, mensalidadesCentavos: mensalidadesPorDia.get(base.dia) ?? 0,
      saldoCentavos: economia.saldo(), porOferta, estoqueFinal};
    listaRelatorios.push(relatorio);
    return {ok: true, relatorio: copia(relatorio)};
  }

  function resumo() {
    const liberadas = desbloqueadas();
    return {dia, mes: mes(), diaAberto: aberto, precisaConfirmar: precisaConfirmar(), reputacao, teste: true,
      saldoCentavos: economia.saldo(), contratos: copia(contratos.estado().contratos),
      ofertas: ofertasComerciais().map(o => ({...estoque.resumoOferta(o.id), marcaId: o.marcaId, nomeMarca: o.nomeMarca,
        produtoId: o.produtoId, raridade: o.raridade, precoCentavos: o.precoCentavos ?? null, custoCentavos: o.custoCentavos ?? null,
        cotaDiaria: o.cotaDiaria ?? null, desbloqueada: liberadas.has(o.id)})),
      expositores: [...expositores.keys()].map(id => estoque.painelExpositor(id))};
  }

  // Estoque físico (depósito): somente leitura; saldo GERAL de estoque.js (não exposto). Nomes de categoria TESTE.
  function estoqueFisico() {
    const nomes = {televisor: 'Televisores', ...(cfg.nomesCategorias ?? {})};
    const liberadas = desbloqueadas();
    const ordem = r => RARIDADES_COMERCIAIS.indexOf(r);
    const itens = ofertasComerciais().filter(o => liberadas.has(o.id)).map(o => {
      const r = estoque.resumoOferta(o.id);
      return {produtoId: o.produtoId, item: {ofertaId: o.id, marcaId: o.marcaId, nomeMarca: o.nomeMarca, raridade: o.raridade,
        quantidade: r.geral, motivos: copia(r.motivos)}};
    }).sort((a, b) => cmp(a.item.nomeMarca, b.item.nomeMarca) || cmp(a.item.marcaId, b.item.marcaId) ||
      ordem(a.item.raridade) - ordem(b.item.raridade));
    const porProduto = new Map();
    for (const {produtoId, item} of itens) { if (!porProduto.has(produtoId)) porProduto.set(produtoId, []); porProduto.get(produtoId).push(item); }
    const categorias = [...porProduto].map(([produtoId, its]) => ({produtoId, nome: nomes[produtoId] ?? produtoId,
      totalUnidades: soma(its.map(i => i.quantidade)), itens: its}));
    return {teste: true, dia, diaAberto: aberto, totalUnidades: soma(categorias.map(c => c.totalUnidades)), categorias};
  }

  return Object.freeze({dia: () => dia, mes, proximoDia, precisaConfirmar, propostaMes, desbloquear, confirmarMes,
    abrirDia, diaAberto: () => aberto, fecharDia, relatorios: () => copia(listaRelatorios),
    sincronizarExpositores, comercial, painel, podeAtender, reservar, liberar, liberarAusentes, reservaDe, pagar,
    proximaTarefa, concluirReposicao, tarefasPendentes, resumo, estoqueFisico});
}
