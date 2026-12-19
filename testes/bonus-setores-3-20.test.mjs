import test from 'node:test'; import assert from 'node:assert/strict';
import { criarSetores } from '../amostra2/js3d/setores.js';
import { iniciarNegociacao, avancarNegociacao } from '../amostra2/js3d/negociacao.js';
import { PARAMETROS_SETORISTA_POR_RARIDADE as P, VISUAL_RARIDADE } from '../amostra2/dados/setores.js';
const mundo = () => criarSetores({ objetos: () => [], limites: () => ({ w: 30, h: 30 }), bloqueado: () => false });
const area = (x, y) => ({ x, y, w: 4, h: 4 });

test('tabela de bônus por raridade (D-704)', () => {
  assert.deepEqual({ ...P.simples }, { negociacao: 1.10, consumoEstamina: 0.85, perdaHumor: 0.90, eficienciaReposicao: 1.10 });
  assert.deepEqual({ ...P.comum }, { negociacao: 1.15, consumoEstamina: 0.80, perdaHumor: 0.85, eficienciaReposicao: 1.15 });
  assert.deepEqual({ ...P.premium }, { negociacao: 1.20, consumoEstamina: 0.75, perdaHumor: 0.80, eficienciaReposicao: 1.20 });
  assert.deepEqual(Object.keys(VISUAL_RARIDADE), ['simples', 'comum', 'premium']);
});
test('bônus usa a raridade real do setor, só dentro dele, sem acumular entre setores', () => {
  const S = mundo(); const a = S.criar({ departamento: 'sofas', pavimento: 'terreo', area: area(2, 2) }).setor, b = S.criar({ departamento: 'refrigeradores', pavimento: 'terreo', area: area(12, 2) }).setor;
  S.definirNivel(b.id, 'premium'); assert.equal(S.definirNivel(b.id, 'lendario'), false);
  S.designar('v1', a.id); S.designar('v2', b.id);
  let r = S.bonusSetorista('v1', 'terreo', 3, 3); assert.equal(r.ativo, true); assert.equal(r.nivel, 'simples'); assert.equal(r.negociacao, 1.10); assert.equal(r.consumoEstamina, 0.85);
  r = S.bonusSetorista('v2', 'terreo', 13, 3); assert.equal(r.nivel, 'premium'); assert.equal(r.perdaHumor, 0.80); assert.equal(r.eficienciaReposicao, 1.20);
  r = S.bonusSetorista('v2', 'terreo', 3, 3); assert.equal(r.ativo, false); assert.equal(r.negociacao, 1);          // dentro de OUTRO setor: nada
  S.designar('v1', b.id); r = S.bonusSetorista('v1', 'terreo', 3, 3); assert.equal(r.ativo, false);                  // um setorista = um setor
  r = S.bonusSetorista('v1', 'terreo', 13, 3); assert.equal(r.nivel, 'premium'); assert.equal(r.negociacao, 1.2);   // nunca soma 1.1×1.2
});
test('negociação: modificador relativo sobre o atributo, limite 10 preservado', () => {
  const n = (neg, f) => { const x = iniciarNegociacao('simples', { negociacao: neg, fechamento: 0, objecoes: 0, humor: 0 }, false); x.fatorSetorista = f; avancarNegociacao(x, 99, () => 0.99); return x.resultado ?? avancarNegociacao(x, 99, () => 0.99); };
  assert.equal(n(5, 1).negociacao, 5); assert.ok(Math.abs(n(5, 1.2).negociacao - 6) < 1e-9);
  assert.equal(n(10, 1.2).negociacao, 10);
  assert.ok(n(5, 1.2).chance > n(5, 1).chance);
});
