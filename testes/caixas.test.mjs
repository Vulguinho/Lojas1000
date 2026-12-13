import test from 'node:test';
import assert from 'node:assert/strict';
import {tempoCaixa} from '../amostra2/js3d/caixas.js';
test('D-446 preserva decimais e cruza os vinte multiplicadores',()=>{
  const tipos={simples:1,comum:1.1,premium:1.2,vip:1.4}, agil=[1.2,1.1,1,.9,.8];
  for(const [tipo,m] of Object.entries(tipos))for(let a=1;a<=5;a++)
    assert.equal(tempoCaixa(4,tipo,a),11*m*agil[a-1]);
  assert.equal(tempoCaixa(1,'simples',2),5.5);
  assert.ok(Math.abs(tempoCaixa(4,'vip',1)-18.48)<1e-12);
  for(const n of [0,-1,null,1.5])assert.throws(()=>tempoCaixa(n,'simples',2));
});
