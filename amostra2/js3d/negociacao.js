import { PENALIDADE_FORA_ESPECIALIDADE } from '../dados/rotinas-trabalho.js';

const BASE = { simples: 70, comum: 55, premium: 40, vip: 25 };
const SIMBOLOS = ['?', '🤔', '💬', '…', '💡', '!'];

export function iniciarNegociacao(tipo, atributos, fora, chanceSegunda = null) {
  const efetivo = valor => {
    const pontos = Math.min(10, Math.max(0, valor ?? 0));
    return fora ? Math.floor(pontos * (1 - PENALIDADE_FORA_ESPECIALIDADE)) : pontos;
  };
  const fechamento = efetivo(atributos?.fechamento);
  return { tipo, fora, fechamento, negociacao: efetivo(atributos?.negociacao),
    objecoes: efetivo(atributos?.objecoes), humor: efetivo(atributos?.humor), chanceSegunda,
    duracao: 20 - fechamento, tempo: 0, proxima: 0, vendedor: false, fala: null };
}

// D-497. Pausas de 0,9 a 1,8 s (TESTE), mantendo a duração dos balões.
const pausa = visual => 0.9 + visual() * 0.9;

// D-494/495. A encenação não consulta o resultado. O sorteio acontece só no fim.
export function avancarNegociacao(n, dt, sortear = Math.random, visual = Math.random) {
  if (n.resultado) return n.resultado;
  n.tempo += dt;
  if (n.tempo + 1e-9 >= n.duracao) {
    const { tipo, fora, fechamento, negociacao, duracao } = n;
    const chance = n.chanceSegunda ?? (BASE[tipo] + 3 * Math.min(5, negociacao) + 1.5 * Math.max(0, negociacao - 5));
    const sucesso = sortear() < chance / 100;
    n.fala = null;
    // D-493/496. A aceitação não é um sorteio de venda.
    if (!sucesso && n.chanceSegunda == null && sortear() < (2 * n.objecoes + n.humor) / 100) {
      n.chanceSegunda = Math.max(5, chance - 20);
      n.tempo = 0;
      n.proxima = pausa(visual);
      return;
    }
    const tentativas = n.chanceSegunda == null ? 1 : 2;
    n.resultado = { tipo, fora, fechamento, negociacao, duracao, chance, tentativas, sucesso, emoji: sucesso ? '😊' : '😠' };
    return n.resultado;
  }
  if (n.tempo < n.proxima) return;
  if (n.fala) {
    n.fala = null;
    n.proxima = n.tempo + pausa(visual);
  } else if (n.duracao - n.tempo > 0.7) {
    n.vendedor = !n.vendedor;
    const opcoes = SIMBOLOS.filter(s => s !== n.anterior);
    n.anterior = opcoes[Math.floor(visual() * opcoes.length)];
    n.fala = { vendedor: n.vendedor, simbolo: n.anterior };
    n.proxima = n.tempo + 1 + visual() * 0.8;
  }
}
