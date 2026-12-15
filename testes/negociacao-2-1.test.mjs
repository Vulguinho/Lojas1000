import {CLIENTES as limitesCliente} from '../amostra2/dados/clientes.js';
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
        const sorteio = () => {
          if (++chamadas === 2) return 0.99; // recusa a retomada
          return chance / 100 - (sucesso ? 0.00001 : 0);
        };
        for (let i = 0; i < 199; i++) assert.equal(avancarNegociacao(n, 0.05, sorteio), undefined);
        assert.equal(chamadas, 0);
        const r = avancarNegociacao(n, 0.05, sorteio);
        assert.equal(r.chance, chance);
        assert.equal(r.sucesso, sucesso);
        assert.equal(r.emoji, sucesso ? '😊' : '😠');
        assert.equal(avancarNegociacao(n, 20, sorteio), r);
        assert.equal(chamadas, sucesso ? 1 : 2);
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
  assert.equal(falas, 5);
});

function cena(pavimento, sortearVenda = () => 0.5) {
  const v = { funcao:'vendedor', contratadoId:1, tile:{x:3,y:3}, pavimento,
    especialidade:'portatil', atributos:{ negociacao:4, fechamento:10 } };
  const equipe = [v], lista = [];
  function chamar(id) {
    const tile = {x:3,y:4};
    const c = { tipo:'premium', clienteId:id, contratadoId:id, tile, pavimento,
      estadoCliente:'aguardando_atendimento', rotina:{ tile, postoId:'sofa', pav:pavimento,
        paciencia:limitesCliente.pacienciaSeg/2-1, circular:100, bloqueios:new Map() } };
    lista.push(c);
    return c;
  }
  const r = criarRotinaClientes({
    clientes: { ocupantesRef:()=>lista, remover:id=>lista.splice(lista.findIndex(c=>c.clienteId===id),1) },
    vendedores:()=>equipe, postos:{obter:()=>({ categoria:'geral', pavimento })},
    movimento:{parar(){}}, movVendedores:{parar(){}}, distancia:()=>1, sortearVenda,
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
      duracao:12, tentativas:1, chance:49, sucesso:false, emoji:'😠', clienteId:'a', vendedorId:1, postoId:'sofa', pavimento:piso }]);
    const outro = chamar('b');
    r.tick(0);
    assert.equal(outro.estadoCliente, 'sendo_atendido');
    r.tick(4);
    assert.deepEqual(lista, [c, outro]);
    assert.equal(c.estadoCliente, 'saindo');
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

// Etapa 2.2 — reaproveita a mesma cena de integração.
for (const piso of ['terreo', 'superior']) {
  test(piso + ' — reserva mantida até o resultado definitivo', () => {
    const sorteios = [0.99, 0.13, 0.28];
    const { v, chamar, r, lista } = cena(piso, () => {
      assert.ok(sorteios.length);
      return sorteios.shift();
    });
    Object.assign(v.atributos, { objecoes:7, humor:6 });
    const c = chamar('a');
    r.tick(0);
    r.tick(12);
    assert.equal(c.estadoCliente, 'sendo_atendido');
    assert.equal(c.rotina.chanceSegunda, 29);
    assert.equal(c.rotina.negociacao.fala, null);
    r.tick(11.95);
    assert.equal(c.rotina.vendedorId, 1);
    assert.equal(c.rotina.paciencia, limitesCliente.pacienciaSeg/2-1);
    assert.equal(v.atendimento, 'atendendo');
    assert.equal(lista.length, 1);
    assert.deepEqual(r.resultados(), []);
    assert.deepEqual(sorteios, [0.28]);
    r.tick(0.05);
    assert.equal(c.estadoCliente, 'resultado');
    assert.equal(v.atendimento, undefined);
    assert.equal(r.resultados()[0].tentativas, 2);
    assert.equal(r.resultados()[0].emoji, '😊');
    r.tick(4);
    assert.equal(lista.length, 1);
    assert.equal(c.estadoCliente, 'indo_ao_caixa');
  });
}

test('interromper a segunda tentativa não concede outra oportunidade', () => {
  const sorteios = [0.99, 0, 0.4];
  const { v, chamar, r, equipe } = cena('terreo', () => {
    assert.ok(sorteios.length);
    return sorteios.shift();
  });
  v.atributos.humor = 10;
  chamar('a');
  r.tick(0);
  r.tick(12);
  equipe.pop();
  r.aproximar();
  equipe.push(v);
  r.tick(0);
  r.tick(12);
  assert.equal(r.resultados()[0].chance, 29);
  assert.equal(r.resultados()[0].emoji, '😠');
  assert.deepEqual(sorteios, []);
});
