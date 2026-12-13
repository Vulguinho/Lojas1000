import test from 'node:test';
import assert from 'node:assert/strict';
import { criarZoomMagnetico } from '../amostra2/js3d/zoom-magnetico.js';
import { iniciarNegociacao, avancarNegociacao } from '../amostra2/js3d/negociacao.js';

test('pinça e roda percorrem a mesma faixa em ambos os pisos', () => {
  const z = criarZoomMagnetico({ zoomMin:1, zoomMax:2.6, zoomInicial:1, pavimentoInicial:'superior', pincaSens:1.4 });
  for (const [piso, mix] of [['superior',0], ['terreo',1]]) {
    z.definirPavimento(piso);
    for (const gesto of [z.processarPinca, z.processarRoda]) {
      for (const [fator, limite] of [[1.02,2.6], [0.98,1]]) {
        z.iniciarGesto();
        for (let i=0; i<60; i++) {
          gesto(fator);
          assert.equal(z.mix, mix);
        }
        z.finalizarGesto();
        z.atualizar(performance.now()+500);
        assert.equal(z.zoom, limite);
      }
    }
  }
});

test('trocar de piso preserva inclusive a antiga zona de transição', () => {
  const z = criarZoomMagnetico({ zoomMin:1, zoomMax:2.6, zoomInicial:1, pavimentoInicial:'superior' });
  for (const nivel of [1, 1.04, 1.13, 1.22, 1.9, 2.6]) {
    z.definirZoom(nivel);
    for (const piso of ['terreo', 'superior']) {
      z.definirPavimento(piso);
      assert.equal(z.zoom, nivel);
      assert.equal(z.mix, piso === 'terreo' ? 1 : 0);
    }
  }
});

for (const retomar of [false, true]) {
  test('ritmo e desfecho de 10 a 20 s com retomada ' + retomar, () => {
    let seed = 42;
    const visual = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let fechamento=0; fechamento<=10; fechamento++) {
      for (const sucesso of [true, false]) {
        for (let i=0; i<50; i++) {
          const n = iniciarNegociacao('simples', { fechamento, humor:10 }, false);
          const fila = retomar ? [0.99, 0, sucesso ? 0 : 0.99] : sucesso ? [0] : [0.99, 0.99];
          const falas = [];
          for (let frame=0; frame<810 && !n.resultado; frame++) {
            const anterior = n.fala;
            avancarNegociacao(n, 0.05, () => fila.shift(), visual);
            if (n.fala && n.fala !== anterior) {
              assert.equal(anterior, null);
              falas.push(n.fala.vendedor);
            }
          }
          assert.equal(fila.length, 0);
          assert.equal(n.resultado.emoji, sucesso ? '😊' : '😠');
          falas.push(false); // reação definitiva do cliente
          assert.equal(falas.length, retomar ? 8 : 6);
          assert.ok(falas.every((v, k) => v === (k % 2 === 0)));
        }
      }
    }
  });
}
