import test from 'node:test';
import assert from 'node:assert/strict';
import { criarZoomMagnetico } from '../amostra2/js3d/zoom-magnetico.js';
import { iniciarNegociacao, avancarNegociacao } from '../amostra2/js3d/negociacao.js';

const camera = zoomInicial => criarZoomMagnetico({
  zoomMin:1, zoomMax:2.6, zoomInicial, desceIni:1.85, desceFim:2.10,
  pincaSens:1.4, resistForca:0.025, resistLarg:0.06,
});

test('patamares de zoom e transição contínua', () => {
  const z = camera(1);
  for (const [nivel,mix] of [[1,0],[1.85,0],[1.975,.5],[2.10,1],[2.6,1]]) {
    z.definirZoom(nivel);
    assert.ok(Math.abs(z.mix-mix)<1e-10);
  }
});

test('a pinça contínua ultrapassa o ímã nos dois sentidos', () => {
  const z = camera(1);
  for (const [fator,limite] of [[1.01,2.6],[.99,1]]) {
    z.iniciarGesto();
    for (let i=0;i<100;i++) z.processarPinca(fator);
    z.finalizarGesto();
    z.atualizar(performance.now()+600);
    assert.equal(z.zoom,limite);
  }
});

test('resistência e retorno à borda após ajuste curto', () => {
  for (const [nivel,fator] of [[1.85,1.01],[2.10,.99]]) {
    const z = camera(nivel);
    z.iniciarGesto();
    z.processarPinca(fator);
    assert.ok(Math.abs(z.zoom-nivel)<Math.abs(nivel*(fator**1.4-1)));
    z.finalizarGesto();
    z.atualizar(performance.now()+600);
    assert.equal(z.zoom,nivel);
  }
});

test('a roda não deixa a visão presa entre andares', () => {
  const z = camera(1.85);
  for (const [fator,limite] of [[1.08,2.10],[.93,1.85]]) {
    z.processarRoda(fator);
    assert.ok(z.mix>0 && z.mix<1);
    z.atualizar(performance.now()+600);
    assert.equal(z.zoom,limite);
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

test('o térreo permite afastar até 1,25 sem perder a aproximação do superior', () => {
  const z = criarZoomMagnetico({
    zoomMin:1, zoomMax:2.6, zoomInicial:1, desceIni:1.85, desceFim:2.10,
    sobeInicio:1.25, sobeFim:1,
  });
  for (const [nivel,mix] of [[1.85,0],[2.10,1],[1.85,1],[1.5,1],[1.25,1],[1.125,.5],
    [1.5,1],[1,0],[1.5,0],[1.85,0]]) {
    z.definirZoom(nivel);
    assert.equal(z.mix,mix);
  }
  for (const [nivel,fator,mix] of [[1.85,1.06,1],[1.25,.94,0]]) {
    z.definirZoom(nivel);
    z.processarRoda(fator);
    z.atualizar(performance.now()+1000);
    assert.equal(z.mix,mix);
  }
});

test('a borda mantém o térreo e fechar a pinça de 200 para 199 px aciona a subida', () => {
  const z = criarZoomMagnetico({ zoomMin:1, zoomMax:2.6, zoomInicial:2.35,
    desceIni:1.85, desceFim:2.10, sobeInicio:1.25, sobeFim:1, subidaImediata:true,
    pincaSens:1.4, resistForca:.025, resistLarg:.06 });
  z.definirZoom(1.25);
  z.iniciarGesto();
  z.processarPinca(1);
  z.atualizar(performance.now()+1000);
  assert.equal(z.mix,1);
  z.processarPinca(199/200);
  z.atualizar(performance.now()+1000);
  assert.equal(z.mix,0);
  z.finalizarGesto();
  z.iniciarGesto();
  for(let i=0;i<80;i++) z.processarPinca(1.01);
  z.finalizarGesto();
  z.atualizar(performance.now()+1000);
  assert.equal(z.mix,1);
});
