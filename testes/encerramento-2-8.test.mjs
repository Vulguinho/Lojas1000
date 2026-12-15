import test from 'node:test';
import assert from 'node:assert/strict';
import {criarClientesLoja} from '../amostra2/js3d/clientes-loja.js';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarRotinaClientes} from '../amostra2/js3d/rotina-clientes.js';
function cena(){
 const piso={piso:{x:0,y:0,w:15,h:24},objetos:[],areasProibidas:[]};
 const superior={...piso,objetos:[]};
 const base=criarFuncionariosLoja({pisos:{terreo:piso,superior}});
 const clientes=criarClientesLoja({base,entrada:{x:7,y:23,w:1,h:1},
  fila:[{x:1,y:7,h:7},{x:2,y:7,w:9},{x:10,y:5,h:2}]});
 const movimento=criarMovimentoLoja({loja:clientes.loja,ligacoes:[{terreo:{x:0,y:6},superior:{x:0,y:14},degraus:6}]});
 const posto={ativo:true,operadora:{x:10,y:2},cliente:{x:10,y:3}};
 const operadora={contratadoId:'op',funcao:'operadora_caixa',postoFixo:true,pavimento:'superior',tile:{...posto.operadora}};
 base.ocupantesRef().push(operadora);
 let creditos=0;
 const rotina=criarRotinaClientes({clientes,base,movimento,vendedores:base.ocupantesRef,
  movVendedores:{parar(){}},postosCaixa:[posto],aoPagar:()=>creditos++});
 const criar=(estado,pav='terreo',x=7,y=10)=>{
  const res=clientes.criar();assert.ok(res.ok);
  const c=clientes.ocupantesRef().find(c=>c.clienteId===res.clienteId);
  Object.assign(c,{estadoCliente:estado,pavimento:pav,tile:{x,y},posicao:{x:x+.5,y:y+.5}});
  return c;
 };
 const avancar=seg=>{for(let i=0;i<seg*20;i++){rotina.tick(.05);movimento.tick(.05);}};
 return {base,piso,clientes,movimento,rotina,criar,avancar,posto,operadora,creditos:()=>creditos};
}
test('D-287/D-441: interrompe vínculo, libera vendedor e registra menor penalidade sem reputação fictícia',()=>{
 const {base,rotina,criar,avancar}=cena();
 const olhando=criar('aguardando_atendimento'),atendido=criar('sendo_atendido','terreo',6,10);
 const v={contratadoId:1,funcao:'vendedor',atendimento:'atendendo',fixo:true};base.ocupantesRef().push(v);
 atendido.rotina.vendedorId=1;atendido.rotina.negociacao={fala:{simbolo:'...'}};
 rotina.iniciarTurnoTeste();rotina.encerrarTurnoTeste();
 assert.equal(atendido.estadoCliente,'saindo');assert.equal(olhando.estadoCliente,'saindo');
 assert.equal(atendido.rotina.vendedorId,undefined);assert.equal(atendido.rotina.negociacao,undefined);
 assert.equal(v.atendimento,undefined);assert.equal(v.fixo,false);
 const e=rotina.encerramentos();assert.equal(e.length,2);
 assert.equal(e.find(e=>e.clienteId===atendido.clienteId).reputacaoPontos,-.1);
 assert.equal(e.find(e=>e.clienteId===olhando.clienteId).reputacaoPontos,0);
 assert.ok(e.every(e=>!e.reputacaoAplicada));assert.equal(rotina.chamar().ok,false);
 rotina.encerrarTurnoTeste();assert.deepEqual(rotina.encerramentos(),e);
 avancar(60);assert.equal(rotina.resultados().length,0);
});
test('saída física no térreo e superior, inclusive dentro da fila de sentido único',()=>{
 const {rotina,criar,clientes,avancar}=cena();
 const a=criar('aguardando_atendimento'),b=criar('aguardando_caixa','superior',2,7);
 b.rotina.resultado={sucesso:true};
 rotina.iniciarTurnoTeste();rotina.encerrarTurnoTeste();
 assert.equal(clientes.ocupantesRef().length,2);avancar(100);
 assert.equal(clientes.ocupantesRef().length,0);assert.equal(rotina.saidas(),2);
 assert.ok(clientes.naEntrada(a.tile.x,a.tile.y));assert.ok(clientes.naEntrada(b.tile.x,b.tile.y));
});
test('saída bloqueada mantém cliente presente; reabre e sai sem teletransporte ou penalidade duplicada',()=>{
 const {rotina,criar,clientes,avancar,piso}=cena();
 const c=criar('aguardando_atendimento');piso.objetos.push({grade:{x:0,y:17,w:15,h:1}});
 rotina.iniciarTurnoTeste();rotina.encerrarTurnoTeste();avancar(90);
 assert.equal(clientes.ocupantesRef()[0],c);assert.equal(rotina.saidas(),0);
 assert.equal(rotina.encerramentos().length,1);piso.objetos.pop();avancar(40);
 assert.equal(rotina.saidas(),1);assert.ok(clientes.naEntrada(c.tile.x,c.tile.y));
 assert.equal(rotina.encerramentos().length,1);
});
test('pagamento interrompido não vira crédito, libera a operadora e preserva transações já concluídas',()=>{
 const {rotina,criar,clientes,posto,operadora,creditos,avancar}=cena();
 const c=criar('indo_ao_caixa','superior',1,14);c.rotina.resultado={sucesso:true};
 rotina.iniciarTurnoTeste();for(let i=0;i<1000&&!rotina.caixas.atendimentos().length;i++)avancar(.05);
 assert.equal(rotina.caixas.atendimentos().length,1);
 c.ordem=null;c.proximo=null;c.caminho=[];c.tile={...posto.cliente};c.posicao={x:10.5,y:3.5};
 rotina.caixas.tick(1);assert.equal(c.estadoCliente,'no_caixa');assert.equal(creditos(),0);
 rotina.encerrarTurnoTeste();assert.equal(rotina.caixas.atendimentos().length,0);
 assert.equal(operadora.caixaAtividade,undefined);avancar(100);
 assert.equal(creditos(),0);assert.deepEqual(rotina.caixas.pagamentos(),[]);
 assert.equal(clientes.ocupantesRef().length,0);
});
test('pagamento concluído antes do fechamento permanece único e cliente já saindo não recebe penalidade adicional',()=>{
 const {rotina,criar,posto,creditos,avancar}=cena();
 const c=criar('indo_ao_caixa','superior',1,14);c.rotina.resultado={sucesso:true};
 rotina.iniciarTurnoTeste();for(let i=0;i<1000&&!rotina.caixas.atendimentos().length;i++)avancar(.05);
 c.ordem=null;c.proximo=null;c.caminho=[];c.tile={...posto.cliente};
 rotina.caixas.tick(5);assert.equal(creditos(),1);assert.equal(c.estadoCliente,'saindo');
 rotina.encerrarTurnoTeste();rotina.tick(1);
 assert.equal(creditos(),1);assert.equal(rotina.caixas.pagamentos().length,1);
 assert.deepEqual(rotina.encerramentos(),[]);
});
test('encerrar durante travessia da escada preserva o trânsito e termina fisicamente na entrada',()=>{
 const {rotina,criar,clientes,movimento,avancar}=cena();
 const c=criar('indo_ao_setor','superior',0,14);
 assert.ok(movimento.ordenar(c.contratadoId,{x:7,y:23,pav:'terreo'}).ok);
 movimento.tick(.05);assert.ok(c.transito);const transito=c.transito;
 rotina.iniciarTurnoTeste();rotina.encerrarTurnoTeste();
 assert.equal(c.transito,transito);assert.equal(clientes.ocupantesRef()[0],c);
 avancar(100);assert.equal(clientes.ocupantesRef().length,0);
 assert.equal(c.pavimento,'terreo');assert.ok(clientes.naEntrada(c.tile.x,c.tile.y));
});
