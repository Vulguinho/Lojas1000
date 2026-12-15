async()=>{
 const {funcLoja:F,func3d,cenaLoja,cam,renderer}=__amostra2_3d;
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
  C.mover(p.x,p.y);ck(C.gradeAtual.x===x&&C.gradeAtual.y===y,'grade '+id+' '+pav+' '+JSON.stringify(C.gradeAtual));ck(C.confirmar(),'construir '+id);
 }
 for(const x of [3,7,11])construir('cama',x,9,'superior');
 for(const x of [3,7,11])construir('sofa',x,14,'superior');
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 // piso superior (restrição de TESTE): vendedores já em cima, no corredor
 for(const [i,v]of vs.entries())Object.assign(v,{especialidade:'geral',pavimento:'superior',tile:{x:3+i,y:9},posicao:{x:3.5+i,y:9.5},direcao:{dx:0,dy:1}});
 func3d.aplicar(F.ocupantes());
 R.definirAutomatico(false);
 const tipos=new Set(),baloes=new Set(),dentro=new Set();let max=0,idas=0,antes=new Map(),comBalao=0;
 const porta=__amostra2_3d.dados.superior.refeitorio.porta;
 const verificar=()=>{
  let n=0;
  for(const v of vs){
   const id=v.contratadoId,t=Q.tipo(id),f=func3d.falaDe(id);
   if(v.pavimento==='superior'&&v.tile.x<0)dentro.add(id);
   ck(!(v.tile.x===porta.x&&v.tile.y===porta.y&&!v.proximo&&!v.ordem&&!v.transito),'parado na porta');
   if(t){n++;tipos.add(t);if(!antes.get(id))idas++;ck(Q.ponto(id).tile.x<=porta.x-1,'ponto fora do refeitório');
    if(Q.fase(id)==='ativa'){ck(!v.ordem&&!v.proximo,'atividade andando');ck(f===({beber:'💧',micro:'🍽️',mesa:'💭'})[t],'balão errado '+f);baloes.add(f);comBalao++;}}
   else if(f&&!['👀','💭','💬'].includes(f))ck(false,'balão do refeitório sem atividade '+f);
   antes.set(id,!!t);
  }
  max=Math.max(max,n);ck(n<=2,'mais de 2 no refeitório');
 };
 for(let i=0;i<24000;i++){passo();verificar();}
 ck(tipos.has('beber')&&tipos.has('micro')&&tipos.has('mesa'),'tipos vistos '+[...tipos]+JSON.stringify(vs.map(v=>[v.contratadoId,v.pavimento,v.tile,Q.tipo(v.contratadoId),Q.fase(v.contratadoId),v.estado,!!v.ordem,__rotinasRef.estadoDe(v)]))+' q='+Q.quantidade()+' idas '+idas+' dentro '+dentro.size+' pontos '+Q.pontos().map(p=>p.id));
 ck(dentro.size>0&&idas>0&&comBalao>0,'sem idas');
 // com clientes: o atendimento tem prioridade sobre o refeitório
 const todos=[],criar=K.criar.bind(K);
 K.criar=()=>{const r=criar();if(r.ok){todos.push(K.ocupantesRef().find(c=>c.clienteId===r.clienteId));}if(todos.length===16)R.definirAutomatico(false);return r;};
 R.definirAutomatico(true);let atend=0;
 for(let i=0;i<18000;i++){
  passo();verificar();
  for(const v of vs){if(v.atendimento){atend++;ck(!(Q.ativo(v)&&v.__a),'refeitório durante atendimento (>1 quadro)');}v.__a=!!v.atendimento;}
 }
 ck(atend>0,'sem atendimentos');
 return {tipos:[...tipos],baloes:[...baloes],max,idas,vendedoresNoRefeitorio:dentro.size,atend,clientes:todos.length,pagamentos:todos.filter(c=>c.rotina.pagamento?.concluido).length};
}
