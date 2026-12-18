// 3.12a — GLBs dos kits 03/04/05/07 nos objetos de loja (sofá, cama, lavadora, refrigerador, prateleira de portáteis): carregamento, 4 rotações com a frente
// correta, raridades Simples/Comum/Premium, encaixe uniforme à pegada, unidades expostas, fallback. Estende window.__q (carregado por glb-expositores-3-11c.js, só leitura).
// Define window.__r. Não altera código de produção.
(async () => {
 const Q=window.__q,{cam}=__amostra2_3d;
 const C=__construcaoRef,EV=__estoqueVisualRef,MG=__modelosGLBRef,bal=Q.bal;
 const T=await import('/amostra2/js3d/vendor/three.module.min.js');
 const gl=await import('/amostra2/js3d/modelos-glb.js');
 const evm=await import('/amostra2/js3d/estoque-visual-3d.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 const entradas=()=>[__pisosRef.terreo,__pisosRef.superior].flatMap(p=>p.objetos);
 const entrada=id=>entradas().find(o=>o.objetoId===id);
 const R={};
 R.nomes=gl.MODELO_DE_ESTRUTURA;
 R.remover=id=>{const e=entrada(id);ck(e,'entrada');for(let i=0;i<300&&__inspecao();i++)passo();ck(__iniciarEdicao(e),'edição');Q.frames(2);ck(C.removerEditando(),'remover');Q.frames(2);};
 R.carregar=async nomes=>{await Promise.all(nomes.map(n=>MG.carregar(n)));return nomes.map(n=>MG.pronto(n));};
 R.estado=()=>MG.estado();
 // comércio simulado só para ler as unidades/peças das áreas (o comércio real ainda não cobre estes tipos); devolve o grupo de unidades da instância paralela
 R.pecas=async(id,expostas,capacidade,esperar=true)=>{
  const mod=await import('/amostra2/js3d/estoque-visual-3d.js');const reg=entrada(id);ck(reg,'sem objeto');
  const fake={comercial:()=>true,painel:()=>({capacidade,expostas,produtoId:reg.def.origemCatalogo,raridade:reg.def.versao})};
  for(const c of [...reg.mesh.children])if(c.userData.falso)reg.mesh.remove(c); // grupos de instâncias paralelas anteriores
  const antes=new Set(reg.mesh.children);
  const ev=mod.criarEstoqueVisual3D({pisos:__pisosRef,comercio:fake,modelos:MG,infoExpositor:i=>bal.EXPOSITORES[i]||null});ev.atualizar();
  if(esperar){const nome=gl.nomeModeloEstrutura(reg.def.estruturaId,reg.def.versao);if(nome)await MG.carregar(nome);for(const k of ['cafeteira_filtro','aspirador','celular_basico'])if(reg.def.estruturaId==='prateleira_portateis')await MG.carregar(k);await new Promise(r=>setTimeout(r,50));ev.atualizar();}
  const g=reg.mesh.children.filter(c=>c.name==='unidades-expostas').at(-1);
  if(g)g.userData.falso=true;
  const filhos=g?[...g.children]:[];
  const info=filhos.map(c=>({glb:!!c.userData.glb,nome:c.name,modelos:[],}));
  filhos.forEach((c,i)=>c.traverse(o=>{if(o.userData?.modelo)info[i].modelos.push(o.userData.modelo);}));
  for(const c of [...reg.mesh.children])if(!antes.has(c)&&['modelo-expositor','area-exposicao','faixa-versao'].includes(c.name)&&c!==g)reg.mesh.remove(c);
  R._ultimo={ev,reg,g};
  return info;
 };
 // medidas do modelo encaixado (espaço local da malha) e direção mundial da frente do GLB
 R.medidas=(id,idx=0)=>{
  const reg=entrada(id),m=reg.mesh;m.updateWorldMatrix(true,true);const gp=m.geometry.parameters;
  const grupos=[];m.traverse(o=>{if(o.userData?.encaixe&&o.parent&&!(o.parent.userData?.encaixe))grupos.push(o);});
  const alvo=grupos.filter(g=>{let p=g,visivel=true;while(p&&p!==m){if(p.visible===false)visivel=false;p=p.parent;}return visivel;})[idx];ck(alvo,'sem modelo encaixado #'+idx+' ('+grupos.length+')');
  const enc=alvo.userData.encaixe,inst=alvo.children[0];
  const inv=new T.Matrix4().copy(m.matrixWorld).invert();const caixa=new T.Box3();
  alvo.traverse(o=>{if(o.isMesh)caixa.union(new T.Box3().setFromObject(o).applyMatrix4(inv));});
  const r0=MG.info(enc.modelo),f=new T.Vector3(r0.frente[0],0,r0.frente[1]).transformDirection(inst.matrixWorld),fl=evm.frenteLocalDe(reg.def.estruturaId),fm0=new T.Vector3(fl[0],0,fl[1]).transformDirection(m.matrixWorld),fm=[fm0.x,fm0.z],esc=inst.scale;
  return {modelo:enc.modelo,n:grupos.length,pegada:[gp.width,gp.depth],alt:gp.height,min:caixa.min.toArray().map(v=>+v.toFixed(3)),max:caixa.max.toArray().map(v=>+v.toFixed(3)),
   centro:[+((caixa.min.x+caixa.max.x)/2).toFixed(3),+((caixa.min.z+caixa.max.z)/2).toFixed(3)],piso:+(caixa.min.y+gp.height/2).toFixed(3),
   uniforme:Math.abs(esc.x-esc.y)<1e-6&&Math.abs(esc.y-esc.z)<1e-6,dotFrente:+(f.x*fm[0]+f.z*fm[1]).toFixed(3),frenteObj:fm,
   escala:+enc.escala.toFixed(3),razao:+enc.razaoPegada.toFixed(3),limitado:enc.limitadoPeloTeto,original:enc.original.map(v=>+v.toFixed(3)),final:enc.final.map(v=>+v.toFixed(3)),rotGraus:enc.rotGraus};
 };
 R.visual=id=>Q.visual(id);
 R.evoluir=(id,v)=>Q.evoluir(id,v);
 // desempenho: triângulos/materiais dos modelos instanciados de um objeto
 R.custo=id=>{const m=entrada(id).mesh;let tri=0,malhas=0;const mats=new Set(),geos=new Set();
  m.traverse(o=>{if(o.isMesh&&o!==m&&o.userData.__sem!==1){let ehModelo=false,p=o;while(p&&p!==m){if(p.userData?.modelo){ehModelo=true;break;}p=p.parent;}
   if(!ehModelo)return;malhas++;geos.add(o.geometry.uuid);(Array.isArray(o.material)?o.material:[o.material]).forEach(x=>mats.add(x.uuid));
   const g=o.geometry;tri+=(g.index?g.index.count:g.attributes.position.count)/3;}});
  return {triangulos:Math.round(tri),malhas,materiais:mats.size,geometrias:geos.size};};
 R.render=()=>{const {renderer}=__amostra2_3d;Q.frames(2);return {calls:renderer.info.render.calls,tris:renderer.info.render.triangles};};
 // fade por andar: opacidade dos materiais do piso 'terreo' acompanha o fade
 R.fade=(op)=>{MG.definirOpacidadePiso('terreo',op);return true;};
 R.materiaisFade=id=>{const m=entrada(id).mesh;const ops=[];m.traverse(o=>{if(o.isMesh&&o!==m&&o.userData.modelo===undefined){let p=o,em=false;while(p&&p!==m){if(p.userData?.modelo){em=true;break;}p=p.parent;}if(em)ops.push((Array.isArray(o.material)?o.material:[o.material]).map(x=>+x.opacity.toFixed(2)));}});return ops.flat();};
 window.__r=R;return 'ok';
})()
