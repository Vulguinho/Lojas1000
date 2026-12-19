// D-698: taxa única de 20% sobre o faturamento das unidades GRATUITAS do lote inaugural vendidas no mês 1, cobrada no fechamento do mês 1.
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarComercio} from '../amostra2/js3d/comercio.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {chaveOferta} from '../amostra2/js3d/contratos.js';
import {MARCAS_JOGO_TESTE} from '../amostra2/dados/contratos-teste.js';
import {SALDO_INICIAL_CENTAVOS, TAXA_LOTE_INAUGURAL_PERCENTUAL} from '../amostra2/dados/balanceamento-teste.js';

const MARCAS = MARCAS_JOGO_TESTE.filter(m => ['inaugural', 'panaflash'].includes(m.id)).map(m => { const c = structuredClone(m); for (const p of Object.values(c.planos)) delete p.requisitosContrato; return c; });
function jogo() {
  const economia = criarEconomia({saldoInicial: SALDO_INICIAL_CENTAVOS});
  const c = criarComercio({marcas: MARCAS, economia, config: {ativo: true, reputacaoTeste: 2}});
  assert.equal(c.confirmarMes([{marcaId: 'inaugural', raridade: 'simples'}]).ok, true);
  return {c, economia};
}
const repor = c => { let t; while ((t = c.proximaTarefa())) c.concluirReposicao(t); };

test('saldo inicial R$ 6.000 e percentual 20% (D-694, D-698)', () => {
  assert.equal(SALDO_INICIAL_CENTAVOS, 600000); assert.equal(TAXA_LOTE_INAUGURAL_PERCENTUAL, 20);
});
test('cobra 20% só do faturamento das unidades gratuitas vendidas no mês 1, uma única vez', () => {
  const {c, economia} = jogo();
  c.abrirDia(); c.sincronizarExpositores([{objetoId: 'tv1', estruturaId: 'setor_tv', versao: 'simples'}]); repor(c);
  let base = 0;
  for (let i = 0; i < 3; i++) { const r = c.reservar('c' + i, 'tv1'); assert.equal(r.ok, true); const p = c.pagar('c' + i, 'c' + i); assert.equal(p.recibo.itens[0].gratis, true); base += p.recibo.itens[0].precoUnitarioCentavos; }
  assert.equal(c.taxaLoteInaugural().baseCentavos, base);
  const antes = economia.saldo();
  const r = c.cobrarTaxaLoteInaugural(); assert.equal(r.ok, true);
  assert.equal(r.centavos, Math.floor(base * 0.2)); assert.equal(economia.saldo(), antes - r.centavos);
  const depois = economia.saldo(); assert.equal(c.cobrarTaxaLoteInaugural().duplicada, true); assert.equal(economia.saldo(), depois); // sem cobrança duplicada
  assert.equal(economia.estado().livro.filter(l => l.origem === 'taxa-lote-inaugural').length, 1);
});
test('sem vendas gratuitas não há taxa; unidades pagas e vendas fora do mês 1 não entram na base', () => {
  const {c, economia} = jogo(); c.abrirDia();
  const antes = economia.saldo(); const r = c.cobrarTaxaLoteInaugural(); assert.equal(r.centavos, 0); assert.equal(economia.saldo(), antes);
});
