import test from 'node:test';
import assert from 'node:assert/strict';
import { orientarPersonagens } from '../amostra2/js3d/orientacao.js';

function dupla(id, pavimento) {
  const pessoa = x => ({ pavimento, tile:{x,y:3}, posicao:{x:x+.5,y:3.5},
    direcao:{dx:0,dy:1}, rotation:{y:0} });
  const v = Object.assign(pessoa(1), { contratadoId:id, atendimento:'aproximando' });
  const c = Object.assign(pessoa(3), { clienteId:id+10, rotina:{vendedorId:id},
    estadoCliente:'aguardando_atendimento' });
  return {v,c};
}
function avancar(pares, n=40) {
  const equipe = pares.map(p=>p.v), clientes = pares.map(p=>p.c).reverse();
  const f = {objeto:id=>equipe.find(v=>v.contratadoId===id)};
  const b = {objeto:id=>clientes.find(c=>c.clienteId===id)};
  for(let i=0;i<n;i++) orientarPersonagens(equipe,clientes,f,b,.05);
}
const perto = (a,b) => assert.ok(Math.abs(a-b)<.00001);

test('inicia a dois tiles, preserva caminhada e ignora escada e outros pisos',()=>{
  const p = dupla(1,'terreo'), {v,c}=p;
  v.proximo = {x:1,y:4};
  v.tile.x=0; avancar([p]); perto(v.rotation.y,0);
  v.tile.x=1; v.transito={}; avancar([p]); perto(v.rotation.y,0);
  v.transito=null; c.pavimento='superior'; avancar([p]); perto(v.rotation.y,0);
  c.pavimento='terreo'; avancar([p],1);
  assert.ok(v.rotation.y>0 && v.rotation.y<Math.PI/8);
  avancar([p]); perto(v.rotation.y,Math.PI/8); perto(c.rotation.y,0);
  v.direcao={dx:1,dy:0}; avancar([p]); perto(v.rotation.y,Math.PI/2);
});

test('duas conversas simultâneas em pisos distintos, estabilidade e liberação',()=>{
  const pares=[dupla(1,'terreo'),dupla(2,'superior')];
  for (const {v,c} of pares) {
    v.atendimento='atendendo'; c.estadoCliente='sendo_atendido';
    v.tile.x=c.tile.x+(v.contratadoId===1?-1:1); v.posicao.x=v.tile.x+.5;
  }
  const antes=pares.map(({v,c})=>JSON.stringify([v.posicao,c.posicao]));
  avancar(pares,1);
  assert.ok(pares[0].c.rotation.y<0 && pares[0].c.rotation.y>-Math.PI/2);
  avancar(pares);
  const angulos=pares.map(({v,c})=>[v.rotation.y,c.rotation.y]);
  avancar(pares,100);
  for (const [i,{v,c}] of pares.entries()) {
    perto(v.rotation.y,i===0?Math.PI/2:-Math.PI/2); perto(c.rotation.y,-v.rotation.y);
    assert.deepEqual([v.rotation.y,c.rotation.y],angulos[i]);
    assert.equal(JSON.stringify([v.posicao,c.posicao]),antes[i]);
    delete v.atendimento; delete c.rotina.vendedorId; c.estadoCliente='saindo';
  }
  avancar(pares);
  for(const {v,c} of pares){ perto(v.rotation.y,0); perto(c.rotation.y,0); }
});

test('cruza a fronteira angular pelo arco curto',()=>{
  const p=dupla(1,'terreo');
  delete p.v.atendimento;
  p.v.rotation.y=Math.PI-.01;
  p.v.direcao={dx:-.01,dy:-1};
  avancar([p],1);
  assert.ok(p.v.rotation.y>Math.PI-.01 && p.v.rotation.y<Math.PI+.01);
});

test('cliente no caixa olha só para a operadora reservada e retoma a caminhada',()=>{
 const {v,c}=dupla(1,'superior');
 delete v.atendimento;
 c.estadoCliente='no_caixa';
 v.posicao={x:3.5,y:1.5};c.posicao={x:3.5,y:3.5};
 const f={objeto:()=>v},b={objeto:()=>c};
 const vinculos=[{clienteId:c.clienteId,operadoraId:v.contratadoId}];
 for(let i=0;i<40;i++)orientarPersonagens([v],[c],f,b,.05,vinculos);
 assert.ok(Math.abs(Math.abs(c.rotation.y)-Math.PI)<.00001);
 assert.deepEqual(c.posicao,{x:3.5,y:3.5});
 c.estadoCliente='saindo';c.direcao={dx:1,dy:0};
 for(let i=0;i<40;i++)orientarPersonagens([v],[c],f,b,.05,[]);
 assert.ok(Math.abs(c.rotation.y-Math.PI/2)<.00001);
});
