import test from 'node:test';
import assert from 'node:assert/strict';
import {criarEscolhaExposicoes} from '../amostra2/js3d/escolha-exposicoes.js';
const ps=[
 {postoId:'perto',produtoId:'cama',pavimento:'terreo',acessos:[{x:2,y:2}]},
 {postoId:'longe',produtoId:'cama',pavimento:'terreo',acessos:[{x:20,y:2}]},
 {postoId:'outro',produtoId:'sofa',pavimento:'terreo',acessos:[{x:4,y:4}]},
];
const cli=()=>({pavimento:'terreo',tile:{x:0,y:0},rotina:{desejo:'cama',bloqueios:new Map()}});
test('exposição distante compatível continua selecionável; não altera o desejo',()=>{
 for(const [n,id]of [[0,'perto'],[.99,'longe']]){
  const c=cli(),f=criarEscolhaExposicoes({postos:{lista:()=>ps},clientes:()=>[],rng:()=>n,
   candidato:(c,p)=>({tile:p.acessos[0],passos:p.postoId==='longe'?22:4})});
  assert.equal(f(c).postoId,id);assert.equal(c.rotina.desejo,'cama');
 }
});
test('concentração reduz peso, sem tornar o produto território exclusivo',()=>{
 const c=cli(),outros=Array.from({length:4},()=>({pavimento:'terreo',tile:{x:2,y:2},rotina:{postoId:'perto'}}));
 const f=criarEscolhaExposicoes({postos:{lista:()=>ps},clientes:()=>outros,rng:()=>.4,candidato:(c,p)=>({tile:p.acessos[0],passos:5})});
 assert.equal(f(c).postoId,'longe');
});
test('opções sem caminho ou bloqueadas são descartadas antes do sorteio',()=>{
 const c=cli();c.rotina.bloqueios.set('perto',10);
 const f=criarEscolhaExposicoes({postos:{lista:()=>ps},clientes:()=>[],rng:()=>0,candidato:(c,p)=>p.postoId==='longe'?null:{tile:p.acessos[0],passos:5}});
 assert.equal(f(c),null);assert.equal(c.rotina.desejo,'cama');
});
