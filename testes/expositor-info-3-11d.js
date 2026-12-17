// 3.11d — painel de informações do expositor (toque curto) e indicador de frente. Define window.__q. Não altera código de produção.
(async () => {
 const {funcLoja:F,cenaLoja,cam,renderer,lojaConstruida}=__amostra2_3d;
 const C=__construcaoRef,M=__comercioRef,EV=__estoqueVisualRef,E=__economiaRef,G=__ganchosCatalogo,MG=__modelosGLBRef;
 const bal=await import('/amostra2/dados/balanceamento-teste.js');
 const defs=await import('/amostra2/js3d/construcao-catalogo.js');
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

 api.construirDef=(produtoId,versao,rot=0)=>{ // fluxo real: iniciar, posicionar, girar, confirmar (sem cobrança)
  const r=defs.definicaoParaProduto(produtoId,versao,undefined,undefined,()=>true);ck(r.ok,'def '+produtoId+' '+versao+' '+r.motivo);
  for(let i=0;i<300&&__inspecao();i++)passo();
  __iniciarConstrucao(r.def);api.colocar(rot);const c=api.confirmar();ck(c.ok,'construir '+produtoId);
  for(let i=0;i<300&&__inspecao();i++)passo();
  return lojaConstruida.lista().at(-1).objetoId;
 };
 api.dirEsperada=rot=>FRENTE[rot];
 api.tvsInfo=id=>{const m=api.malha(id);const g=m.children.find(c=>c.name==='estoque-visual');return g?g.children.map(tv=>({glb:!!tv.userData.glb,modelo:tv.userData.modelo||null})):[];};
 api.frenteTV=id=>{
  const m=api.malha(id);const g=m.children.find(c=>c.name==='estoque-visual');const tv=g?.children[0];ck(tv,'sem TV');
  m.updateWorldMatrix(true,true);const o=new V3(),x=new V3(1,0,0);tv.getWorldPosition(o);x.transformDirection(tv.matrixWorld);
  let tela=null;tv.traverse(n=>{if(!tela&&(n.name==='screen_surface'||n.name.startsWith('Rebaixo_vidro')))tela=n;});
  const pt=tela?new V3().setFromMatrixPosition(tela.matrixWorld):null;const dTela=pt?pt.sub(o):null;
  return {dir:[x.x,x.z],tela:dTela?[dTela.x,dTela.z]:null};
 };
 api.localTV=id=>{const m=api.malha(id);const g=m.children.find(c=>c.name==='estoque-visual');return {grupoY:Number(g.position.y.toFixed(3)),altMalha:m.geometry.parameters.height,tv0:g.children[0].position.toArray().map(v=>Number(v.toFixed(3))),rotGrupo:g.rotation.y};};
 api.picking=async id=>{ // a caixa lógica fica invisível, mas continua sendo selecionada por toque (raio)
  const T=await import('/amostra2/js3d/vendor/three.module.min.js');const m=api.malha(id);m.updateWorldMatrix(true,false);
  const c=new T.Vector3();m.getWorldPosition(c);const n=c.clone().project(cam);const rc=new T.Raycaster();rc.setFromCamera({x:n.x,y:n.y},cam);
  return {visivel:m.material.visible,acertou:rc.intersectObject(m,false).length>0};};
 api.evFalso=async(estId,expostas,capacidade)=>{ // instância paralela só para ler as unidades das áreas/expositores (o comércio real ainda não cobre esses tipos)
  const mod=await import('/amostra2/js3d/estoque-visual-3d.js');const info=id=>bal.EXPOSITORES[id]||null;
  const reg=[__pisosRef.terreo,__pisosRef.superior].flatMap(p=>p.objetos).find(o=>o.def?.estruturaId===estId);ck(reg,'sem objeto '+estId);
  const fake={comercial:()=>true,painel:()=>({capacidade,expostas,produtoId:reg.def.origemCatalogo,raridade:reg.def.versao})};
  const antes=new Set(reg.mesh.children);const ev=mod.criarEstoqueVisual3D({pisos:__pisosRef,comercio:fake,modelos:MG,infoExpositor:info});ev.atualizar();
  for(const c of [...reg.mesh.children])if(!antes.has(c)&&['modelo-expositor','area-exposicao','faixa-versao'].includes(c.name))reg.mesh.remove(c);
  const u=ev.unidades(reg.objetoId);const g=reg.mesh.children.filter(c=>c.name==='unidades-expostas').at(-1);ev.atualizar();return {u,pecas:g?g.children.length:0};};
 api.modeloExpositor=id=>api.malha(id).getObjectByName('modelo-expositor')?.userData.modelo||null;
 api.indicadorFrente=id=>{const f=api.malha(id).getObjectByName('frente-tv');return f?f.visible:null;};
 api.exporTudo=()=>{ // reposição física completa (idempotente) e atualização visual
  M.sincronizarExpositores(lojaConstruida.lista().map(o=>({...o,produtoId:o.produtoId??o.origemCatalogo??null})));
  for(let i=0;i<400;i++){const t=M.proximaTarefa();if(!t)break;M.concluirReposicao(t);}
  EV.atualizar();
 };
 api.painel=id=>{const p=M.painel(id);return p&&{cap:p.capacidade,exp:p.expostas,rar:p.raridade};};
 api.evoluir=(id,nova)=>{lojaConstruida.definirVersao(id,nova);const e=[__pisosRef.terreo,__pisosRef.superior].flatMap(p=>p.objetos).find(o=>o.objetoId===id);e.def.versao=nova;M.sincronizarExpositores(lojaConstruida.lista().map(o=>({...o,produtoId:o.produtoId??o.origemCatalogo??null})));EV.atualizar();};
 api.tvsFalso=async(id,expostas,capacidade)=>{ // composição das TVs com um comércio simulado (a compatibilidade progressiva é do pacote ECON)
  const mod=await import('/amostra2/js3d/estoque-visual-3d.js');const m=api.malha(id);const reg=[__pisosRef.terreo,__pisosRef.superior].flatMap(p=>p.objetos).find(o=>o.objetoId===id);
  const fake={comercial:i=>i===id,painel:()=>({capacidade,expostas,produtoId:'televisor'})};
  const antes=new Set(m.children);const ev=mod.criarEstoqueVisual3D({pisos:__pisosRef,comercio:fake,modelos:MG,infoExpositor:i=>bal.EXPOSITORES[i]||null});ev.atualizar();
  for(const c of [...m.children])if(!antes.has(c)&&['modelo-expositor','area-exposicao','faixa-versao'].includes(c.name))m.remove(c); // só o grupo de TVs da instância simulada interessa
  const g=m.children.filter(c=>c.name==='estoque-visual').at(-1);return {n:ev.estagio(id),tvs:g.children.map(tv=>({glb:!!tv.userData.glb,modelo:tv.userData.modelo||null})),nivel:reg.def.versao};};
 api.fallback=()=>({falhas:Object.keys(MG.estado().falhas).length});
 api.ganchosReais={...G};
 api.restaurarGanchos=()=>Object.assign(G,api.ganchosReais);
 api.entrada=id=>[__pisosRef.terreo,__pisosRef.superior].flatMap(p=>p.objetos).find(o=>o.objetoId===id);
 api.editar=id=>{const e=api.entrada(id);ck(e,'entrada');for(let i=0;i<300&&__inspecao();i++)passo();const ok=__iniciarEdicao(e);ck(ok,'edição não iniciou');frames(3);return ok;};
 api.rect=sel=>{const e=document.querySelector(sel);if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,dentro:r.left>=-0.5&&r.top>=-0.5&&r.right<=innerWidth+0.5&&r.bottom<=innerHeight+0.5};};
 // pontos de tela sobre a caixa do objeto (centro e arredores), no pavimento do objeto
 api.pontos=id=>{const m=api.malha(id);m.updateWorldMatrix(true,false);cam.updateMatrixWorld();const r=renderer.domElement.getBoundingClientRect(),gp=m.geometry.parameters,out=[];
  for(const fy of [0,0.25,-0.25])for(const fx of [0,0.25,-0.25])for(const fz of [0,0.25,-0.25]){const p=new V3(fx*gp.width,fy*gp.height,fz*gp.depth).applyMatrix4(m.matrixWorld).project(cam);
   const x=r.left+(p.x+1)/2*r.width,y=r.top+(1-p.y)/2*r.height;if(x>2&&x<r.width-2&&y>2&&y<r.height-2)out.push([x,y]);}return out;};
 api.painelAberto=()=>{const e=__painelGestaoRef.estado();const t=e.pilha.at(-1);return {aberto:e.aberto,secao:t?.secaoId,tela:t?.tela,id:t?.params?.id,titulo:document.querySelector('#pgTitulo')?.textContent,texto:document.querySelector('#painelGestao .pg-corpo')?.innerText||''};};
 api.depositoEsperado=(produtos,raridade)=>{const ord=['simples','comum','premium'];let n=0;for(const c of M.estoqueFisico().categorias)if(produtos.includes(c.produtoId))for(const i of c.itens)if(ord.indexOf(i.raridade)<=ord.indexOf(raridade))n+=i.deposito;return n;};
 api.liberar=raridade=>{for(const m of M.propostaMes().marcas)for(const o of m.ofertas)if(o.raridade===raridade)M.desbloquear(o.ofertaId);};
 // indicador de frente: direção mundial (x,z) da ponta da seta e do +X do GLB (quando houver)
 api.indicador=id=>{const m=id?api.malha(id):C.malha;if(!m)return null;const g=m.getObjectByName('indicador-frente');if(!g)return {existe:false};
  m.updateWorldMatrix(true,true);const d=new V3(1,0,0).transformDirection(g.matrixWorld);const mod=m.getObjectByName('modelo-expositor');let dm=null;
  if(mod){const v=new V3(1,0,0).transformDirection(mod.matrixWorld);dm=[v.x,v.z];}
  let pai=false;for(let o=g;o;o=o.parent)if(o===cenaLoja.grupoSuperior)pai='superior';else if(o===cenaLoja.grupoTerreo)pai='terreo';
  const ev=EV.frenteMundo(m);return {existe:true,visivel:g.visible,dir:[d.x,d.z],dirGLB:dm,frenteMundo:ev,piso:pai,rot:m.rotation.y};};
 api.iniciarPrevia=(produtoId,versao)=>{const r=defs.definicaoParaProduto(produtoId,versao,undefined,undefined,()=>true);ck(r.ok,'def');for(let i=0;i<300&&__inspecao();i++)passo();__iniciarConstrucao(r.def);frames(2);};
api.versao=id=>lojaConstruida.obter(id).versao;
 api.girar=()=>{C.girar();frames(2);};
 api.dirTela=id=>{ // direção da seta projetada na tela (para conferir visualmente)
  const m=id?api.malha(id):C.malha;const g=m.getObjectByName('indicador-frente');m.updateWorldMatrix(true,true);cam.updateMatrixWorld();
  const a=new V3().setFromMatrixPosition(g.matrixWorld),b=a.clone().add(new V3(1,0,0).transformDirection(g.matrixWorld));a.project(cam);b.project(cam);return [b.x-a.x,b.y-a.y];};
 window.__q=api;
 return 'ok';
})()