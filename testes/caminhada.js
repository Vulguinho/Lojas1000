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
 const destinos=new Map(vs.map(v=>[v.contratadoId,new Set()])),regioes=new Map(vs.map(v=>[v.contratadoId,new Set()]));
 let fora=false,voltou=false,pausas=0;
 for(let i=0;i<3000;i++){
  passo();
  for(const v of vs){
   ck(U.postoDe(v.contratadoId)===null,'território permanente');
   ck(F.andavelEstatico(v.pavimento,v.tile.x,v.tile.y),'vendedor em obstáculo');
   const d=U.patrulha.destino(v.contratadoId);
   if(!d){pausas++;continue;}
   destinos.get(v.contratadoId).add(d.x+','+d.y);
   regioes.get(v.contratadoId).add(d.y<12?'fundos':'frente');
   if(v.contratadoId===3){if(d.y>=6)fora=true;if(fora&&d.y<=4)voltou=true;}
  }
 }
 ck(pausas>0,'pausas naturais');
 for(const v of vs.slice(0,2)){ck(destinos.get(v.contratadoId).size>=4,'destinos variados');ck(regioes.get(v.contratadoId).size===2,'cobertura frente/fundos');}
 ck(fora&&voltou,'incursão e retorno Portáteis');
 const {tempoCaixa}=await import('./js3d/caixas.js');
 const tempos=new Map(),pagos=new Set();let duplaQuadros=0,tempoMedido=0,transitos=0,maxDupla=0;
 const todos=[],modos=new Map(),exposicoes={cama:new Set(),sofa:new Set()},uso=new Map(),estados=new Set();
 const criar=K.criar.bind(K);
 K.criar=()=>{const r=criar();if(r.ok){const c=K.ocupantesRef().find(c=>c.clienteId===r.clienteId);
  c.rotina.desejo=todos.length%2?'sofa':'cama';todos.push(c);if(todos.length===24)R.definirAutomatico(false);}return r;};
 R.definirAutomatico(true);
 let simultaneo=false;
 for(let i=0;i<22000;i++){
  passo();const pares=[],ids=[];
  for(const c of todos){
   const n=c.rotina.negociacao,ant=tempos.get(c.clienteId);
   if(n&&ant?.n===n&&n.tempo>ant.tempo){ck(n.tempo-ant.tempo<=.050001,'negociação acelerada');tempoMedido++;}
   if(n)tempos.set(c.clienteId,{n,tempo:n.tempo});
   if(c.transito)transitos++;
   if(c.estadoCliente==='acompanhando_produto'){
    const v=vs.find(v=>v.contratadoId===c.rotina.vendedorId);
    ck(!n,'negociação antecipada na dupla');
    if(v&&!v.transito&&!c.transito&&v.pavimento===c.pavimento){
     const d=Math.abs(v.tile.x-c.tile.x)+Math.abs(v.tile.y-c.tile.y);
     ck(d<=2,'dupla se afastou '+d);maxDupla=Math.max(maxDupla,d);duplaQuadros++;
    }
   }
   if(c.rotina.pagamento&&!pagos.has(c.clienteId)){
    ck(Math.abs(c.rotina.pagamento.duracao-tempoCaixa(c.rotina.compra.unidades,c.tipo))<=.051,'tempo de caixa alterado');
    pagos.add(c.clienteId);
   }
   const desejo=c.rotina.desejo;
   ck(desejo===(todos.indexOf(c)%2?'sofa':'cama'),'intenção alterada');
   if(!modos.has(c.clienteId))modos.set(c.clienteId,c.rotina.comportamentoTeste);
   ck(modos.get(c.clienteId)===c.rotina.comportamentoTeste,'comportamento sorteado novamente');
   estados.add(c.estadoCliente);
   if(!K.ocupantesRef().includes(c)){
    ck(c.pavimento==='terreo'&&K.naEntrada(c.tile.x,c.tile.y)&&!c.proximo&&!c.transito,'remoção indevida');
    if(c.rotina.resultado?.sucesso)ck(c.rotina.pagamento?.concluido,'saída sem pagamento');
    continue;
   }
   ck(K.loja.andavelEstatico(c.pavimento,c.tile.x,c.tile.y,c),'cliente atravessou móvel');
   if(c.rotina.vendedorId!=null)ids.push(c.rotina.vendedorId);
   if(c.estadoCliente==='sendo_atendido'){
    const v=vs.find(v=>v.contratadoId===c.rotina.vendedorId),p=__postosRef.obter(c.rotina.postoId);
    ck(p.produtoId===desejo,'exposição incompatível');
    ck(v.pavimento===c.pavimento&&Math.abs(v.tile.x-c.tile.x)+Math.abs(v.tile.y-c.tile.y)===1,'distância');
    exposicoes[desejo].add(p.postoId);
    if(!uso.has(p.postoId))uso.set(p.postoId,new Set());if(v.contratadoId!==3)uso.get(p.postoId).add(v.contratadoId);
    pares.push({c,v,p});
   }
  }
  ck(new Set(ids).size===ids.length,'vendedor reservado duas vezes');
  const pos=pares.flatMap(({c,v})=>[c.pavimento+':'+c.tile.x+','+c.tile.y,v.pavimento+':'+v.tile.x+','+v.tile.y]);
  ck(new Set(pos).size===pos.length,'sobreposição de conversas');
  if(pares.length>=2)simultaneo=true;
  if(todos.length===24&&!K.ocupantesRef().length)break;
 }
 ck(todos.length===24&&!K.ocupantesRef().length,'clientes presos '+JSON.stringify(R.resumo()));
 ck(exposicoes.cama.size>=2&&exposicoes.sofa.size>=2,'diversidade equivalente '+JSON.stringify(Object.fromEntries(Object.entries(exposicoes).map(([k,v])=>[k,[...v]]))));
 ck([...uso.values()].some(v=>v.size===2),'exposição compartilhada por vendedores diferentes');
 ck(simultaneo,'atendimentos simultâneos');
 ck(estados.has('no_caixa')&&estados.has('saindo'),'fluxo posterior');
 ck(duplaQuadros>0&&tempoMedido>100&&transitos>0&&pagos.size>0,'amostra de integração incompleta');
 window.resultado27={caminhada:__caminhadaTesteRef.estado(),duplaQuadros,tempoMedido,transitos,maxDupla,destinos:Object.fromEntries([...destinos].map(([k,v])=>[k,v.size])),
  exposicoes:Object.fromEntries(Object.entries(exposicoes).map(([k,v])=>[k,[...v]])),uso:Object.fromEntries([...uso].map(([k,v])=>[k,[...v]])),
  clientes:todos.length,pagamentos:todos.filter(c=>c.rotina.pagamento?.concluido).length,simultaneo,incursao:fora&&voltou};
 window.render27=()=>render(scene,cam);
 return resultado27;
}
