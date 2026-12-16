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
 const NV=cfg.nv||3;F.sincronizar({equipe:Array.from({length:NV},(_,i)=>i+1),contratados:Array.from({length:NV},(_,i)=>{const carta={...CARTAS_EXEMPLO[0],cartaId:'sim-'+i,personagemId:CARTAS_EXEMPLO[i%3].personagemId};return {contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:'simples'};})});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 const pos=(v,pav,x,y)=>Object.assign(v,{especialidade:'geral',pavimento:pav,tile:{x,y},posicao:{x:x+.5,y:y+.5},direcao:{dx:0,dy:1}});

 const ATR={simples:[2,2,2],comum:[3,3,3],epica:[7,7,7],lendaria:[9,9,9]};
 const SPOTS=[['terreo',4,19],['terreo',9,19],['superior',6,12],['terreo',2,19],['terreo',12,19],['superior',3,12],['superior',9,12],['terreo',6,21],['terreo',10,21],['superior',5,10]];
 const out=[];R.definirAutomatico(false);
 for(const sc of cfg.cenarios){
  const nv=vs.length;
  vs.forEach((v,k)=>{v.raridade=sc.raridades[k];const [n,f,ob]=ATR[v.raridade];v.atributos={negociacao:n,fechamento:f,objecoes:ob,humor:sc.humores[k]};});
  S.ajustar(sc.ajuste);Q.ajustar({prioridadeDescanso:true});S.definirAtiva(true);
  vs.forEach((v,k)=>{const [p,x,y]=SPOTS[k%SPOTS.length];pos(v,p,x,y);});frames(10);
  FT.iniciar({total:sc.clientes,modo:'ondas',semente:sc.semente||3});
  vs.forEach(v=>{v.estamina=100;v.humorBase=100;});
  const m=vs.map(()=>({atend:0,falhas:0,visitas:0,completos:0,fora:0,desc:false,prev:100,rest:[],hAntes:[],hDepois:[],baixo:0,aposOk:0,aposN:0,aposFalha:0,aposAtend:0,jaDescansou:false,atd:0,vT:0,vS:0,fila:0,min:100,zeroTrab:0,zeroLivre:0,iniZero:0,espVaga:0,negs:[]}));
  const oriIni=S.iniciarAtendimento;S.iniciarAtendimento=id=>{const k=vs.findIndex(v=>v.contratadoId===id);if(k>=0&&vs[k].estamina===0)m[k].iniZero++;return oriIni.call(S,id);};
  const ori=S.restaurar;S.restaurar=o=>{const k=vs.indexOf(o);m[k].hAntes.push(Math.round(o.humorBase));ori.call(S,o);m[k].hDepois.push(Math.round(o.humorBase));m[k].jaDescansou=true;};
  const orig2=S.registrarAtendimento;
  S.registrarAtendimento=(id,ok)=>{const r=R.resultados().at(-1);orig2.call(S,id,ok);{const kk=vs.findIndex(v=>v.contratadoId===id);if(kk>=0&&r)m[kk].negs.push([r.chance,r.modHumor||0,r.tentativas,r.sucesso?1:0]);}const k=vs.findIndex(v=>v.contratadoId===id);if(k<0||!r)return;m[k].atend++;if(!r.sucesso)m[k].falhas++;if(m[k].jaDescansou){m[k].aposAtend++;if(!r.sucesso)m[k].aposFalha++;}};
  let tIrr=0;
  for(let i=0;i<9000&&FT.resumo().estado!=='pronto_finalizar';i++){
   passo();
   vs.forEach((v,k)=>{const x=m[k];const d=Q.descansando(v.contratadoId);if(d&&!x.desc){x.visitas++;if(v.pavimento==='superior')x.vS++;else x.vT++;}if(!d&&!v.atendimento&&S.precisaDescansar(v,false)&&Q.quantidade()>=2)x.fila++;x.desc=d;if(d)x.fora++;if(v.estamina>=x.prev+10)x.completos++;x.prev=v.estamina;if(S.humorEfetivo(v)<30)x.baixo++;if(v.estamina<x.min)x.min=v.estamina;if(v.estamina===0){if(v.atendimento)x.zeroTrab++;else x.zeroLivre++;}if(v.aguardandoVaga&&!v.atendimento&&!d)x.espVaga++;});
  }
  const emCurso=vs.map(v=>Q.descansando(v.contratadoId));
  S.restaurar=ori;S.registrarAtendimento=orig2;
  const fin=FT.finalizar();const neg=fin.resultados.negociacoes;
  out.push({nome:sc.nome,cenario:sc.cenario,clientes:sc.clientes,nv,atendimentos:neg.length,encerr:fin.resultados.encerramentos.reduce((a,e)=>{const q=e.motivo||'?';a[q]=(a[q]||0)+1;return a;},{}),falhas:neg.filter(x=>!x.sucesso).length,
   vend:vs.map((v,k)=>({r:v.raridade,H:v.atributos.humor,atend:m[k].atend,falhas:m[k].falhas,estFinal:v.estamina,humorFinal:Math.round(v.humorBase),estado:S.estado(v).id,visitas:m[k].visitas,completos:m[k].completos,foraS:+(m[k].fora*0.05).toFixed(1),baixoS:+(m[k].baixo*0.05).toFixed(1),vT:m[k].vT,vS:m[k].vS,filaS:+(m[k].fila*0.05).toFixed(1),hAntes:m[k].hAntes,hDepois:m[k].hDepois,aposAtend:m[k].aposAtend,aposFalha:m[k].aposFalha,emCurso:emCurso[k]?1:0,min:m[k].min,zeroTrabS:+(m[k].zeroTrab*0.05).toFixed(1),zeroLivreS:+(m[k].zeroLivre*0.05).toFixed(1),iniZero:m[k].iniZero,espVagaS:+(m[k].espVaga*0.05).toFixed(1),negs:m[k].negs}))});
  frames(300);
 }
 return out;
}
