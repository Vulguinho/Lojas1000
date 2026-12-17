// D-327, D-400, D-504. Valores internos em centavos; sem receita estimada.
export const CUSTOS_CAIXAS = [0, 100000, 250000, 500000];
export const SALARIO_OPERADORA = 30000;
// 3.11d: D-648 revisto — a equipe inicial é grátis na contratação, mas paga salário normal (D-382/D-385/D-504): todos os postos ATIVOS são pagos.
export const POSTOS_SEM_SALARIO = 0;
export function criarEconomia({saldoInicial = 1500000, precoOficial = () => null} = {}) {
  if (!Number.isSafeInteger(saldoInicial) || saldoInicial < 0) throw Error('Saldo inicial inválido');
  let saldo = saldoInicial;
  const livro = new Map(), pagamentos = new Map(), folhas = new Map(), obrigacoes = new Map();
  let seqContexto = 0;
  const copia = v => structuredClone(v);
  function registrar({id, origem, centavos, tipo}) {
    if (typeof id !== 'string' || !id || typeof origem !== 'string' || !origem ||
        !Number.isSafeInteger(centavos) || centavos < 0 || !['entrada','despesa'].includes(tipo))
      throw Error('Movimentação inválida');
    if (livro.has(id)) {
      const anterior=livro.get(id);
      if (anterior.origem!==origem || anterior.centavos!==centavos || anterior.tipo!==tipo)
        throw Error('Identificador financeiro já utilizado');
      return {ok:true,duplicada:true};
    }
    if (tipo==='despesa' && centavos>saldo) return {ok:false,motivo:'Saldo insuficiente'};
    const proximo=saldo+(tipo==='entrada'?centavos:-centavos);
    if (!Number.isSafeInteger(proximo)) throw Error('Saldo fora do limite seguro');
    saldo=proximo;livro.set(id,{id,origem,centavos,tipo});return {ok:true};
  }
  function programarDespesa({id, origem, centavos, mes}) {
    if(typeof id!=='string' || !id || typeof origem!=='string' || !origem ||
        !Number.isSafeInteger(centavos) || centavos<0 || !Number.isSafeInteger(mes) || mes<1)
      throw Error('Obrigação inválida');
    const anterior=obrigacoes.get(id);
    if(anterior) {
      if(anterior.origem!==origem || anterior.centavos!==centavos || anterior.mes!==mes)
        throw Error('Obrigação financeira já utilizada');
      return copia(anterior);
    }
    const o={id,origem,centavos,mes,estado:'programada'};
    obrigacoes.set(id,o);return copia(o);
  }
  function cobrarObrigacoes(mes) {
    const resultados=[];
    for(const o of obrigacoes.values()) {
      if(o.mes>mes || o.estado!=='programada')continue;
      const r=registrar({...o,tipo:'despesa'});
      o.estado=r.ok?'paga':'pendente_saldo';resultados.push(copia(o));
    }
    return resultados;
  }
  function comprarCaixa(gestao, nivel) {
    if (!Number.isInteger(nivel) || nivel<2 || nivel>4) return {ok:false,motivo:'Nível inválido'};
    const postos=gestao.postos, p=postos[nivel-1];
    if (p.desbloqueado) return {ok:false,motivo:'Caixa já desbloqueado'};
    if (postos.filter(p=>p.desbloqueado).length!==nivel-1) return {ok:false,motivo:'Desbloqueie o posto anterior'};
    const r=registrar({id:'desbloqueio-caixa-'+nivel,origem:'desbloqueio-caixa',centavos:CUSTOS_CAIXAS[nivel-1],tipo:'despesa'});
    if (r.ok) {p.desbloqueado=true;p.ativo=true;}
    return r;
  }
  function registrarPagamento(pagamento, compra) {
    if (!pagamento?.concluido || pagamento.id==null) return {ok:false};
    const id='pagamento-'+pagamento.id;
    if (pagamentos.has(id)) return copia(pagamentos.get(id));
    // Preços vêm exclusivamente do catálogo oficial injetado, nunca do cliente.
    const itens=compra?.itens;
    let valor=0, valido=!pagamento.teste && !compra?.teste && Array.isArray(itens) && itens.length>0;
    for (const item of valido?itens:[]) {
      if(!item || typeof item.produtoId!=='string'){valido=false;break;}
      const preco=precoOficial(item.produtoId,item.versaoId);
      if (!Number.isSafeInteger(preco) || preco<=0 || !Number.isSafeInteger(item.quantidade) || item.quantidade<1) {valido=false;break;}
      valor+=preco*item.quantidade;
      if(!Number.isSafeInteger(valor)){valido=false;break;}
    }
    const r={id,pagamentoId:pagamento.id,estado:valido?'creditado':'sem_valor_definido',centavos:valido?valor:null};
    if(valido)registrar({id,origem:'pagamento-cliente',centavos:valor,tipo:'entrada'});
    pagamentos.set(id,r);return copia(r);
  }
  function fecharMes(mes, ativos) {
    if(!Number.isSafeInteger(mes) || mes<1 || !Number.isInteger(ativos) || ativos<0 || ativos>4)throw Error('Folha inválida');
    if(folhas.has(mes))return copia(folhas.get(mes));
    // `ativos` = postos de caixa ativos (inclui o 1º: contratação grátis, mas com salário, D-504). Cobra-se ativos × salário.
    const pagos=Math.max(0,ativos-POSTOS_SEM_SALARIO);
    const centavos=pagos*SALARIO_OPERADORA;
    const r=registrar({id:'salarios-operadoras-mes-'+mes,origem:'salarios-operadoras',centavos,tipo:'despesa'});
    const folha={mes,ativos,pagos,centavos,estado:r.ok?'paga':'pendente_saldo'};
    folhas.set(mes,folha);return copia(folha);
  }
  return {saldo:()=>saldo,registrar,comprarCaixa,registrarPagamento,fecharMes,programarDespesa,cobrarObrigacoes,
    novoContexto:(id=null)=>{if(Number.isSafeInteger(id) && id>0){seqContexto=Math.max(seqContexto,id);return id;}return ++seqContexto;},
    estado:()=>({saldo,obrigacoes:copia([...obrigacoes.values()]),livro:copia([...livro.values()]),pagamentos:copia([...pagamentos.values()]),folhas:copia([...folhas.values()])})};
}
