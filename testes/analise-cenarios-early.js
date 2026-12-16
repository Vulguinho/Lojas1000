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


 const {gerarAgendaOndas}=await import('./js3d/agendamento-ondas.js');
 const {rngDiaTeste}=await import('./js3d/cenario-fluxo-teste.js');
 const ES=__espontaneasRef;
 let ESP=0;const SPOTS=[['terreo',4,19],['terreo',9,19],['superior',6,12],['terreo',2,19],['terreo',12,19]];
 const PAUSA_REF=[114.9,123.9];
 const out=[];R.definirAutomatico(false);
 for(const sc of cfg.cenarios){
  const nv=vs.length;
  let sd=sc.semente*7919+nv;const rs=()=>{sd=(Math.imul(sd,1664525)+1013904223)>>>0;return sd/4294967296;};
  vs.forEach((v,k)=>{v.raridade='simples';v.atributos={negociacao:1+Math.floor(rs()*3),fechamento:1+Math.floor(rs()*3),objecoes:1+Math.floor(rs()*3),humor:1+Math.floor(rs()*10)};});
  S.ajustar({desgaste:sc.desgaste});S.definirAtiva(true);
  vs.forEach((v,k)=>{const [p,x,y]=SPOTS[k%SPOTS.length];pos(v,p,x,y);});frames(10);
  // agenda própria (fora do jogo): fluxo atual (ondas 0–210 s) ou com pausa sem chegadas logo após o pico, mantendo os 210 s
  const P=sc.pausa||0;
  const base=gerarAgendaOndas(sc.clientes,{rng:rngDiaTeste(sc.semente),janela:{duracao:210,inicioChegadas:0,fimChegadas:210-P}});
  const iniP=4*(210-P)/7;
  const agenda=base.map(e=>e.segundo>=iniP&&P?e.segundo+P:e.segundo);
  FT.iniciar({total:0,modo:'ondas',semente:1});
  vs.forEach(v=>{v.estamina=100;v.humorBase=100;});
  const m=vs.map(()=>({visitas:0,completos:0,fora:0,desc:false,min:100,zeroTrab:0,iniZero:0,jan:{esp:0,desc:0,aten:0,ini:0}}));
  const oriIni=S.iniciarAtendimento;S.iniciarAtendimento=id=>{const k=vs.findIndex(v=>v.contratadoId===id);if(k>=0&&vs[k].estamina===0)m[k].iniZero++;return oriIni.call(S,id);};
  const ori=S.restaurar;S.restaurar=o=>{const k=vs.indexOf(o);if(k>=0)m[k].completos++;ori.call(S,o);};
  const bins=Array.from({length:21},()=>({esp:0,desc:0,aten:0,livre:0,cli:0,n:0}));let idx=0,pend=[],prox=0,entraram=0,semDisp=0,semDispCli=0,cliJan=0,cliJanN=0;
  const ids=new Set();
  for(let i=0;i<9000&&FT.resumo().estado!=='pronto_finalizar';i++){
   const t=i*0.05;
   if(FT.resumo().estado==='executando'&&t<210){
    while(idx<agenda.length&&agenda[idx]<=t)pend.push(agenda[idx++]);
    if(pend.length&&t>=prox){const r=R.chamar();prox=t+0.75;if(r?.ok){pend.shift();entraram++;ids.add(r.clienteId);}}
   }
   passo();
   const t2=FT.resumo().tempo;
   let disp=0;const bi=Math.min(20,Math.floor(t2/10));bins[bi].n++;bins[bi].cli+=K.ocupantesRef().length;
   vs.forEach((v,k)=>{const x=m[k];const d=Q.descansando(v.contratadoId);
    if(d&&!x.desc){x.visitas++;if(t2>=PAUSA_REF[0]&&t2<PAUSA_REF[1])x.jan.ini++;}x.desc=d;if(d)x.fora++;
    if(v.estamina<x.min)x.min=v.estamina;if(v.estamina===0&&v.atendimento)x.zeroTrab++;
    if(!v.atendimento&&!d&&S.aptoAtender(v))disp++;
    {const b=bins[bi];if(d)b.desc++;else if(v.atendimento)b.aten++;else if(ES.ativo(v)||Q.ativo(v))b.esp++;else b.livre++;}
    if(t2>=PAUSA_REF[0]&&t2<PAUSA_REF[1]){if(d)x.jan.desc++;else if(v.atendimento)x.jan.aten++;else if(ES.ativo(v)||(Q.ativo(v)&&!d))x.jan.esp++;}
   });
   if(t2<210){if(!disp){semDisp++;if(K.ocupantesRef().some(c=>['aguardando_atendimento','ultima_tentativa','aguardando_abordagem','procurando_vendedor'].includes(c.estadoCliente)))semDispCli++;}}
   if(t2>=PAUSA_REF[0]&&t2<PAUSA_REF[1]){cliJan+=K.ocupantesRef().length;cliJanN++;}
  }
  const fin=FT.finalizar();const neg=fin.resultados.negociacoes;const enc=fin.resultados.encerramentos;
  const idsNeg=new Set(neg.map(n=>n.clienteId));
  const semAtendFim=enc.filter(e=>!idsNeg.has(e.clienteId)).length;
  out.push({cenario:sc.cenario,clientes:sc.clientes,nv,semente:sc.semente,pausa:P,entraram,atendidos:neg.length,vendas:neg.filter(x=>x.sucesso).length,falhas:neg.filter(x=>!x.sucesso).length,
   semAtendFim,desistiram:Math.max(0,entraram-neg.length-semAtendFim),semDispS:+(semDisp*0.05).toFixed(1),semDispCliS:+(semDispCli*0.05).toFixed(1),
   bins:bins.map(b=>[b.esp,b.desc,b.aten,b.livre,b.n?+(b.cli/b.n).toFixed(1):0,b.n]),cliJan:cliJanN?+(cliJan/cliJanN).toFixed(1):0,
   vend:vs.map((v,k)=>({H:v.atributos.humor,visitas:m[k].visitas,completos:m[k].completos,foraS:+(m[k].fora*0.05).toFixed(1),min:m[k].min,estFinal:v.estamina,humorFinal:Math.round(v.humorBase),zeroTrabS:+(m[k].zeroTrab*0.05).toFixed(1),iniZero:m[k].iniZero,janEsp:+(m[k].jan.esp*0.05).toFixed(1),janDesc:+(m[k].jan.desc*0.05).toFixed(1),janAten:+(m[k].jan.aten*0.05).toFixed(1),janIni:m[k].jan.ini}))});
  frames(300);
 }
 return out;
}
