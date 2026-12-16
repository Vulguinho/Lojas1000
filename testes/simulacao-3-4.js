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
 F.sincronizar({equipe:[1,2,3].slice(0,cfg.nv||3),contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 const pos=(v,pav,x,y)=>Object.assign(v,{especialidade:'geral',pavimento:pav,tile:{x,y},posicao:{x:x+.5,y:y+.5},direcao:{dx:0,dy:1}});
 const out=[];
 R.definirAutomatico(false);
 for(const sc of cfg.cenarios){
  const nv=vs.length;
  vs.forEach((v,k)=>{v.raridade=sc.raridades[k];v.atributos.humor=sc.humores[k];});
  S.ajustar({intervaloSeg:sc.intervalos,limiteDescanso:sc.limite??40,limiteDescansoLivre:sc.limiteLivre??50,...(sc.custo?{custoPorEstado:sc.custo}:{})});let sd=12345;const rs=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};S.definirAtiva(!sc.desligada);
  // modelo candidato (somente na simulação): custo pelo estado do início; humor: perda de sucesso 15−H, de fracasso base−H
  const perdaOk=15,perdaFalha=null;Q.ajustar({prioridadeDescanso:sc.prioridade??true});
  pos(vs[0],'terreo',4,19);if(vs[1])pos(vs[1],'terreo',9,19);if(vs[2])pos(vs[2],'superior',6,12);frames(10);
  FT.iniciar({total:sc.clientes,modo:'ondas',semente:sc.semente||3});
  vs.forEach(v=>{v.estamina=100;v.humorBase=100;});
  const m=vs.map(()=>({atend:0,falhas:0,consumido:0,visitas:0,completos:0,fora:0,ida:0,prev:100,desc:false,linha:[],natural:0}));
  const nHist=()=>R.resultados?R.resultados().length:0;
  const chamadas={n:0,ok:0,porMotivo:{}};
  const orig=Q.tentarDescanso;Q.tentarDescanso=o=>{const k=vs.indexOf(o);const prec=S.precisaDescansar(o);const r=orig.call(Q,o);if(prec&&!r.valueOf()===false){}
   if(prec){chamadas.n++;if(r)chamadas.ok++;else{const crit=K.ocupantesRef().some(c=>c.pavimento===o.pavimento&&R.indicador(c)&&R.indicador(c).fracao<=0.5&&['aguardando_atendimento','ultima_tentativa','aguardando_abordagem','procurando_vendedor'].includes(c.estadoCliente));const mot=o.atendimento?'em atendimento':crit?'cliente crítico no andar':Q.quantidade()>=2?(vs.filter(x=>Q.descansando(x.contratadoId)).length>=2?'lotado por descansos de estamina':vs.some(x=>Q.descansando(x.contratadoId)&&Q.fase(x.contratadoId)==='indo')||vs.filter(x=>Q.ativo(x)&&!Q.descansando(x.contratadoId)).length>0?'lotado com visita espontânea':'lotado (outros)'):'sem rota/ponto/ocupado';chamadas.porMotivo[mot]=(chamadas.porMotivo[mot]||0)+1;}}return r;};
  const resCount=()=>FT.resumo?.().resultados?.negociacoes?.length;
  const hist=()=>R.resultados();
  const orig2=S.registrarAtendimento;
  S.registrarAtendimento=id=>{
   const r=R.resultados().at(-1);orig2.call(S,id,r?.sucesso);const k=vs.findIndex(v=>v.contratadoId===id);if(k<0||!r)return;const v=vs[k];
   m[k].atend++;const falhou=!r.sucesso||rs()<(sc.falhaForcada||0);if(!r.sucesso)m[k].falhas++;
   if(perdaFalha!=null&&falhou){const H=Math.max(1,Math.min(10,v.atributos.humor));v.humorBase=Math.max(0,v.humorBase+Math.max(0,15-H)-Math.max(0,perdaFalha-H));}
  };
  for(let i=0;i<9000&&FT.resumo().estado!=='pronto_finalizar';i++){
   passo();
   vs.forEach((v,k)=>{const x=m[k];const d=Q.descansando(v.contratadoId);
    if(v.estamina<x.prev)x.consumido+=x.prev-v.estamina;if(v.estamina>=x.prev+10)x.completos++;x.prev=v.estamina;
    if(d&&!x.desc)x.visitas++;x.desc=d;if(d){x.fora++;if(Q.fase(v.contratadoId)==='indo')x.ida++;}
    if(i%200===0)x.linha.push([v.estamina,Math.round(v.humorBase),v.humorEmoji]);});
  }
  const emCurso=vs.map(v=>Q.descansando(v.contratadoId));
  Q.tentarDescanso=orig;S.registrarAtendimento=orig2;
  const fin=FT.finalizar();
  const porV=vs.map(v=>fin.resultados.negociacoes.filter(x=>x.vendedorId===v.contratadoId));
  out.push({nome:sc.nome,clientes:sc.clientes,nv,intervalos:sc.intervalos,perdaFalha,perdaOk,atendimentos:fin.resultados.negociacoes.length,falhas:fin.resultados.negociacoes.filter(x=>!x.sucesso).length,encerr:fin.resultados.encerramentos.reduce((a,e)=>{const k=e.motivo||e.tipo||'?';a[k]=(a[k]||0)+1;return a;},{}),limiteLivre:sc.limiteLivre??50,prioridade:sc.prioridade??true,chamadas,
   vend:vs.map((v,k)=>({r:v.raridade,humorCarta:v.atributos.humor,atend:m[k].atend,falhas:m[k].falhas,estFinal:v.estamina,consumida:m[k].consumido,humorFinal:Math.round(v.humorBase),emoji:v.humorEmoji,emCurso:emCurso[k]?1:0,visitas:m[k].visitas,completos:m[k].completos,foraS:+(m[k].fora*0.05).toFixed(1),idaS:+(m[k].ida*0.05).toFixed(1),linha:m[k].linha})) });
  frames(300);
 }
 return out;
}
