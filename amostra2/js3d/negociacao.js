import { PENALIDADE_FORA_ESPECIALIDADE } from '../dados/rotinas-trabalho.js';

const BASE = { simples: 70, comum: 55, premium: 40, vip: 25 };
const SIMBOLOS = ['?', '🤔', '💬', '…', '💡', '!'];

export function iniciarNegociacao(tipo, atributos, fora, chanceSegunda = null, modChance = 0, modGrupo = 0) {
  const efetivo = valor => {
    const pontos = Math.min(10, Math.max(0, valor ?? 0));
    return fora ? Math.floor(pontos * (1 - PENALIDADE_FORA_ESPECIALIDADE)) : pontos;
  };
  const fechamento = efetivo(atributos?.fechamento);
  return { tipo, fora, fechamento, negociacao: efetivo(atributos?.negociacao),
    objecoes: efetivo(atributos?.objecoes), humor: efetivo(atributos?.humor), chanceSegunda, modChance, modGrupo,
    duracao: 20 - fechamento, tempo: 0, proxima: 0, falas: 0, vendedor: chanceSegunda != null, fala: null };
}

// Cinco falas e a reação final do cliente. Se houver retomada, acrescenta
// apenas um par cliente/vendedor. A variação é no ritmo, sem alterar o relógio.
function encenar(n, visual) {
  if (n.fala && n.tempo >= n.ocultar) n.fala = null;
  const limite = n.chanceSegunda == null ? 5 : 2;
  if (n.fala || n.falas >= limite || n.tempo < n.proxima || n.duracao - n.tempo < 0.7) return;
  const intervalo = n.duracao / limite;
  n.vendedor = !n.vendedor;
  const opcoes = SIMBOLOS.filter(s => s !== n.anterior);
  n.anterior = opcoes[Math.floor(visual() * opcoes.length)];
  n.fala = { vendedor: n.vendedor, simbolo: n.anterior };
  n.ocultar = n.tempo + Math.min(1.8, intervalo * (0.46 + visual() * 0.14));
  n.falas++;
  n.proxima = Math.max(n.ocultar + 0.55, (n.falas + visual() * 0.15) * intervalo);
}

// D-494/495. A encenação não consulta o resultado. O sorteio acontece só no fim.
export function avancarNegociacao(n, dt, sortear = Math.random, visual = Math.random) {
  if (n.resultado) return n.resultado;
  n.tempo += dt;
  if (n.tempo + 1e-9 >= n.duracao) {
    const { tipo, fora, fechamento, duracao } = n;
    const negociacao = Math.min(10, n.negociacao * (n.fatorSetorista || 1)); // [19/12] D-704: bônus relativo do setorista no próprio setor; limite 10 preservado
    const chance = n.chanceSegunda ?? Math.min(100, Math.max(5, BASE[tipo] + 3 * Math.min(5, negociacao) + 1.5 * Math.max(0, negociacao - 5) + (n.modChance || 0) + (n.modGrupo || 0))); // 3.5: humor momentâneo; 3.8: influência do grupo (±15, uma vez; a segunda chance parte desta chance −20)
    const sucesso = sortear() < chance / 100;
    n.fala = null;
    // D-493/496. A aceitação não é um sorteio de venda.
    if (!sucesso && n.chanceSegunda == null && sortear() < (2 * n.objecoes + n.humor) / 100) {
      n.chanceSegunda = Math.max(5, chance - 20);
      n.tempo = 0;
      n.falas = 0;
      n.proxima = 0.9 + visual() * 0.9;
      return;
    }
    const tentativas = n.chanceSegunda == null ? 1 : 2;
    n.resultado = { tipo, fora, fechamento, negociacao, duracao, chance, ...(n.modChance ? { modHumor: n.modChance } : {}), ...(n.modGrupo ? { modGrupo: n.modGrupo } : {}), tentativas, sucesso, emoji: sucesso ? '😊' : '😠' };
    return n.resultado;
  }
  encenar(n, visual);
}
