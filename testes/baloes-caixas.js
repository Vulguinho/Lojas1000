async () => {
 const g=__operadorasFixasRef,F=__amostra2_3d.funcLoja,R=__rotinaCliRef,C=__clientesRef;
 const {renderer}=__amostra2_3d;
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const ck=(b,m)=>{if(!b)throw Error(m)};
 const simbolos=['...','$','❤️','😍','😊'];
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 for(let i=2;i<=4;i++){g.desbloquearTeste('caixa-'+i);g.definirAtivo('caixa-'+i,true);}
 F.revalidar();__amostra2_3d.func3d.aplicar(F.ocupantes());
 __definirZoom(0);frames(40);
 for(let i=0;i<8;i++){
  ck(C.criar().ok,'criar');
  const c=C.ocupantesRef().at(-1);
  Object.assign(c,{pavimento:'superior',tile:{...C.acesso},posicao:{x:1.5,y:14.5},estadoCliente:'indo_ao_caixa'});
  c.rotina.resultado={sucesso:true};c.rotina.compra={unidades:10,teste:true};
  frames(20);
 }
 for(let i=0;i<500 && C.ocupantesRef().filter(c=>c.estadoCliente==='no_caixa').length<2;i++)frames(1);
 ck(C.ocupantesRef().filter(c=>c.estadoCliente==='no_caixa').length>=2,'simultâneos');
 const vistos=new Map(),inicio=new Map();let pausas=0,aposDesativar=false,modo=false;
 function conferir(){
  const vs=R.caixas.atendimentos();
  for(const c of C.ocupantesRef()){
   const b=__clientes3dRef.objeto(c.clienteId),fala=b?.userData.fala;
   if(c.estadoCliente!=='no_caixa'){
    ck(!fala?.parent,'balão fora do atendimento');continue;
   }
   const v=vs.find(v=>v.clienteId===c.clienteId);
   ck(v,'vínculo');
   const op=__amostra2_3d.func3d.objeto(v.operadoraId);
   if(!inicio.has(c.clienteId))inicio.set(c.clienteId,0);
   const tempo=inicio.get(c.clienteId)+1;inicio.set(c.clienteId,tempo);
   if(tempo>20){
    const olhar=(a,b)=>a.position.clone().set(0,0,1).applyQuaternion(a.quaternion).dot(b.position.clone().sub(a.position).normalize());
    ck(olhar(b,op)>.999 && olhar(op,b)>.999,'frente a frente');
   }
   if(!fala?.parent){pausas++;continue;}
   ck(simbolos.includes(fala.userData.simbolo),'símbolo');
   ck(fala.parent===b || fala.parent===op,'alvo');
   ck(fala.position.y>1,'acima da cabeça');
   ck(Math.abs(fala.scale.x-(modo?.78:.996))<1e-9,'tamanho');
   const chave=fala.parent.uuid+':'+fala.userData.simbolo;
   const lista=vistos.get(c.clienteId)||[];
   if(lista.at(-1)?.chave!==chave){
    if(lista.length){ck(lista.at(-1).op!==(fala.parent===op),'alternância');ck(lista.at(-1).simbolo!==fala.userData.simbolo,'repetição');}
    lista.push({chave,op:fala.parent===op,simbolo:fala.userData.simbolo});vistos.set(c.clienteId,lista);
   }
   if(aposDesativar)ck(g.bonus().ativos===3,'desativação');
  }
 }
 for(let i=0;i<140;i++){frames(1);conferir();}
 const reservado=R.caixas.atendimentos()[0],o=F.ocupantesRef().find(o=>o.contratadoId===reservado.operadoraId);
 __modoFuncionariosRef.selecionar(o.contratadoId);modo=true;
 for(let i=0;i<30;i++){frames(1);conferir();}
 g.definirAtivo(o.postoId,false);F.revalidar();aposDesativar=true;
 for(let i=0;i<30;i++){frames(1);conferir();}
 __modoFuncionariosRef.sair();modo=false;
 __definirZoom(2.35);
 for(let i=0;i<45;i++){frames(1);conferir();}
 let visivel=false;
 __amostra2_3d.scene.traverseVisible(obj=>{if(obj.userData.interacaoCaixa)visivel=true;});
 ck(!visivel,'balões do outro andar');
 __definirZoom(0);for(let i=0;i<45;i++){frames(1);conferir();}
 for(const angulo of [0,90,180,270]){
  __girarPara(angulo);
  for(let i=0;i<10;i++){frames(1);conferir();}
 }
 ck([...vistos.values()].filter(l=>l.length>=2).length>=2 && pausas>0,'interação e pausas');
 frames(2600);
 ck(R.caixas.pagamentos().length===8 && R.saidas()===8,'pagamentos e saída');
 ck(!C.ocupantesRef().length,'limpeza clientes');
 for(const op of F.ocupantesRef().filter(o=>o.postoFixo)){
  const b=__amostra2_3d.func3d.objeto(op.contratadoId);
  ck(!b.children.some(c=>c.userData.interacaoCaixa),'balão residual');
 }
}
