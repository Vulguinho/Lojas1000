async()=>{
 const {funcLoja:F,func3d,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 const render=renderer.render.bind(renderer);
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 const vs=F.ocupantesRef().filter(v=>v.funcao==='vendedor');
 for(const [i,v]of vs.entries()){
  Object.assign(v,{especialidade:'geral',pavimento:i%2?'superior':'terreo',tile:{x:4+i,y:6},posicao:{x:4.5+i,y:6.5}});
 }
 func3d.aplicar(F.ocupantes());
 for(const pav of ['superior','terreo']){
  __definirZoom(pav==='superior'?1:2.35);frames(45);
  C.iniciar(definicaoParaProduto('sofa','simples').def);
  const p=cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'].localToWorld(new T.Vector3(8.5,pav==='superior'?4:0,10));
  const ndc=p.project(cam);C.mover(ndc.x,ndc.y);ck(C.confirmar(),'construir '+pav);
 }

 const todos=[],modos=new Map(),contagens={produto:0,aguardar:0,vendedor:0},estados=new Set();
 const criar=K.criar.bind(K);
 K.criar=()=>{
  const r=criar();if(r.ok){
   const c=K.ocupantesRef().find(c=>c.clienteId===r.clienteId);
   todos.push(c);if(todos.length===20)R.definirAutomatico(false);
  }return r;
 };
 R.definirAutomatico(true);
 let usouCamera=false,saiuCamera=false,pagamentos=0;
 for(let i=0;i<16000;i++){
  passo();
  if(!usouCamera&&i>300){__modoFuncionariosRef.selecionar(1);__modoFuncionariosRef.zoomPinca(1.1);__modoFuncionariosRef.girar(30);usouCamera=true;}
  if(!saiuCamera&&i>450){__modoFuncionariosRef.sair();saiuCamera=true;}
  const reservados=[];
  for(const c of todos){
   const modo=c.rotina.comportamentoTeste;
   if(!modos.has(c.clienteId)){ck(c.rotina.comportamentoDefinido,'escolha na entrada');modos.set(c.clienteId,modo);contagens[modo]++;}
   ck(modos.get(c.clienteId)===modo,'comportamento mudou após atualização/câmera');
   ck(c.rotina.origemComportamento==='automatico','entrada automática real');
   estados.add(c.estadoCliente);
   if(!K.ocupantesRef().includes(c)){
    ck(c.pavimento==='terreo'&&K.naEntrada(c.tile.x,c.tile.y)&&!c.proximo&&!c.transito,'remoção fora da saída');
    if(c.rotina.resultado?.sucesso)ck(c.rotina.pagamento?.concluido,'comprador saiu sem pagamento');
    continue;
   }
   ck(K.loja.andavelEstatico(c.pavimento,c.tile.x,c.tile.y,c),'obstáculo');
   if(c.rotina.vendedorId!=null)reservados.push(c.rotina.vendedorId);
   if(c.estadoCliente==='conversa_inicial'||c.estadoCliente==='acompanhando_produto')ck(!c.rotina.negociacao,'negociação antecipada');
   if(c.estadoCliente==='sendo_atendido'){
    const v=vs.find(v=>v.contratadoId===c.rotina.vendedorId);
    ck(v.pavimento===c.pavimento&&Math.abs(v.tile.x-c.tile.x)+Math.abs(v.tile.y-c.tile.y)===1,'negociação fora de posição');
   }
  }
  ck(new Set(reservados).size===reservados.length,'reserva duplicada');
  if(todos.length===20&&K.ocupantesRef().length===0)break;
 }
 ck(todos.length===20,'vinte entradas sem alterar intervalo ou limite');
 ck(K.ocupantesRef().length===0,'clientes sem recuperação '+JSON.stringify(R.resumo()));
 ck(Object.values(contagens).every(n=>n>0),'três comportamentos na amostra');
 for(const e of ['indo_ao_setor','aguardando_abordagem','procurando_vendedor','conversa_inicial','acompanhando_produto','sendo_atendido','no_caixa','saindo'])
  ck(estados.has(e),'estado não observado '+e);
 pagamentos=todos.filter(c=>c.rotina.pagamento?.concluido).length;
 ck(pagamentos>0,'pagamentos reais do fluxo');
 ck(__economiaRef.saldo()===1500000,'sem receita inventada');
 const resultado={total:todos.length,distribuicao:contagens,pagamentos,saidas:todos.length,estados:[...estados]};
 window.tAutomatico26=resultado;
 return resultado;
}
