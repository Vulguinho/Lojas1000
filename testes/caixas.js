async () => {
  const F=__amostra2_3d.funcLoja,C=__clientesRef,R=__rotinaCliRef,M=__movCliRef;
  const check=(b,s)=>{if(!b)throw Error(s)};
  const iniciais=F.ocupantesRef().filter(o=>o.funcao==='operadora_caixa');
  check(iniciais.length===1 && iniciais[0].pavimento==='superior' && iniciais[0].tile.y===2,'inicial real');
  const inicial=iniciais[0];
  let equipe=F.ocupantesRef();
  equipe.splice(equipe.indexOf(inicial),1);
  const cs=[];
  const tick=n=>{for(let i=0;i<n;i++){
    R.tick(.05);M.tick(.05);
    for(const c of C.ocupantesRef())check(C.loja.andavelEstatico(c.pavimento,c.tile.x,c.tile.y,c),'tile inválido');
  }};
  // Cinco compradores chegam em momentos diferentes ao início do corredor.
  for(let i=0;i<5;i++){
    check(C.criar().ok,'criar');
    const c=C.ocupantesRef().at(-1);cs.push(c);
    Object.assign(c,{pavimento:'superior',tile:{...C.acesso},posicao:{x:C.acesso.x+.5,y:C.acesso.y+.5},estadoCliente:'indo_ao_caixa'});
    c.rotina.resultado={sucesso:true};c.rotina.compra={unidades:i+1,teste:true};
    tick(18);
  }
  tick(450);
  check(R.caixas.pagamentos().length===0,'sem operadora');
  check(R.caixas.fila().join()==cs.map(c=>c.clienteId).join(),'FIFO');
  check(cs.every(c=>c.estadoCliente==='aguardando_caixa'),'espera');
  check(new Set(cs.map(c=>c.tile.x+','+c.tile.y)).size===5,'sobreposição');
  equipe.push(inicial);
  let reservado;
  for(let i=0;i<100;i++){tick(1);reservado=cs[0];if(reservado.estadoCliente==='no_caixa')break;}
  check(reservado.estadoCliente==='no_caixa','chegada caixa');
  check(R.caixas.pagamentos().length===0,'não antecipa pagamento');
  // Retirar no processamento devolve o cliente à frente sem duplicar a compra.
  __amostra2_3d.func3d.aplicar(F.ocupantes());
  __modoFuncionariosRef.selecionar(inicial.contratadoId);
  for(let i=0;i<20;i++)passo();
  check(__modoFuncionariosRef.ativo(),'acompanhar operadora');
  check(document.querySelector('.mf-atividade').textContent==='Processando compra','atividade real');
    check(!document.querySelector('.mf-atributos'),'sem atributo individual');
  const bonus=__operadorasFixasRef.bonus();
  check(document.querySelector('.mf-bonus').textContent.includes(Math.round(bonus.agilidade*100)+'%'),'bônus real');
  const boneco=__clientes3dRef.objeto(reservado.clienteId);
  const frente=boneco.position.clone().set(0,0,1).applyQuaternion(boneco.quaternion);
  const vetor=__amostra2_3d.func3d.objeto(inicial.contratadoId).position.clone().sub(boneco.position).normalize();
  check(frente.dot(vetor)>.999,'cliente voltado à operadora');
  __modoFuncionariosRef.sair();
  equipe.splice(equipe.indexOf(inicial),1);tick(100);
  check(!reservado.rotina.pagamento,'remoção');
  equipe.push(inicial);
  __operadorasFixasRef.desbloquearTeste('caixa-2');__operadorasFixasRef.definirAtivo('caixa-2',true);
  F.revalidar();equipe=F.ocupantesRef();
  const segunda=equipe.find(o=>o.postoId==='caixa-2');
  const chamados=new Set();
  for(let i=0;i<1700;i++){
    tick(1);
    for(const c of cs)if(c.estadoCliente==='indo_ao_posto_caixa'||c.estadoCliente==='no_caixa'){
      if(!chamados.has(c.clienteId)){
        check(c.clienteId===cs[chamados.size].clienteId,'ultrapassagem');
        chamados.add(c.clienteId);
      }
    }
    for(const c of cs)if(!C.ocupantesRef().includes(c))check(c.rotina.pagamento && C.naEntrada(c.tile.x,c.tile.y),'saída');
  }
  const pagos=R.caixas.pagamentos();
  check(pagos.length===5 && new Set(pagos.map(p=>p.clienteId)).size===5,'pagamento único');
  check(pagos.some(p=>p.operadoraId===segunda.contratadoId),'múltiplos caixas');
  check(pagos.every(p=>p.duracao>0 && p.duracao<=(3+2*p.unidades)+.05),'tempo real');
  check(pagos.every(p=>!('receita' in p || 'valor' in p)),'sem receita fictícia');
  check(C.ocupantesRef().length===0,'saída pela escada');
  tick(100);check(R.caixas.pagamentos().length===5,'repetição');
  __operadorasFixasRef.definirAtivo('caixa-2',false);
  equipe.splice(equipe.indexOf(segunda),1);
  check(C.criar().ok,'cliente caixa único');
  const ultimo=C.ocupantesRef()[0];
  Object.assign(ultimo,{pavimento:'superior',tile:{...C.acesso},posicao:{x:1.5,y:14.5},estadoCliente:'indo_ao_caixa'});
  ultimo.rotina.resultado={sucesso:true};
  tick(1700);
  check(R.caixas.pagamentos().length===6 && !C.ocupantesRef().length,'uma operadora');
  check(ultimo.rotina.pagamento.teste && ultimo.rotina.compra.unidades===1,'unidade teste');
  const financeiro=__economiaRef.estado();
  check(financeiro.pagamentos.length===6 && financeiro.pagamentos.every(p=>p.centavos===null),'pagamentos registrados sem valor inventado');
  check(financeiro.saldo===1500000,'TESTE não credita receita');
  check(!inicial.caixaAtividade,'liberação');

  // Operacional real, seleção e dados de Agilidade.
  __amostra2_3d.func3d.aplicar(F.ocupantes());
  __definirZoom(1);for(let i=0;i<24;i++)passo();
  const obj=__amostra2_3d.func3d.objeto(inicial.contratadoId);
  check(!!obj,'modelo');
  __modoFuncionariosRef.selecionar?.(inicial.contratadoId);
  window.__caixasResultado={pagos:pagos.length,saidas:R.saidas(),chamados:[...chamados]};
}
