import test from 'node:test';
import assert from 'node:assert/strict';
import { iniciarNegociacao, avancarNegociacao } from '../amostra2/js3d/negociacao.js';
import { criarRotinaClientes } from '../amostra2/js3d/rotina-clientes.js';

for (const [tipo, base] of Object.entries({ simples:70, comum:55, premium:40, vip:25 })) {
  test(tipo + ' — chance, limites e reação final', () => {
    for (const [negociacao, bonus] of [[0,0],[1,3],[5,15],[6,16.5],[10,22.5]]) {
      const chance = base + bonus;
      for (const sucesso of [true, false]) {
        const n = iniciarNegociacao(tipo, { negociacao, fechamento:10, humor:10, objecoes:10 }, false);
        let chamadas = 0;
        const sorteio = () => { chamadas++; return chance / 100 - (sucesso ? 0.00001 : 0); };
        for (let i = 0; i < 199; i++) assert.equal(avancarNegociacao(n, 0.05, sorteio), undefined);
        assert.equal(chamadas, 0);
        const r = avancarNegociacao(n, 0.05, sorteio);
        assert.equal(r.chance, chance);
        assert.equal(r.sucesso, sucesso);
        assert.equal(r.emoji, sucesso ? '😊' : '😠');
        assert.equal(avancarNegociacao(n, 20, sorteio), r);
        assert.equal(chamadas, 1);
      }
    }
  });
}

test('Fechamento só muda o tempo e respeita a faixa', () => {
  for (const [fechamento, duracao] of [[-1,20],[0,20],[4,16],[10,10],[11,10]]) {
    const n = iniciarNegociacao('vip', { negociacao:5, fechamento }, false);
    assert.equal(n.duracao, duracao);
    assert.equal(avancarNegociacao(n, duracao - 0.1), undefined);
    assert.equal(avancarNegociacao(n, 0.1).chance, 40);
  }
});

test('alternância, pausas, símbolos variados e ausência de resultado antecipado', () => {
  const n = iniciarNegociacao('simples', {}, false);
  let anterior = null, ultimo, falas = 0;
  for (let i = 0; i < 190; i++) {
    avancarNegociacao(n, 0.1, () => assert.fail(), () => 0.42);
    if (n.fala && n.fala !== anterior) {
      assert.equal(anterior, null);
      assert.equal(n.fala.vendedor, falas++ % 2 === 0);
      assert.notEqual(n.fala.simbolo, ultimo);
      ultimo = n.fala.simbolo;
    }
    anterior = n.fala;
  }
  assert.ok(falas >= 6);
});

function cena(pavimento) {
  const v = { funcao:'vendedor', contratadoId:1, tile:{x:3,y:3}, pavimento,
    especialidade:'portatil', atributos:{ negociacao:4, fechamento:10 } };
  const equipe = [v], lista = [];
  function chamar(id) {
    const tile = {x:3,y:4};
    const c = { tipo:'premium', clienteId:id, contratadoId:id, tile, pavimento,
      estadoCliente:'aguardando_atendimento', rotina:{ tile, postoId:'sofa', pav:pavimento,
        paciencia:29, circular:100, bloqueios:new Map() } };
    lista.push(c);
    return c;
  }
  const r = criarRotinaClientes({
    clientes: { ocupantesRef:()=>lista, remover:id=>lista.splice(lista.findIndex(c=>c.clienteId===id),1) },
    vendedores:()=>equipe, postos:{obter:()=>({ categoria:'geral', pavimento })},
    movimento:{parar(){}}, movVendedores:{parar(){}}, distancia:()=>1, sortearVenda:()=>0.5,
  });
  return { v, equipe, lista, chamar, r };
}

for (const piso of ['terreo','superior']) {
  test(piso + ' — penalidade, registro, liberação e novo atendimento', () => {
    const { v, lista, chamar, r } = cena(piso);
    const c = chamar('a');
    r.tick(0);
    assert.equal(c.estadoCliente, 'sendo_atendido');
    assert.equal(r.indicador(c), null);
    r.tick(11.95);
    assert.deepEqual(r.resultados(), []);
    assert.equal(v.atendimento, 'atendendo');
    r.tick(0.05);
    assert.equal(v.atendimento, undefined);
    assert.equal(v.fixo, false);
    assert.equal(c.rotina.vendedorId, undefined);
    assert.equal(c.estadoCliente, 'resultado');
    assert.equal(r.indicador(c), null);
    assert.deepEqual(r.resultados(), [{ tipo:'premium', fora:true, fechamento:8, negociacao:3,
      duracao:12, chance:49, sucesso:false, emoji:'😠', clienteId:'a', vendedorId:1, postoId:'sofa', pavimento:piso }]);
    const outro = chamar('b');
    r.tick(0);
    assert.equal(outro.estadoCliente, 'sendo_atendido');
    r.tick(4);
    assert.deepEqual(lista, [outro]);
    assert.equal(r.resultados().length, 1);
  });
}

test('saída do vendedor interrompe a negociação sem venda fantasma', () => {
  const { equipe, chamar, r } = cena('terreo');
  const c = chamar('a');
  r.tick(0);
  equipe.pop();
  r.tick(15);
  assert.equal(c.estadoCliente, 'aguardando_atendimento');
  assert.equal(c.rotina.negociacao, undefined);
  assert.deepEqual(r.resultados(), []);
});
