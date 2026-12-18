// 3.14 bloco 2 — departamento de portáteis: expositores de celulares/chapinhas/notebooks/caixas de som premium (VIBRAX), progressão por raridade,
// vários tipos de portáteis na prateleira variada ao mesmo tempo, capacidade respeitada. Valores TESTE.
import test from 'node:test';
import assert from 'node:assert/strict';
import {criarComercio} from '../amostra2/js3d/comercio.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {MARCAS_JOGO_TESTE} from '../amostra2/dados/contratos-teste.js';
import {EXPOSITORES} from '../amostra2/dados/balanceamento-teste.js';
import {definicaoParaProduto} from '../amostra2/js3d/construcao-catalogo.js';
import {ESTRUTURAS, PRODUTO_PARA_ESTRUTURA, EXPOSITOR_DO_PRODUTO} from '../amostra2/dados/moveis-construiveis.js';
import {PRODUTOS_POR_CATEGORIA} from '../amostra2/js3d/catalogo-produtos.js';
import {BALCAO_PORTATEIS} from '../amostra2/js3d/dados-loja-3d.js';

const todas = () => true;
const obj = (objetoId, estruturaId, versao = 'simples', extra = {}) => ({objetoId, estruturaId, versao, ...extra});
const MARCAS = MARCAS_JOGO_TESTE.filter(m => ['inaugural', 'pamponic', 'vibrax'].includes(m.id)).map(m => { const c = structuredClone(m); for (const p of Object.values(c.planos)) delete p.requisitosContrato; return c; });
function jogo() {
  const c = criarComercio({marcas: MARCAS, economia: criarEconomia({saldoInicial: 50000000}), config: {ativo: true, reputacaoTeste: 2}});
  for (const m of MARCAS) for (const o of m.ofertas) c.desbloquear?.(JSON.stringify([m.id, o.produtoId, o.raridade]));
  const r = c.confirmarMes([{marcaId: 'inaugural', raridade: 'comum'}, {marcaId: 'pamponic', raridade: 'premium'}, {marcaId: 'vibrax', raridade: 'premium'}]);
  assert.equal(r.ok, true, JSON.stringify(r));
  return c;
}
function reporTudo(c) { let n = 0, t; while ((t = c.proximaTarefa())) { assert.equal(c.concluirReposicao(t).ok, true); if (++n > 800) throw Error('loop'); } return n; }

test('progressão aprovada dos expositores de portáteis (tabela do Bloco 2)', () => {
  const rar = id => EXPOSITORES[id].raridadesDisponiveis ?? ['simples', 'comum', 'premium'];
  assert.deepEqual(rar('prateleira_portateis'), ['simples', 'comum', 'premium']);
  assert.deepEqual(rar('expositor_celulares'), ['simples', 'comum', 'premium']);
  assert.deepEqual(rar('expositor_chapinhas'), ['simples', 'comum', 'premium']);
  assert.deepEqual(rar('expositor_notebooks'), ['comum', 'premium']);
  assert.deepEqual(rar('expositor_caixas_som'), ['premium']);
  const ok = (prod, v) => definicaoParaProduto(prod, v, undefined, undefined, todas).ok;
  for (const v of ['simples', 'comum', 'premium']) { assert.equal(ok('expositor-chapinhas', v), true); assert.equal(ok('expositor-celulares', v), true); assert.equal(ok('expositor-portateis', v), true); }
  assert.equal(ok('expositor-notebooks', 'simples'), false); assert.equal(ok('expositor-notebooks', 'comum'), true); assert.equal(ok('expositor-notebooks', 'premium'), true);
  assert.equal(ok('expositor-caixas-som', 'simples'), false); assert.equal(ok('expositor-caixas-som', 'comum'), false); assert.equal(ok('expositor-caixas-som', 'premium'), true);
});
test('catálogo: produtos e expositores novos ligados entre si; modelos provisórios identificados', () => {
  for (const p of ['chapinha', 'notebook', 'caixa-som']) {
    assert.ok(PRODUTOS_POR_CATEGORIA.portateis.some(x => x.id === p), p);
    const exp = EXPOSITOR_DO_PRODUTO[p]; assert.ok(PRODUTOS_POR_CATEGORIA.expositores.some(x => x.id === exp), exp); assert.ok(ESTRUTURAS[PRODUTO_PARA_ESTRUTURA[exp]], exp);
  }
  for (const id of ['expositor_chapinhas', 'expositor_notebooks', 'expositor_caixas_som']) assert.equal(ESTRUTURAS[id].provisorio, true, id);
  assert.deepEqual(PRODUTOS_POR_CATEGORIA.decoracao ?? [], []); // Decoração: sem objetos nesta rodada
});
test('prateleira variada guarda vários portáteis ao mesmo tempo respeitando a capacidade; expositores específicos só os seus produtos', () => {
  const c = jogo();
  c.sincronizarExpositores([obj('pv', 'prateleira_portateis', 'premium'), obj('ch', 'expositor_chapinhas'), obj('nb', 'expositor_notebooks', 'comum'), obj('cx', 'expositor_caixas_som', 'premium'), obj('ce', 'expositor_celulares')]);
  assert.equal(c.abrirDia().ok, true); assert.equal(c.fecharDia().ok, true); // as marcas pagas começam a entregar no dia 2
  assert.equal(c.abrirDia().ok, true);
  reporTudo(c);
  const pv = c.painel('pv'), nb = c.painel('nb'), cx = c.painel('cx'), ch = c.painel('ch');
  assert.ok(pv.produtos.length >= 3 && pv.produtos.includes('cafeteira') && pv.produtos.includes('aspirador') && pv.produtos.includes('chapinha'), JSON.stringify(pv.produtos));
  const expostosPv = new Set(pv.marcas.filter(m => m.expostas > 0).map(m => m.produtoId));
  assert.ok(expostosPv.size >= 2, 'a prateleira variada expõe mais de um tipo simultaneamente: ' + [...expostosPv]);
  for (const p of [pv, nb, cx, ch]) assert.ok(p.expostas <= p.capacidade, p.id + ' capacidade');
  assert.deepEqual([...new Set(nb.marcas.filter(m => m.expostas).map(m => m.produtoId))], ['notebook']);
  assert.deepEqual([...new Set(cx.marcas.filter(m => m.expostas).map(m => m.produtoId))], ['caixa-som']);
  assert.ok(cx.marcas.every(m => m.marcaId === 'vibrax'), 'caixas de som premium são da VIBRAX');
  assert.ok(cx.expostas > 0 && nb.expostas > 0);
});
test('balcão em U: geometria e três postos internos', () => {
  const b = BALCAO_PORTATEIS, ocupa = new Set(), tile = (x, y) => x + ',' + y;
  for (const p of b.partes) for (let i = 0; i < p.w; i++) for (let j = 0; j < p.h; j++) { assert.ok(!ocupa.has(tile(p.x + i, p.y + j)), 'partes sobrepostas'); ocupa.add(tile(p.x + i, p.y + j)); }
  assert.equal(b.postos.length, 3);
  for (const t of b.postos) { assert.ok(!ocupa.has(tile(t.x, t.y)), 'posto dentro da parede'); assert.ok(t.x >= b.interior.x && t.x < b.interior.x + b.interior.w && t.y >= b.interior.y && t.y < b.interior.y + b.interior.h); }
  assert.ok(b.interior.w * b.interior.h >= 3);
  assert.ok(b.caixa.y + b.caixa.h <= 18 && 22 - (b.caixa.y + b.caixa.h) >= 3 && 22 - (b.caixa.y + b.caixa.h) <= 5, 'cerca de 4 tiles acima da entrada (y 22)');
  // forma de U: lados esquerdo/direito e fundo, aberto para a entrada (sul)
  const xs = b.partes.map(p => p.x), ys = b.partes.map(p => p.y);
  assert.equal(b.partes.length, 3); assert.equal(Math.min(...xs), b.caixa.x); assert.equal(Math.min(...ys), b.caixa.y);
});
