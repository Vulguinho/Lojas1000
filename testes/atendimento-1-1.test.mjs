import test from 'node:test';
import assert from 'node:assert/strict';
import { criarRotinaClientes } from '../amostra2/js3d/rotina-clientes.js';
import { criarMovimentoLoja } from '../amostra2/js3d/movimento-loja.js';
import { criarRotinas } from '../amostra2/js3d/rotinas-funcionarios.js';
import { CLIENTES } from '../amostra2/dados/clientes.js';

function lojaTeste() {
  const equipe = [], clientes = [], bloqueios = new Set();
  const loja = {
    ocupantesRef: () => equipe, emAreaProibida: () => false,
    andavelEstatico: (p, x, y) => x >= 0 && x < 14 && y >= 0 && y < 18 && !bloqueios.has(p + x + ',' + y),
  };
  const postos = {
    lista: () => [],
    obter: id => ({ categoria: 'geral', pavimento: id, acessos: [] }),
  };
  const movimento = criarMovimentoLoja({ loja, ligacoes: [
    { terreo: { x: 1, y: 6 }, superior: { x: 1, y: 14 } },
  ] });
  const { distancia } = criarRotinas({ loja, movimento, postos });
  const rotina = criarRotinaClientes({
    clientes: { ocupantesRef: () => clientes, loja, naEntrada: () => true,
      remover: id => clientes.splice(clientes.findIndex(c => c.contratadoId === id), 1) },
    vendedores: loja.ocupantesRef, postos, distancia, movimento: { parar() {} },
  });
  function vendedor(x, especialidade = 'geral', pavimento = 'terreo', funcao = 'vendedor') {
    const v = { contratadoId: equipe.length + 1, funcao, especialidade, pavimento, tile: { x, y: 6 } };
    equipe.push(v);
    return v;
  }
  function cliente(percentual, esperaSeg = 0, x = 4, pavimento = 'terreo') {
    const tile = { x, y: 6 }, id = 'cli-' + clientes.length;
    const c = { clienteId: id, contratadoId: id, estadoCliente: 'aguardando_atendimento', pavimento, tile,
      rotina: { tile, pav: pavimento, postoId: pavimento, esperaSeg, circular: 10, bloqueios: new Map(),
        paciencia: CLIENTES.pacienciaSeg * percentual / 100 } };
    clientes.push(c);
    return c;
  }
  return { vendedor, cliente, equipe, bloqueios, rotina, tick: rotina.tick,
    pares: () => rotina.resumo().map(c => c.vendedorId) };
}

test('especialista ativo, sem deslocamento nem congelamento', () => {
  const t = lojaTeste(), v = t.vendedor(1), c = t.cliente(90);
  const antes = structuredClone(v), p = c.rotina.paciencia;
  t.tick(.05); t.tick(.05);
  assert.deepEqual(t.pares(), [1]);
  assert.deepEqual(v, antes);
  assert.equal(c.estadoCliente, 'aguardando_atendimento');
  assert.ok(c.rotina.paciencia < p);
});

test('acima de 50% espera, exatamente em 50% reserva o mais próximo e mantém a escolha', () => {
  const t = lojaTeste();
  t.vendedor(12, 'portatil'); t.vendedor(3, 'portatil');
  const c = t.cliente(51);
  t.tick(0);
  assert.deepEqual(t.pares(), [null]);
  c.rotina.paciencia = CLIENTES.pacienciaSeg / 2 + .05;
  t.tick(.05);
  assert.deepEqual(t.pares(), [2]);
  t.vendedor(4); t.tick(.05);
  assert.deepEqual(t.pares(), [2]);
  assert.equal(t.rotina.marcarAtendimento(c.clienteId, 3), false);
});

test('preferência por especialista disponível mesmo abaixo de 50%', () => {
  const t = lojaTeste();
  t.vendedor(4, 'portatil'); t.vendedor(10); t.cliente(30); t.tick(0);
  assert.deepEqual(t.pares(), [2]);
});

for (const [nome, casos, indice] of [
  ['fora da margem vence menor paciência', [[42,8],[31,1]], 1],
  ['limite inclusivo e sem empate encadeado', [[20,1],[30,4],[40,8]], 1],
  ['mesma espera vence proximidade', [[25,3,12],[28,3,2]], 1],
  ['empate total preserva ordem', [[25,3],[25,3]], 0],
]) test(nome, () => {
  const t = lojaTeste();
  t.vendedor(1);
  casos.forEach(args => t.cliente(...args));
  t.tick(0);
  assert.deepEqual(t.pares(), casos.map((_, i) => i === indice ? 1 : null));
});

test('operadora excluída, troca de equipe limpa reserva', () => {
  const t = lojaTeste();
  t.cliente(15); t.tick(0);
  assert.deepEqual(t.pares(), [null]);
  t.vendedor(2, 'geral', 'terreo', 'operadora_caixa'); t.tick(.05);
  assert.deepEqual(t.pares(), [null]);
  t.vendedor(5); t.tick(.05);
  assert.deepEqual(t.pares(), [2]);
  t.equipe.pop(); t.rotina.reavaliar();
  assert.deepEqual(t.pares(), [null]);
});

test('negociação simulada pelo gancho não pode ser interrompida', () => {
  const t = lojaTeste();
  t.vendedor(3); // D-484 exige adjacência para acionar o gancho.
  const a = t.cliente(60); t.tick(0);
  assert.ok(t.rotina.marcarAtendimento(a.clienteId, 1));
  t.cliente(2); t.tick(.05);
  assert.deepEqual(t.pares(), [1,null]);
});

test('desistência libera no mesmo ciclo, saída remove cliente', () => {
  const t = lojaTeste();
  t.vendedor(2);
  const a = t.cliente(1); t.cliente(65); t.tick(0);
  assert.deepEqual(t.pares(), [1,null]);
  a.rotina.paciencia = .01; t.tick(.05);
  assert.equal(a.estadoCliente, 'ultima_tentativa');
  assert.deepEqual(t.pares(), [null,1]);
  a.rotina.ultima = .01; t.tick(.05);
  assert.deepEqual(t.pares(), [1]);
});

test('distância inclui ligação dos pisos e ignora candidato inacessível', () => {
  const t = lojaTeste();
  t.vendedor(4, 'portatil'); t.vendedor(7, 'portatil', 'superior');
  t.cliente(20, 0, 4, 'superior'); t.tick(0);
  assert.deepEqual(t.pares(), [2]);
  for (const xy of ['6,6','8,6','7,5','7,7']) t.bloqueios.add('superior' + xy);
  t.rotina.reavaliar();
  assert.deepEqual(t.pares(), [1]);
  t.bloqueios.clear(); t.cliente(10); t.tick(0);
  assert.deepEqual(t.pares(), [1,2]);
});

test('espera real inclui circulação e não começa no trajeto ao expositor', () => {
  const t = lojaTeste();
  const a = t.cliente(50, 0, 11), b = t.cliente(50, 0, 2);
  a.proximo = { x: 10, y: 6 };
  b.estadoCliente = 'indo_ao_setor';
  t.tick(.05);
  t.vendedor(2); t.tick(.05);
  assert.deepEqual(t.pares(), [1,null]);
  assert.equal(a.rotina.esperaSeg, .1);
  assert.equal(b.rotina.esperaSeg, .05);
});

test('o bloqueio do ponto de espera libera o vendedor para o outro andar', () => {
  const t = lojaTeste();
  t.vendedor(1);
  const a = t.cliente(20);
  t.cliente(70, 0, 5, 'superior');
  t.tick(0);
  assert.deepEqual(t.pares(), [1,null]);
  t.bloqueios.add('terreo4,6');
  t.rotina.reavaliar();
  assert.equal(a.estadoCliente, 'procurando');
  assert.deepEqual(t.pares(), [null,1]);
});
