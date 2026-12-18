async () => {
  __rotinasRef.patrulha.definirAtiva(false); // Fixture de pose/câmera: navegação continua disponível.
 const {funcLoja:F,func3d,movLoja:M,renderer,cam,cenaLoja}=__amostra2_3d;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const {retanguloProjetado}=await import('./js3d/selecao-tela.js');
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 F.sincronizar({equipe:[1,2],contratados:CARTAS_EXEMPLO.slice(0,2).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 M.passeio(false);
 const v=F.ocupantesRef().find(o=>o.contratadoId===1),v2=F.ocupantesRef().find(o=>o.contratadoId===2);
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 const posicionar=(o,x,y)=>{M.parar(o.contratadoId);Object.assign(o,{pavimento:'terreo',tile:{x,y},posicao:{x:x+.5,y:y+.5},proximo:null,caminho:[]});};
 const projetar=(obj,x,y,z)=>{const p=obj.localToWorld(new T.Vector3(x,y,z)).project(cam);return[(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2];};
 window.tUI={
  idAtual:1,frames,
  terreo(z){this.idAtual=1;posicionar(v,6,11);posicionar(v2,12,18);func3d.aplicar(F.ocupantes());
   __panCamera.set(0,0,0);__definirZoom(2.35);frames(45);__definirZoom(z);frames(45);},
  ponto(parte){
   const b=func3d.objeto(this.idAtual);
   if(parte==='margem'){
    const r=retanguloProjetado(b,cam,innerWidth,innerHeight,true);
    return [r.x0-8,r.cy];
   }
   return projetar(b,0,parte==='cabeca'?.95:parte==='pes'?.05:.5,0);
  },
  mover(){this.terreo(2.1);M.ordenar(1,{x:9,y:11,pav:'terreo'});frames(18);},
  sobrepostos(){this.terreo(1.4);v2.posicao={x:7.1,y:11.5};v2.tile={x:7,y:11};func3d.aplicar(F.ocupantes());this.idAtual=2;},
  superior(z=1){this.idAtual='operadora-fixa-1';__panCamera.set(2,0,-4);__definirZoom(0);frames(45);__definirZoom(z);frames(45);},
  admin(margem=false){
   const obj=cenaLoja.grupoSuperior.getObjectByName('registradora-administrativa');
   if(margem){const r=retanguloProjetado(obj,cam,innerWidth,innerHeight);return[r.x1+7,r.cy];}
   return projetar(cenaLoja.grupoSuperior,12.5,5.5,3.5);
  },
  construir(){__construcaoRef.iniciar(__CATALOGO_LOJA[0]);}
 };
}
