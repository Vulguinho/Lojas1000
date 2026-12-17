// Núcleo comercial da Amostra 2 3D. GDD oficial: D-518–D-530, D-540–D-546.
// Sem preços implícitos, UI, calendário próprio ou saldo paralelo ao módulo economia.
export const RARIDADES_COMERCIAIS = Object.freeze(['simples', 'comum', 'premium']);
export const nivelComercial = r => RARIDADES_COMERCIAIS.indexOf(r);
export const chaveOferta = (marcaId, produtoId, raridade) => JSON.stringify([marcaId, produtoId, raridade]);
export const mesDoDia = dia => Math.ceil(dia / 10); // D-211
export const primeiroDiaDoMes = mes => (mes - 1) * 10 + 1;
export const ultimoDiaDoMes = mes => mes * 10;
// D-650 (TESTE): valor do contrato avulso = mensalidade × dias com entrega no mês / 10, arredondado ao centavo (meio para cima).
export const diasComEntrega = (mes, primeiraEntregaDia) => Math.max(0, ultimoDiaDoMes(mes) - Math.max(primeiraEntregaDia, primeiroDiaDoMes(mes)) + 1);
export const valorAvulso = (mensalidadeCentavos, mes, primeiraEntregaDia) =>
  Number((BigInt(mensalidadeCentavos) * BigInt(diasComEntrega(mes, primeiraEntregaDia)) + 5n) / 10n);
const copia = v => structuredClone(v);
const inteiro = (v, min = 0) => Number.isSafeInteger(v) && v >= min;
const idValido = v => typeof v === 'string' && v.length > 0;
export function reputacaoValida(v) {
  return Number.isFinite(v) && v >= 0 && v <= 5 && Number.isInteger(v * 2);
}
const retorno = (motivo, detalhes = {}) => ({ ok: false, motivo, ...detalhes });

// `entregaNovaNoDiaSeguinte` (padrão true, D-650): marca NOVA escolhida na confirmação mensal só entrega a partir do dia 2 do mês.
// Só testes antigos (regra anterior à Etapa 3.11c) passam false.
// 3.11d: `estatisticas()` (opcional) devolve os acumulados da loja {vendasTotais, vendasPorProduto, faturamentoCentavos, diasOperados,
// mesesConcluidos, marcos[]} usados nos requisitos de contrato por plano (`plano.requisitosContrato`); `nomeProduto(id)` só rotula a UI.
export function criarContratos({ marcas = [], cobrar = null, temMarco = () => false, entregaNovaNoDiaSeguinte = true, estatisticas = () => ({}), nomeProduto = id => id } = {}) {
  const catalogo = new Map(), ofertas = new Map(), desbloqueios = new Set();
  const contratos = new Map(), bloqueios = new Map(), historico = new Map(), assinaturas = new Map();
  let mesAtual = 0, mesFechado = true;

  for (const m of copia(marcas)) {
    if (!idValido(m.id) || catalogo.has(m.id) || !Array.isArray(m.ofertas)) throw Error('Fabricante inválida ou duplicada');
    catalogo.set(m.id, m);
    for (const o of m.ofertas) {
      if (!idValido(o.produtoId) || nivelComercial(o.raridade) < 0) throw Error('Oferta inválida');
      const id = chaveOferta(m.id, o.produtoId, o.raridade);
      if (ofertas.has(id)) throw Error('Oferta duplicada');
      ofertas.set(id, { ...o, id, marcaId: m.id, nomeMarca: m.nome ?? m.id, inaugural: m.inaugural === true });
    }
  }
  function debitar(id, origem, centavos) {
    if (centavos === 0) return {ok:true};
    if (typeof cobrar !== 'function') return retorno('financeiro_nao_integrado');
    const r = cobrar({id, origem, centavos, tipo:'despesa'});
    return r?.ok ? {ok:true} : retorno('saldo_insuficiente_ou_cobranca_recusada');
  }
  function bloqueiosAtivos(marcaId, raridade, mes) {
    const n = nivelComercial(raridade);
    return RARIDADES_COMERCIAIS.slice(0, n + 1).flatMap(r => {
      const ate = bloqueios.get(JSON.stringify([marcaId,r]));
      return ate != null && ate >= mes ? [{codigo:'bloqueio_contratual', raridade:r, ateMes:ate}] : [];
    });
  }
  // D-530: chamada pelo futuro avaliador das metas. Duração em meses inclusivos,
  // recebida explicitamente; não decide cumulação nem inventa metas.
  function bloquear({marcaId, raridade, ateMes}) {
    if (!catalogo.has(marcaId) || nivelComercial(raridade)<0 || !inteiro(ateMes,1)) throw Error('Bloqueio inválido');
    const id = JSON.stringify([marcaId,raridade]);
    bloqueios.set(id, Math.max(bloqueios.get(id) ?? 0, ateMes));
  }
  function desbloquear(id, reputacao) {
    const o = ofertas.get(id);
    if (!o) return retorno('oferta_desconhecida');
    if (desbloqueios.has(id)) return {ok:true, duplicado:true};
    const r = o.requisitos;
    if (!reputacaoValida(reputacao)) return retorno('reputacao_invalida');
    if (!r || !reputacaoValida(r.reputacaoMinima) || !Array.isArray(r.marcos) ||
        !inteiro(r.pagamentoCentavos)) return retorno('requisitos_a_definir');
    if (reputacao < r.reputacaoMinima) return retorno('reputacao_insuficiente', {minima:r.reputacaoMinima});
    const faltantes = r.marcos.filter(m => !temMarco(m,o));
    if (faltantes.length) return retorno('marcos_pendentes', {faltantes});
    const c = debitar('liberar:'+id,'desbloqueio-comercial',r.pagamentoCentavos);
    if (!c.ok) return c;
    desbloqueios.add(id);
    return {ok:true, ofertaId:id};
  }
  // ---- Requisitos de contrato por plano (3.11d; valores TESTE nos dados). Combináveis; ausência de `requisitosContrato` = sem requisitos. ----
  const brl = c => 'R$ ' + (c / 100).toLocaleString('pt-BR', {minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2});
  const num = n => n.toLocaleString('pt-BR');
  const NOME_RAR = {simples: 'Simples', comum: 'Comum', premium: 'Premium'};
  function marcoAtual(id, s) {
    let m;
    if (id === 'primeiro_mes_concluido') return {atual: Math.min(s.mesesConcluidos ?? 0, 1), exigido: 1, rotulo: 'Concluir o 1º mês'};
    if ((m = /^dias_operados_(\d+)$/.exec(id))) { const n = Number(m[1]); return {atual: Math.min(s.diasOperados ?? 0, n), exigido: n, rotulo: `Operar ${n} dias: ${Math.min(s.diasOperados ?? 0, n)}/${n}`}; }
    if ((m = /^meses_concluidos_(\d+)$/.exec(id))) { const n = Number(m[1]); return {atual: Math.min(s.mesesConcluidos ?? 0, n), exigido: n, rotulo: n === 1 ? 'Concluir o 1º mês' : `Concluir ${n} meses: ${Math.min(s.mesesConcluidos ?? 0, n)}/${n}`}; }
    const tem = (s.marcos ?? []).includes(id);
    return {atual: tem ? 1 : 0, exigido: 1, rotulo: 'Marco: ' + id.replaceAll('_', ' ')};
  }
  function contratadoAntes(marcaId, nivelMin) {
    const regs = [contratos.get(marcaId), ...[...historico.values()].flat().filter(c => c.marcaId === marcaId)];
    return regs.some(c => c?.estado === 'ativo' && nivelComercial(c.raridade) >= nivelMin);
  }
  // → {ok, itens:[{id, rotulo, atual, exigido, ok}]} (ok = todos cumpridos). `reputacao` = reputação atual da loja.
  function requisitosPlano(marcaId, raridade, reputacao = 0) {
    const m = catalogo.get(marcaId), p = m?.planos?.[raridade];
    if (!m || !p || nivelComercial(raridade) < 0) return retorno('plano_desconhecido');
    const r = p.requisitosContrato ?? {}, s = estatisticas() ?? {}, itens = [];
    const rep = Math.max(r.reputacaoMinima ?? 0, p.reputacaoMinima ?? 0);
    if (rep > 0) itens.push({id: 'reputacao', rotulo: `Reputação: ${num(reputacao)}/${num(rep)} corações`, atual: reputacao, exigido: rep, ok: reputacao >= rep});
    if (r.vendasMinimas != null) { const a = s.vendasTotais ?? 0;
      itens.push({id: 'vendas', rotulo: `Vendas na loja: ${a}/${r.vendasMinimas}`, atual: a, exigido: r.vendasMinimas, ok: a >= r.vendasMinimas}); }
    for (const [pid, n] of Object.entries(r.vendasPorProduto ?? {})) { const a = s.vendasPorProduto?.[pid] ?? 0;
      itens.push({id: 'vendas:' + pid, rotulo: `${nomeProduto(pid)} vendidos: ${a}/${n}`, atual: a, exigido: n, ok: a >= n}); }
    if (r.faturamentoMinimoCentavos != null) { const a = s.faturamentoCentavos ?? 0;
      itens.push({id: 'faturamento', rotulo: `Faturamento: ${brl(a)}/${brl(r.faturamentoMinimoCentavos)}`, atual: a, exigido: r.faturamentoMinimoCentavos, ok: a >= r.faturamentoMinimoCentavos}); }
    for (const id of r.marcos ?? []) { const k = marcoAtual(id, s);
      itens.push({id: 'marco:' + id, rotulo: k.rotulo, atual: k.atual, exigido: k.exigido, ok: k.atual >= k.exigido}); }
    if (r.planoAnterior && nivelComercial(raridade) > 0) { const ant = RARIDADES_COMERCIAIS[nivelComercial(raridade) - 1], ok = contratadoAntes(marcaId, nivelComercial(ant));
      itens.push({id: 'plano_anterior', rotulo: `Já ter contratado o plano ${NOME_RAR[ant]} da ${m.nome ?? m.id}`, atual: ok ? 1 : 0, exigido: 1, ok}); }
    return {ok: itens.every(i => i.ok), itens};
  }
  function planoValido(marcaId, raridade, mes, reputacao) {
    const m = catalogo.get(marcaId), p = m?.planos?.[raridade];
    if (!m || nivelComercial(raridade) < 0) return retorno('plano_desconhecido');
    if (!p || !inteiro(p.mensalidadeCentavos,1) || !reputacaoValida(p.reputacaoMinima))
      return retorno('plano_a_definir');
    if (reputacao < p.reputacaoMinima) return retorno('reputacao_insuficiente', {minima:p.reputacaoMinima});
    const b = bloqueiosAtivos(marcaId,raridade,mes);
    if (b.length) return retorno('bloqueio_contratual', {bloqueios:b});
    const rq = requisitosPlano(marcaId, raridade, reputacao);
    if (!rq.ok) return retorno('requisitos_pendentes', {requisitos: rq.itens.filter(i => !i.ok)});
    // D-649 (TESTE): a marca inaugural pode ter mensalidade diferente (ex.: 0) no mês 1.
    const m1 = p.mensalidadeMes1Centavos;
    const mensalidade = mes===1 && m1!=null ? m1 : p.mensalidadeCentavos;
    if (!inteiro(mensalidade,0)) return retorno('plano_a_definir');
    return {ok:true, mensalidadeCentavos:mensalidade};
  }
  // Para a UI: cada plano traz `bloqueado` (algum requisito pendente) e a lista completa `requisitos` (mesmo formato de requisitosPlano).
  function infoRequisitos(marcaId, raridade, reputacao) {
    const q = requisitosPlano(marcaId, raridade, reputacao);
    return !q.itens ? {bloqueado: false, requisitos: []} : {bloqueado: !q.ok, requisitos: q.itens};
  }
  // D-520: nenhuma cobrança ao consultar; renovação vigente entra pré-selecionada.
  function propostaRenovacao(mes, reputacao) {
    if (!inteiro(mes,1) || !reputacaoValida(reputacao)) throw Error('Consulta inválida');
    return [...catalogo.values()].map(m => {
      const anterior = contratos.get(m.id);
      const planos = RARIDADES_COMERCIAIS.map(r=>({raridade:r,...planoValido(m.id,r,mes,reputacao),...infoRequisitos(m.id,r,reputacao)}));
      return {marcaId:m.id, nome:m.nome, anterior:anterior?.raridade??null,
        // D-649: no mês 1 a marca inaugural já vem pré-selecionada (Simples). A confirmação continua explícita.
        preSelecionada:anterior?.estado==='ativo' && planos.some(p=>p.raridade===anterior.raridade && p.ok) ? anterior.raridade
          : (m.inaugural===true && mes===1 && !anterior && planos.find(p=>p.raridade==='simples')?.ok ? 'simples' : null),
        inaugural:m.inaugural===true, planos};
    });
  }
  // A confirmação é explícita e contém no máximo um plano por marca. Ausência = não renovação.
  // O fechamento anterior é uma barreira, para não escapar das obrigações do mês encerrado.
  function confirmarMes({mes, escolhas, reputacao}) {
    if (!inteiro(mes,1) || !reputacaoValida(reputacao) || !Array.isArray(escolhas)) return retorno('confirmacao_invalida');
    const escolhasMap = new Map();
    for (const e of escolhas) {
      if (!catalogo.has(e?.marcaId) || escolhasMap.has(e.marcaId) || nivelComercial(e.raridade)<0)
        return retorno('escolha_invalida_ou_duplicada');
      escolhasMap.set(e.marcaId,e.raridade);
    }
    const assinatura=JSON.stringify([reputacao,[...escolhasMap]]);
    if (historico.has(mes)) return assinaturas.get(mes)===assinatura
      ? {ok:true,duplicada:true,mes,contratos:copia(historico.get(mes))} : retorno('mes_ja_confirmado');
    if (mes!==mesAtual+1 || !mesFechado) return retorno('mes_anterior_nao_fechado');
    // 3.11d: plano com requisitos de contrato pendentes é recusado por inteiro (sem cobrança nem alteração de estado).
    for (const [marcaId, raridade] of escolhasMap) {
      const q = requisitosPlano(marcaId, raridade, reputacao);
      if (q.itens && !q.ok) return retorno('requisitos_pendentes', {marcaId, raridade, requisitos: q.itens.filter(i => !i.ok)});
    }
    const registros = [];
    // Ordem explicitamente confirmada define a prioridade de cobrança se o saldo for insuficiente.
    for (const [marcaId, raridade] of escolhasMap) {
      const p = planoValido(marcaId,raridade,mes,reputacao);
      // D-650: marca NOVA (sem contrato ativo no mês anterior) só recebe a partir do dia seguinte; renovação entrega no 1º dia.
      // Exceção D-649: a marca inaugural no mês 1 entrega o lote gratuito já no dia 1.
      const renovacao = contratos.get(marcaId)?.estado==='ativo';
      const primeiraEntregaDia = !entregaNovaNoDiaSeguinte || renovacao || (catalogo.get(marcaId).inaugural===true && mes===1)
        ? primeiroDiaDoMes(mes) : primeiroDiaDoMes(mes)+1;
      let c = {marcaId,raridade,mes,estado:'suspenso',mensalidadeCentavos:p.mensalidadeCentavos??null,motivo:p.motivo??null,primeiraEntregaDia,origem:'mensal'};
      if (p.ok) {
        const pago = debitar('contrato:'+mes+':'+marcaId,'mensalidade-marca',p.mensalidadeCentavos);
        c.estado=pago.ok?'ativo':'suspenso'; c.motivo=pago.motivo??null;
      }
      registros.push(c);
    }
    for (const marcaId of catalogo.keys()) if (!escolhasMap.has(marcaId))
      registros.push({marcaId,raridade:null,mes,estado:'sem_contrato',mensalidadeCentavos:null,motivo:'nao_renovado',primeiraEntregaDia:null,origem:null});
    contratos.clear(); for(const c of registros) contratos.set(c.marcaId,c);
    mesAtual=mes; mesFechado=false; historico.set(mes,copia(registros)); assinaturas.set(mes,assinatura);
    return {ok:true,mes,contratos:copia(registros)};
  }
  // D-650: contrato pago no meio do mês (ou antes de abrir o dia). Cobra UMA vez (id idempotente) e ativa agora;
  // a primeira entrega é decidida pelo chamador (`primeiraEntregaDia`, sempre posterior ao dia de assinatura).
  function contratarAvulso({mes, marcaId, raridade, reputacao, primeiraEntregaDia}) {
    if (!inteiro(mes,1) || !reputacaoValida(reputacao) || !inteiro(primeiraEntregaDia,1)) return retorno('contratacao_invalida');
    if (!catalogo.has(marcaId) || nivelComercial(raridade)<0) return retorno('plano_desconhecido');
    if (mes!==mesAtual || mesFechado) return retorno('confirmar_contratos');
    const atual = contratos.get(marcaId);
    if (atual?.estado==='ativo') return atual.origem==='avulso' && atual.raridade===raridade
      ? {ok:true,duplicada:true,contrato:copia(atual)} : retorno('contrato_ja_ativo');
    const p = planoValido(marcaId,raridade,mes,reputacao);
    if (!p.ok) return p;
    const dias = diasComEntrega(mes,primeiraEntregaDia);
    if (dias<1) return retorno('sem_dia_com_entrega');
    const valor = valorAvulso(p.mensalidadeCentavos,mes,primeiraEntregaDia);
    const pago = debitar('avulso:'+mes+':'+marcaId,'contrato-avulso',valor);
    if (!pago.ok) return pago;
    const c = {marcaId,raridade,mes,estado:'ativo',mensalidadeCentavos:valor,motivo:null,primeiraEntregaDia,origem:'avulso',diasComEntrega:dias};
    contratos.set(marcaId,c);
    const h = historico.get(mes); if (h) { const i=h.findIndex(x=>x.marcaId===marcaId); if(i>=0) h[i]=copia(c); else h.push(copia(c)); }
    return {ok:true,contrato:copia(c),valorCentavos:valor,diasComEntrega:dias};
  }
  function planoAvulso(marcaId, raridade, mes, reputacao, primeiraEntregaDia) {
    const p = planoValido(marcaId,raridade,mes,reputacao);
    const dias = diasComEntrega(mes,primeiraEntregaDia);
    const rq = infoRequisitos(marcaId,raridade,reputacao);
    if (!p.ok) return {raridade,ok:false,motivo:p.motivo,...(p.minima!=null?{minima:p.minima}:{}),...(p.bloqueios?{bloqueios:p.bloqueios}:{}),...rq};
    if (dias<1) return {raridade,ok:false,motivo:'sem_dia_com_entrega',mensalidadeCentavos:p.mensalidadeCentavos,diasComEntrega:0,...rq};
    return {raridade,ok:true,mensalidadeCentavos:p.mensalidadeCentavos,diasComEntrega:dias,valorCentavos:valorAvulso(p.mensalidadeCentavos,mes,primeiraEntregaDia),...rq};
  }
  // O chamador só deve confirmar após avaliar as metas pendentes e fechar o dia 10.
  function fecharMes(mes) {
    if (mes!==mesAtual || mes<1) return retorno('mes_invalido');
    if (mesFechado) return {ok:true,duplicado:true};
    mesFechado=true; return {ok:true};
  }
  function acesso(id, {mes, reputacao}) {
    const o=ofertas.get(id);
    if (!o) return {ok:false,motivos:[{codigo:'oferta_desconhecida'}]};
    const motivos=[];
    const c=contratos.get(o.marcaId);
    if (!desbloqueios.has(id)) motivos.push({codigo:'linha_nao_desbloqueada'});
    if (!c || c.mes!==mes || c.estado!=='ativo' || mesFechado)
      motivos.push({codigo:'sem_contrato_ativo'});
    else if (nivelComercial(c.raridade)<nivelComercial(o.raridade)) motivos.push({codigo:'categoria_nao_contratada'});
    motivos.push(...bloqueiosAtivos(o.marcaId,o.raridade,mes));
    if (!reputacaoValida(reputacao) || !reputacaoValida(o.reputacaoVendaMinima))
      motivos.push({codigo:'requisito_reputacao_a_definir'});
    else if (reputacao<o.reputacaoVendaMinima)
      motivos.push({codigo:'reputacao_insuficiente',minima:o.reputacaoVendaMinima,atual:reputacao});
    return {ok:motivos.length===0,motivos};
  }
  return Object.freeze({
    desbloquear, propostaRenovacao, confirmarMes, contratarAvulso, planoAvulso, fecharMes, bloquear, acesso, requisitosPlano,
    mesAtual:()=>mesAtual, mesFechado:()=>mesFechado,
    oferta:id=>ofertas.has(id)?copia(ofertas.get(id)):null,
    ofertas:()=>copia([...ofertas.values()]),
    contrato:id=>contratos.has(id)?copia(contratos.get(id)):null,
    estado:()=>({mesAtual,mesFechado,contratos:copia([...contratos.values()]),desbloqueios:[...desbloqueios],bloqueios:copia([...bloqueios]),historico:copia([...historico])}),
  });
}
