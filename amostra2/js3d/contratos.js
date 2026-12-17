// Núcleo comercial da Amostra 2 3D. GDD oficial: D-518–D-530, D-540–D-546.
// Sem preços implícitos, UI, calendário próprio ou saldo paralelo ao módulo economia.
export const RARIDADES_COMERCIAIS = Object.freeze(['simples', 'comum', 'premium']);
export const nivelComercial = r => RARIDADES_COMERCIAIS.indexOf(r);
export const chaveOferta = (marcaId, produtoId, raridade) => JSON.stringify([marcaId, produtoId, raridade]);
export const mesDoDia = dia => Math.ceil(dia / 10); // D-211
const copia = v => structuredClone(v);
const inteiro = (v, min = 0) => Number.isSafeInteger(v) && v >= min;
const idValido = v => typeof v === 'string' && v.length > 0;
export function reputacaoValida(v) {
  return Number.isFinite(v) && v >= 0 && v <= 5 && Number.isInteger(v * 2);
}
const retorno = (motivo, detalhes = {}) => ({ ok: false, motivo, ...detalhes });

export function criarContratos({ marcas = [], cobrar = null, temMarco = () => false } = {}) {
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
      ofertas.set(id, { ...o, id, marcaId: m.id, nomeMarca: m.nome ?? m.id });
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
  function planoValido(marcaId, raridade, mes, reputacao) {
    const m = catalogo.get(marcaId), p = m?.planos?.[raridade];
    if (!m || nivelComercial(raridade) < 0) return retorno('plano_desconhecido');
    if (!p || !inteiro(p.mensalidadeCentavos,1) || !reputacaoValida(p.reputacaoMinima))
      return retorno('plano_a_definir');
    if (reputacao < p.reputacaoMinima) return retorno('reputacao_insuficiente', {minima:p.reputacaoMinima});
    const b = bloqueiosAtivos(marcaId,raridade,mes);
    if (b.length) return retorno('bloqueio_contratual', {bloqueios:b});
    return {ok:true, mensalidadeCentavos:p.mensalidadeCentavos};
  }
  // D-520: nenhuma cobrança ao consultar; renovação vigente entra pré-selecionada.
  function propostaRenovacao(mes, reputacao) {
    if (!inteiro(mes,1) || !reputacaoValida(reputacao)) throw Error('Consulta inválida');
    return [...catalogo.values()].map(m => {
      const anterior = contratos.get(m.id);
      const planos = RARIDADES_COMERCIAIS.map(r=>({raridade:r,...planoValido(m.id,r,mes,reputacao)}));
      return {marcaId:m.id, nome:m.nome, anterior:anterior?.raridade??null,
        preSelecionada:anterior?.estado==='ativo' && planos.some(p=>p.raridade===anterior.raridade && p.ok) ? anterior.raridade : null,
        planos};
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
    const registros = [];
    // Ordem explicitamente confirmada define a prioridade de cobrança se o saldo for insuficiente.
    for (const [marcaId, raridade] of escolhasMap) {
      const p = planoValido(marcaId,raridade,mes,reputacao);
      let c = {marcaId,raridade,mes,estado:'suspenso',mensalidadeCentavos:p.mensalidadeCentavos??null,motivo:p.motivo??null};
      if (p.ok) {
        const pago = debitar('contrato:'+mes+':'+marcaId,'mensalidade-marca',p.mensalidadeCentavos);
        c.estado=pago.ok?'ativo':'suspenso'; c.motivo=pago.motivo??null;
      }
      registros.push(c);
    }
    for (const marcaId of catalogo.keys()) if (!escolhasMap.has(marcaId))
      registros.push({marcaId,raridade:null,mes,estado:'sem_contrato',mensalidadeCentavos:null,motivo:'nao_renovado'});
    contratos.clear(); for(const c of registros) contratos.set(c.marcaId,c);
    mesAtual=mes; mesFechado=false; historico.set(mes,copia(registros)); assinaturas.set(mes,assinatura);
    return {ok:true,mes,contratos:copia(registros)};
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
    desbloquear, propostaRenovacao, confirmarMes, fecharMes, bloquear, acesso,
    mesAtual:()=>mesAtual, mesFechado:()=>mesFechado,
    oferta:id=>ofertas.has(id)?copia(ofertas.get(id)):null,
    ofertas:()=>copia([...ofertas.values()]),
    contrato:id=>contratos.has(id)?copia(contratos.get(id)):null,
    estado:()=>({mesAtual,mesFechado,contratos:copia([...contratos.values()]),desbloqueios:[...desbloqueios],bloqueios:copia([...bloqueios]),historico:copia([...historico])}),
  });
}
