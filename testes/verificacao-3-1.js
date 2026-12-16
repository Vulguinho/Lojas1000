async()=>{
 const {funcLoja:F,movLoja:M,func3d,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef,Q=__refeitorioRef;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 function construir(id,x,y,pav){
  __definirZoom(pav==='superior'?1:2.35);frames(45);
  const {def}=definicaoParaProduto(id,'simples');C.iniciar(def);
  const g=cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'];
  const p=g.localToWorld(new T.Vector3(x+def.w/2,pav==='superior'?4:0,y+def.h/2)).project(cam);
  C.mover(p.x,p.y);ck(C.confirmar(),'construir '+id);
 }
 for(const x of [2,7,12])construir('cama',x,7,'terreo');
 for(const x of [2,7,11])construir('sofa',x,15,'terreo');
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 const out={};
 // A) A navegação existente leva um vendedor do térreo ao refeitório e de volta (ordens diretas, sem rotina)
 const v=vs[0];
 for(const o of vs.slice(1))Object.assign(o,{pavimento:'superior',tile:{x:6+vs.indexOf(o),y:9},posicao:{x:6.5+vs.indexOf(o),y:9.5}});
 Q.definirAtiva(false);__espontaneasRef.definirAtiva(false);__rotinasRef&&0;
 Object.assign(v,{especialidade:'geral',pavimento:'terreo',tile:{x:4,y:19},posicao:{x:4.5,y:19.5},direcao:{dx:0,dy:1}});
 func3d.aplicar(F.ocupantes());
 const pontoRef=Q.pontos().find(p=>p.tipo==='beber').tile;
 const viu={subiu:false,desceu:false,andaresVistos:new Set(['terreo'])};
 let r=M.ordenar(v.contratadoId,{...pontoRef,pav:'superior'});out.ordemIda=r.ok;
 let f=0;for(;f<4000;f++){passo();viu.andaresVistos.add(v.pavimento);if(v.transito?.para==='superior')viu.subiu=true;if(v.pavimento==='superior'&&!v.ordem&&!v.proximo&&!v.transito)break;}
 out.framesIda=f;out.chegouRefeitorio=v.pavimento==='superior'&&v.tile.x===pontoRef.x&&v.tile.y===pontoRef.y;
 frames(100);
 r=M.ordenar(v.contratadoId,{x:4,y:19,pav:'terreo'});out.ordemVolta=r.ok;
 for(f=0;f<4000;f++){passo();if(v.transito?.para==='terreo')viu.desceu=true;if(v.pavimento==='terreo'&&!v.ordem&&!v.proximo&&!v.transito)break;}
 out.framesVolta=f;out.voltou=v.pavimento==='terreo'&&v.tile.x===4&&v.tile.y===19;out.subiu=viu.subiu;out.desceu=viu.desceu;
 ck(out.chegouRefeitorio&&out.voltou&&out.subiu&&out.desceu,'viagem '+JSON.stringify(out));
 // B) Comportamento atual da Etapa 3.0: com a rotina ligada, vendedor do térreo nunca é escolhido
 Q.definirAtiva(true);__espontaneasRef.definirAtiva(true);
 Object.assign(v,{pavimento:'terreo',tile:{x:4,y:19},posicao:{x:4.5,y:19.5}});
 let idasTerreo=0,idasSup=0;const antes=new Map(),origem=new Map();
 for(let i=0;i<24000;i++){
  passo();
  for(const o of vs){const t=!!Q.tipo(o.contratadoId);
   if(t&&!antes.get(o.contratadoId)){if(origem.get(o.contratadoId)==='terreo')idasTerreo++;else idasSup++;}
   antes.set(o.contratadoId,t);origem.set(o.contratadoId,o.pavimento);}
 }
 out.idasComRotina={deQuemEstavaNoTerreo:idasTerreo,deQuemEstavaNoSuperior:idasSup};
 // C) Prioridade de atendimento: com clientes, ainda ocorrem idas entre atendimentos
 R.definirAutomatico(true);let atend=0,idasComCli=0;const ant2=new Map();
 for(let i=0;i<18000;i++){
  passo();
  for(const o of vs){if(o.atendimento)atend++;const t=!!Q.tipo(o.contratadoId);if(t&&!ant2.get(o.contratadoId))idasComCli++;ant2.set(o.contratadoId,t);}
 }
 out.comClientes={vendedorFramesEmAtendimento:atend,idasRefeitorio:idasComCli};
 return out;
}
