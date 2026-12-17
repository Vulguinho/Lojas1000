import test from 'node:test';
import assert from 'node:assert/strict';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {criarOperadorasFixas} from '../amostra2/js3d/operadoras-fixas.js';
import {criarRecrutamento} from '../amostra2/js3d/recrutamento.js';
test('capital oficial, desbloqueio sequencial, dupla compra e saldo real',()=>{
 const e=criarEconomia(),g=criarOperadorasFixas();
 assert.equal(e.saldo(),1500000);
 assert.equal(e.comprarCaixa(g,3).ok,false);
 for(const [nivel,custo] of [[2,100000],[3,250000],[4,500000]]){
  const saldo=e.saldo();assert.equal(e.comprarCaixa(g,nivel).ok,true);
  assert.equal(e.saldo(),saldo-custo);assert.equal(g.bonus().ativos,nivel);
  assert.equal(e.comprarCaixa(g,nivel).ok,false);assert.equal(e.saldo(),saldo-custo);
 }
 assert.equal(e.saldo(),650000);
});
test('sem saldo não desbloqueia nem debita parcialmente',()=>{
 const e=criarEconomia({saldoInicial:99999}),g=criarOperadorasFixas();
 assert.equal(e.comprarCaixa(g,2).ok,false);
 assert.equal(e.saldo(),99999);assert.equal(g.resumo()[1].desbloqueado,false);
});
test('lançamentos têm origem, idempotência e validação, consultas são cópias',()=>{
 const e=criarEconomia({saldoInicial:0});
 const t={id:'1',origem:'fixture',tipo:'entrada',centavos:100};
 e.registrar(t);e.registrar(t);assert.equal(e.saldo(),100);
 assert.throws(()=>e.registrar({...t,centavos:101}));
 assert.throws(()=>e.registrar({...t,id:'2',centavos:.5}));
 assert.equal(e.registrar({id:'3',origem:'fixture',tipo:'despesa',centavos:101}).ok,false);
 e.estado().livro[0].centavos=0;assert.equal(e.estado().livro[0].centavos,100);
});
test('pagamentos de TESTE e sem produto/preço reais nunca creditam',()=>{
 const e=criarEconomia();const antes=e.saldo();
 e.registrarPagamento({id:1,concluido:true,teste:true},{unidades:1});
 e.registrarPagamento({id:2,concluido:true},{itens:[{produtoId:'x',quantidade:1,preco:100}]});
 assert.equal(e.saldo(),antes);assert.equal(e.estado().pagamentos.length,2);
 assert.ok(e.estado().pagamentos.every(p=>p.centavos===null));
 e.registrarPagamento({id:1,concluido:true});assert.equal(e.estado().pagamentos.length,2);
});
test('adaptador futuro exige preço de fonte oficial e quantidade válida, crédito único após conclusão',()=>{
 const e=criarEconomia({saldoInicial:0,precoOficial:id=>id==='fixture'?123:null});
 const compra={itens:[{produtoId:'fixture',quantidade:2}]};
 e.registrarPagamento({id:1,concluido:false},compra);assert.equal(e.saldo(),0);
 e.registrarPagamento({id:1,concluido:true},compra);e.registrarPagamento({id:1,concluido:true},compra);
 assert.equal(e.saldo(),246);
});
test('fechamento calendário de dez dias, ativos, repetição e inativos',()=>{
 const e=criarEconomia();let ativos=2;
 const r=criarRecrutamento({aoFecharMes:mes=>e.fecharMes(mes,ativos)});
 r.avancarDias(8);assert.equal(e.saldo(),1500000);
 r.avancarDia();assert.equal(e.saldo(),1500000);
 r.avancarDia();assert.equal(e.saldo(),1440000); // 3.11d (D-504 volta a valer): 2 ativos = 2 pagas, o 1º posto também paga salário
 e.fecharMes(1,4);assert.equal(e.saldo(),1440000);
 ativos=0;r.avancarMes();assert.equal(e.saldo(),1440000);
 ativos=4;r.avancarMes();assert.equal(e.saldo(),1320000); // 4 pagas
});
test('3.11d: todos os postos ativos pagam R$ 300/mês (inclusive o 1º, da equipe inicial); folha registra ativos e pagos',()=>{
 const e=criarEconomia();
 assert.deepEqual([e.fecharMes(1,1).centavos,e.fecharMes(2,3).centavos,e.fecharMes(3,0).centavos],[30000,90000,0]);
 assert.equal(e.fecharMes(2,3).pagos,3);assert.equal(e.saldo(),1380000);
});
test('salário sem saldo registra obrigação sem criar dívida ou cobrança dupla',()=>{
 const e=criarEconomia({saldoInicial:0});
 assert.equal(e.fecharMes(1,2).estado,'pendente_saldo');
 e.fecharMes(1,2);assert.equal(e.estado().folhas.length,1);assert.equal(e.saldo(),0);
});
