import test from 'node:test';
import assert from 'node:assert/strict';
import {PESOS_COMPORTAMENTOS_CLIENTES_TESTE as PESOS} from '../amostra2/dados/comportamentos-clientes-teste.js';
import {sortearComportamento,definirComportamentoEntrada} from '../amostra2/js3d/comportamento-entrada.js';
import {criarRotinaClientes} from '../amostra2/js3d/rotina-clientes.js';
import {CLIENTES} from '../amostra2/dados/clientes.js';
test('configuração central é provisória: A 50%, B 25%, C 25%',()=>{
 assert.deepEqual(PESOS,{produto:50,aguardar:25,vendedor:25});
 assert.ok(Object.isFrozen(PESOS));
});
test('limites determinísticos do sorteio individual',()=>{
 for(const [n,modo]of [[0,'produto'],[.499999,'produto'],[.5,'aguardar'],[.749999,'aguardar'],[.75,'vendedor'],[.999999,'vendedor']])
  assert.equal(sortearComportamento(()=>n),modo);
 assert.throws(()=>sortearComportamento(()=>1));
 assert.throws(()=>sortearComportamento(()=>NaN));
});
test('vinte valores distribuídos nos intervalos produzem 10/5/5 sem quota no jogo',()=>{
 const soma={produto:0,aguardar:0,vendedor:0};
 for(let i=0;i<20;i++)soma[sortearComportamento(()=>(i+.5)/20)]++;
 assert.deepEqual(soma,{produto:10,aguardar:5,vendedor:5});
 assert.ok(Array.from({length:20},()=>sortearComportamento(()=>.1)).every(m=>m==='produto'));
});
test('escolha única não muda produto, tipo, paciência ou dinheiro',()=>{
 const c={tipo:'premium',dinheiro:123,rotina:{desejo:'cama',paciencia:42}};
 let n=0;
 assert.equal(definirComportamentoEntrada(c,'automatico',()=>{n++;return .8;}),'vendedor');
 for(let i=0;i<100;i++)assert.equal(definirComportamentoEntrada(c,'automatico',()=>{throw Error('sorteio repetido');}),'vendedor');
 assert.equal(n,1);assert.equal(c.rotina.desejo,'cama');assert.equal(c.rotina.paciencia,42);
 assert.equal(c.tipo,'premium');assert.equal(c.dinheiro,123);
});
test('forçar A, B e C não consome sorteio e permanece estável',()=>{
 for(const modo of ['produto','aguardar','vendedor']){
  const c={rotina:{}};
  assert.equal(definirComportamentoEntrada(c,modo,()=>{throw Error('sorteio indevido');}),modo);
  assert.equal(definirComportamentoEntrada(c,'automatico'),modo);
  assert.equal(c.rotina.origemComportamento,modo);
 }
});
function entrada(){
 const vivos=[];let seq=0,sorteios=0,permitir=true;
 const clientes={ocupantesRef:()=>vivos,loja:{andavelEstatico:()=>true},
  reservados:()=>new Set(),naEntrada:()=>false,criar(){
   if(!permitir)return {ok:false,motivo:'limite'};
   const id='cli-'+ ++seq;vivos.push({clienteId:id,contratadoId:id,pavimento:'terreo',tile:{x:5,y:5},estadoCliente:'chegando',
    rotina:{bloqueios:new Map(),paciencia:60,retentar:0}});return{ok:true,clienteId:id};
  }};
 const config={...CLIENTES,chegadaAutomatica:{ligadaInicial:true,intervaloSeg:8}};
 const r=criarRotinaClientes({clientes,config,postos:{lista:()=>[],obter:()=>null},movimento:{parar(){},ordenar:()=>({ok:false})},
   rngComportamento:()=>{sorteios++;return .8;}});
 return {r,vivos,clientes,sorteios:()=>sorteios,bloquear:()=>permitir=false};
}
test('chegada automática mantém intervalo de 8 s e usa o sorteio uma vez por entrada',()=>{
 const t=entrada();t.r.tick(7.9);assert.equal(t.vivos.length,0);t.r.tick(.1);
 assert.equal(t.vivos.length,1);assert.equal(t.vivos[0].rotina.comportamentoTeste,'vendedor');
 for(let i=0;i<20;i++)t.r.tick(.05);
 assert.equal(t.sorteios(),1);
 t.r.tick(7);assert.equal(t.vivos.length,2);assert.equal(t.sorteios(),2);
});
test('entrada recusada não sorteia; chamar sem argumento é automático; chamada forçada não sorteia',()=>{
 const t=entrada();t.r.definirAutomatico(false);t.r.chamar();
 assert.equal(t.sorteios(),1);t.r.chamar('produto');assert.equal(t.sorteios(),1);
 t.bloquear();assert.equal(t.r.chamar().ok,false);assert.equal(t.sorteios(),1);
});
test('entrada direta pela fábrica é classificada no primeiro processamento, sem novo sorteio nos ticks',()=>{
 const t=entrada();t.r.definirAutomatico(false);t.clientes.criar();
 assert.equal(t.sorteios(),0);t.r.tick(.05);assert.equal(t.sorteios(),1);
 for(let i=0;i<30;i++)t.r.tick(.05);assert.equal(t.sorteios(),1);
});
test('início de B/C preserva um desejo real já definido, mesmo com outra peça na primeira posição',async()=>{
 const {criarAbordagens}=await import('../amostra2/js3d/abordagens.js');
 const ps=[{postoId:'sofa',produtoId:'sofa',acessos:[{x:1,y:1}]},{postoId:'cama',produtoId:'cama',acessos:[{x:2,y:2}]}];
 const a=criarAbordagens({postos:{lista:()=>ps},afastarDaEntrada(){}});
 for(const modo of ['aguardar','vendedor']){
  const c={pavimento:'terreo',tile:{x:4,y:4},tipo:'premium',rotina:{desejo:'cama',paciencia:42}};
  a.iniciar(c,modo);
  assert.equal(c.rotina.desejo,'cama');assert.equal(c.rotina.postoId,'cama');
  assert.equal(c.rotina.paciencia,42);assert.equal(c.tipo,'premium');
 }
});
