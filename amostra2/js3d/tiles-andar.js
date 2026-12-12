// Lojas 1000 — M5.2: utilitários comuns de andar (sem Three.js).
// - `kp`: chave de tile POR pavimento (o mesmo x,y em andares diferentes não colide).
// - `reservasDe`: posição física para criação e realocação (atual e próximo passo, somente fora da escada).
// - `visualAndar`: em qual grupo de pavimento o boneco aparece e em que altura (subida pela escada é provisória).
// - `ligacaoEscada`: liga o pé da escada (térreo) ao tile de chegada (superior), coluna a coluna, usando a geometria existente.
export const kp = (pav, x, y) => pav + ':' + x + ',' + y;

export function reservasDe(o) {
  if (o.transito) return [];
  const out = [kp(o.pavimento, o.tile.x, o.tile.y)];
  if (o.proximo) out.push(kp(o.pavimento, o.proximo.x, o.proximo.y));
  return out;
}

export function visualAndar(o, alturaPav) {
  const base = pav => (pav === 'superior' ? alturaPav : 0);
  if (!o.transito) return { pav: o.pavimento, y: base(o.pavimento) };
  const t = o.transito.para === 'superior' ? o.transito.progresso : 1 - o.transito.progresso;
  return { pav: t < 0.5 ? 'terreo' : 'superior', y: alturaPav * t };
}

export function ligacaoEscada(escada, chegada) {
  const n = Math.min(escada.w, chegada.w), out = [];
  for (let i = 0; i < n; i++) out.push({ degraus: escada.degraus, terreo: { x: escada.x + i, y: escada.baseY }, superior: { x: chegada.x + i, y: chegada.y } });
  return out;
}

// A área comum exclui os espaços reservados mesmo quando um vendedor pode entrar.
export function criarLotacaoSuperior(base, ligacoes, ocupantes) {
  let capacidade = 0;
  function recalcular() {
    const vistos = new Set(), fila = [];
    function visitar(x, y) {
      const k = kp('superior', x, y);
      if (vistos.has(k) || !base.andavelEstatico('superior', x, y) ||
          base.emAreaProibida('superior', x, y)) return;
      vistos.add(k);
      fila.push({ x, y });
    }
    for (const { terreo, superior } of ligacoes) {
      if (base.andavelEstatico('terreo', terreo.x, terreo.y)) visitar(superior.x, superior.y);
    }
    for (const { x, y } of fila) {
      visitar(x + 1, y); visitar(x - 1, y); visitar(x, y + 1); visitar(x, y - 1);
    }
    capacidade = vistos.size;
  }
  function resumo() {
    let presentes = 0, subindo = 0;
    for (const o of ocupantes()) {
      if (operadora(o)) continue;
      if (o.transito?.para === 'superior') subindo++;
      else if (!o.transito && o.pavimento === 'superior') presentes++;
    }
    return { capacidade, presentes, subindo };
  }
  function podeSubir(o) {
    if (operadora(o)) return true;
    const { presentes, subindo } = resumo();
    return presentes + subindo < capacidade;
  }
  recalcular();
  const podeDesembarcar = o => operadora(o) || resumo().presentes < capacidade;
  return { recalcular, resumo, podeSubir, podeDesembarcar };
}

export const operadora = o => o?.funcao === 'operadora_caixa';

// Projeção provisória, sem criar fila ou alterar os personagens. O índice lógico
// depende apenas da chegada. Empates preservam a ordem original dos registros.
export function posicoesFila(chegadas, passoVisual = 0.5) {
  const unicos = new Map();
  for (const { clienteId, chegada } of chegadas) {
    if (!unicos.has(clienteId) || chegada < unicos.get(clienteId)) unicos.set(clienteId, chegada);
  }
  return [...unicos].sort((a, b) => a[1] - b[1]).map(([clienteId], indice) =>
    ({ clienteId, indice, deslocamentoTiles: indice * passoVisual }));
}
