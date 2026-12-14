import test from 'node:test';
import assert from 'node:assert/strict';
import {criarInteracaoCaixa,SIMBOLOS_CAIXA} from '../amostra2/js3d/interacao-caixa.js';
const cliente=(id,estado='no_caixa')=>({clienteId:id,estadoCliente:estado,rotina:{},proximo:null,transito:null});
test('apenas símbolos autorizados, alternância e pausas em múltiplos caixas',()=>{
 const m=criarInteracaoCaixa(),cs=[cliente('c1'),cliente('c2'),cliente('fila','aguardando_caixa')];
 const v=[{clienteId:'c1',operadoraId:'op1'},{clienteId:'c2',operadoraId:'op2'},{clienteId:'fila',operadoraId:'op3'}];
 const antes=JSON.stringify([cs,v]),coletas=new Map(),ultimo=new Map(),vazios=new Set();
 for(let i=0;i<500;i++){
  const falas=m.atualizar(cs,v,i*.05);
  assert.ok(!falas.has('fila'));
  for(const c of cs.slice(0,2)){
   const f=falas.get(c.clienteId);
   if(!f){vazios.add(c.clienteId);continue;}
   assert.ok(SIMBOLOS_CAIXA.includes(f.simbolo));
   if(ultimo.get(c.clienteId)!==f){
    const lista=coletas.get(c.clienteId)||[];
    if(lista.length){assert.notEqual(f.operadora,lista.at(-1).operadora);assert.notEqual(f.simbolo,lista.at(-1).simbolo);}
    lista.push(f);coletas.set(c.clienteId,lista);ultimo.set(c.clienteId,f);
   }
  }
 }
 assert.equal(vazios.size,2);assert.ok([...coletas.values()].every(l=>l.length>=6));
 assert.equal(JSON.stringify([cs,v]),antes);
});
test('pagamento, saída, perda de vínculo e movimento limpam os balões',()=>{
 for(const alterar of [c=>c.rotina.pagamento={concluido:true},c=>c.estadoCliente='saindo',c=>c.proximo={x:2,y:3},c=>c.transito={} ]){
  const m=criarInteracaoCaixa(),c=cliente('c'),v=[{clienteId:'c',operadoraId:'op'}];
  m.atualizar([c],v,0);assert.equal(m.atualizar([c],v,1).size,1);
  alterar(c);assert.equal(m.atualizar([c],v,1.1).size,0);
 }
 const m=criarInteracaoCaixa(),c=cliente('c'),v=[{clienteId:'c',operadoraId:'op'}];
 m.atualizar([c],v,0);m.atualizar([c],v,1);
 assert.equal(m.atualizar([c],[],1.1).size,0);
});
