// QA4 (3.11, derivado do QA2 3.10): D-357 passa a BLOQUEAR a prateleira com a frente contra a parede; Estoque/toque na sala abrem o painel de Gestão.
// QA2 (rodada de correções 3.10): rotação/frente das prateleiras de TV e painel do estoque físico, no jogo real (amostra2/3d.html?debug).
// Define window.__qa com fases chamadas pelo .py (que tira as capturas entre as fases). Não altera código de produção.
(() => {
 const {funcLoja:F,cenaLoja,cam,renderer,lojaConstruida}=__amostra2_3d;
 const C=__construcaoRef,K=__clientesRef,FT=__fluxoTesteRef,M=__comercioRef,RP=__reposicaoRef,MU=__marcasUIRef,EV=__estoqueVisualRef,EU=__estoqueUIRef,P=__postosRef,R=__rotinaCliRef;
 const renderOriginal=renderer.render;
 const ck=(v,m)=>{if(!v)throw Error(m);};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 const FRENTE={0:[1,0],90:[0,-1],180:[-1,0],270:[0,1]}; // [dx, dy da grade]
 const S={obj:{},T:null,Vec:null,dirs:{},verificadas:new Set(),clientesPorPosto:new Map(),reposPorPosto:new Map()};
 const grupoDe=pav=>cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'];
 const pegada=(r)=>(r===90||r===270)?{w:2,h:1}:{w:1,h:2};
 const caminhavel=(x,y)=>F.andavelEstatico('terreo',x,y)&&!F.emAreaProibida('terreo',x,y);
 const piso=()=>__amostra2_3d.dados.terreo.piso;
 const chave=(x,y)=>x+','+y;

 function neutralizar(){renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};}
 neutralizar();

 // constrói uma TV simples em (x,y) com a rotação pedida usando o fluxo real (iniciar, girar, mover, confirmar)
 function tentarConstruir(x,y,rot){
  __definirZoom(2.35);frames(45);
  const {def}=S.defs.definicaoParaProduto('televisor','simples');
  __iniciarConstrucao(def);
  const g=grupoDe('terreo');
  const p0=g.localToWorld(new S.T.Vector3(x+0.5,0,y+1)).project(cam);C.mover(p0.x,p0.y); // como no uso real: posiciona e só então gira
  for(let i=0;i<rot/90;i++)C.girar();
  if(C.rotacaoGraus!==rot){C.cancelar();return {ok:false,motivo:'rotacao '+C.rotacaoGraus};}
  const {w,h}=pegada(rot);
  const p=g.localToWorld(new S.T.Vector3(x+w/2,0,y+h/2)).project(cam);
  C.mover(p.x,p.y);
  const ga=C.gradeAtual;
  if(!ga||ga.x!==x||ga.y!==y||ga.w!==w||ga.h!==h){C.cancelar();return {ok:false,motivo:'grade '+JSON.stringify(ga)};}
  // a prévia já mostra a frente (marcador) antes de confirmar
  const previa=C.malha&&C.malha.getObjectByName('frente-tv')?true:false;
  if(!C.valido){C.cancelar();return {ok:false,motivo:'invalido'};}
  const antes=new Set(lojaConstruida.lista().map(o=>o.objetoId));
  if(!C.confirmar()){C.cancelar();return {ok:false,motivo:'confirmar'};}
  frames(3);
  const novo=lojaConstruida.lista().find(o=>!antes.has(o.objetoId));
  return {ok:!!novo,objetoId:novo?.objetoId,previa};
 }
 function livreRet(x,y,w,h,m=1){for(let i=x-m;i<x+w+m;i++)for(let j=y-m;j<y+h+m;j++)if(!caminhavel(i,j))return false;return true;}
 const estaOcupado=(ocup,x,y,w,h,m)=>ocup.some(o=>x-m<o.x+o.w&&x+w+m>o.x&&y-m<o.y+o.h&&y+h+m>o.y);

 function malhaDe(objetoId){return __pisosRef.terreo.objetos.find(o=>o.objetoId===objetoId)?.mesh;}
 // vetor (dx,dy) da grade → mundo local do grupo do térreo
 function dirEmGrupo(obj,vLocal){
  const g=grupoDe('terreo');obj.updateWorldMatrix(true,false);
  const a=g.worldToLocal(obj.localToWorld(new S.T.Vector3(0,0,0))),b=g.worldToLocal(obj.localToWorld(vLocal.clone()));
  return b.sub(a).normalize();
 }
 function verificarGeometria(objetoId,rot){
  const mesh=malhaDe(objetoId);ck(mesh,'malha '+objetoId);
  const [dx,dy]=FRENTE[rot];
  const frente=mesh.getObjectByName('frente-tv');ck(frente,'indicador de frente existe '+objetoId);
  const g=grupoDe('terreo');
  const c=g.worldToLocal(mesh.getWorldPosition(new S.T.Vector3()));
  const painel=frente.children[0];
  const pp=g.worldToLocal(painel.getWorldPosition(new S.T.Vector3()));
  const v=pp.clone().sub(c);v.y=0;
  ck(v.length()>0.4&&Math.abs(v.x/v.length()-dx)<0.05&&Math.abs(v.z/v.length()-dy)<0.05,'painel de frente da rot '+rot+' aponta para ('+dx+','+dy+'): '+JSON.stringify([v.x,v.z]));
  const tvs=[];mesh.traverse(o=>{if(o.userData&&o.userData.slot!==undefined&&o.parent&&o.parent.parent===mesh)tvs.push(o);});
  for(const tv of tvs){
   const glb=!!tv.userData.glb; // [3.11c] TV do kit GLB: frente = +X local do modelo e a TV fica dentro da caixa lógica; placeholder: tela = +z local, fora da face
   const n=dirEmGrupo(tv,glb?new S.T.Vector3(1,0,0):new S.T.Vector3(0,0,1)); // normal da tela
   ck(Math.abs(n.x-dx)<0.05&&Math.abs(n.z-dy)<0.05,'tela da TV na rot '+rot+' voltada para a frente ('+dx+','+dy+') mas é '+JSON.stringify([n.x,n.z]));
   const p=g.worldToLocal(tv.getWorldPosition(new S.T.Vector3())).sub(c);
   ck(glb?p.x*dx+p.z*dy>0:p.x*dx+p.z*dy>=0.5,'TV fora da face (não dentro do móvel) rot '+rot+': proj='+(p.x*dx+p.z*dy));
  }
  return tvs.length;
 }
 function verificarTodas(){
  let n=0;
  for(const [rot,id] of Object.entries(S.porRot||{})){const t=verificarGeometria(id,Number(rot));if(t>0){S.verificadas.add(rot);n+=t;}}
  if(S.bom){const t=verificarGeometria(S.bom.objetoId,0);if(t>0)S.verificadas.add('bom');}
  return n;
 }

 const api={};
 // ---------- fase 1: construção nas 4 rotações, parede e acessos ----------
 api.fase1=async()=>{
  S.T=await import('./js3d/vendor/three.module.min.js');
  S.defs=await import('./js3d/construcao-catalogo.js');
  S.cartas=(await import('./dados/cartas-funcionarios.js')).CARTAS_EXEMPLO;
  const pv=piso();
  const ocup=[];const ret={};
  // 4 rotações no interior, afastadas, frente + margem livre
  const alvo=[0,90,180,270];S.porRot={};S.posRot={};
  let tentativas=0;
  for(const rot of alvo){
   const {w,h}=pegada(rot);let feito=false;
   for(let y=pv.y+3;y<pv.y+pv.h-3&&!feito;y+=1)for(let x=pv.x+3;x<pv.x+pv.w-3&&!feito;x+=1){
    if(!livreRet(x,y,w,h,2)||estaOcupado(ocup,x,y,w,h,3))continue;
    tentativas++;const r=tentarConstruir(x,y,rot);
    if(r.ok){S.porRot[rot]=r.objetoId;S.posRot[rot]={x,y,w,h};ocup.push({x,y,w,h});feito=true;ck(r.previa,'prévia de construção mostra a frente (rot '+rot+')');}
   }
   ck(feito,'construiu TV na rotação '+rot);
  }
  ret.tentativas=tentativas;
  frames(5);
  // registro e malha
  const reg=Object.fromEntries(lojaConstruida.lista().map(o=>[o.objetoId,o]));
  for(const rot of alvo){
   const o=reg[S.porRot[rot]];ck(o.rotacaoGraus===rot,'rotacaoGraus registrada '+rot+' = '+o.rotacaoGraus);
   const gr=o.grade,pg=pegada(rot);ck(gr.w===pg.w&&gr.h===pg.h,'pegada gira junto na rot '+rot);
   const m=malhaDe(o.objetoId);ck(Math.round(m.rotation.y*180/Math.PI+360)%360===rot,'mesh.rotation.y = '+rot);
   verificarGeometria(o.objetoId,rot);
  }
  // 4 frentes distintas; 0/180 e 90/270 opostas
  const dirs=Object.fromEntries(alvo.map(r=>[r,FRENTE[r].join(',')]));
  ck(new Set(Object.values(dirs)).size===4,'4 frentes distintas');
  ck(FRENTE[0][0]===-FRENTE[180][0]&&FRENTE[90][1]===-FRENTE[270][1],'frentes opostas');
  // acessos só pela frente (2 tiles, adjacentes à face longa da frente)
  for(const rot of alvo){
   const o=reg[S.porRot[rot]],p=P.obter('posto-'+o.objetoId)||P.lista().find(q=>q.objetoId===o.objetoId);ck(p,'posto da TV rot '+rot);
   const gr=o.grade,[dx,dy]=FRENTE[rot];
   ck(p.acessos.length===2,'2 acessos rot '+rot+': '+JSON.stringify(p.acessos));
   for(const t of p.acessos){
    const naFrente=dx?(t.x===(dx>0?gr.x+gr.w:gr.x-1)&&t.y>=gr.y&&t.y<gr.y+gr.h):(t.y===(dy>0?gr.y+gr.h:gr.y-1)&&t.x>=gr.x&&t.x<gr.x+gr.w);
    ck(naFrente,'acesso fora da frente rot '+rot+' '+JSON.stringify(t));
   }
  }
  ret.rotacoes=Object.fromEntries(alvo.map(r=>[r,{pos:S.posRot[r],frente:FRENTE[r]}]));
  // parede: bom = frente livre (rot 0, parede atrás, x-1 não caminhável); ruim = frente contra a parede (rot 180)
  const candidatas=[];
  for(let y=pv.y;y<pv.y+pv.h-1;y++)for(let x=pv.x;x<pv.x+pv.w-3;x++){
   const ok0=caminhavel(x,y)&&caminhavel(x,y+1)&&!caminhavel(x-1,y)&&!caminhavel(x-1,y+1)&&caminhavel(x+1,y)&&caminhavel(x+1,y+1)&&caminhavel(x+2,y)&&caminhavel(x+2,y+1)&&caminhavel(x+1,y-1)&&caminhavel(x+1,y+2);
   if(ok0&&!estaOcupado(ocup,x,y,1,2,2))candidatas.push({x,y});
  }
  ck(candidatas.length>=2,'planta tem pontos encostados na parede esquerda: '+candidatas.length);
  ret.candidatasParede=candidatas.length;
  // bom: rotação 0 (frente leste livre, costas para a parede)
  for(const c of candidatas){const r=tentarConstruir(c.x,c.y,0);if(r.ok){S.bom={...c,objetoId:r.objetoId};ocup.push({x:c.x,y:c.y,w:1,h:2});break;}}
  ck(S.bom,'construiu prateleira encostada na parede com a frente livre');
  // ruim: rotação 180 (frente oeste contra a parede) em outro ponto
  // [3.11 D-357] agora é BLOQUEADO: nenhuma tentativa com a frente contra a parede pode construir
  let tentRuim=0;
  for(const c of candidatas){if(estaOcupado(ocup,c.x,c.y,1,2,2))continue;tentRuim++;const r=tentarConstruir(c.x,c.y,180);ck(!r.ok&&r.motivo==='invalido','D-357: frente contra a parede deve ser bloqueada '+JSON.stringify(r));}
  ck(tentRuim>=1,'houve tentativas com a frente contra a parede');ret.tentativasRuim=tentRuim;ck(!C.ativo,'construção cancelada');
  frames(5);
  const pb=P.lista().find(q=>q.objetoId===S.bom.objetoId);
  ck(pb&&pb.acessos.length===2,'encostada, frente livre: 2 acessos '+JSON.stringify(pb&&pb.acessos));
  ck(pb.acessos.every(t=>t.x===S.bom.x+1),'acessos do bom pela frente leste');
  ret.bom=S.bom;ret.ruim=null;
  S.todas=[...Object.values(S.porRot),S.bom.objetoId];
  ck(M.resumo().expositores.length===5,'5 prateleiras de TV registradas: '+M.resumo().expositores.length);
  return ret;
 };

 // ---------- fase 2: painel do estoque vazio, contratos, turno ----------
 const vendedores=()=>S.cartas.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}));
 api.preparar=()=>{
  F.sincronizar({equipe:[1,2,3],contratados:vendedores()});
  R.definirAutomatico(false);
  // estoque físico antes de qualquer contrato: vazio, painel abre sem erro
  EU.abrir();frames(2);
  const txt=document.querySelector('#estoque-fisico3d').innerText;
  const vazio=/Depósito vazio/.test(txt);
  EU.fechar();
  for(const m of M.propostaMes().marcas)for(const o of m.ofertas)if(o.raridade==='simples')ck(M.desbloquear(o.ofertaId).ok,'desbloquear');
  const conf=M.confirmarMes(M.propostaMes().marcas.map(m=>({marcaId:m.marcaId,raridade:'simples'})));
  ck(conf.ok,'contratos confirmados');
  return {vazio,txtAntes:txt.slice(0,120)};
 };
 api.iniciarTurno=(total=20,semente=7)=>{FT.iniciar({total,modo:'ondas',semente});ck(M.diaAberto(),'dia aberto');frames(3);return M.estoqueFisico().totalUnidades;};
 api.rodarTurno=(maxPassos=20000)=>{
  __expedienteRef.autoAtivo=false; // [3.13] este teste confere o estado 'pronto_finalizar' (o jogo fecha o dia sozinho)
  let passos=0,maxClientesBom=0,semAcessoEscolhido=0;
  for(;passos<maxPassos&&FT.resumo().estado!=='pronto_finalizar';passos++){
   passo();
   if(passos%5===0){
    const r=M.resumo();
    for(const o of r.ofertas){ck(o.geral>=0&&o.expostas>=0&&o.reservadas<=o.expostas,'saldos coerentes');}
    for(const e of r.expositores)ck(e.expostas<=e.capacidade,'exposição ≤ capacidade');
    for(const c of K.ocupantesRef()){const id=c.rotina&&c.rotina.postoId;if(id){S.clientesPorPosto.set(id,(S.clientesPorPosto.get(id)||0)+1);}}
    for(const e of r.expositores)if(e.expostas>0)S.reposPorPosto.set(e.id,Math.max(S.reposPorPosto.get(e.id)||0,e.expostas));
    if(passos%200===0)verificarTodas();
   }
  }
  ck(FT.resumo().estado==='pronto_finalizar','turno terminou (passos '+passos+') '+JSON.stringify((({estado,tempo,clientesRestantes,adiados,faseTurno})=>({estado,tempo,clientesRestantes,adiados,faseTurno}))(FT.resumo())));
  const tvs=verificarTodas();
  return {passos,tvsVerificadas:tvs,rotsVerificadas:[...S.verificadas],clientesPorPosto:Object.fromEntries(S.clientesPorPosto),expostoMax:Object.fromEntries(S.reposPorPosto)};
 };
 api.avaliarTurno=()=>{
  const bom='posto-'+S.bom.objetoId;
  const cb=[...S.clientesPorPosto].filter(([k])=>k===bom||k.includes(S.bom.objetoId)).reduce((s,[,v])=>s+v,0);
  return {cb,cr:0,expB:S.reposPorPosto.get(S.bom.objetoId)||0,expR:0,chavesPosto:[...S.clientesPorPosto.keys()],chavesExp:[...S.reposPorPosto.keys()]};
 };
 api.finalizarTurno=()=>{
  const fin=FT.finalizar();frames(5);
  ck(!M.diaAberto(),'dia fechado');
  const rel=M.relatorios().at(-1);ck(rel,'relatório do dia');
  const pags=fin.resultados.pagamentos.filter(p=>!p.teste);
  ck(rel.quantidadeVendida===pags.length,'vendas = pagamentos '+rel.quantidadeVendida+'/'+pags.length);
  try{MU.fechar();}catch(e){}
  return {vendidas:rel.quantidadeVendida,pagamentos:pags.length,faturamento:rel.faturamentoCentavos,negociacoes:fin.resultados.negociacoes.length};
 };

 // ---------- fase 3: painel do estoque ----------
 const lerPainel=()=>{
  const raiz=document.querySelector('#estoque-fisico3d');
  const cats=[...raiz.querySelectorAll('.ef-cat')].map(sec=>({nome:sec.querySelector('h3 span').textContent.trim(),total:Number(sec.querySelector('h3 b').textContent.replace(/\D/g,'')||0),
   marcas:[...sec.querySelectorAll('.ef-marca')].map(m=>({marca:m.querySelector('h4').textContent.trim(),linhas:[...m.querySelectorAll('li')].map(li=>({rar:li.dataset.rar,q:Number(li.querySelector('.ef-qtd').textContent.replace(/\D/g,''))}))}))}));
  return {raiz,cats,texto:raiz.innerText};
 };
 function conferirPainel(){
  const ef=M.estoqueFisico(),res=M.resumo();
  const {cats,texto,raiz}=lerPainel();
  ck(!raiz.hidden&&EU.aberto(),'painel aberto');
  ck(/Estoque físico/.test(texto)&&/TESTE/.test(texto),'título e aviso TESTE');
  ck(ef.categorias.length===cats.length&&ef.categorias.length>=1,'categorias do painel = estoqueFisico()');
  let soma=0;
  for(const c of ef.categorias){
   const pc=cats.find(x=>x.nome===c.nome);ck(pc,'categoria '+c.nome);ck(pc.total===c.totalUnidades,'total da categoria '+pc.total+'/'+c.totalUnidades);
   for(const it of c.itens){
    const pm=pc.marcas.find(m=>m.marca===it.nomeMarca);ck(pm,'marca '+it.nomeMarca);
    const li=pm.linhas.find(l=>l.rar===it.raridade);ck(li,'raridade '+it.raridade);
    ck(li.q===it.quantidade,'quantidade painel '+li.q+' = estoqueFisico '+it.quantidade+' ('+it.nomeMarca+'/'+it.raridade+')');
    const of=res.ofertas.find(o=>o.id===it.ofertaId||o.ofertaId===it.ofertaId||(o.marcaId===it.marcaId&&o.raridade===it.raridade&&o.produtoId===c.produtoId));
    ck(of&&of.geral===it.quantidade,'quantidade = resumo().ofertas[*].geral '+(of&&of.geral)+'/'+it.quantidade);
    soma+=it.quantidade;
   }
  }
  ck(soma===ef.totalUnidades,'soma = totalUnidades');
  // só as ofertas desbloqueadas aparecem
  const desb=res.ofertas.filter(o=>o.desbloqueada).length;
  ck(ef.categorias.reduce((s,c)=>s+c.itens.length,0)===desb,'itens = ofertas desbloqueadas');
  // separado do MARCAS: painéis distintos e MARCAS fechado
  ck(!MU.aberto(),'MARCAS fechado quando o estoque está aberto');
  ck(!document.querySelector('#marcas3d')||document.querySelector('#marcas3d').hidden||!raiz.contains(document.querySelector('#marcas3d')),'painel separado do MARCAS');
  const rr=raiz.querySelector('[role=dialog]').getBoundingClientRect();
  ck(rr.left>=-1&&rr.right<=innerWidth+1&&rr.top>=-1&&rr.bottom<=innerHeight+1,'painel dentro da tela '+JSON.stringify([rr.left,rr.top,rr.right,rr.bottom]));
  return {total:ef.totalUnidades,texto,linhas:ef.categorias.reduce((s,c)=>s+c.itens.length,0)};
 }
 function textoMarcas(){
  MU.abrir&&MU.abrir();frames(2);
  const d=[...document.querySelectorAll('[role=dialog]')].find(x=>x.offsetParent!==null&&!x.closest('#estoque-fisico3d'));
  const t=d?d.innerText:'';MU.fechar();return t;
 }
 api.painelBotao=()=>{
  const b=document.querySelector('[data-b="estoque"]');ck(b,'botão Estoque');ck(!b.classList.contains('off')&&!b.hasAttribute('aria-disabled'),'botão Estoque habilitado');
  ck(!EU.aberto()&&!__painelGestaoRef.aberto(),'painéis começam fechados');
  b.click();frames(2);
  // [3.13] o botão Gestão abre a home (Funcionários/Estoque/Relatórios); o Estoque é aberto pelo card; o painel antigo (técnico) NÃO abre
  ck(__painelGestaoRef.aberto()&&__painelGestaoRef.estado().pilha[0]?.secaoId==='estoque','botão Estoque abre a Gestão em Estoque (modo debug)');
  ck(!EU.aberto(),'painel antigo "Estoque físico" não abre pelo botão');
  const txtG=document.querySelector('#painelGestao').innerText;ck(!/TESTE/.test(txtG)&&!/Estoque físico/.test(txtG),'painel de jogador sem TESTE nem título técnico');
  ck(!MU.aberto(),'MARCAS (técnico) fechado');
  b.click();frames(2);ck(!__painelGestaoRef.aberto(),'botão Estoque fecha o painel de Gestão');
  const tot=M.estoqueFisico().totalUnidades;__painelGestaoRef.abrir('estoque');frames(2);
  const tx=document.querySelector('#painelGestao .pg-corpo').innerText;ck(tx.includes(tot+' unidades'),'Estoque da Gestão mostra o total real do comércio '+tot+': '+tx.slice(0,120));
  __painelGestaoRef.fechar();frames(2);
  return {total:tot,gestaoEstoque:true,txt:txtG.slice(0,60)};
 };
 api.abrirPainel=()=>{EU.abrir();frames(2);return conferirPainel().total;};
 api.fecharPainel=()=>{EU.fechar();__painelGestaoRef.fechar();frames(2);};
 api.rolagem=()=>{const c=document.querySelector('#estoque-fisico3d .ef-corpo');return {sh:c.scrollHeight,ch:c.clientHeight,ov:getComputedStyle(c).overflowY};};

 // toque na sala do estoque (pavimento superior): o .py dá toques reais (touchscreen) nos pontos devolvidos aqui
 const pontoTela=(g,x,y,z)=>{const rect=renderer.domElement.getBoundingClientRect();const p=g.localToWorld(new S.T.Vector3(x,y,z)).project(cam);return {cx:rect.left+(p.x+1)/2*rect.width,cy:rect.top+(1-p.y)/2*rect.height,w:rect.width,h:rect.height};};
 api.pontosSala=()=>{
  __definirZoom(0);frames(60);cam.updateMatrixWorld();
  const a=__amostra2_3d.dados.superior.estoque,g=grupoDe('superior');ck(g.visible,'pavimento superior visível');
  const r=[];
  for(const fx of [0.5,0.3,0.7])for(const fz of [0.5,0.3,0.7])for(const hy of [4,4.5,5.5]){const q=pontoTela(g,a.x+a.w*fx,hy,a.y+a.h*fz);if(q.cx>0&&q.cx<q.w&&q.cy>0&&q.cy<q.h&&document.elementFromPoint(q.cx,q.cy)?.tagName==='CANVAS')r.push([q.cx,q.cy]);}
  return r;
 };
 api.pontoFora=()=>{
  const a=__amostra2_3d.dados.superior,g=grupoDe('superior');
  const q=pontoTela(g,a.piso.x+a.piso.w-3,4,a.piso.y+a.piso.h-3);return [q.cx,q.cy];
 };
 api.aberto=()=>__painelGestaoRef.aberto()&&__painelGestaoRef.estado().pilha[0]?.secaoId==='estoque'&&!EU.aberto();
 api.conferirAberto=()=>{ck(__painelGestaoRef.estado().pilha[0]?.secaoId==='estoque','Gestão na seção Estoque');return __painelGestaoRef.estado().pilha.length;};
 // câmera para as capturas
 api.camTerreoNaParede=()=>{
  __definirZoom(2.35);frames(30);
  const pv=piso(),base=__amostra2_3d.dados.terreo.piso;
  const cx=base.x+base.w/2,cz=base.y+base.h/2;
  const alvoX=S.bom.x+1,alvoZ=S.bom.y+1;
  __panCamera.x=alvoX-cx;__panCamera.z=alvoZ-cz;frames(40);
 };
 api.camRotacoes=()=>{
  __definirZoom(2.35);frames(30);
  const base=__amostra2_3d.dados.terreo.piso;
  const ps=Object.values(S.posRot);const mx=ps.reduce((s,p)=>s+p.x,0)/ps.length,mz=ps.reduce((s,p)=>s+p.y,0)/ps.length;
  __panCamera.x=mx-(base.x+base.w/2);__panCamera.z=mz-(base.y+base.h/2);frames(40);
 };
 api.camSuperior=()=>{__definirZoom(0);__panCamera.set(0,0,0);frames(60);};
 api.render=on=>{if(on){renderer.render=renderOriginal;frames(3);}else neutralizar();};
 api.estado=()=>({estagios:Object.fromEntries((S.todas||[]).map(id=>[id,EV.estagio(id)]))});
 window.__qa=api;
 return 'ok';
})()
