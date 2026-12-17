// 3.11c — catálogo (Expositores), compra com/sem saldo, evolução visual imediata e GLB da prateleira de TV (no jogo real, sem ?debug).
// Define window.__q; o .py conduz toques reais e chama as verificações. Não altera código de produção.
(async () => {
 const {funcLoja:F,cenaLoja,cam,renderer,lojaConstruida}=__amostra2_3d;
 const C=__construcaoRef,M=__comercioRef,EV=__estoqueVisualRef,E=__economiaRef,G=__ganchosCatalogo,MG=__modelosGLBRef;
 const bal=await import('/amostra2/dados/balanceamento-teste.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 const V3=cam.position.constructor;
 const grupo=pav=>cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'];
 const caminhavel=(x,y)=>F.andavelEstatico('terreo',x,y)&&!F.emAreaProibida('terreo',x,y);
 const piso=__amostra2_3d.dados.terreo.piso;
 const ocupadosNovos=[];
 const livre=(x,y,w,h,m=1)=>{for(let i=x-m;i<x+w+m;i++)for(let j=y-m;j<y+h+m;j++)if(!caminhavel(i,j))return false;
  return !ocupadosNovos.some(o=>x-m-1<o.x+o.w&&x+w+m+1>o.x&&y-m-1<o.y+o.h&&y+h+m+1>o.y);};
 const achar=(w,h,saltar=0)=>{ // candidatos ordenados pela distância ao centro da vista (precisam estar na tela no zoom do teste)
  const cx=piso.x+piso.w/2,cy=piso.y+piso.h/2,c=[];
  for(let y=piso.y+2;y<piso.y+piso.h-h-2;y++)for(let x=piso.x+2;x<piso.x+piso.w-w-2;x++)if(livre(x,y,w,h))c.push({x,y,w,h,d:Math.hypot(x+w/2-cx,y+h/2-cy)});
  c.sort((a,b)=>a.d-b.d);const g=grupo('terreo');
  for(const k of c.slice(saltar)){const p=g.localToWorld(new V3(k.x+w/2,0,k.y+h/2)).project(cam);if(Math.abs(p.x)<0.9&&p.y>-0.6&&p.y<0.85)return k;}
  return null;};
 const FRENTE={0:[1,0],90:[0,-1],180:[-1,0],270:[0,1]};
 let seq=0;
 const api={bal};
 api.frames=frames;
 api.zoomObra=()=>{__definirZoom(2.35);frames(45);};
 api.cobranca=(livreTudo=false)=>{
  G.podeConstruirRaridade=(e,r)=>livreTudo||r==='simples';
  G.aoComprar=({estruturaId,versao})=>{const c=bal.EXPOSITORES[estruturaId].custoCentavos[versao];const r=E.registrar({id:'teste-compra-'+(++seq),origem:'construcao-expositor',centavos:c,tipo:'despesa'});return r.ok?{ok:true}:{ok:false,motivo:'Saldo insuficiente'};};
  G.aoEvoluir=(id,nova)=>{const reg=lojaConstruida.obter(id),a=bal.EXPOSITORES[reg.estruturaId].custoCentavos;const c=a[nova];const r=E.registrar({id:'teste-evol-'+(++seq),origem:'evolucao-expositor',centavos:c,tipo:'despesa'});return r.ok?{ok:true}:{ok:false,motivo:'Saldo insuficiente'};};
 };
 api.saldo=()=>E.saldo();
 api.creditar=c=>{ck(E.registrar({id:'teste-credito-'+(++seq),origem:'teste',centavos:c,tipo:'entrada'}).ok,'creditar');return E.saldo();};
 api.drenar=(restante)=>{const s=E.saldo()-restante;if(s>0)ck(E.registrar({id:'teste-dreno-'+(++seq),origem:'teste',centavos:s,tipo:'despesa'}).ok,'drenar');return E.saldo();};
 api.estado=()=>({ativa:C.ativo,objetos:lojaConstruida.lista().length,saldo:E.saldo()});
 api.colocar=(rot=0)=>{ // posiciona a prévia ativa num lugar livre e (opcionalmente) gira
  ck(C.ativo,'sem construção ativa');
  const gp=C.malha.geometry.parameters,w0=gp.width,h0=gp.depth;
  C.mover(0,0.1); // como no uso real: posiciona e só então gira
  for(let i=0;i<rot/90;i++)C.girar();
  const w=(rot===90||rot===270)?h0:w0,h=(rot===90||rot===270)?w0:h0;
  const pos=achar(w,h);ck(pos,'sem lugar livre '+w+'x'+h+' rot '+rot);
  const g=grupo('terreo');
  const p=g.localToWorld(new V3(pos.x+w/2,0,pos.y+h/2)).project(cam);C.mover(p.x,p.y);
  const ga=C.gradeAtual;ck(ga&&ga.x===pos.x&&ga.y===pos.y,'grade '+JSON.stringify(ga)+' esperado '+JSON.stringify(pos));
  ck(C.valido,'prévia inválida em '+JSON.stringify(pos));
  api.ultima=pos;return pos;
 };
 api.previaVestida=()=>{const m=C.malha;return {modelo:m?.getObjectByName('modelo-expositor')?.userData.modelo||null,caixaVisivel:m?.material.visible};};
 api.confirmar=()=>{const antes=lojaConstruida.lista().length,s0=E.saldo();const ok=C.confirmar();frames(2);return {ok,novos:lojaConstruida.lista().length-antes,gasto:s0-E.saldo(),aviso:document.querySelector('#aviso')?.textContent||''};};
 api.cancelar=()=>{C.cancelar();frames(1);};
 api.ultimoObjeto=()=>lojaConstruida.lista().at(-1);
 api.malha=id=>[__pisosRef.terreo,__pisosRef.superior].flatMap(p=>p.objetos).find(o=>o.objetoId===id)?.mesh;
 api.visual=id=>{const m=api.malha(id);if(!m)return null;return {modelo:m.getObjectByName('modelo-expositor')?.userData.modelo||null,caixaVisivel:m.material.visible,faixa:!!m.getObjectByName('faixa-versao'),area:!!m.getObjectByName('area-exposicao'),unidades:EV.unidades(id)};};
 api.expor=()=>{ // contratos + dia + reposição física completa dos expositores
  for(const m of M.propostaMes().marcas)for(const o of m.ofertas)if(o.raridade==='simples')M.desbloquear(o.ofertaId);
  const conf=M.confirmarMes(M.propostaMes().marcas.filter(m=>m.planos.some(p=>p.raridade==='simples'&&!p.bloqueado)).map(m=>({marcaId:m.marcaId,raridade:'simples'})));ck(conf.ok,'contratos');
  M.sincronizarExpositores(lojaConstruida.lista().map(o=>({...o,produtoId:o.produtoId??o.origemCatalogo??null})));
  ck(M.abrirDia().ok,'abrir dia');
  for(let i=0;i<200;i++){const t=M.proximaTarefa();if(!t)break;M.concluirReposicao(t);}
  EV.atualizar();
 };
 api.tvs=id=>{const m=api.malha(id);const g=m?.children.find(c=>c.name==='estoque-visual');return g?g.children.map(tv=>({glb:!!tv.userData.glb,modelo:tv.userData.modelo||null})):[];};
 api.frenteTV=id=>{ // direção mundial (x,z) do +X local da 1ª TV GLB e posição da tela em relação ao corpo
  const m=api.malha(id);const g=m.children.find(c=>c.name==='estoque-visual');const tv=g?.children[0];ck(tv,'sem TV');
  m.updateWorldMatrix(true,true);const o=new V3(),x=new V3(1,0,0);tv.getWorldPosition(o);x.transformDirection(tv.matrixWorld);
  let tela=null;tv.traverse(n=>{if(n.name==='screen_surface'||n.name.startsWith('Rebaixo_vidro'))tela=tela||n;});
  const pt=tela?new V3().setFromMatrixPosition(tela.matrixWorld):null;const dTela=pt?pt.sub(o):null;
  return {dir:[x.x,x.z],tela:dTela?[dTela.x,dTela.z]:null,rot:m.rotation.y};
 };
 api.dirEsperada=rot=>FRENTE[rot];
 api.centroMundo=id=>{const m=api.malha(id);m.updateWorldMatrix(true,false);const v=new V3();m.getWorldPosition(v);return [v.x,v.z];};
 api.editar=id=>{const e=[__pisosRef.terreo,__pisosRef.superior].flatMap(p=>p.objetos).find(o=>o.objetoId===id);ck(e,'entrada');for(let i=0;i<300&&__inspecao();i++)passo();const ok=__iniciarEdicao(e);ck(ok,'edição não iniciou (inspeção '+JSON.stringify(__inspecao())+')');frames(3);return ok;};
 api.barraEdicao=()=>{const b=document.querySelector('#barraEdicao');const ev=b.querySelector('.ed-evoluir'),pr=b.querySelector('.ed-produtos');return {oculta:b.hidden,evoluir:ev.hidden?null:ev.innerText.replace(/\s+/g,' '),evoluirDesab:ev.disabled,produtos:!pr.hidden};};
 api.produtosPermitidos=id=>lojaConstruida.obter(id).produtosPermitidos;
 api.espiarProdutos=()=>{G.__chamadas=[];G.definirProdutosExpositor=(id,ids)=>{G.__chamadas.push([id,[...ids]]);return {ok:true};};G.produtosExpositor=null;};
 api.chamadasProdutos=()=>G.__chamadas;
 api.modalProdutos=()=>{const m=document.querySelector('#modalProdutos');return {aberto:!m.hidden,itens:[...m.querySelectorAll('.mp-item')].map(l=>[l.innerText.trim(),l.querySelector('input').checked]),erro:m.querySelector('.mp-erro').hidden?'':m.querySelector('.mp-erro').textContent};};
 api.versao=id=>lojaConstruida.obter(id).versao;
 api.idsPrateleira=()=>lojaConstruida.lista().filter(o=>o.estruturaId==='setor_tv').map(o=>o.objetoId);
 api.rect=(sel)=>{const e=document.querySelector(sel);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,dentro:r.left>=-0.5&&r.top>=-0.5&&r.right<=innerWidth+0.5&&r.bottom<=innerHeight+0.5};};
 window.__q=api;
 return 'ok';
})()
