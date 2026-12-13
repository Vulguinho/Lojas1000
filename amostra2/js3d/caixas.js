// D-446/D-447. Um vínculo por operadora, uma fila ordenada pela chegada física.
export function tempoCaixa(unidades, tipo, agilidade) {
  const clientes = {simples:1, comum:1.1, premium:1.2, vip:1.4};
  const agilidades = [null,1.2,1.1,1,.9,.8];
  if (!Number.isInteger(unidades) || unidades < 1 || !clientes[tipo] || !agilidades[agilidade])
    throw Error('Dados de compra ou Agilidade inválidos');
  return (3 + 2 * unidades) * clientes[tipo] * agilidades[agilidade];
}
export function criarCaixas({clientes, equipe, movimento, iniciarSaida, postos}) {
  const fila=[], vinculos=new Map(), pagamentos=[];
  let seq=0;
  const parado = c => !c.ordem && !c.proximo && !c.transito;
  const igual = (a,b) => a.x===b.x && a.y===b.y;
  const chegou = (c,t) => c.pavimento==='superior' && igual(c.tile,t) && parado(c);
  const destino = (c,t) => { if(parado(c)) movimento.ordenar(c.contratadoId,{...t,pav:'superior'}); };
  function tick(dt) {
    const vivos=clientes.ocupantesRef(), operadoras=equipe().filter(v=>v.funcao==='operadora_caixa' && Number.isInteger(v.atributos?.agilidade) && v.atributos.agilidade>=1 && v.atributos.agilidade<=5);
    for(const v of operadoras) v.fixo=true;
    for(const [id,b] of vinculos) {
      const v=operadoras.find(v=>v.contratadoId===id), c=vivos.find(c=>c.clienteId===b.clienteId);
      if(!c){if(v)delete v.caixaAtividade;vinculos.delete(id);continue;}
      if(!v || !chegou(v,b.posto.operadora)){
        if(v)delete v.caixaAtividade;
        c.estadoCliente='aguardando_operadora';
        const posto=postos.find(p=>operadoras.some(o=>chegou(o,p.operadora) &&
          !vinculos.has(o.contratadoId)));
        if(posto){
          const substituta=operadoras.find(o=>chegou(o,posto.operadora) && !vinculos.has(o.contratadoId));
          // Mantém o cliente reservado. A troca usa a nova Agilidade e começa
          // somente na chegada física ao posto, sem entrar novamente no corredor.
          vinculos.delete(id);
          const duracao=tempoCaixa(c.rotina.compra.unidades,c.tipo,substituta.atributos.agilidade);
          vinculos.set(substituta.contratadoId,{...b,posto,duracao,restante:duracao});
          c.estadoCliente='indo_ao_posto_caixa';
          substituta.caixaAtividade='Aguardando cliente';
        }
        continue;
      }
      if(!chegou(c,b.posto.cliente)){destino(c,b.posto.cliente);continue;}
      c.estadoCliente='no_caixa';v.caixaAtividade='Processando compra';
      b.restante-=dt;
      if(b.restante>1e-9)continue;
      if(!c.rotina.pagamento){
        const pagamento={id:++seq,clienteId:c.clienteId,operadoraId:id,
          unidades:c.rotina.compra.unidades,duracao:b.duracao,concluido:true,
          teste:!!c.rotina.compra.teste};
        c.rotina.pagamento=pagamento;pagamentos.push({...pagamento});
      }
      delete v.caixaAtividade;vinculos.delete(id);
      iniciarSaida(c);
    }
    for(let i=fila.length-1;i>=0;i--)if(!vivos.includes(fila[i]))fila.splice(i,1);
    for(const c of vivos) {
      if(!['indo_ao_caixa','aguardando_caixa'].includes(c.estadoCliente) ||
        fila.includes(c) || [...vinculos.values()].some(b=>b.clienteId===c.clienteId))continue;
      if(chegou(c,clientes.acesso)){
        if(fila.length<clientes.percurso.length){fila.push(c);c.rotina.chegadaCaixa=++seq;}
      } else if(!c.rotina.chegadaCaixa)destino(c,clientes.acesso);
    }
    // Nunca ultrapassar a pessoa precedente, nem durante um passo.
    for(let i=0;i<fila.length;i++) {
      const c=fila[i];
      const alvo=clientes.percurso[clientes.percurso.length-1-i];if(!alvo)continue;
      const indice=t=>clientes.percurso.findIndex(p=>igual(p,t));
      const atual=indice(c.tile), fim=indice(alvo);
      if(chegou(c,alvo)){c.estadoCliente='aguardando_caixa';continue;}
      const prox=clientes.percurso[atual+1]; if(!prox || atual>=fim || !parado(c))continue;
      const ocupado=vivos.some(o=>o!==c && o.pavimento==='superior' &&
        (igual(o.tile,prox) || (o.proximo && igual(o.proximo,prox))));
      if(!ocupado) {c.estadoCliente='indo_ao_caixa';destino(c,prox);}
    }
    const primeiro=fila[0];
    if(!primeiro || !chegou(primeiro,clientes.percurso.at(-1)))return;
    for(const posto of postos){
      if([...vinculos.values()].some(b=>b.posto===posto))continue;
      const v=operadoras.find(v=>chegou(v,posto.operadora) && !vinculos.has(v.contratadoId));
      if(!v)continue;
      const livre=!vivos.some(c=>c.pavimento==='superior' && (igual(c.tile,posto.cliente) ||
        (c.proximo && igual(c.proximo,posto.cliente))));
      if(!livre)continue;
      const c=fila.shift();
      // TESTE explícito até existir inventário da compra. Nunca cria receita.
      c.rotina.compra ??= {unidades:1,teste:true,origem:'teste-2.4'};
      const duracao=tempoCaixa(c.rotina.compra.unidades,c.tipo,v.atributos.agilidade);
      c.estadoCliente='indo_ao_posto_caixa';
      vinculos.set(v.contratadoId,{clienteId:c.clienteId,posto,restante:duracao,duracao});
      v.caixaAtividade='Aguardando cliente';
      destino(c,posto.cliente);
      break;
    }
  }
  return {tick,pagamentos:()=>structuredClone(pagamentos),fila:()=>fila.map(c=>c.clienteId)};
}
