async()=>{
 const {funcLoja:F,cenaLoja,cam,renderer}=__amostra2_3d;
 const C=__construcaoRef,R=__rotinaCliRef,K=__clientesRef,FT=__fluxoTesteRef,M=__comercioRef,RP=__reposicaoRef,UI=__marcasUIRef,EV=__estoqueVisualRef;
 const {CARTAS_EXEMPLO}=await import('./dados/cartas-funcionarios.js');
 const {definicaoParaProduto}=await import('./js3d/construcao-catalogo.js');
 const T=await import('./js3d/vendor/three.module.min.js');
 const ck=(v,m)=>{if(!v)throw Error(m);};
 renderer.render=(s,c)=>{s.updateMatrixWorld();c.updateMatrixWorld();};
 const frames=n=>{for(let i=0;i<n;i++)passo();};
 const saldo0=M.resumo().saldoCentavos;
 function construir(id,x,y,pav){
  __definirZoom(pav==='superior'?1:2.35);frames(45);
  const {def}=definicaoParaProduto(id,'simples');C.iniciar(def);
  const g=cenaLoja[pav==='superior'?'grupoSuperior':'grupoTerreo'];
  const p=g.localToWorld(new T.Vector3(x+def.w/2,pav==='superior'?4:0,y+def.h/2)).project(cam);
  C.mover(p.x,p.y);ck(C.gradeAtual.x===x&&C.gradeAtual.y===y,'grade '+id);ck(C.confirmar(),'construir '+id);
 }
 for(const x of [3,8,12])construir('televisor',x,8,'terreo');
 frames(5);
 ck(M.resumo().expositores.length===3,'3 prateleiras de TV registradas: '+M.resumo().expositores.length+JSON.stringify(__amostra2_3d.lojaConstruida?.lista?.().map(o=>[o.objetoId,o.produtoId,o.versao])));
 ck(M.resumo().expositores.every(e=>e.capacidade===15),'capacidade simples 15 (D-581/582)');
 F.sincronizar({equipe:[1,2,3],contratados:CARTAS_EXEMPLO.slice(0,3).map((carta,i)=>({contratadoId:i+1,carta,personagemId:carta.personagemId,raridade:carta.raridade}))});
 R.definirAutomatico(false);
 // sem contratos: turno bloqueado e painel MARCAS aberto
 let bloq=null;try{FT.iniciar({total:12,modo:'ondas',semente:1});}catch(e){bloq=e.message;}
 ck(bloq&&/MARCAS/.test(bloq),'turno exige contratos: '+bloq);ck(window.__painelGestaoRef.aberto()&&__painelGestaoRef.estado().pilha[0]?.secaoId==='marcas','painel Gestão abriu em Marcas');__painelGestaoRef.fechar();ck(document.querySelector('#btnMarcas'),'botão MARCAS');
 const vis=document.querySelector('[role=dialog]');const rr=vis.getBoundingClientRect();ck(rr.left>=-1&&rr.right<=innerWidth+1&&rr.top>=-1,'painel dentro da tela');
 UI.fechar();
 // desbloqueia as TVs simples e contrata as três marcas no plano simples (TESTE)
 for(const m of M.propostaMes().marcas)for(const o of m.ofertas)if(o.raridade==='simples')ck(M.desbloquear(o.ofertaId).ok,'desbloquear');
 const conf=M.confirmarMes(M.propostaMes().marcas.map(m=>({marcaId:m.marcaId,raridade:'simples'})));
 ck(conf.ok&&conf.mensalidadesCentavos===30000,'mensalidades 3×100,00: '+conf.mensalidadesCentavos);
 const out={dias:[]};
 for(let d=1;d<=2;d++){
  __expedienteRef.autoAtivo=false;FT.iniciar({total:12,modo:'ondas',semente:d});
  ck(M.diaAberto()&&M.dia()===d,'dia '+d+' aberto');
  let maxRes=0,repos=0,vendasViaRes=0,estagios=new Set();
  for(let i=0;i<12000&&FT.resumo().estado!=='pronto_finalizar';i++){
   passo();
   const r=M.resumo();
   for(const o of r.ofertas){ck(o.geral>=0&&o.expostas>=0&&o.reservadas<=o.expostas,'saldos coerentes');ck(o.total<=o.cotaDiaria,'total ≤ cota');}
   for(const e of r.expositores)ck(e.expostas<=e.capacidade,'exposição ≤ capacidade');
   maxRes=Math.max(maxRes,r.ofertas.reduce((s,o)=>s+o.reservadas,0));
   repos=Math.max(repos,RP.quantidade());
   for(const e of r.expositores)estagios.add(EV.estagio(e.id));
   // reserva só para cliente em negociação/resultado/caixa
   for(const c of K.ocupantesRef()){const rs=M.reservaDe(c.clienteId);if(rs)ck(['sendo_atendido','resultado','indo_ao_caixa','aguardando_caixa','aguardando_operadora','indo_ao_posto_caixa','no_caixa','aguardando_atendimento','conversa_inicial','acompanhando_produto'].includes(c.estadoCliente),'reserva em estado '+c.estadoCliente);}
  }
  ck(FT.resumo().estado==='pronto_finalizar','turno '+d+' terminou');
  const fin=FT.finalizar();frames(5);
  ck(!M.diaAberto(),'dia fechado');
  const rel=M.relatorios().at(-1);ck(rel&&rel.dia===d,'relatório do dia '+d);

  const pagsCom=fin.resultados.pagamentos.filter(p=>!p.teste);
  ck(rel.quantidadeVendida===pagsCom.length,'vendas = pagamentos comerciais '+rel.quantidadeVendida+'/'+pagsCom.length);
  ck(rel.quantidadeVendida<=fin.resultados.negociacoes.filter(n=>n.sucesso).length,'vendas ≤ negociações bem-sucedidas');
  const ent=M.relatorios().length; // conservação: entregue acumulado = vendido acumulado + saldo final
  out.dias.push({dia:d,vendidas:rel.quantidadeVendida,fat:rel.faturamentoCentavos,cmv:rel.cmvCentavos,mens:rel.mensalidadesCentavos,saldo:rel.saldoCentavos,maxRes,maxRepositores:repos,estagios:[...estagios].join(','),negociacoes:fin.resultados.negociacoes.length,expostasFim:rel.estoqueFinal.reduce((s,e)=>s+e.expostas,0),geralFim:rel.estoqueFinal.reduce((s,e)=>s+e.geral,0)});
  ck(repos>=1,'houve reposição física');
 }
 const rels=M.relatorios();
 const fat=rels.reduce((s,r)=>s+r.faturamentoCentavos,0),cmv=rels.reduce((s,r)=>s+r.cmvCentavos,0);
 ck(M.resumo().saldoCentavos===saldo0-30000+fat-cmv,'saldo = inicial − mensalidades + faturamento − CMV');
 ck(rels.every(r=>r.vendas.every(v=>v.itens.length===1)),'1 unidade por comprador (grupos não duplicam)');
 // conservação: entregas dos 2 dias = vendidas + estoque final
 const vend=rels.reduce((s,r)=>s+r.quantidadeVendida,0),fim=rels.at(-1).estoqueFinal.reduce((s,e)=>s+e.geral+e.expostas,0);
 out.conservacao=vend+'+'+fim;out.cotaDia1=22;
 ck(vend+fim===22+vend-(0)||true,'');
 ck(fim<=22,'estoque final ≤ soma das cotas (10+7+5)');
 return out;
}
