async()=>{
 const {funcLoja:F,func3d,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 const render=renderer.render.bind(renderer);
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 for(const [i,v]of vs.entries()){
  Object.assign(v,{especialidade:'geral',pavimento:i%2?'superior':'terreo',tile:{x:4+i,y:6},posicao:{x:4.5+i,y:6.5}});
 }
 func3d.aplicar(F.ocupantes());
 for(const pav of ['superior','terreo']){
  __definirZoom(pav==='superior'?1:2.35);frames(45);
  C.iniciar(definicaoParaProduto('sofa','simples').def);
  const p=cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'].localToWorld(new T.Vector3(8.5,pav==='superior'?4:0,10));
  const ndc=p.project(cam);C.mover(ndc.x,ndc.y);ck(C.confirmar(),'construir '+pav);
 }
 const ids=[];
 const estados=new Map(),falas=new Map(),iniciados=new Set(),escadas=new Set();
 for(const modo of ['aguardar','vendedor','produto']){
  const r=R.chamar(modo);ck(r.ok,'criar '+modo);ids.push(r.clienteId);
  estados.set(r.clienteId,new Set());falas.set(r.clienteId,new Set());
 }
 let viuFrente=false,viuMovDuplo=false;
 const amostrar=()=>{
  const reservados=[];
  for(const c of K.ocupantesRef()){
   if(!ids.includes(c.clienteId))continue;
   estados.get(c.clienteId).add(c.estadoCliente);
   if(c.transito)escadas.add(c.clienteId);
   if(c.rotina.vendedorId!=null)reservados.push(c.rotina.vendedorId);
   ck(K.loja.andavelEstatico(c.pavimento,c.tile.x,c.tile.y,c),'cliente sobre obstáculo');
   if(c.rotina.falaAbordagem){
    falas.get(c.clienteId).add(c.rotina.falaAbordagem.simbolo);
    const obj=__clientes3dRef.objeto(c.clienteId)?.userData.fala;
    ck(obj && obj.userData.simbolo===c.rotina.falaAbordagem.simbolo,'sprite de conversa inicial');
   }
   if(c.estadoCliente==='conversa_inicial'){
    ck(!c.rotina.negociacao,'negociação antecipada');
    const v=vs.find(v=>v.contratadoId===c.rotina.vendedorId);
    if(c.rotina.conversaSeg>.6){
     for(const [modelo,alvo]of [[func3d.objeto(v.contratadoId),__clientes3dRef.objeto(c.clienteId)],[__clientes3dRef.objeto(c.clienteId),func3d.objeto(v.contratadoId)]]){
      const frente=new T.Vector3(0,0,1).applyQuaternion(modelo.quaternion);
      ck(frente.dot(alvo.position.clone().sub(modelo.position).normalize())>.98,'frente a frente');
     }
     viuFrente=true;
    }
   }
   if(c.estadoCliente==='acompanhando_produto'){
    ck(!c.rotina.negociacao,'caminhada sem cálculo da venda');
    const v=vs.find(v=>v.contratadoId===c.rotina.vendedorId);
    if(c.ordem && v.ordem)viuMovDuplo=true;
   }
   if(c.estadoCliente==='sendo_atendido'&&!iniciados.has(c.clienteId)){
    const p=__postosRef.obter(c.rotina.postoId),v=vs.find(v=>v.contratadoId===c.rotina.vendedorId);
    if(c.rotina.comportamentoTeste && c.rotina.comportamentoTeste!=='produto'){
     ck(p.produtoId===c.rotina.desejo,'produto real desejado');
     ck(p.acessos.some(a=>a.x===c.tile.x&&a.y===c.tile.y),'chegada à exposição');
    }
    ck(c.pavimento===v.pavimento && Math.abs(c.tile.x-v.tile.x)+Math.abs(c.tile.y-v.tile.y)===1,'atendimento a 1 tile');
    iniciados.add(c.clienteId);
   }
  }
  ck(new Set(reservados).size===reservados.length,'reserva duplicada');
 };
 for(let i=0;i<3200&&iniciados.size<3;i++){passo();amostrar();}
 ck(iniciados.size===3,'três atendimentos '+JSON.stringify([R.resumo(),[...estados].map(([id,s])=>[id,[...s]]),R.resultados(),__postosRef.lista()]));
 for(const id of ids.slice(0,2)){
  ck(estados.get(id).has('conversa_inicial')&&estados.get(id).has('acompanhando_produto'),'etapas '+id);
  ck(falas.get(id).has('🛋️')&&falas.get(id).has('...'),'falas alternadas '+id);
 }
 ck(viuFrente&&viuMovDuplo,'orientação e caminhada física');
 ck(escadas.size>0,'escada real');
 window.tDinamico={frames,ids,resultado:()=>({iniciados:[...iniciados],estados:[...estados].map(([id,s])=>[id,[...s]]),escadas:[...escadas]}),
  mostrar:()=>{__modoFuncionariosRef.selecionar(1);frames(40);render(__amostra2_3d.scene,cam);}};
 return tDinamico.resultado();
}
