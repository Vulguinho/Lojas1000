import test from 'node:test';
import assert from 'node:assert/strict';
import {criarOperadorasFixas} from '../amostra2/js3d/operadoras-fixas.js';
import {dadosGestaoCaixas} from '../amostra2/js3d/gestao-caixas-ui.js';
test('gestão projeta próximos custos e salários sem alterar a operação',()=>{
 const g=criarOperadorasFixas();
 for(let n=1;n<=4;n++){
  const antes=JSON.stringify(g.resumo()),d=dadosGestaoCaixas(g);
  assert.equal(d.desbloqueados,n);assert.equal(d.ativos,n);
  assert.equal(d.mensal,n*300);
  assert.equal(d.proximo,n===4?null:n+1);
  assert.equal(d.custo,[1000,2500,5000,null][n-1]);
  assert.equal(d.mensalApos,n===4?null:(n+1)*300);
  assert.equal(JSON.stringify(g.resumo()),antes);
  if(n<4){g.desbloquearTeste('caixa-'+(n+1));g.definirAtivo('caixa-'+(n+1),true);}
 }
 g.definirAtivo('caixa-4',false);
 const d=dadosGestaoCaixas(g);
 assert.equal(d.desbloqueados,4);assert.equal(d.ativos,3);assert.equal(d.mensal,900);
 assert.equal(d.bonus.agilidade,.08);assert.equal(d.bonus.organizacao,.06);
});
