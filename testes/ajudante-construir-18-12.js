async()=>{
 const {funcLoja:F,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,M=__comercioRef,RP=__reposicaoRef,FT=__fluxoTesteRef;
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 function construir(id,x,y,pav){
  __definirZoom(pav==='superior'?1:2.35);for(let i=0;i<45;i++)passo();
  const {def}=definicaoParaProduto(id,'simples');C.iniciar(def);
  const g=cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'];
  const p=g.localToWorld(new T.Vector3(x+def.w/2,pav==='superior'?4:0,y+def.h/2)).project(cam);
  C.mover(p.x,p.y);return C.confirmar()+':'+JSON.stringify(C.gradeAtual);
 }
 const out={};
 out.c=construir('televisor',8,8,'terreo');for(let i=0;i<5;i++)passo();
 out.exp=M.resumo().expositores.length;
 out.team=F.ocupantesRef().map(o=>[o.contratadoId,o.funcao,o.pavimento,o.tile.x+','+o.tile.y,o.estado]);
 out.conf=M.confirmarMes([{marcaId:'inaugural',raridade:'simples'}]).ok;
 out.ab=__expedienteRef.abrir();
 out.pm=JSON.stringify(M.resumo().expositores).slice(0,400);
 const log=[];
 for(let i=0;i<5000;i++){passo();
  if(i%250===0&&i<=3000){const r=M.resumo();log.push({i,t:Math.round(FT.resumo().tempo),fase:FT.resumo().faseTurno,exp:r.expositores.map(e=>e.expostas+'/'+e.capacidade),rep:RP.tarefas().length,prox:!!M.proximaTarefa(new Set()),v:F.ocupantesRef().filter(o=>o.funcao==='vendedor').map(o=>(RP.estado(o.contratadoId)||o.estado)+'|'+o.pavimento[0]+o.tile.x+','+o.tile.y)})}}
 out.log=log;
 return out;
}
