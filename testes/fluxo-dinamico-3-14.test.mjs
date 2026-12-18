import test from 'node:test'; import assert from 'node:assert/strict';
import { planejarDia, fatoresEvolucao, mediaClientes, variacaoDiaria, perfilOndas, bonusVariedade, limitesSimultaneos } from '../amostra2/js3d/fluxo-dinamico.js';
import { gerarAgendaOndas } from '../amostra2/js3d/agendamento-ondas.js';
import { rngDiaTeste } from '../amostra2/js3d/cenario-fluxo-teste.js';
import { sementeDadoTeste } from '../amostra2/js3d/fluxo-diario-teste.js';
import { FLUXO_DINAMICO as C } from '../amostra2/dados/fluxo-dinamico-teste.js';
import { JANELA_EXPEDIENTE as J } from '../amostra2/dados/ondas-clientes-teste.js';

test('fórmula: média inicial 16 e teto teórico 54; fatores normalizados 0–1 sem dupla contagem do bônus D-443', () => {
  const ini = fatoresEvolucao({ equipe: 3 }); assert.deepEqual(ini, { loja: 0, moveis: 0, equipe: 0 }); assert.equal(mediaClientes(ini), 16);
  const fim = fatoresEvolucao({ reputacao: 5, diferentes: 30, comuns: 12, premium: 6, equipe: 10 }); assert.deepEqual(fim, { loja: 1, moveis: 1, equipe: 1 }); assert.equal(mediaClientes(fim), 54);
  assert.equal(bonusVariedade({ diferentes: 5, comuns: 3, premium: 1 }), 10 + 15 + 20);
  assert.equal(fatoresEvolucao({ equipe: 99, reputacao: 9 }).equipe, 1); assert.equal(fatoresEvolucao({ equipe: 0 }).equipe, 0);
  const meio = fatoresEvolucao({ reputacao: 3, diferentes: 10, comuns: 3, premium: 0, equipe: 6 }); const m = mediaClientes(meio); assert.ok(m > 30 && m < 37, 'meio ' + m);
});
test('variação diária ±2 no início e ±4 no fim; faixas esperadas em 300 dias sorteados', () => {
  assert.equal(variacaoDiaria({ loja: 0, moveis: 0, equipe: 0 }), 2); assert.equal(variacaoDiaria({ loja: 1, moveis: 1, equipe: 1 }), 4);
  const faixa = (ent, lo, hi) => { let mn = 1e9, mx = 0; for (let d = 1; d <= 300; d++) { const t = planejarDia(ent, rngDiaTeste(d * 7919)).total; mn = Math.min(mn, t); mx = Math.max(mx, t); } assert.ok(mn >= lo && mx <= hi, `faixa ${mn}-${mx} fora de ${lo}-${hi}`); return [mn, mx]; };
  faixa({ equipe: 3 }, 14, 18);
  faixa({ reputacao: 3, diferentes: 10, comuns: 3, premium: 0, equipe: 6 }, 29, 38);   // meio de jogo
  const [, mx] = faixa({ reputacao: 5, diferentes: 30, comuns: 12, premium: 6, equipe: 10 }, 50, 58); assert.ok(mx >= 54, 'sem teto fixo em 58 no código');
  assert.equal(planejarDia({ equipe: 3 }, () => 0.999).total, 18);
});
test('totais variam de dia para dia e dependem da semente', () => {
  const s = new Set(); for (let d = 1; d <= 20; d++) s.add(planejarDia({ equipe: 5, reputacao: 3 }, rngDiaTeste(sementeDadoTeste(d))).total); assert.ok(s.size >= 4);
  assert.deepEqual(planejarDia({ equipe: 5 }, rngDiaTeste(9)), planejarDia({ equipe: 5 }, rngDiaTeste(9)));
});
test('ondas: picos em horários variáveis, calmos irregulares e pausas reais sem nenhuma entrada', () => {
  const horarios = new Set(); let comPausa = 0;
  for (let d = 1; d <= 60; d++) {
    const p = perfilOndas(rngDiaTeste(d * 31)); assert.equal(p.pesos.length, C.faixas); assert.ok(p.pesos[0] > 0 && p.pesos[1] > 0, 'primeiras faixas ativas');
    horarios.add(p.picos[0].faixa);
    if (p.pausas.length) {
      comPausa++; const total = 40 + (d % 30), ag = gerarAgendaOndas(total, { rng: rngDiaTeste(d), config: { pesos: p.pesos, jitterIntervalo: .2 }, janela: J });
      assert.equal(ag.length, total);
      for (const q of p.pausas) assert.equal(ag.filter(e => e.segundo >= q.inicioSeg + 1e-6 && e.segundo < q.fimSeg - 1e-6).length, 0, 'pausa tem entradas');
      assert.ok(q0(p) >= 2 * p.duracaoFaixaSeg - 1e-6, 'pausa ≥ 2 faixas');
    }
  }
  assert.ok(horarios.size >= 6, 'picos em horários variados: ' + horarios.size); assert.ok(comPausa >= 25, 'pausas frequentes: ' + comPausa);
});
const q0 = p => p.pausas[0].fimSeg - p.pausas[0].inicioSeg;
test('limites simultâneos crescem com a evolução (TESTE)', () => {
  assert.equal(limitesSimultaneos({ loja: 0, moveis: 0, equipe: 0 }).maxSimultaneos, 8); assert.equal(limitesSimultaneos({ loja: 1, moveis: 1, equipe: 1 }).maxSimultaneos, 24);
});
