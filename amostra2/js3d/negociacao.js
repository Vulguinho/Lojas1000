import { PENALIDADE_FORA_ESPECIALIDADE } from '../dados/rotinas-trabalho.js';

const BASE = { simples: 70, comum: 55, premium: 40, vip: 25 };
const SIMBOLOS = ['?', '🤔', '💬', '…', '💡', '!'];

export function iniciarNegociacao(tipo, atributos, fora) {
  const efetivo = valor => {
    const pontos = Math.min(10, Math.max(0, valor ?? 0));
    return fora ? Math.floor(pontos * (1 - PENALIDADE_FORA_ESPECIALIDADE)) : pontos;
  };
  const fechamento = efetivo(atributos?.fechamento);
  return { tipo, fora, fechamento, negociacao: efetivo(atributos?.negociacao),
    duracao: 20 - fechamento, tempo: 0, proxima: 0, vendedor: false, fala: null };
}

// D-494/495. A encenação não consulta o resultado. O sorteio acontece só no fim.
export function avancarNegociacao(n, dt, sortear = Math.random, visual = Math.random) {
  if (n.resultado) return n.resultado;
  n.tempo += dt;
  if (n.tempo + 1e-9 >= n.duracao) {
    const { tipo, fora, fechamento, negociacao, duracao } = n;
    const chance = BASE[tipo] + 3 * Math.min(5, negociacao) + 1.5 * Math.max(0, negociacao - 5);
    const sucesso = sortear() < chance / 100;
    n.fala = null;
    n.resultado = { tipo, fora, fechamento, negociacao, duracao, chance, sucesso, emoji: sucesso ? '😊' : '😠' };
    return n.resultado;
  }
  if (n.tempo < n.proxima) return;
  if (n.fala) {
    n.fala = null;
    n.proxima = n.tempo + 0.35 + visual() * 0.65;
  } else if (n.duracao - n.tempo > 0.7) {
    n.vendedor = !n.vendedor;
    const opcoes = SIMBOLOS.filter(s => s !== n.anterior);
    n.anterior = opcoes[Math.floor(visual() * opcoes.length)];
    n.fala = { vendedor: n.vendedor, simbolo: n.anterior };
    n.proxima = n.tempo + 1 + visual() * 0.8;
  }
}
