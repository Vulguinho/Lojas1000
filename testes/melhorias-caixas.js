async () => {
 const {renderer,scene,cam,cenaLoja}=__amostra2_3d;
 const T=await import('./js3d/vendor/three.module.min.js');
 const render=renderer.render.bind(renderer);
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 __definirZoom(1);
 __panCamera.set(2,0,-4);
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 frames(60);
 window.tGestao={
  ponto:()=>{
   const v=cenaLoja.grupoSuperior.localToWorld(new T.Vector3(12.5,5.5,3.5)).project(cam);
   return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2];
  },
  prepararQuatro:()=>{
   for(let i=2;i<=4;i++){__operadorasFixasRef.desbloquearTeste('caixa-'+i);__operadorasFixasRef.definirAtivo('caixa-'+i,true);}
   __amostra2_3d.funcLoja.revalidar();__amostra2_3d.func3d.aplicar(__amostra2_3d.funcLoja.ocupantes());frames(10);
  },
  fixture:async()=>{
   const {criarMelhoriasCaixas,persistenciaMelhorias}=await import('./js3d/melhorias-caixas.js');
   const m=criarMelhoriasCaixas({catalogo:{
     agilidade:[{id:'fixture-1',preco:1,efeito:'teste',aprovado:true},
       {id:'fixture-2',preco:1,efeito:'teste',aprovado:true},{id:'fixture-3'}],organizacao:[]}});
   m.restaurar({versao:1,adquiridas:['fixture-1']});
   __operadorasFixasRef.melhorias=m;
   const p=persistenciaMelhorias(m,localStorage);
   if(!p.salvar())throw Error('persistência não gravada');
   frames(10);
  },
  selecionarOperadora:()=>{
   __modoFuncionariosRef.selecionar('operadora-fixa-1');frames(40);
  },
  terreo:()=>{__definirZoom(2.35);frames(50);}
 };
}
