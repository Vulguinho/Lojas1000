async()=>{
 const {funcLoja:F,func3d,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef,FT=__fluxoTesteRef,C3=__clientes3dRef;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const {GRUPOS_CLIENTES:G}=await import('./dados/grupos-clientes-teste.js');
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
  C.mover(p.x,p.y);ck(C.gradeAtual.x===x&&C.gradeAtual.y===y,'grade '+id);ck(C.confirmar(),'construir '+id);
 }
 for(const x of [2,7,12])construir('cama',x,7,'terreo');
 for(const x of [2,7,11])construir('sofa',x,15,'terreo');
 for(const x of [3,7,11])construir('cama',x,9,'superior');
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 const pos=(v,pav,x,y)=>Object.assign(v,{especialidade:'geral',pavimento:pav,tile:{x,y},posicao:{x:x+.5,y:y+.5},direcao:{dx:0,dy:1}});
 R.definirAutomatico(false);
 const pesos=G.composicoes.map(c=>c.peso);
 const out={};
 for(const alvo of ['B','C','D','MISTO']){
  G.composicoes.forEach((c,i)=>c.peso=alvo==='MISTO'?pesos[i]*(c.id==='A'?0:1):(c.id===alvo?1:0));
  pos(vs[0],'terreo',4,19);pos(vs[1],'terreo',9,19);pos(vs[2],'superior',6,12);
  frames(10);FT.iniciar({total:8,modo:'ondas',semente:7});
  const falantes={lider:0,adulto:0,crianca:0},tipos=new Set();let maxTot=0,minD=9,maxBal=0,pioresBaloes=0,visto=0;
  for(let i=0;i<9000&&FT.resumo().estado!=='pronto_finalizar';i++){
   passo();
   const lideres=K.ocupantesRef(),ac=K.acompanhantes();
   maxTot=Math.max(maxTot,K.totalPersonagens());ck(K.totalPersonagens()<=G.maxPersonagens,'teto de personagens');
   ck(C3.quantidadeAcompanhantes()<=ac.length,'boneco sem acompanhante');
   for(const l of lideres){tipos.add(l.grupo.tipo);const mem=ac.filter(a=>a.liderId===l.clienteId);
    ck(mem.length===l.grupo.acompanhantes||(mem.length<l.grupo.acompanhantes&&false),'grupo parcial '+l.clienteId);
    for(const a of mem){ck(Number.isFinite(a.posicao.x)&&Number.isFinite(a.posicao.y),'posição inválida');
     if(a.pavimento===l.pavimento&&!a.transito&&!l.transito)minD=Math.min(minD,Math.hypot(a.posicao.x-l.posicao.x,a.posicao.y-l.posicao.y));}
    // balões de fala do lado do cliente: no máximo um por grupo e só em personagem presente e próximo
    const b=C3.objeto(l.clienteId);const sp=b?.userData.fala;
    if(sp&&sp.parent){visto++;const pai=sp.parent;
     if(pai===b)falantes.lider++;
     else{const m=mem.find(a=>C3.objetoAcompanhante(a.clienteId)===pai);
      if(m){m.crianca?falantes.crianca++:falantes.adulto++;ck(m.pavimento===l.pavimento&&Math.hypot(m.posicao.x-l.posicao.x,m.posicao.y-l.posicao.y)<=3.01,'balão em acompanhante distante');}
      else ck(func3d.objeto(l.rotina.vendedorId)===pai||[...vs].some(v=>func3d.objeto(v.contratadoId)===pai)||pai.userData.acompanhante===undefined,'balão em pai desconhecido');}}
   }
  }
  ck(FT.resumo().estado==='pronto_finalizar','turno terminou');
  const fin=FT.finalizar();frames(1200);
  ck(K.ocupantesRef().length===0,'clientes restantes');ck(K.acompanhantes().length===0,'acompanhantes órfãos');ck(C3.quantidadeAcompanhantes()===0,'bonecos de acompanhantes restantes');
  ck(fin.resultados.negociacoes.length<=8,'negociações > compradores previstos (acompanhantes não são compradores)');
  ck(fin.resultados.negociacoes.every(n=>n.clienteId.startsWith('cli-')),'negociação de acompanhante');
  out[alvo]={negoc:fin.resultados.negociacoes.length,tipos:[...tipos].join(''),maxTot,minD:+minD.toFixed(2),falantes,baloesVistos:visto};
  ck(minD>=.55,'sobreposição comprador/acompanhante '+minD);
 }
 G.composicoes.forEach((c,i)=>c.peso=pesos[i]);
 return out;
}
