import test from 'node:test'; import assert from 'node:assert/strict';
import { criarSetores } from '../amostra2/js3d/setores.js';
import { PARAMETROS_SETORISTA, PARAMETROS_ORGANIZACAO, DEPARTAMENTOS, NIVEIS_SETOR } from '../amostra2/dados/setores.js';

const obj = (id, e, x, y, w, h, pav = 'terreo') => ({ objetoId: id, estruturaId: e, pavimento: pav, grade: { x, y, w, h } });
function mundo(objs, extra = {}) {
  const S = criarSetores({ objetos: () => objs, limites: () => ({ w: 20, h: 24 }), bloqueado: (p, x, y) => x === 0 && y === 0, ...extra });
  return S;
}
test('parâmetros indefinidos: nenhum valor inventado (null) e fatores neutros', () => {
  assert.deepEqual(Object.values(PARAMETROS_SETORISTA), [null, null, null, null]);
  assert.equal(PARAMETROS_ORGANIZACAO.valor, null);
  assert.deepEqual(NIVEIS_SETOR, ['simples', 'comum', 'premium']);
  assert.deepEqual(Object.keys(DEPARTAMENTOS), ['sofas', 'refrigeradores', 'portateis']);
  assert.equal(DEPARTAMENTOS.sofas.plataforma, 'cinza-comercial'); assert.equal(DEPARTAMENTOS.refrigeradores.plataforma, 'retangular-elevada'); assert.equal(DEPARTAMENTOS.portateis.plataforma, 'estrutura-balcao');
});
test('manual: cria, valida limites/sobreposição/incompatíveis/bloqueios, não mexe nos móveis', () => {
  const objs = [obj('a', 'sofa', 5, 5, 3, 2), obj('t', 'setor_tv', 12, 5, 1, 2)];
  const S = mundo(objs); const antes = JSON.stringify(objs);
  assert.equal(S.criar({ departamento: 'sofas', pavimento: 'terreo', area: { x: 4, y: 4, w: 5, h: 4 } }).ok, true);
  assert.equal(S.criar({ departamento: 'sofas', pavimento: 'terreo', area: { x: 6, y: 6, w: 2, h: 2 } }).ok, false, 'sobreposição');
  assert.equal(S.criar({ departamento: 'sofas', pavimento: 'terreo', area: { x: 19, y: 5, w: 3, h: 2 } }).ok, false, 'fora da loja');
  assert.equal(S.criar({ departamento: 'sofas', pavimento: 'terreo', area: { x: 11, y: 4, w: 4, h: 4 } }).ok, false, 'móvel de outro departamento');
  assert.equal(S.criar({ departamento: 'refrigeradores', pavimento: 'terreo', area: { x: 0, y: 0, w: 2, h: 2 } }).ok, false, 'bloqueio fixo');
  assert.equal(JSON.stringify(objs), antes);
  assert.deepEqual(S.lista()[0].placa, { x: 6, y: 4 });
});
test('automático: 3 móveis compatíveis próximos geram sugestão; 2 não; recusar some; aceitar cria com origem automatico', () => {
  const objs = [obj('a', 'sofa', 5, 5, 3, 2), obj('b', 'sofa', 9, 5, 3, 2)];
  const S = mundo(objs); assert.equal(S.sugestoes().length, 0);
  objs.push(obj('c', 'sofa', 5, 8, 3, 2));
  const sg = S.sugestoes(); assert.equal(sg.length, 1); assert.deepEqual(sg[0].objetoIds, ['a', 'b', 'c']); assert.deepEqual(sg[0].area, { x: 5, y: 5, w: 7, h: 5 });
  const r = S.aceitar(sg[0].chave); assert.equal(r.ok, true); assert.equal(r.setor.origem, 'automatico');
  assert.equal(S.sugestoes().length, 0, 'já em setor');
  const S2 = mundo(objs); const g = S2.sugestoes()[0]; S2.recusar(g.chave); assert.equal(S2.sugestoes().length, 0);
});
test('automático não mistura departamentos nem agrupa objetos distantes', () => {
  const S = mundo([obj('a', 'sofa', 2, 5, 3, 2), obj('b', 'setor_tv', 6, 5, 1, 2), obj('c', 'sofa', 14, 5, 3, 2), obj('d', 'sofa', 14, 12, 3, 2)]);
  assert.equal(S.sugestoes().length, 0);
});
test('organização só dentro do setor; fora = sem bônus; produtos fora funcionam normalmente (fator 1)', () => {
  const dentroObj = obj('a', 'sofa', 5, 5, 3, 2), fora = obj('f', 'sofa', 14, 14, 3, 2);
  const S = mundo([dentroObj, fora]); S.criar({ departamento: 'sofas', pavimento: 'terreo', area: { x: 4, y: 4, w: 5, h: 4 } });
  assert.equal(S.organizacaoDe(dentroObj).ativo, true); assert.equal(S.organizacaoDe(fora).ativo, false); assert.equal(S.organizacaoDe(dentroObj).fator, 1);
  const S3 = mundo([dentroObj], { organizacao: { valor: 1.1 } }); S3.criar({ departamento: 'sofas', pavimento: 'terreo', area: { x: 4, y: 4, w: 5, h: 4 } });
  assert.equal(S3.organizacaoDe(dentroObj).fator, 1.1);
});
test('setorista: bônus só dentro do próprio setor, parametrizável; fora = neutro; remover setor libera', () => {
  const S = mundo([obj('a', 'sofa', 5, 5, 3, 2)], { parametros: { negociacao: 1.2, consumoEstamina: 0.9, perdaHumor: null, eficienciaReposicao: null } });
  const { setor } = S.criar({ departamento: 'sofas', pavimento: 'terreo', area: { x: 4, y: 4, w: 5, h: 4 } });
  assert.equal(S.designar('v1', 'setor-9').ok, false); assert.equal(S.designar('v1', setor.id).ok, true);
  assert.deepEqual(S.bonusSetorista('v1', 'terreo', 5, 5), { ativo: true, setorId: setor.id, negociacao: 1.2, consumoEstamina: 0.9, perdaHumor: 1, eficienciaReposicao: 1 });
  const fora = S.bonusSetorista('v1', 'terreo', 15, 15); assert.equal(fora.ativo, false); assert.equal(fora.negociacao, 1);
  assert.equal(S.bonusSetorista('v2', 'terreo', 5, 5).ativo, false);
  assert.deepEqual(S.setoristasDe(setor.id), ['v1']); S.remover(setor.id); assert.equal(S.setorDe('v1'), null);
});
test('serialização ida e volta', () => {
  const S = mundo([]); const { setor } = S.criar({ departamento: 'portateis', pavimento: 'terreo', area: { x: 4, y: 12, w: 6, h: 4 } }); S.designar('v1', setor.id);
  const j = S.serializar(); const S2 = mundo([]); S2.restaurar(j); assert.deepEqual(S2.lista(), S.lista()); assert.equal(S2.setorDe('v1').id, setor.id);
});
