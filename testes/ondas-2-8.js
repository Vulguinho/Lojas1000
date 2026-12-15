async()=>{
 const {funcLoja:F,func3d,cenaLoja,cam,renderer,scene}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef,U=__rotinasRef;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 const render=renderer.render.bind(renderer);
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 __definirZoom(2.35);frames(45);
 function construir(id,x,y){
  const {def}=definicaoParaProduto(id,'simples');C.iniciar(def);
  const p=cenaLoja.grupoTerreo.localToWorld(new T.Vector3(x+def.w/2,0,y+def.h/2)).project(cam);
  C.mover(p.x,p.y);ck(C.gradeAtual.x===x&&C.gradeAtual.y===y,'grade '+id+' '+JSON.stringify(C.gradeAtual));
  ck(C.confirmar(),'construir '+id);
 }
 for(const x of [2,7,12])construir('cama',x,7);
 for(const x of [2,7,11])construir('sofa',x,15);
 construir('celular',11,2); // Estrutura da especialidade, sem produto comercial fictício.
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 for(const [i,v]of vs.entries())Object.assign(v,{especialidade:i===2?'portatil':'geral',pavimento:'terreo',tile:{x:4+i,y:5},posicao:{x:4.5+i,y:5.5}});
 func3d.aplicar(F.ocupantes());

 const st=__recrUIRef.api().estado();
 st.equipe=[1,2,3];
 st.contratados=CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,
  personagemId:carta.personagemId,raridade:carta.raridade,
  carta:{...structuredClone(carta),especialidade:i===2?'portatil':'geral'},
  contratadoEmDia:1,taxa:0,salario:[800,1200,2200][i],financeiroTeste:true}));
 __recrUIRef.api().restaurar(JSON.stringify(st));
 const calendario=__recrUIRef.api().estado().dia,saldo=__economiaRef.saldo();
 const estadosVistos=new Map();let filaMax=0;
 const passoOriginal=window.passo;
 window.passo=()=>{passoOriginal();filaMax=Math.max(filaMax,R.caixas?.fila().length??0);
  for(const c of K.ocupantesRef()){
   if(!estadosVistos.has(c.clienteId))estadosVistos.set(c.clienteId,new Set());
   estadosVistos.get(c.clienteId).add(c.estadoCliente);
  }
 };
 window.tOndas28={
  frames,reiniciarMetricas(){estadosVistos.clear();filaMax=0;},
  rodar(){
   const antes=__fluxoTesteRef.resumo(),n=antes.previstos;
   let maximo=0,adiadosMax=0,patrulhas=0;
   const inicios=__fluxoTesteRef.registros().length;
   for(let i=0;i<6500 && __fluxoTesteRef.resumo().estado==='executando';i++){
    passo();
    const r=__fluxoTesteRef.resumo();
    ck(r.previstos===r.futuros+r.adiados+r.entraram+r.naoEntraram+r.cancelados,'orçamento perdido');
    maximo=Math.max(maximo,K.ocupantesRef().length);adiadosMax=Math.max(adiadosMax,r.adiados);
    ck(K.ocupantesRef().length<=8,'lotação alterada');

    if(r.tempo>=210)ck(r.adiados===0&&r.futuros===0,'eventos após fechamento');
    if(U.resumo().some(v=>['patrulhando','pausa_patrulha'].includes(v.estado)))patrulhas++;
   }
   const r=__fluxoTesteRef.resumo();
   ck(r.tempo===210 && ['encerrando','pronto_finalizar'].includes(r.estado),'fim 03:30');
   const registros=__fluxoTesteRef.registros(),entradas=registros.filter(e=>e.estado==='entrou');
   ck(entradas.every(e=>e.registradoEm>=0&&e.registradoEm<210),'horário de admissão');
   ck(registros.length===n,'total contabilizado');
   ck(!R.automatico(),'legado não pode criar clientes após fim do teste');
   const concluidas=registros.length;
   frames(40);ck(__fluxoTesteRef.registros().length===concluidas,'novo cliente depois das chegadas');
   for(let i=0;i<6000 && K.ocupantesRef().length;i++)passo();
   ck(!K.ocupantesRef().length,'clientes presos após o cenário '+JSON.stringify(R.resumo()));
   ck(__fluxoTesteRef.resumo().estado==='pronto_finalizar','consolidação antes da saída');
   ck(!R.chamar().ok,'entrada manual depois do encerramento');
   ck(R.caixas.atendimentos().length===0&&R.caixas.fila().length===0,'reservas de caixa remanescentes');
   ck(__recrUIRef.api().estado().dia===calendario,'calendário real mudou');
   ck(__economiaRef.saldo()===saldo,'economia alterada');
   ck(patrulhas>0,'não houve rotina livre');
   const ids=new Set(entradas.map(e=>e.clienteId));
   const negocios=R.resultados().filter(e=>ids.has(e.clienteId)),pagamentos=R.caixas.pagamentos().filter(e=>ids.has(e.clienteId));
   const teve=estado=>[...ids].filter(id=>estadosVistos.get(id)?.has(estado)).length;
   return {...__fluxoTesteRef.resumo(),caminhada:__caminhadaTesteRef.estado().modo,
    atendidos:teve('sendo_atendido'),negociacoesConcluidas:negocios.length,
    sucessos:negocios.filter(e=>e.sucesso).length,pagamentos:pagamentos.length,
    clientesNaFila:teve('aguardando_caixa'),filaMax,pacienciaEsgotada:teve('ultima_tentativa'),
    encerradosFim:R.encerramentos().filter(e=>ids.has(e.clienteId)).length,maximo,adiadosMax,retentativas:entradas.filter(e=>e.tentativas>1).length,
    intervalos:entradas.slice(1).map((e,i)=>+(e.registradoEm-entradas[i].registradoEm).toFixed(2)),patrulhas};
  },
  desenhar(){render(scene,cam);}
 };
 return {calendario,saldo};
}
