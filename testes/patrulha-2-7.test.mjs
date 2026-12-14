import test from 'node:test';
import assert from 'node:assert/strict';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarRotinas} from '../amostra2/js3d/rotinas-funcionarios.js';
import {velocidadeAtendimento} from '../amostra2/js3d/velocidade-atendimento.js';
const rng=()=>{let n=17;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};};
function cena(especialidade='geral'){
 const piso={piso:{x:0,y:0,w:30,h:25},objetos:[],areasProibidas:[]};
 const loja=criarFuncionariosLoja({pisos:{terreo:piso}});
 const v={contratadoId:1,funcao:'vendedor',especialidade,pavimento:'terreo',tile:{x:3,y:3},posicao:{x:3.5,y:3.5},estado:'parado',caminho:[]};
 loja.ocupantesRef().push(v);
 const ps=[...Array.from({length:6},(_,i)=>({postoId:'movel-'+i,estruturaId:i<3?'cama':'sofa',categoria:'geral',pavimento:'terreo',acessos:[{x:3+i*4,y:8},{x:3+i*4,y:9}]})),
  {postoId:'portateis',categoria:'portatil',pavimento:'terreo',acessos:[{x:3,y:3},{x:4,y:3}]}];
 const postos={lista:()=>ps,obter:id=>ps.find(p=>p.postoId===id)};
 const movimento=criarMovimentoLoja({loja});
 const r=criarRotinas({loja,movimento,postos,rng:rng()});
 return {v,r,movimento,ps,passo(){r.tick(.05);movimento.tick(.05);}};
}
test('patrulha visita regiões distintas, pausa e não tem dono de exposição',()=>{
 const t=cena(),locais=new Set(),estados=new Set();
 for(let i=0;i<4000;i++){
  t.passo();const d=t.r.patrulha.destino(1);if(d)locais.add(d.x+','+d.y);
  estados.add(t.r.estadoDe(t.v));assert.equal(t.r.postoDe(1),null);
 }
 assert.ok(locais.size>8);assert.ok(estados.has('patrulhando'));assert.ok(estados.has('pausa_patrulha'));
});
test('Portáteis faz incursões e retorna à especialidade',()=>{
 const t=cena('portatil');let fora=false,voltou=false;
 for(let i=0;i<6000;i++){
  t.passo();const d=t.r.patrulha.destino(1);
  if(d?.y>=7)fora=true;
  if(fora&&d?.y<=4)voltou=true;
 }
 assert.ok(fora&&voltou);
});
test('atendimento interrompe patrulha sem manter posição reservada nem voltar ao último produto',()=>{
 const t=cena();for(let i=0;i<300;i++)t.passo();
 t.v.atendimento='atendendo';t.r.tick(.05);
 assert.equal(t.r.patrulha.destino(1),null);assert.equal(t.r.tilesReservados().size,0);
 delete t.v.atendimento;t.movimento.parar(1);t.r.tick(.05);
 assert.equal(t.r.estadoDe(t.v),'pausa_patrulha');assert.equal(t.r.postoDe(1),null);
});
test('velocidade de aproximação é 115% uma vez e retorna ao fator anterior',()=>{
 const v={estado:'andando',fatorVelocidade:.8};
 velocidadeAtendimento(v,true);assert.equal(v.fatorVelocidade,.8*1.15);
 velocidadeAtendimento(v,true);assert.equal(v.fatorVelocidade,.8*1.15);
 velocidadeAtendimento(v,false);assert.equal(v.fatorVelocidade,.8);
 v.estado='transportando';velocidadeAtendimento(v,true);assert.equal(v.fatorVelocidade,.8);
});
test('Geral alterna exposições quando há alternativas, em vez de apenas trocar o tile da mesma cama',()=>{
 const t=cena();let ultimoDestino=null,ultimoPosto=null,escolhas=0;
 for(let i=0;i<4000;i++){
  t.passo();const d=t.r.patrulha.destino(1);if(!d)continue;
  const k=d.x+','+d.y;
  if(k!==ultimoDestino){if(ultimoPosto)assert.notEqual(d.postoId,ultimoPosto);ultimoPosto=d.postoId;ultimoDestino=k;escolhas++;}
 }
 assert.ok(escolhas>5);
});
test('obra não cancela uma ordem externa usando o destino antigo de patrulha',()=>{
 const t=cena();for(let i=0;i<400&&!t.r.patrulha.destino(1);i++)t.passo();
 const d=t.r.patrulha.destino(1);assert.ok(d);
 assert.ok(t.movimento.ordenar(1,{x:1,y:1,pav:'terreo'}).ok);
 const indice=t.ps.findIndex(p=>p.postoId===d.postoId);t.ps.splice(indice,1);
 t.r.reavaliar();t.r.tick(.05);
 assert.deepEqual(t.v.ordem.destino,{x:1,y:1,pav:'terreo'});
});
