// Integrador comercial TESTE (Etapas 3.10 e 3.11c). Reutiliza contratos, estoque e economia;
// não cria relógio, caixa ou inventário próprios. Avança só por chamadas (abrirDia/fecharDia).
//
// API FINAL (3.11c). Valores monetários em centavos inteiros; falhas retornam {ok:false, motivo, ...}.
//   criarComercio({marcas, economia, config, expositores = EXPOSITORES, loteInaugural = LOTE_INAUGURAL})
//     config: {ativo, reputacaoTeste, reposicao, nomesCategorias?, entregaNovaNoDiaSeguinte? (padrão true; false só em testes antigos)}.
//     Produtos comerciais = todos os produtos das ofertas carregadas (config.produtosComerciais é ignorado).
//   Calendário/contratos:
//     dia(), mes(), proximoDia(), precisaConfirmar(), diaAberto()
//     propostaMes()        -> {mes, reputacao, marcas:[{marcaId,nome,inaugural,preSelecionada,planos,ofertas}]}  (mês 1: inaugural pré-selecionada, mensalidade 0)
//     confirmarMes(escolhas:[{marcaId,raridade}]) -> {ok, mes, contratos, mensalidadesCentavos}  (explícito; cobra 1x)
//     desbloquear(ofertaId)
//     propostaAvulsa()     -> {ok, dia, mes, primeiraEntregaDia, marcas:[{marcaId,nome,planos:[{raridade,ok,motivo?,mensalidadeCentavos,diasComEntrega,valorCentavos}]}]}  (marcas sem contrato ativo)
//     contratarAvulso({marcaId, raridade}) -> {ok, contrato, valorCentavos, diasComEntrega} | {ok:false, motivo}  (cobra 1x; entrega a partir de proximoDia()+1)
//     abrirDia()           -> {ok, dia, mes, entregas}   (dia 1: a marca inaugural entrega LOTE_INAUGURAL grátis em vez da cota)
//     fecharDia()          -> {ok, relatorio}; relatorios()
//   Expositores (objetos do registro da loja {objetoId, estruturaId, versao, produtosPermitidos?}; fora de EXPOSITORES = ignorado):
//     sincronizarExpositores(objetos)   (mudança de `versao` = evolução sem liquidação, D-654)
//     definirProdutosExpositor(objetoId, [produtoIds]) / produtosExpositor(objetoId)   (D-120; padrão: todos da categoria)
//     comercial(objetoId), painel(objetoId)
//     infoExpositor(estruturaId), custoExpositor(estruturaId, raridade), custoEvolucao(estruturaId, de, para)  (também exportados no módulo)
//       3.11d: custoEvolucao = custo de CONSTRUÇÃO da raridade de destino (não a diferença).
//     infoPainelExpositor(objetoId) -> {objetoId, estruturaId, nome, categoria, exposicaoDireta, raridade, capacidade, expostas, deposito,
//       produtos:[{produtoId,nome}], produtosAtivos:[ids], proxima:{raridade, custoCentavos, capacidade, liberada, requisitos:[{rotulo,ok}]}|null} | null
//   Requisitos de contrato (3.11d): requisitosPlano(marcaId, raridade) -> {ok, itens:[{id,rotulo,atual,exigido,ok}]}; estatisticas() -> acumulados da loja.
//     propostaMes()/propostaAvulsa(): cada plano traz também `bloqueado` e `requisitos` (mesmo formato dos itens). Plano bloqueado: motivo `requisitos_pendentes`.
//   Venda (NPC): podeAtender(objetoId, produtoId?), reservar(clienteId, objetoId, produtoId?), liberar, liberarAusentes, reservaDe, pagar(clienteId, pagamentoId)
//   Reposição física: proximaTarefa(excluir?), concluirReposicao(tarefa), tarefasPendentes()
//   Consulta: resumo() (ofertas com geral/expostas/gratuitas), estoqueFisico() (categorias -> itens {deposito, expostas, gratuitas})
import {criarContratos, mesDoDia, reputacaoValida, RARIDADES_COMERCIAIS, nivelComercial} from './contratos.js';
import {criarEstoque} from './estoque.js';
import {EXPOSITORES, LOTE_INAUGURAL, NOMES_PRODUTOS, TAXA_LOTE_INAUGURAL_PERCENTUAL} from '../dados/balanceamento-teste.js';

export const infoExpositor = (estruturaId, tabela = EXPOSITORES) => tabela[estruturaId] ? structuredClone({id: estruturaId, ...tabela[estruturaId]}) : null;
export const custoExpositor = (estruturaId, raridade, tabela = EXPOSITORES) => tabela[estruturaId]?.custoCentavos?.[raridade] ?? null;
// 3.11d: o custo da evolução é o custo de CONSTRUÇÃO da raridade de destino (Simples→Comum custa o mesmo que construir um Comum);
// não é a diferença entre raridades. Só evolui para cima (rebaixar/igual = null).
export const custoEvolucao = (estruturaId, de, para, tabela = EXPOSITORES) => {
  const a = custoExpositor(estruturaId, de, tabela), b = custoExpositor(estruturaId, para, tabela);
  return a == null || b == null || nivelComercial(para) <= nivelComercial(de) ? null : b;
};
const NOME_RARIDADE = Object.freeze({simples: 'Simples', comum: 'Comum', premium: 'Premium'});
// Rótulos pt-BR curtos das categorias de expositor (painel de informações, 3.11d).
const CATEGORIA_PT = Object.freeze({televisor: 'Televisores', portateis: 'Portáteis', celular: 'Celulares', 'ar-condicionado': 'Ar-condicionado',
  sofa: 'Sofás', cama: 'Camas', lavadora: 'Lavadoras', refrigerador: 'Refrigeradores'});
const LINHA_PT = Object.freeze({televisor: 'TV', portateis: 'portáteis', celular: 'celular', 'ar-condicionado': 'ar-condicionado',
  sofa: 'sofá', cama: 'cama', lavadora: 'lavadora', refrigerador: 'geladeira'});

const copia = v => structuredClone(v);
const falha = (motivo, extra = {}) => ({ok: false, motivo, ...extra});
const soma = xs => xs.reduce((a, b) => a + b, 0);
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;

export function criarComercio({marcas, economia, config, expositores: tabelaExpositores = EXPOSITORES, loteInaugural = LOTE_INAUGURAL}) {
  if (!economia?.registrar || !economia?.saldo) throw Error('Economia obrigatória');
  const cfg = config ?? {};
  const reputacao = cfg.reputacaoTeste ?? 2;
  if (!reputacaoValida(reputacao)) throw Error('reputacaoTeste inválida');
  const ativo = cfg.ativo !== false;

  // Adaptador de cobrança: economia lança exceção em entrada inválida; aqui vira {ok:false}.
  const cobrar = m => { try { return economia.registrar(m); } catch { return {ok: false}; } };
  // Estatísticas acumuladas da loja (3.11d): alimentam os requisitos de contrato por plano. Atualizadas no pagamento e no fechamento do dia.
  const stats = {vendasTotais: 0, vendasPorProduto: {}, faturamentoCentavos: 0, diasOperados: 0, mesesConcluidos: 0, marcos: []};
  const estatisticas = () => copia(stats);
  // D-698: base = faturamento das unidades gratuitas do lote inaugural vendidas no mês 1 (identificadas pela origem gratuita, `item.gratis`).
  const taxaInaugural = {baseCentavos: 0, cobrada: false, centavos: 0};
  const contratos = criarContratos({marcas, cobrar, entregaNovaNoDiaSeguinte: cfg.entregaNovaNoDiaSeguinte !== false,
    estatisticas: () => stats, nomeProduto: id => NOMES_PRODUTOS[id] ?? id});
  const estoque = criarEstoque({contratos});
  const produtos = new Set(contratos.ofertas().map(o => o.produtoId)); // multi-produto: todos os produtos das ofertas carregadas
  // D-649: as ofertas Simples da marca inaugural (sem pagamento nem reputação) já nascem liberadas.
  // [3.11d] O mesmo vale para qualquer linha Simples sem custo e sem reputação (ex.: entrada da Panaflash): não há o que pagar.
  for (const o of contratos.ofertas()) if (o.raridade === 'simples' && (o.inaugural || config?.liberarLinhasGratis === true) && (o.requisitos?.pagamentoCentavos ?? 1) === 0 && !(o.requisitos?.reputacaoMinima > 0)) contratos.desbloquear(o.id, reputacao);

  let dia = 0, aberto = false, entregasAtuais = [], seqReserva = 0;
  const expositores = new Map();          // objetoId -> {estruturaId, raridade}
  const permitidos = new Map();           // objetoId -> produtos escolhidos (D-120); ausente = todos
  let loteEntregue = false;               // D-649: lote inaugural é entregue uma única vez por partida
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
        ofertaId: o.id, produtoId: o.produtoId, nomeProduto: NOMES_PRODUTOS[o.produtoId] ?? o.produtoId, raridade: o.raridade, desbloqueada: liberadas.has(o.id),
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
      if (atual === 1) cobrarTaxaLoteInaugural(); // D-698 (idempotente; o fechamento mensal da HUD também chama)
    }
    // D-649: no mês 1 o contrato inicial com a marca inaugural é garantido (entra mesmo se o jogador não marcar).
    if (m === 1 && Array.isArray(escolhas)) {
      const inaug = (marcas ?? []).filter(x => x.inaugural && !escolhas.some(e => e?.marcaId === x.id));
      escolhas = [...inaug.map(x => ({marcaId: x.id, raridade: 'simples'})), ...escolhas];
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
    // D-649: no dia 1 a marca inaugural entrega o lote gratuito (Simples) no lugar da cota; nunca repete.
    let lotes = null;
    if (d === 1 && !loteEntregue) {
      for (const o of contratos.ofertas()) if (o.inaugural) (lotes ??= {})[o.id] = o.raridade === 'simples' ? (loteInaugural[o.produtoId] ?? 0) : 0;
    }
    const r = estoque.iniciarDia({dia: d, reputacao, lotes});
    if (!r.ok) return r;
    if (d === 1) loteEntregue = true;
    dia = d; aberto = true; entregasAtuais = r.itens; reporMostruario();
    if (!taxaInaugural.cobrada && mesDoDia(d) >= 2) cobrarTaxaLoteInaugural(); // D-698: retenta se faltou saldo no fechamento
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
  function estruturaDe(o) {
    if (typeof o?.estruturaId === 'string' && tabelaExpositores[o.estruturaId]) return o.estruturaId;
    if (o?.estruturaId) return null; // estrutura conhecida que não é expositor comercial: ignorar
    // Compatibilidade com objetos antigos sem estruturaId (3.10): procura pelo produto.
    return Object.keys(tabelaExpositores).find(k => tabelaExpositores[k].produtos.includes(o?.produtoId)) ?? null;
  }
  function registrarNovo(id, estruturaId, raridade, escolhidos) {
    const info = tabelaExpositores[estruturaId];
    const r = estoque.registrarExpositor({id, estruturaId, produtos: info.produtos, raridade, capacidades: info.capacidade});
    if (!r.ok) return;
    expositores.set(id, {estruturaId, raridade});
    if (escolhidos) { permitidos.set(id, escolhidos); estoque.definirProdutosExpositor(id, escolhidos); }
  }
  function sincronizarExpositores(objetos) {
    if (!ativo) return;
    const vistos = new Map();
    for (const o of objetos ?? []) {
      const estruturaId = estruturaDe(o);
      if (estruturaId && RARIDADES_COMERCIAIS.includes(o.versao) && typeof o.objetoId === 'string')
        vistos.set(o.objetoId, {estruturaId, raridade: o.versao, escolhidos: Array.isArray(o.produtosPermitidos) ? o.produtosPermitidos : null});
    }
    for (const [id, atual] of [...expositores]) {
      const v = vistos.get(id);
      if (!v) { if (tentarRemover(id)) permitidos.delete(id); continue; }
      remocoesPendentes.delete(id);                       // voltou a existir
      if (v.estruturaId !== atual.estruturaId) { tentarRemover(id); continue; } // outra estrutura com o mesmo id: troca (raro)
      if (v.raridade !== atual.raridade) {                // D-654: evolução sem liquidação; o expositor permanece
        if (estoque.alterarRaridadeExpositor(id, v.raridade).ok) atual.raridade = v.raridade;
      }
      if (v.escolhidos) definirProdutosExpositor(id, v.escolhidos);
    }
    for (const [id, v] of vistos) if (!expositores.has(id)) registrarNovo(id, v.estruturaId, v.raridade, v.escolhidos);
    reporMostruario();
  }
  // D-120: o jogador escolhe quais produtos ficam na prateleira; padrão = todos os da categoria.
  function definirProdutosExpositor(objetoId, produtoIds) {
    if (!expositores.has(objetoId)) return falha('expositor_desconhecido');
    const r = estoque.definirProdutosExpositor(objetoId, produtoIds);
    if (r.ok) permitidos.set(objetoId, [...produtoIds]);
    return r;
  }
  const produtosExpositor = id => expositores.has(id) ? {aceitos: [...(estoque.painelExpositor(id)?.categoria ?? [])], ativos: estoque.painelExpositor(id)?.produtos ?? []} : null;
  const comercial = id => expositores.has(id);
  const painel = id => expositores.has(id) ? estoque.painelExpositor(id) : null;

  // ---- Venda ----
  function candidatas(objetoId, produtoId = null) {
    const p = painel(objetoId);
    if (!p) return [];
    return p.marcas.filter(m => m.livres > 0 && (produtoId == null || m.produtoId === produtoId)).map(m => {
      const o = contratos.oferta(m.ofertaId);
      return {ofertaId: o.id, marcaId: o.marcaId, lucro: precoEfetivo(o) - o.custoCentavos};
    });
  }
  function podeAtender(objetoId, produtoId = null) {
    if (!comercial(objetoId)) return true; // legado
    if (!aberto || remocoesPendentes.has(objetoId)) return false;
    return candidatas(objetoId, produtoId).length > 0;
  }
  function reservar(clienteId, objetoId, produtoId = null) {
    if (typeof clienteId !== 'string' || !clienteId) return falha('cliente_invalido');
    if (!comercial(objetoId)) return falha('nao_comercial');
    if (!aberto) return falha('dia_fechado');
    if (remocoesPendentes.has(objetoId)) return falha('expositor_em_remocao');
    const antiga = reservasCliente.get(clienteId);
    if (antiga) {
      if (antiga.objetoId === objetoId) return {ok: true, duplicada: true, reservaId: antiga.reservaId, ofertaId: antiga.ofertaId, precoCentavos: antiga.precoCentavos};
      liberar(clienteId);
    }
    const c = candidatas(objetoId, produtoId).sort((a, b) => b.lucro - a.lucro || cmp(a.marcaId, b.marcaId) || cmp(a.ofertaId, b.ofertaId))[0];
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
    retentarRemocoes(); reporMostruario();
    pagamentosFeitos.set(String(pagamentoId), {clienteId, recibo: copia(rec)});
    if (mesDoDia(dia) === 1) taxaInaugural.baseCentavos += soma(rec.itens.filter(i => i.gratis === true).map(i => i.precoUnitarioCentavos));
    for (const i of rec.itens) { // 3.11d: acumulados (uma única vez por pagamento; o duplicado retorna antes)
      const pid = contratos.oferta(i.ofertaId)?.produtoId;
      stats.vendasTotais++; if (pid) stats.vendasPorProduto[pid] = (stats.vendasPorProduto[pid] ?? 0) + 1;
    }
    stats.faturamentoCentavos += rec.faturamentoCentavos;
    return {ok: true, recibo: copia(rec)};
  }

  // ---- Reposição ----
  // `excluir`: expositores que já têm repositor a caminho. Permite vários vendedores repondo prateleiras DIFERENTES ao mesmo tempo;
  // a melhor tarefa continua vindo do estoque (D-583/584) e cada `repor` revalida (sem duplicar unidades).
  // [correção 3.14] MOSTRUÁRIO (exposição direta: sofá, cama, lavadora, refrigerador): o móvel fica exposto enquanto houver unidade disponível;
  // a exposição se completa sozinha, SEM tarefa de reposição física. Some apenas quando a última unidade é vendida. Prateleiras seguem físicas.
  function reporMostruario() {
    if (!aberto) return 0;
    let n = 0;
    for (const [id, reg] of expositores) {
      if (!tabelaExpositores[reg.estruturaId]?.exposicaoDireta || remocoesPendentes.has(id)) continue;
      for (let guarda = 0; guarda < 64; guarda++) {
        const p = estoque.painelExpositor(id); if (!p || p.vagas <= 0) break;
        const m = p.marcas.filter(x => !x.motivos?.length && estoque.resumoOferta(x.ofertaId).geral > 0)
          .sort((a, b) => (b.parcelaInicial - b.expostas) - (a.parcelaInicial - a.expostas))[0];
        if (!m || !estoque.repor({expositorId: id, ofertaId: m.ofertaId, quantidade: 1}).ok) break;
        n++;
      }
    }
    return n;
  }
  // D-698: cobrança ÚNICA no fechamento do mês 1; id financeiro fixo evita duplicidade; sem saldo → fica pendente e é retentada (abrirDia / novo fechamento).
  function cobrarTaxaLoteInaugural() {
    if (taxaInaugural.cobrada) return {ok: true, duplicada: true, centavos: taxaInaugural.centavos};
    const centavos = Math.floor(taxaInaugural.baseCentavos * TAXA_LOTE_INAUGURAL_PERCENTUAL / 100);
    if (centavos <= 0) { taxaInaugural.cobrada = true; return {ok: true, centavos: 0}; }
    const r = cobrar({id: 'taxa-lote-inaugural', origem: 'taxa-lote-inaugural', centavos, tipo: 'despesa'});
    if (r.ok) { taxaInaugural.cobrada = true; taxaInaugural.centavos = centavos; }
    return {...r, centavos};
  }
  const taxaLoteInaugural = () => copia({...taxaInaugural, percentual: TAXA_LOTE_INAUGURAL_PERCENTUAL});
  function proximaTarefa(excluir = null) {
    if (!aberto) return null;
    reporMostruario();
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
    reporMostruario();
    const geral = soma(ofertasComerciais().map(o => estoque.resumoOferta(o.id).geral));
    const vagas = soma([...expositores.keys()].map(id => estoque.painelExpositor(id).vagas));
    return Math.min(geral, vagas); // limite superior: unidades no geral que ainda cabem nos expositores
  }

  // ---- Fechamento e relatórios ----
  // 3.11d: dias operados, meses concluídos e marcos históricos (ids estáveis: dias_operados_N a cada 5 dias, mes_N_concluido, primeiro_mes_concluido).
  function registrarFechamentoDia(d) {
    stats.diasOperados = Math.max(stats.diasOperados, d);
    const add = id => { if (!stats.marcos.includes(id)) stats.marcos.push(id); };
    if (d % 5 === 0 || d === 1) add('dias_operados_' + d);
    if (d % 10 === 0) { stats.mesesConcluidos = d / 10; add('mes_' + d / 10 + '_concluido'); if (d === 10) add('primeiro_mes_concluido'); }
  }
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
    registrarFechamentoDia(base.dia);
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
    return {dia, mes: mes(), diaAberto: aberto, precisaConfirmar: precisaConfirmar(), reputacao, teste: true, loteInauguralEntregue: loteEntregue,
      saldoCentavos: economia.saldo(), contratos: copia(contratos.estado().contratos),
      ofertas: ofertasComerciais().map(o => ({...estoque.resumoOferta(o.id), marcaId: o.marcaId, nomeMarca: o.nomeMarca,
        produtoId: o.produtoId, raridade: o.raridade, precoCentavos: o.precoCentavos ?? null, custoCentavos: o.custoCentavos ?? null,
        cotaDiaria: o.cotaDiaria ?? null, desbloqueada: liberadas.has(o.id)})),
      expositores: [...expositores.keys()].map(id => estoque.painelExpositor(id))};
  }

  // ---- Contratos pagos desde o dia 1 (D-650) ----
  // Contrato avulso: ativo agora; a 1ª entrega é sempre o dia seguinte ao dia da assinatura
  // (dia aberto d -> d+1; dia ainda fechado N -> conta como assinado em N, entrega em N+1).
  const primeiraEntregaAvulsa = () => proximoDia() + 1;
  function propostaAvulsa() {
    if (precisaConfirmar()) return falha('confirmar_contratos');
    const m = mes(), primeira = primeiraEntregaAvulsa();
    const ativas = new Set(contratos.estado().contratos.filter(c => c.estado === 'ativo').map(c => c.marcaId));
    const base = contratos.propostaRenovacao(m, reputacao).filter(b => !ativas.has(b.marcaId));
    return {ok: true, dia: proximoDia(), mes: m, primeiraEntregaDia: primeira, reputacao, teste: true,
      marcas: base.map(b => ({marcaId: b.marcaId, nome: b.nome, inaugural: b.inaugural === true,
        planos: RARIDADES_COMERCIAIS.map(r => contratos.planoAvulso(b.marcaId, r, m, reputacao, primeira))}))};
  }
  function contratarAvulso({marcaId, raridade} = {}) {
    if (precisaConfirmar()) return falha('confirmar_contratos');
    const r = contratos.contratarAvulso({mes: mes(), marcaId, raridade, reputacao, primeiraEntregaDia: primeiraEntregaAvulsa()});
    if (r.ok && !r.duplicada) mensalidadesPorDia.set(proximoDia(), (mensalidadesPorDia.get(proximoDia()) ?? 0) + r.valorCentavos);
    return r;
  }

  const estruturaDoProduto = produtoId => Object.values(tabelaExpositores).find(e => e.produtos.includes(produtoId));
  // Estoque físico: depósito (geral), exposto e grátis por categoria > marca > raridade. Somente leitura.
  function estoqueFisico() {
    const nomes = {...NOMES_PRODUTOS, ...(cfg.nomesCategorias ?? {})};
    const liberadas = desbloqueadas();
    const ordem = r => RARIDADES_COMERCIAIS.indexOf(r);
    const itens = ofertasComerciais().filter(o => liberadas.has(o.id)).map(o => {
      const r = estoque.resumoOferta(o.id);
      return {produtoId: o.produtoId, item: {ofertaId: o.id, marcaId: o.marcaId, nomeMarca: o.nomeMarca, raridade: o.raridade,
        quantidade: r.geral, deposito: r.geral, expostas: r.expostas, gratuitas: r.gratuitas, motivos: copia(r.motivos)}};
    }).sort((a, b) => cmp(a.item.nomeMarca, b.item.nomeMarca) || cmp(a.item.marcaId, b.item.marcaId) ||
      ordem(a.item.raridade) - ordem(b.item.raridade));
    const porProduto = new Map();
    for (const {produtoId, item} of itens) { if (!porProduto.has(produtoId)) porProduto.set(produtoId, []); porProduto.get(produtoId).push(item); }
    const categorias = [...porProduto].map(([produtoId, its]) => ({produtoId, nome: nomes[produtoId] ?? produtoId,
      grupo: estruturaDoProduto(produtoId)?.categoria === 'portateis' ? 'Portáteis' : (nomes[produtoId] ?? produtoId),
      totalUnidades: soma(its.map(i => i.deposito)), totalDeposito: soma(its.map(i => i.deposito)),
      totalExpostas: soma(its.map(i => i.expostas)), totalGratuitas: soma(its.map(i => i.gratuitas)), itens: its}));
    return {teste: true, dia, diaAberto: aberto, totalUnidades: soma(categorias.map(c => c.totalDeposito)),
      totalExpostas: soma(categorias.map(c => c.totalExpostas)), totalGratuitas: soma(categorias.map(c => c.totalGratuitas)), categorias};
  }

  // ---- 3.11d: requisitos de contrato e painel do expositor ----
  // {ok, itens:[{id, rotulo, atual, exigido, ok}]} da reputação atual TESTE; plano desconhecido → {ok:false, motivo}.
  const requisitosPlano = (marcaId, raridade) => contratos.requisitosPlano(marcaId, raridade, reputacao);
  // D-534/D-653: a evolução exige alguma oferta desbloqueada da raridade de destino para um produto aceito pelo expositor.
  function infoPainelExpositor(objetoId) {
    const reg = expositores.get(objetoId), p = reg && estoque.painelExpositor(objetoId);
    if (!p) return null;
    const info = tabelaExpositores[reg.estruturaId], liberadas = desbloqueadas(), aceitos = [...info.produtos];
    const nivel = nivelComercial(reg.raridade);
    const deposito = soma(ofertasComerciais().filter(o => aceitos.includes(o.produtoId) && nivelComercial(o.raridade) <= nivel).map(o => estoque.resumoOferta(o.id).geral));
    const para = RARIDADES_COMERCIAIS[nivel + 1] ?? null;
    let proxima = null;
    if (para) {
      const liberada = ofertasComerciais().some(o => o.raridade === para && aceitos.includes(o.produtoId) && liberadas.has(o.id));
      proxima = {raridade: para, custoCentavos: custoEvolucao(reg.estruturaId, reg.raridade, para, tabelaExpositores),
        capacidade: info.capacidade[para] ?? null, liberada,
        requisitos: [{rotulo: `Desbloquear uma linha ${NOME_RARIDADE[para]} de ${LINHA_PT[info.categoria] ?? info.categoria} em alguma fabricante`, ok: liberada}]};
    }
    return {objetoId, estruturaId: reg.estruturaId, nome: info.nome, categoria: CATEGORIA_PT[info.categoria] ?? NOMES_PRODUTOS[info.categoria] ?? info.categoria,
      exposicaoDireta: !!info.exposicaoDireta, raridade: reg.raridade, capacidade: p.capacidade, expostas: p.expostas, deposito,
      produtos: aceitos.map(produtoId => ({produtoId, nome: NOMES_PRODUTOS[produtoId] ?? produtoId})), produtosAtivos: [...p.produtos], proxima};
  }

  return Object.freeze({dia: () => dia, mes, proximoDia, precisaConfirmar, propostaMes, desbloquear, confirmarMes,
    abrirDia, diaAberto: () => aberto, fecharDia, relatorios: () => copia(listaRelatorios),
    propostaAvulsa, contratarAvulso, definirProdutosExpositor, produtosExpositor,
    infoExpositor: id => infoExpositor(id, tabelaExpositores), custoExpositor: (id, r) => custoExpositor(id, r, tabelaExpositores),
    custoEvolucao: (id, de, para) => custoEvolucao(id, de, para, tabelaExpositores),
    sincronizarExpositores, comercial, painel, infoPainelExpositor, requisitosPlano, estatisticas, podeAtender, reservar, liberar, liberarAusentes, reservaDe, pagar,
    proximaTarefa, concluirReposicao, tarefasPendentes, reporMostruario, cobrarTaxaLoteInaugural, taxaLoteInaugural, resumo, estoqueFisico});
}
