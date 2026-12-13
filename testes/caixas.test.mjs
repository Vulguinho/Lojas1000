import test from 'node:test';
import assert from 'node:assert/strict';
import {tempoCaixa} from '../amostra2/js3d/caixas.js';
test('D-503 retira Agilidade individual e preserva unidades e tipos',()=>{
  const tipos={simples:1,comum:1.1,premium:1.2,vip:1.4};
  for(const [tipo,m] of Object.entries(tipos))
    assert.equal(tempoCaixa(4,tipo),11*m);
  assert.equal(tempoCaixa(1,'simples'),5);
  for(const n of [0,-1,null,1.5])assert.throws(()=>tempoCaixa(n,'simples'));
});
