import test from 'node:test';
import assert from 'node:assert/strict';
import {criarCaminhadaTeste} from '../amostra2/js3d/caminhada-teste.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {MOVIMENTO_LOJA} from '../amostra2/dados/movimento-loja.js';
import {velocidadeAtendimento} from '../amostra2/js3d/velocidade-atendimento.js';
import {iniciarNegociacao,avancarNegociacao} from '../amostra2/js3d/negociacao.js';
function cena(cliente=false){
 const piso={piso:{x:0,y:0,w:30,h:20},objetos:[],areasProibidas:[]};
 const loja=criarFuncionariosLoja({pisos:{terreo:piso,superior:{...piso,objetos:[]}}});
 const o={contratadoId:1,...(cliente?{clienteId:'c1'}:{funcao:'vendedor'}),pavimento:'terreo',tile:{x:3,y:3},posicao:{x:3.5,y:3.5},caminho:[],estado:'parado'};
 loja.ocupantesRef().push(o);const teste=criarCaminhadaTeste();teste.definir('normal');
 const mov=criarMovimentoLoja({loja,multiplicadorCaminhada:teste.multiplicador,
  config:{...MOVIMENTO_LOJA,velocidadeTilesPorSegundo:cliente?1.5:2},
  ligacoes:[{terreo:{x:3,y:3},superior:{x:3,y:8},degraus:6}]});
 mov.ordenar(1,{x:25,y:3});return {o,mov,teste};
}
test('clientes e vendedores andam 15% mais, sem alterar os valores base',()=>{
 for(const cliente of [false,true]){
  const normal=cena(cliente),dinamico=cena(cliente);dinamico.teste.definir('dinamico');
  for(let i=0;i<20;i++){normal.mov.tick(.05);dinamico.mov.tick(.05);}
  const a=normal.o.posicao.x-3.5,b=dinamico.o.posicao.x-3.5;
  assert.ok(Math.abs(b/a-1.15)<1e-9);assert.equal(dinamico.mov.config().velocidadeTilesPorSegundo,cliente?1.5:2);
 }
});
test('comparação não acumula fatores, não troca ordem, caminho ou posição',()=>{
 const t=cena();const ordem=t.o.ordem,caminho=t.o.caminho,posicao=t.o.posicao;
 for(let i=0;i<100;i++){t.teste.definir('dinamico');t.teste.definir('normal');}
 assert.equal(t.o.ordem,ordem);assert.equal(t.o.caminho,caminho);assert.equal(t.o.posicao,posicao);
 assert.equal(t.o.fatorVelocidade,undefined);assert.throws(()=>t.teste.definir('2x'));
 t.teste.definir('dinamico');assert.equal(t.teste.multiplicador({funcao:'operadora_caixa'}),1);
});
test('bônus de chamado soma seu efeito uma vez, sem acumular a cada quadro',()=>{
 const t=cena();t.teste.definir('dinamico');
 for(let i=0;i<100;i++)velocidadeAtendimento(t.o,true);
 assert.equal(t.o.fatorVelocidade,1.15);
 t.mov.tick(.5);assert.ok(Math.abs(t.o.posicao.x-3.5-2*1.15*1.15*.5)<1e-9);
 velocidadeAtendimento(t.o,false);assert.equal(t.o.fatorVelocidade,undefined);
 assert.equal(t.teste.multiplicador(t.o),1.15);
});
test('circulação lenta e fatores especiais permanecem proporcionais',()=>{
 const t=cena(true);t.teste.definir('dinamico');t.o.fatorVelocidade=.5;
 t.mov.tick(1);assert.ok(Math.abs(t.o.posicao.x-3.5-1.5*.5*1.15)<1e-9);
 assert.equal(t.o.fatorVelocidade,.5);
 const v=cena();v.o.transportando=true;velocidadeAtendimento(v.o,true);assert.equal(v.o.velocidadeAbordagem,undefined);
});
test('escada mantém duração fixa nos dois modos e para os dois tipos',()=>{
 for(const modo of ['normal','dinamico','dinamico13225','dinamico145475'])for(const cliente of [true,false]){
  const t=cena(cliente);t.teste.definir(modo);t.mov.parar(1);
  t.mov.ordenar(1,{x:3,y:8,pav:'superior'});t.mov.tick(.05);assert.ok(t.o.transito);
  for(let i=0;i<59;i++)t.mov.tick(.05);assert.ok(t.o.transito);
  t.mov.tick(.051);assert.equal(t.o.transito,null);assert.equal(t.o.pavimento,'superior');
 }
});
test('negociação recebe o mesmo tempo real mesmo com caminhada dinâmica simultânea',()=>{
 for(const modo of ['normal','dinamico','dinamico13225','dinamico145475']){
  const t=cena();t.teste.definir(modo);const n=iniciarNegociacao('simples',{fechamento:6},false);
  for(let i=0;i<279;i++){t.mov.tick(.05);assert.equal(avancarNegociacao(n,.05,()=>0),undefined);}
  const resultado=avancarNegociacao(n,.05,()=>0);assert.equal(resultado.duracao,14);assert.equal(n.tempo.toFixed(2),'14.00');
 }
});

test('novo TESTE inicia em ×1,45475 e representa 10% sobre ×1,3225 uma única vez',()=>{
 const estado=criarCaminhadaTeste().estado();assert.equal(estado.multiplicador,1.45475);
 for(const cliente of [false,true]){
  const anterior=cena(cliente),novo=cena(cliente);anterior.teste.definir('dinamico13225');novo.teste.definir('dinamico145475');
  for(let i=0;i<100;i++)novo.teste.definir('dinamico145475');
  for(let i=0;i<20;i++){anterior.mov.tick(.05);novo.mov.tick(.05);}
  assert.ok(Math.abs((novo.o.posicao.x-3.5)/(anterior.o.posicao.x-3.5)-1.1)<1e-9);
  assert.equal(novo.o.fatorVelocidade,undefined);
 }
});
test('chamado mantém apenas seu bônus sobre ×1,45475 e restaura sem perder a marcha',()=>{
 const t=cena();t.teste.definir('dinamico145475');for(let i=0;i<100;i++)velocidadeAtendimento(t.o,true);
 t.mov.tick(.5);assert.ok(Math.abs(t.o.posicao.x-3.5-2*1.45475*1.15*.5)<1e-9);
 assert.equal(t.o.fatorVelocidade,1.15);velocidadeAtendimento(t.o,false);
 assert.equal(t.o.fatorVelocidade,undefined);assert.equal(t.teste.multiplicador(t.o),1.45475);
});
