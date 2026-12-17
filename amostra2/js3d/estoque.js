// Estoque quantitativo e exposição — D-518, D-522–524, D-540–546, D-579–584, D-595–598.
// Este módulo puro não muda o relógio, os NPCs nem o caixa. O integrador chama os eventos
// de início/fechamento, conclusão física da reposição, negociação e pagamento confirmado.
import {nivelComercial, mesDoDia, reputacaoValida} from './contratos.js';
// D-581/582: somente televisores possuem capacidades oficiais.
export const CAPACIDADES_EXPOSICAO = Object.freeze({televisor:Object.freeze({simples:15,comum:25,premium:35})});
const copia = v => structuredClone(v);
const inteiro = (v,min=0) => Number.isSafeInteger(v) && v>=min;
const validoId = v => typeof v==='string' && !!v;
const falha = (motivo,dados={}) => ({ok:false,motivo,...dados});
const soma = valores => [...valores].reduce((a,b)=>a+b,0);
const comparar = (a,b) => a<b?-1:a>b?1:0;
const valor = (unidades,centavos) => {
  const n=unidades*centavos;
  if (!inteiro(n)) throw Error('Valor monetário fora do intervalo seguro');
  return n;
};

export function criarEstoque({contratos, capacidades=CAPACIDADES_EXPOSICAO}={}) {
  if (!contratos?.ofertas || !contratos?.acesso) throw Error('Contratos obrigatórios');
  capacidades=copia(capacidades);
  const geral=new Map(), expositores=new Map(), reservas=new Map(), pagamentos=new Map();
  const carencias=new Map(), abatimentos=new Map(), entradas=[], vendas=[], descartes=[];
  let dia=0, reputacao=0, aberto=false, fechamento=null, entregaAtual=null;
  const contexto=()=>({mes:mesDoDia(dia),reputacao});
  const disponivelGeral=id=>geral.get(id)??0;
  const acesso=id=>contratos.acesso(id,contexto());
  const quantidade=(e,id)=>e.saldos.get(id)??0;
  const totalExposto=id=>soma([...expositores.values()].map(e=>quantidade(e,id)));
  const total=id=>disponivelGeral(id)+totalExposto(id);
  const ocupacao=e=>soma(e.saldos.values());
  const contarReservas=(expositorId,ofertaId)=>[...reservas.values()].filter(r=>r.estado==='ativa' && r.expositorId===expositorId && r.ofertaId===ofertaId).length;
  const compat=(e,o)=>e.produtoId===o.produtoId && e.raridade===o.raridade; // D-534/D-536/D-583.
  function adicionarGeral(id,n) {
    const seguinte=disponivelGeral(id)+n;
    if(!inteiro(seguinte)) throw Error('Saldo geral inválido');
    geral.set(id,seguinte);
  }
  function adicionarExposto(e,id,n) {
    const seguinte=quantidade(e,id)+n;
    if(!inteiro(seguinte)) throw Error('Saldo exposto inválido');
    if(seguinte) e.saldos.set(id,seguinte); else e.saldos.delete(id);
  }
  function retornarExposicaoBloqueada() {
    for (const e of expositores.values()) for (const [id,n] of [...e.saldos]) {
      if(acesso(id).ok) continue;
      if(contarReservas(e.id,id)) throw Error('Encerrar reservas antes de revogar autorização');
      adicionarGeral(id,n); adicionarExposto(e,id,-n);
    }
  }
  function iniciarDia({dia:novoDia,reputacao:rep}) {
    if(!inteiro(novoDia,1)||!reputacaoValida(rep)) return falha('dia_ou_reputacao_invalido');
    if(aberto && novoDia===dia) return {ok:true,duplicado:true,...copia(entregaAtual)};
    if(aberto || novoDia!==dia+1) return falha('fechar_dia_anterior');
    if(contratos.mesAtual()!==mesDoDia(novoDia) || contratos.mesFechado()) return falha('confirmar_contratos_do_mes');
    dia=novoDia; reputacao=rep; aberto=true; fechamento=null;
    retornarExposicaoBloqueada();
    const itens=[];
    for(const o of contratos.ofertas()) {
      const a=acesso(o.id);
      const carenciaAte=carencias.get(o.id)??0;
      if(!a.ok || carenciaAte>=dia || !inteiro(o.cotaDiaria)) {
        itens.push({ofertaId:o.id,entregue:0,motivos:[...a.motivos,...(carenciaAte>=dia?[{codigo:'carencia_reposicao',ateDia:carenciaAte}]:[]),...(!inteiro(o.cotaDiaria)?[{codigo:'cota_a_definir'}]:[])]});
        continue;
      }
      // D-555: abatimento só é consumido no primeiro dia efetivamente elegível.
      const abatimento=abatimentos.get(o.id)??0;
      const teto=Math.max(0,o.cotaDiaria-abatimento);
      const entregue=Math.max(0,teto-total(o.id)); // saldo total inclui o que ainda está exposto.
      adicionarGeral(o.id,entregue);
      abatimentos.delete(o.id);
      itens.push({ofertaId:o.id,entregue,teto,abatimento});
      if(entregue) entradas.push({dia,ofertaId:o.id,quantidade:entregue});
    }
    entregaAtual={dia,itens}; return {ok:true,...copia(entregaAtual)};
  }
  // Ganchos do futuro motor de liquidação D-549/D-555; não são uma liquidação
  // completa. Não são chamados pela interface ou por uma simples consulta de estoque.
  function suspenderReposicao(ofertaId,ateDia) {
    if(!contratos.oferta(ofertaId)||!inteiro(ateDia,1)||ateDia<dia) return falha('carencia_invalida');
    carencias.set(ofertaId,Math.max(carencias.get(ofertaId)??0,ateDia)); return {ok:true};
  }
  // Descarte físico explícito; futuro motor chama no fechamento N+3, nunca na entrega.
  // Não cobra saldo nesta etapa: devolve lançamento separado ao integrador financeiro.
  function descartar({id,ofertaId}) {
    if(!aberto||!validoId(id)) return falha('descarte_invalido');
    const anterior=descartes.find(d=>d.id===id);
    if(anterior) return anterior.ofertaId===ofertaId?{ok:true,duplicado:true,descarte:copia(anterior)}:falha('id_reutilizado');
    const o=contratos.oferta(ofertaId);
    if(!o||!inteiro(o.custoCentavos)||!inteiro(total(ofertaId))) return falha('custo_a_definir');
    if([...reservas.values()].some(r=>r.ofertaId===ofertaId&&r.estado==='ativa')) return falha('reservas_pendentes');
    const n=total(ofertaId),custo=valor(n,o.custoCentavos);
    if(!inteiro((abatimentos.get(ofertaId)??0)+n)) return falha('abatimento_invalido');
    for(const e of expositores.values()) adicionarExposto(e,ofertaId,-quantidade(e,ofertaId));
    geral.set(ofertaId,0); abatimentos.set(ofertaId,(abatimentos.get(ofertaId)??0)+n);
    const registro={id,dia,ofertaId,marcaId:o.marcaId,produtoId:o.produtoId,raridade:o.raridade,quantidade:n,custoUnitarioCentavos:o.custoCentavos,custoCentavos:custo};
    descartes.push(registro); return {ok:true,descarte:copia(registro)};
  }
  function registrarExpositor({id,produtoId,raridade}) {
    if(!validoId(id)||!validoId(produtoId)||nivelComercial(raridade)<0||expositores.has(id)) return falha('expositor_invalido');
    const capacidade=capacidades[produtoId]?.[raridade];
    if(!inteiro(capacidade,1)) return falha('capacidade_a_definir');
    expositores.set(id,{id,produtoId,raridade,capacidade,saldos:new Map()}); return {ok:true,capacidade};
  }
  function removerExpositor(id) {
    const e=expositores.get(id);
    if(!e) return falha('expositor_desconhecido');
    if([...reservas.values()].some(r=>r.expositorId===id&&r.estado==='ativa')) return falha('reservas_pendentes');
    for(const [o,n] of e.saldos) adicionarGeral(o,n);
    expositores.delete(id); return {ok:true};
  }
  function elegiveis(e) {
    return contratos.ofertas().filter(o=>compat(e,o)&&acesso(o.id).ok)
      .sort((a,b)=>comparar(a.marcaId,b.marcaId));
  }
  function parcelas(e) {
    const os=elegiveis(e), n=os.length;
    return new Map(os.map((o,i)=>[o.id,Math.floor(e.capacidade/n)+(i<e.capacidade%n?1:0)]));
  }
  // D-583/584: primeiro as marcas abaixo de sua parcela; depois liberar vagas sobrando.
  // Equilíbrio entre expositores: menor ocupação relativa, depois ID estável (critério técnico).
  function proximaReposicao() {
    if(!aberto) return null;
    const es=[...expositores.values()].filter(e=>ocupacao(e)<e.capacidade)
      .sort((a,b)=>ocupacao(a)/a.capacidade-ocupacao(b)/b.capacidade||comparar(a.id,b.id));
    const candidatos=es.flatMap(e=>{
      const ps=parcelas(e);
      return elegiveis(e).filter(o=>disponivelGeral(o.id)>0).map(o=>({
        expositorId:e.id,ofertaId:o.id,deficit:ps.get(o.id)-quantidade(e,o.id),
        ocupacao:ocupacao(e)/e.capacidade,expostas:quantidade(e,o.id),
        marcaId:o.marcaId,
      }));
    });
    candidatos.sort((a,b)=>
      Number(b.deficit>0)-Number(a.deficit>0)||a.ocupacao-b.ocupacao||
      b.deficit-a.deficit||a.expostas-b.expostas||comparar(a.expositorId,b.expositorId)||comparar(a.marcaId,b.marcaId));
    const c=candidatos[0];
    return c?{expositorId:c.expositorId,ofertaId:c.ofertaId,quantidade:1}:null;
  }
  // Só na conclusão de uma tarefa física. Revalida cada unidade (tarefa atrasada não duplica estoque).
  function repor({expositorId,ofertaId,quantidade:n=1}) {
    if(!aberto||!inteiro(n,1)) return falha('reposicao_invalida');
    const e=expositores.get(expositorId),o=contratos.oferta(ofertaId);
    if(!e||!o||!compat(e,o)) return falha('incompativel');
    if(!acesso(ofertaId).ok) return falha('venda_bloqueada');
    if(n>disponivelGeral(ofertaId)||n>e.capacidade-ocupacao(e)) return falha('estoque_ou_vaga_insuficiente');
    adicionarGeral(ofertaId,-n); adicionarExposto(e,ofertaId,n);
    return {ok:true,quantidade:n};
  }
  // No laboratório sem campanhas/liquidações, D-533 é o único modificador financeiro.
  function precoDaOferta(o) {
    if(!inteiro(o.precoCentavos,1)||!inteiro(o.custoCentavos)) return null;
    const fator=o.raridade==='premium'&&contratos.contrato(o.marcaId)?.raridade==='premium'?115:100;
    // Arredondar ao centavo mais próximo; TESTE até balanceamento definitivo de D-533.
    const preco=Number((BigInt(o.precoCentavos)*BigInt(fator)+50n)/100n);
    return inteiro(preco,1)?preco:null;
  }
  function reservar({id,clienteId,expositorId,ofertaId}) {
    if(!aberto||!validoId(id)||!validoId(clienteId)) return falha('reserva_invalida');
    const anterior=reservas.get(id);
    if(anterior) {
      if(anterior.clienteId===clienteId&&anterior.expositorId===expositorId&&anterior.ofertaId===ofertaId&&anterior.estado==='ativa')
        return {ok:true,duplicada:true,reserva:copia(anterior)};
      return falha('reserva_ja_utilizada');
    }
    const e=expositores.get(expositorId),o=contratos.oferta(ofertaId);
    if(!e||!o||!compat(e,o)) return falha('incompativel');
    const a=acesso(ofertaId); if(!a.ok) return falha('venda_bloqueada',{motivos:a.motivos});
    if(quantidade(e,ofertaId)-contarReservas(expositorId,ofertaId)<1) return falha('sem_unidade_livre');
    const preco=precoDaOferta(o);
    if(preco===null) return falha('preco_ou_custo_a_definir');
    const r={id,clienteId,expositorId,ofertaId,dia,estado:'ativa',precoUnitarioCentavos:preco,custoUnitarioCentavos:o.custoCentavos};
    reservas.set(id,r); return {ok:true,reserva:copia(r)};
  }
  function liberar(id) {
    const r=reservas.get(id);
    if(!r) return falha('reserva_desconhecida');
    if(r.estado==='paga') return falha('reserva_ja_paga');
    if(r.estado==='liberada') return {ok:true,duplicada:true};
    r.estado='liberada'; return {ok:true};
  }
  // D-524 / D-595: transação indivisível para todas as unidades do mesmo comprador.
  // Não altera caixa/economia nesta etapa isolada. O recibo contém a entrada e o CMV
  // para o integrador lançar UMA vez, nunca chamar economia.registrarPagamento em paralelo.
  function confirmarPagamento({id,clienteId,reservaIds,concluido}) {
    if(!validoId(id)||!validoId(clienteId)||!Array.isArray(reservaIds)||!reservaIds.length||concluido!==true)
      return falha('pagamento_nao_confirmado');
    if(new Set(reservaIds).size!==reservaIds.length) return falha('reservas_duplicadas');
    const assinatura=JSON.stringify([clienteId,[...reservaIds].sort()]);
    const anterior=pagamentos.get(id);
    if(anterior) return anterior.assinatura===assinatura?{ok:true,duplicado:true,recibo:copia(anterior.recibo)}:falha('id_pagamento_reutilizado');
    if(!aberto) return falha('turno_fechado');
    const rs=reservaIds.map(i=>reservas.get(i));
    if(rs.some(r=>!r||r.dia!==dia||r.clienteId!==clienteId||r.estado!=='ativa')) return falha('reserva_invalida');
    if(rs.some(r=>!acesso(r.ofertaId).ok)) return falha('venda_bloqueada');
    const baixas=new Map();
    for(const r of rs) {
      const k=JSON.stringify([r.expositorId,r.ofertaId]);
      baixas.set(k,(baixas.get(k)??0)+1);
    }
    for(const [k,n] of baixas) {
      const [expositorId,ofertaId]=JSON.parse(k);
      const e=expositores.get(expositorId);
      if(!e||quantidade(e,ofertaId)<n) return falha('saldo_inconsistente');
    }
    const itens=rs.map(r=>{
      const o=contratos.oferta(r.ofertaId);
      return {reservaId:r.id,expositorId:r.expositorId,ofertaId:r.ofertaId,marcaId:o.marcaId,produtoId:o.produtoId,raridade:o.raridade,
        quantidade:1,precoUnitarioCentavos:r.precoUnitarioCentavos,custoUnitarioCentavos:r.custoUnitarioCentavos};
    });
    const faturamentoCentavos=soma(itens.map(x=>x.precoUnitarioCentavos)),cmvCentavos=soma(itens.map(x=>x.custoUnitarioCentavos));
    if(!inteiro(faturamentoCentavos)||!inteiro(cmvCentavos)) return falha('valor_invalido');
    const recibo={id,dia,clienteId,itens,faturamentoCentavos,cmvCentavos,lucroBrutoCentavos:faturamentoCentavos-cmvCentavos};
    for(const r of rs) {adicionarExposto(expositores.get(r.expositorId),r.ofertaId,-1);r.estado='paga';}
    pagamentos.set(id,{assinatura,recibo}); vendas.push(recibo);
    return {ok:true,recibo:copia(recibo)};
  }
  function painelExpositor(id) {
    const e=expositores.get(id); if(!e) return null;
    const ps=parcelas(e), ids=new Set([...ps.keys(),...e.saldos.keys()]);
    const marcas=[...ids].map(ofertaId=>{
      const o=contratos.oferta(ofertaId), expostas=quantidade(e,ofertaId), reservadas=contarReservas(id,ofertaId), a=acesso(ofertaId);
      return {ofertaId,marcaId:o.marcaId,nomeMarca:o.nomeMarca,expostas,parcelaInicial:ps.get(ofertaId)??0,
        reservadas,livres:a.ok?expostas-reservadas:0,motivos:a.motivos};
    });
    return {id,produtoId:e.produtoId,raridade:e.raridade,capacidade:e.capacidade,expostas:ocupacao(e),vagas:e.capacidade-ocupacao(e),marcas};
  }
  function resumoOferta(id) {
    const o=contratos.oferta(id); if(!o) return null;
    const a=acesso(id),carenciaAte=carencias.get(id)??0;
    const expostas=totalExposto(id),reservadas=soma([...expositores.values()].map(e=>contarReservas(e.id,id)));
    return {ofertaId:id,geral:disponivelGeral(id),expostas,reservadas,livres:a.ok?expostas-reservadas:0,total:total(id),
      motivos:[...a.motivos,...(carenciaAte>=dia&&carenciaAte>0?[{codigo:'carencia_reposicao',ateDia:carenciaAte}]:[]),
        ...(total(id)===0?[{codigo:'sem_estoque'}]:[]),
        ...(expostas>0&&reservadas===expostas?[{codigo:'unidades_reservadas'}]:[])],
      abatimentoPendente:abatimentos.get(id)??0};
  }
  function relatorioDia(d=dia) {
    const vs=vendas.filter(x=>x.dia===d),ds=descartes.filter(x=>x.dia===d);
    const faturamentoCentavos=soma(vs.map(x=>x.faturamentoCentavos)),cmvCentavos=soma(vs.map(x=>x.cmvCentavos));
    return {dia:d,quantidadeVendida:vs.reduce((n,x)=>n+x.itens.length,0),faturamentoCentavos,cmvCentavos,
      lucroBrutoCentavos:faturamentoCentavos-cmvCentavos,descarteCentavos:soma(ds.map(x=>x.custoCentavos)),vendas:copia(vs),descartes:copia(ds)};
  }
  function fecharDia() {
    if(!aberto) return fechamento?{ok:true,duplicado:true,relatorio:copia(fechamento)}:falha('dia_nao_iniciado');
    if([...reservas.values()].some(r=>r.estado==='ativa')) return falha('reservas_pendentes');
    fechamento=relatorioDia(); aberto=false;
    return {ok:true,relatorio:copia(fechamento)};
  }
  return Object.freeze({iniciarDia,fecharDia,registrarExpositor,removerExpositor,proximaReposicao,repor,reservar,liberar,
    confirmarPagamento,painelExpositor,resumoOferta,relatorioDia,suspenderReposicao,descartar,
    estado:()=>({dia,reputacao,aberto,geral:copia([...geral]),expositores:[...expositores.keys()].map(painelExpositor),
      reservas:copia([...reservas.values()]),entradas:copia(entradas),vendas:copia(vendas),descartes:copia(descartes),
      carencias:copia([...carencias]),abatimentos:copia([...abatimentos])})});
}
