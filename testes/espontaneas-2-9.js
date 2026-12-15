async()=>{
 const {funcLoja:F,func3d,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef,E=__espontaneasRef;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 __definirZoom(2.35);frames(45);
 function construir(id,x,y){
  const {def}=definicaoParaProduto(id,'simples');C.iniciar(def);
  const p=cenaLoja.grupoTerreo.localToWorld(new T.Vector3(x+def.w/2,0,y+def.h/2)).project(cam);
  C.mover(p.x,p.y);ck(C.gradeAtual.x===x&&C.gradeAtual.y===y,'grade '+id);ck(C.confirmar(),'construir '+id);
 }
 for(const x of [2,7,12])construir('cama',x,7);
 for(const x of [2,7,11])construir('sofa',x,15);
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 for(const [i,v]of vs.entries())Object.assign(v,{especialidade:'geral',pavimento:'terreo',tile:{x:4+i,y:5},posicao:{x:4.5+i,y:5.5}});
 func3d.aplicar(F.ocupantes());
 R.definirAutomatico(false);
 const tipos=new Set(),baloes=new Set();let maxAtivos=0,comBalao=0,semBalaoAtivo=0;
 for(let i=0;i<9000;i++){
  passo();
  let ativos=0;const emUso=[];
  for(const v of vs){
   const t=E.tipo(v.contratadoId),f=func3d.falaDe(v.contratadoId);
   if(t){ativos++;tipos.add(t);if(E.fase(v.contratadoId)!=='indo'){ck(!v.ordem&&!v.proximo,'rotina andando');ck(F.andavelEstatico(v.pavimento,v.tile.x,v.tile.y),'em obstáculo');}if(f){baloes.add(f);comBalao++;}}
   else ck(!f,'balão sem rotina');
   if(t&&t!=='conversa')emUso.push(t);
  }
  ck(new Set(emUso).size===emUso.length,'mesmo tipo simultâneo');
  maxAtivos=Math.max(maxAtivos,ativos);ck(ativos<=2,'mais de 2 vendedores em rotina');
 }
 ck(tipos.has('observar')&&tipos.has('pausa')&&tipos.has('conversa'),'tipos vistos '+[...tipos]);
 ck(comBalao>0,'sem balões');
 // com clientes: rotina nunca coexiste com atendimento e nunca ocupa tile reservado de cliente
 const todos=[],criar=K.criar.bind(K);
 K.criar=()=>{const r=criar();if(r.ok)todos.push(K.ocupantesRef().find(c=>c.clienteId===r.clienteId));if(todos.length===16)R.definirAutomatico(false);return r;};
 R.definirAutomatico(true);
 let atend=0,rotDurante=0,pagamentos=0;
 for(let i=0;i<18000;i++){
  passo();
  const res=R.tilesEsperando?.()??new Set();
  for(const v of vs){
   const t=E.tipo(v.contratadoId);
   if(v.atendimento){atend++;ck(!(t&&v.__a),'rotina durante atendimento (>1 quadro)');}v.__a=!!v.atendimento; // 1 quadro de defasagem: o atendimento é atribuído após a patrulha no mesmo ciclo
   const emRes=res.has(v.pavimento+':'+v.tile.x+','+v.tile.y);if(t&&E.fase(v.contratadoId)!=='indo'){rotDurante++;ck(!(emRes&&v.__r),'rotina em tile reservado de cliente (>1 quadro)');}v.__r=emRes&&!!t;
  }
 }
 ck(atend>0,'sem atendimentos para provar a interrupção');ck(rotDurante>0,'sem rotinas com clientes');
 pagamentos=todos.filter(c=>c.rotina.pagamento?.concluido).length;
 return {tipos:[...tipos],baloes:[...baloes],maxAtivos,atend,rotDurante,clientes:todos.length,pagamentos};
}
