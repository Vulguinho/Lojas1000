async(cfg)=>{
 const {funcLoja:F,func3d,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef,Q=__refeitorioRef,S=__estaminaRef,FT=__fluxoTesteRef;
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
  C.mover(p.x,p.y);ck(C.gradeAtual.x===x&&C.gradeAtual.y===y,'grade '+id);ck(C.confirmar(),'construir '+id);
 }
 for(const x of [2,7,12])construir('cama',x,7,'terreo');
 for(const x of [2,7,11])construir('sofa',x,15,'terreo');
 for(const x of [3,7,11])construir('cama',x,9,'superior');
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 const pos=(v,pav,x,y)=>Object.assign(v,{especialidade:'geral',pavimento:pav,tile:{x,y},posicao:{x:x+.5,y:y+.5},direcao:{dx:0,dy:1}});
 const out=[];
 R.definirAutomatico(false);
 for(const sc of cfg.cenarios){
  const [ra,rb,rc]=sc.raridades,[ha,hb,hc]=sc.humores;
  [ra,rb,rc].forEach((r,k)=>{vs[k].raridade=r;vs[k].atributos.humor=[ha,hb,hc][k];});
  S.ajustar({intervaloSeg:sc.intervalos});S.definirAtiva(!sc.desligada);
  pos(vs[0],'terreo',4,19);pos(vs[1],'terreo',9,19);pos(vs[2],'superior',6,12);frames(10);
  FT.iniciar({total:sc.clientes,modo:'ondas',semente:sc.semente||3});
  const m=vs.map(()=>({atend:0,consumido:0,visitas:0,fora:0,ida:0,prev:100,desc:false}));
  const orig=S.registrarAtendimento;S.registrarAtendimento=id=>{const k=vs.findIndex(v=>v.contratadoId===id);if(k>=0)m[k].atend++;return orig(id);};
  for(let i=0;i<9000&&FT.resumo().estado!=='pronto_finalizar';i++){
   passo();
   vs.forEach((v,k)=>{const x=m[k];const d=Q.descansando(v.contratadoId);
    if(v.estamina<x.prev)x.consumido+=x.prev-v.estamina;x.prev=v.estamina;
    if(d&&!x.desc)x.visitas++;x.desc=d;if(d){x.fora++;if(Q.fase(v.contratadoId)==='indo')x.ida++;}});
  }
  S.registrarAtendimento=orig;
  const fim=FT.resumo(),fin=FT.finalizar();
  out.push({nome:sc.nome,clientes:sc.clientes,intervalos:sc.intervalos,atendimentos:fin.resultados.negociacoes.length,
   naoEntraram:fin.naoEntraram,encerr:Object.entries(fin.resultados.encerramentos.reduce((a,e)=>{const k=e.motivo||e.tipo||e.resultado||JSON.stringify(Object.keys(e));a[k]=(a[k]||0)+1;return a;},{})),pend:fin.resultados.pendencias.length,
   vend:vs.map((v,k)=>({r:v.raridade,humorCarta:v.atributos.humor,atend:m[k].atend,estFinal:v.estamina,consumida:m[k].consumido,humorFinal:v.humorBase,emoji:v.humorEmoji,visitas:m[k].visitas,foraS:+(m[k].fora*0.05).toFixed(1),idaS:+(m[k].ida*0.05).toFixed(1)}))});
  frames(300);
 }
 return out;
}
