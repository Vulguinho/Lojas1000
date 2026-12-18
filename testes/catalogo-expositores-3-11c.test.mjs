import test from 'node:test';
import assert from 'node:assert/strict';
import { definicaoParaProduto, custoEvolucao, proximaRaridade, brlCentavos, infoExpositor } from '../amostra2/js3d/construcao-catalogo.js';
import { ESTRUTURAS, PRODUTO_PARA_ESTRUTURA, EXPOSITOR_DO_PRODUTO } from '../amostra2/dados/moveis-construiveis.js';
import { EXPOSITORES } from '../amostra2/dados/balanceamento-teste.js';
import { PRODUTOS_POR_CATEGORIA } from '../amostra2/js3d/catalogo-produtos.js';
import { criarLojaConstruida } from '../amostra2/js3d/loja-construida.js';
import { nomeExpositorTV, nomeTelevisor, ARQUIVO_MODELO } from '../amostra2/js3d/modelos-glb.js';

test('tamanhos dos expositores/áreas = tamanhos atuais das estruturas (não mudam)', () => {
  for (const [id, e] of Object.entries(EXPOSITORES)) {
    assert.ok(ESTRUTURAS[id], 'estrutura ' + id);
    assert.equal(ESTRUTURAS[id].w, e.w, id + ' w'); assert.equal(ESTRUTURAS[id].h, e.h, id + ' h');
  }
  assert.deepEqual([ESTRUTURAS.sofa.w, ESTRUTURAS.sofa.h], [3, 2]);
  assert.deepEqual([ESTRUTURAS.setor_tv.w, ESTRUTURAS.setor_tv.h, ESTRUTURAS.prateleira_portateis.w, ESTRUTURAS.prateleira_portateis.h], [1, 2, 1, 2]);
});

test('catálogo: padrão só Simples; Comum/Premium só com autorização injetada', () => {
  assert.equal(definicaoParaProduto('expositor-tv', 'simples').ok, true);
  assert.equal(definicaoParaProduto('expositor-tv', 'comum').motivo, 'Versão bloqueada');
  assert.equal(definicaoParaProduto('expositor-tv', 'premium').ok, false);
  const liberar = (estruturaId, raridade) => estruturaId === 'setor_tv' && raridade !== 'premium';
  const r = definicaoParaProduto('expositor-tv', 'comum', undefined, undefined, liberar);
  assert.equal(r.ok, true); assert.equal(r.def.versao, 'comum'); assert.equal(r.def.custoCentavos, EXPOSITORES.setor_tv.custoCentavos.comum);
  assert.equal(r.def.capacidade, 25);
  assert.equal(definicaoParaProduto('expositor-tv', 'premium', undefined, undefined, liberar).ok, false);
  assert.equal(definicaoParaProduto('skin-qualquer', 'simples').ok, false);
});

test('catálogo: definições e compatibilidade com o que já construía', () => {
  const d = id => definicaoParaProduto(id, 'simples').def;
  assert.deepEqual([d('televisor').estruturaId, d('celular').estruturaId, d('cafeteira').estruturaId, d('aspirador').estruturaId], ['setor_tv', 'prateleira_portateis', 'prateleira_portateis', 'prateleira_portateis']);
  assert.equal(d('expositor-celulares').w, 1); assert.equal(d('expositor-celulares').h, 1);
  assert.equal(d('expositor-ar').estruturaId, 'expositor_ar'); assert.equal(d('expositor-ar').tipoEstrutura, 'expositor'); assert.equal(d('expositor-ar').produtoId, null);
  // áreas de exposição direta: mesmo tamanho de hoje, com custo de implantação MAIOR que o do expositor (D-651)
  for (const id of ['sofa', 'cama', 'lavadora', 'refrigerador']) {
    const x = d(id); assert.equal(x.exposicaoDireta, true, id); assert.ok(x.custoCentavos > EXPOSITORES.setor_tv.custoCentavos.simples, id + ' custo maior');
  }
  assert.deepEqual([d('sofa').w, d('sofa').h, d('cama').w, d('cama').h, d('lavadora').w, d('lavadora').h], [3, 2, 2, 3, 2, 2]);
  assert.equal(d('televisor').exposicaoDireta, false);
});

test('produtos que precisam de expositor apontam para uma entrada existente da categoria Expositores', () => {
  const ids = new Set(PRODUTOS_POR_CATEGORIA.expositores.map(p => p.id));
  assert.equal(ids.size, 7); // [3.14] +chapinhas, notebooks, caixas de som premium
  for (const [produto, alvo] of Object.entries(EXPOSITOR_DO_PRODUTO)) { assert.ok(ids.has(alvo), produto + ' → ' + alvo); assert.ok(PRODUTO_PARA_ESTRUTURA[alvo]); }
  assert.deepEqual(Object.keys(EXPOSITOR_DO_PRODUTO).sort(), ['ar-condicionado', 'aspirador', 'cafeteira', 'caixa-som', 'celular', 'chapinha', 'notebook', 'televisor']);
  for (const p of PRODUTOS_POR_CATEGORIA.expositores) assert.ok(infoExpositor(p.estruturaId), p.id);
});

test('evolução: custo = construção da raridade de destino (D-658), sem liquidação (D-654); só sobe', () => {
  const c = EXPOSITORES.setor_tv.custoCentavos;
  assert.equal(custoEvolucao('setor_tv', 'simples', 'comum'), c.comum);
  assert.equal(custoEvolucao('setor_tv', 'simples', 'premium'), c.premium);
  assert.equal(custoEvolucao('setor_tv', 'comum', 'simples'), null);
  assert.equal(custoEvolucao('mesa', 'simples', 'comum'), null);
  assert.equal(proximaRaridade('simples'), 'comum'); assert.equal(proximaRaridade('comum'), 'premium'); assert.equal(proximaRaridade('premium'), null);
  assert.equal(brlCentavos(30000), 'R$ 300'); assert.equal(brlCentavos(12345), 'R$ 123,45'); assert.equal(brlCentavos(null), 'A definir');
});

test('registro da loja: definirVersao e definirProdutos mantêm objetoId e posição', () => {
  const l = criarLojaConstruida();
  const o = l.registrar({ estruturaId: 'prateleira_portateis', tipoEstrutura: 'expositor', pavimento: 'terreo', grade: { x: 3, y: 4, w: 1, h: 2 }, versao: 'simples' });
  assert.equal(o.produtosPermitidos, null);
  const v = l.definirVersao(o.objetoId, 'comum'); assert.equal(v.versao, 'comum'); assert.equal(v.objetoId, o.objetoId); assert.deepEqual(v.grade, o.grade);
  assert.equal(l.definirVersao('inexistente', 'comum'), null);
  assert.deepEqual(l.definirProdutos(o.objetoId, ['aspirador', 'aspirador']).produtosPermitidos, ['aspirador']);
  assert.equal(l.definirProdutos(o.objetoId, null).produtosPermitidos, null);
  const salvo = l.serializar(); const l2 = criarLojaConstruida(); l2.restaurar(salvo); assert.equal(l2.obter(o.objetoId).versao, 'comum');
});

test('modelos GLB: nomes e arquivos do kit (6 modelos)', () => {
  assert.equal(nomeExpositorTV('premium'), 'expositor_tv_premium'); assert.equal(nomeTelevisor('comum'), 'televisor_comum');
  assert.equal(nomeExpositorTV('qualquer'), 'expositor_tv_simples'); // nível desconhecido cai em Simples
  assert.equal(Object.keys(ARQUIVO_MODELO).length, 6);
});
