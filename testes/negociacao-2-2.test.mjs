import test from 'node:test';
import assert from 'node:assert/strict';
import { iniciarNegociacao, avancarNegociacao } from '../amostra2/js3d/negociacao.js';

for (const [objecoes, humor, fora, percentual] of [
  [0,0,false,0], [7,0,false,14], [0,6,false,6], [7,6,false,20],
  [10,10,false,30], [7,6,true,14], [10,10,true,24],
]) {
  test('aceitação ' + percentual + '% com ' + [objecoes, humor, fora], () => {
    for (const valor of [percentual, percentual - 0.001].filter(x => x >= 0)) {
      const n = iniciarNegociacao('simples', { objecoes, humor }, fora);
      const sorteios = [0.99, valor / 100];
      const fim = avancarNegociacao(n, 20, () => sorteios.shift());
      assert.deepEqual(sorteios, []);
      if (valor < percentual) {
        assert.equal(fim, undefined);
        assert.equal(n.chanceSegunda, 50);
      } else {
        assert.equal(fim.tentativas, 1);
        assert.equal(fim.emoji, '😠');
      }
    }
  });
}

for (const [tipo, chance] of [['simples',50], ['vip',5]]) {
  test(tipo + ' — duas tentativas, três sorteios e um único desfecho', () => {
    for (const sucesso of [true, false]) {
      const n = iniciarNegociacao(tipo, { fechamento:7, humor:10 }, false);
      const valores = [0.99, 0.09, chance / 100 - (sucesso ? 0.001 : 0)];
      const avancar = dt => avancarNegociacao(n, dt, () => {
        assert.ok(valores.length);
        return valores.shift();
      }, () => 0.5);
      avancar(0.1);
      assert.equal(n.fala.vendedor, true);
      assert.equal(avancar(12.9), undefined);
      assert.equal(n.fala, null);
      avancar(1.5);
      assert.equal(n.fala.vendedor, false);
      assert.equal(avancar(11.49), undefined);
      assert.equal(valores.length, 1);
      const fim = avancar(0.01);
      assert.equal(fim.chance, chance);
      assert.equal(fim.tentativas, 2);
      assert.equal(fim.emoji, sucesso ? '😊' : '😠');
      assert.equal(avancar(100), fim);
      assert.equal(valores.length, 0);
    }
  });
}

test('ritmo moderado em 20 segundos, com pausas entre os balões', () => {
  const n = iniciarNegociacao('simples', {}, false);
  let anterior, falas = 0, pausa = 0;
  for (let i = 0; i < 399; i++) {
    avancarNegociacao(n, 0.05, assert.fail, () => 0.5);
    if (!n.fala) pausa++;
    else if (!anterior) {
      if (falas) assert.ok(pausa >= 18);
      assert.equal(n.fala.vendedor, falas++ % 2 === 0);
      pausa = 0;
    }
    anterior = n.fala;
  }
  assert.equal(falas, 5);
});
