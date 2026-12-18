// QA4 3.11/D-646: ajudantes no jogo REAL (amostra2/3d.html, sem ?debug). Define window.__q4. Não altera código de produção.
(async () => {
 const {funcLoja:F,cenaLoja,cam,renderer,lojaConstruida,scene}=__amostra2_3d;
 const C=__construcaoRef;
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const renderOriginal=renderer.render;
 const ck=(v,m)=>{if(!v)throw Error(m);};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const grupoDe=pav=>cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'];
 const baseY=pav=>pav==='superior'?4:0;
 const dim=(w,h,rot)=>(rot===90||rot===270)?{w:h,h:w}:{w,h};
 const q={};
 q.render=on=>{renderer.render=on?renderOriginal:(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};};
 q.foto=()=>{q.render(true);passo();};
 // tiles planos vermelhos (0xe74c3c) visíveis na cena: pegada inválida + tiles de acesso tapados (D-357)
 q.vermelhos=()=>{let n=0;scene.traverse(o=>{if(o.isMesh&&o.geometry?.type==='PlaneGeometry'&&o.material?.color?.getHex?.()===0xe74c3c){let v=true;for(let a=o;a;a=a.parent)if(!a.visible){v=false;break;}if(v)n++;}});return n;};
 q.lista=()=>lojaConstruida.lista().map(o=>({id:o.objetoId,est:o.estruturaId,pav:o.pavimento,g:o.grade,rot:o.rotacaoGraus}));
 function posicionar(x,y,rot,pav,w,h){
  const d=dim(w,h,rot),g=grupoDe(pav);
  const p=g.localToWorld(new T.Vector3(x+d.w/2,baseY(pav),y+d.h/2)).project(cam);
  C.mover(p.x,p.y);
  return d;
 }
 function resumo(x,y,rot,pav,d){
  const ga=C.gradeAtual;
  return {ativo:C.ativo,grade:ga,gradeOk:!!ga&&ga.x===x&&ga.y===y&&ga.w===d.w&&ga.h===d.h,rot:C.rotacaoGraus,piso:C.pisoAtivoNome,valido:C.valido,motivo:C.motivoInvalido,vermelhos:q.vermelhos()};
 }
 // prévia (sem confirmar): inicia a construção pelo fluxo real, gira e posiciona
 q.previa=(produtoId,x,y,rot,pav)=>{
  if(C.ativo)C.cancelar();
  __definirZoom(pav==='superior'?0:2.35);__panCamera?.set?.(0,0,0);frames(50);
  const r=definicaoParaProduto(produtoId,'simples');ck(r.ok,'def '+produtoId);
  __iniciarConstrucao(r.def);
  ck(C.ativo&&C.pisoAtivoNome===pav,'piso ativo '+C.pisoAtivoNome+' esperado '+pav);
  posicionar(x,y,0,pav,r.def.w,r.def.h);
  for(let i=0;i<rot/90;i++)C.girar();
  ck(C.rotacaoGraus===rot,'rotação '+C.rotacaoGraus);
  const d=posicionar(x,y,rot,pav,r.def.w,r.def.h);
  frames(2);
  return resumo(x,y,rot,pav,d);
 };
 q.confirmar=()=>{const antes=lojaConstruida.lista().length;const ok=C.confirmar();frames(3);return {ok,antes,depois:lojaConstruida.lista().length,ativo:C.ativo,vermelhos:q.vermelhos()};};
 q.cancelar=()=>{C.cancelar();frames(2);return {ativo:C.ativo,vermelhos:q.vermelhos(),motivo:C.motivoInvalido};};
 q.construir=(p,x,y,rot,pav)=>{const r=q.previa(p,x,y,rot,pav);if(!r.gradeOk||!r.valido){const c=q.cancelar();return {...r,construiu:false};}const c=q.confirmar();return {...r,construiu:c.ok&&c.depois===c.antes+1,objetoId:lojaConstruida.lista().at(-1)?.objetoId};};
 // edição de um objeto existente por construcao.editar (o mesmo caminho de iniciarEdicao em 3d.html)
 q.editar=(objetoId,x,y,rot,pav)=>{
  if(C.ativo)C.cancelar();
  const entrada=__pisosRef[pav].objetos.find(o=>o.objetoId===objetoId);ck(entrada,'entrada '+objetoId);
  __definirZoom(pav==='superior'?0:2.35);frames(50);
  const reg=lojaConstruida.obter(objetoId);
  ck(C.editar(entrada,pav,entrada.def,reg?reg.rotacaoGraus:0),'iniciou edição');
  for(let i=0;(C.rotacaoGraus??0)!==rot&&i<4;i++)C.girar();
  ck(C.rotacaoGraus===rot,'rotação edição '+C.rotacaoGraus);
  const d=posicionar(x,y,rot,pav,entrada.def.w,entrada.def.h);frames(2);
  return resumo(x,y,rot,pav,d);
 };
 q.acessos=()=>__postosRef.lista().map(p=>({o:p.objetoId,n:p.acessos.length}));
 q.sem=ck;
 window.__q4=q;
 return 'ok';
})()
