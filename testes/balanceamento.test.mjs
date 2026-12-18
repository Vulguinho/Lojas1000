import test from 'node:test';
import assert from 'node:assert/strict';
import {CLIENTES,pacienciaInicialTeste} from '../amostra2/dados/clientes.js';
import {fluxoDiarioTeste,sementeDadoTeste} from '../amostra2/js3d/fluxo-diario-teste.js';
import {gerarAgendaOndas as gerarAgendaOndasBase} from '../amostra2/js3d/agendamento-ondas.js';
const gerarAgendaOndas=(t,o={})=>gerarAgendaOndasBase(t,{janela:{inicioChegadas:0,fimChegadas:210},...o}); // [3.13] janela legada de 210 s nestes testes
import {rngDiaTeste} from '../amostra2/js3d/cenario-fluxo-teste.js';

test('apenas o limite inicial recebe o fator de paciência',()=>{
 assert.deepEqual([10,15,20,60].map(pacienciaInicialTeste),[7.5,11.25,15,45]);
 assert.equal(CLIENTES.pacienciaSeg,45);
 assert.equal(CLIENTES.ultimaTentativaSeg,10);
});

const base={coracoes:0,diferentes:0,comuns:0,premium:0,estagio:1,evento:false};
const simular=(dados,...faces)=>fluxoDiarioTeste({...base,...dados},()=> (faces.shift()-.5)/6);
test('D-443: dado simples, estágios e reputação',()=>{
 assert.deepEqual([1,2,3,4,5,6].map(f=>simular({},f).fator),[.7,.85,1,1.1,1.2,1.3]);
 assert.deepEqual([1,2,3].map(estagio=>simular({estagio,coracoes:2},3).total),[20,23,26]);
 assert.equal(simular({coracoes:2},1).fator,.7);
 assert.equal(simular({coracoes:3},1).fator,.85);
});
test('D-443: evento ajusta os dois dados antes da soma',()=>{
 const evento={evento:true};
 assert.deepEqual([[1,1],[1,2],[2,2],[3,3],[4,3],[5,4],[5,5],[5,6],[6,6]].map(d=>simular(evento,...d).fator),
  [1.1,1.1,1.25,1.25,1.4,1.4,1.55,1.55,1.7]);
 assert.deepEqual(simular({...evento,coracoes:3},1,1),{total:30,bonus:0,dados:[2,2],fator:1.25});
});
test('variedade e nível limitados sem limitar estágio nem dados',()=>{
 assert.equal(simular({diferentes:5,comuns:3,premium:1},3).bonus,45);
 const dados={diferentes:10,comuns:6,premium:3,estagio:3};
 assert.deepEqual(simular(dados,6),{total:31,bonus:55,dados:[6],fator:1.3});
 assert.deepEqual(simular({...dados,evento:true},6,6),{total:45,bonus:70,dados:[6,6],fator:1.7});
 assert.throws(()=>fluxoDiarioTeste({}));
 assert.throws(()=>simular({diferentes:2,comuns:3},1));
});
test('sete faixas de 30s preservam quotas e primeira chegada em dias diferentes',()=>{
 const pesos=[2,3,4,6,5,3,2];
 for(const total of [8,12,17,20,25,26,31,50,82,100])for(let dia=1;dia<=100;dia++){
  const a=gerarAgendaOndas(total,{rng:rngDiaTeste(dia)});
  assert.equal(a.length,total);assert.equal(a[0].segundo,0);
  const hist=Array(7).fill(0);
  for(const e of a)hist[Math.floor(e.segundo/30)]++;
  assert.equal(hist.length,7);
  hist.forEach((n,i)=>assert.ok(Math.abs(n-total*pesos[i]/25)<1));
  if(total===25)assert.deepEqual(hist,pesos);
 }
});
test('dias consecutivos variam e a mesma semente reproduz o sorteio',()=>{
 const serie=()=>Array.from({length:100},(_,i)=>fluxoDiarioTeste(base,rngDiaTeste(sementeDadoTeste(i+1))).dados[0]);
 assert.deepEqual(serie(),serie());
 assert.equal(new Set(serie()).size,6);
});
