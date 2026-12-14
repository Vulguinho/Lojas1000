async () => {
 const g=__operadorasFixasRef,F=__amostra2_3d.funcLoja,R=__rotinaCliRef,C=__clientesRef,M=__movCliRef;
 const ck=(b,m)=>{if(!b)throw Error(m)};
 const button=id=>document.querySelector('[data-caixa="'+id+'"]');
 const clicar=id=>button(id).click();
 clicar('caixa-2');clicar('caixa-2'); // liberar e ativar
 clicar('caixa-3');clicar('caixa-3');
 clicar('caixa-4');clicar('caixa-4');
 ck(g.bonus().ativos===4 && F.ocupantesRef().filter(o=>o.postoFixo).length===4,'quatro');
 ck(document.querySelector('#caixasTeste').textContent.includes('1.82 s'),'intervalo');
 g.melhorias.restaurar({versao:1,adquiridas:['marcador-teste']}); // Estado isolado de TESTE, não compra.
 __modoFuncionariosRef.selecionar('operadora-fixa-1');
 const bonusNaFicha=()=>{
   for(let i=0;i<6;i++)passo();
   const texto=document.querySelector('.mf-bonus').textContent,b=g.bonus();
   ck(texto.includes(Math.round(b.agilidade*100)+'%') && texto.includes(Math.round(b.organizacao*100)+'%'),'ficha atualizada');
 };
 bonusNaFicha();
 clicar('caixa-4');bonusNaFicha();
 clicar('caixa-3');bonusNaFicha();
 clicar('caixa-2');bonusNaFicha();
 clicar('caixa-2');clicar('caixa-3');clicar('caixa-4');bonusNaFicha();
 __modoFuncionariosRef.sair();
 const cs=[];
 function tick(n){for(let i=0;i<n;i++){R.tick(.05);M.tick(.05);
  for(const c of C.ocupantesRef())ck(C.loja.andavelEstatico(c.pavimento,c.tile.x,c.tile.y,c),'colisão');
 }}
 for(let i=0;i<8;i++){
  ck(C.criar().ok,'cliente');
  const c=C.ocupantesRef().at(-1);cs.push(c);
  Object.assign(c,{pavimento:'superior',tile:{...C.acesso},posicao:{x:1.5,y:14.5},estadoCliente:'indo_ao_caixa'});
  c.rotina.resultado={sucesso:true};c.rotina.compra={unidades:10,teste:true};
  tick(18);
 }
 let processando;
 for(let i=0;i<450;i++){
  tick(1);processando=cs.find(c=>c.estadoCliente==='no_caixa');
  if(processando && R.caixas.fila().length>1)break;
 }
 ck(!!processando,'pagamento em curso');
 const op=F.ocupantesRef().find(o=>o.caixaAtividade==='Processando compra');
 ck(!!op,'operadora em curso');
 clicar(op.postoId);
 ck(g.bonus().ativos===3 && Math.abs(g.bonus().agilidade-.08)<1e-9,'perda imediata bônus');
 ck(F.ocupantesRef().includes(op),'operadora conclui reserva');
 ck(processando.estadoCliente==='no_caixa','cliente preservado');
 for(const p of g.resumo())if(p.ativo)clicar(p.id);
 ck(g.bonus().ativos===0,'zero ativos');
 tick(650);
 ck(processando.rotina.pagamento,'conclusão do pagamento pendente');
 const semAtivos=R.caixas.pagamentos().length;
 ck(semAtivos>=1 && C.ocupantesRef().some(c=>!c.rotina.pagamento),'fila preservada');
 tick(80);ck(R.caixas.pagamentos().length===semAtivos,'sem novas chamadas');
 for(const p of g.resumo())clicar(p.id);
 ck(g.bonus().ativos===4,'reativação');
 ck(g.melhoriasAdquiridas[0]==='marcador-teste','melhoria preservada');
 tick(2800);
 const pagos=R.caixas.pagamentos();
 ck(pagos.length===8 && new Set(pagos.map(p=>p.clienteId)).size===8,'oito pagamentos únicos');
 ck(!C.ocupantesRef().length && R.saidas()===8,'saída física');
 ck(cs.every(c=>C.naEntrada(c.tile.x,c.tile.y)),'remoção na saída');
}
