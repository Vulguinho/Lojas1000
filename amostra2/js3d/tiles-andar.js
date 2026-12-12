// Lojas 1000 — M5.2: utilitários comuns de andar (sem Three.js).
// - `kp`: chave de tile POR pavimento (o mesmo x,y em andares diferentes não colide).
// - `reservasDe`: tiles que um ocupante segura (atual, próximo passo e chegada de uma subida/descida em curso).
// - `visualAndar`: em qual grupo de pavimento o boneco aparece e em que altura (subida pela escada é provisória).
// - `ligacaoEscada`: liga o pé da escada (térreo) ao tile de chegada (superior), coluna a coluna, usando a geometria existente.
export const kp = (pav, x, y) => pav + ':' + x + ',' + y;

export function reservasDe(o) {
  const out = [kp(o.pavimento, o.tile.x, o.tile.y)];
  if (o.proximo) out.push(kp(o.pavimento, o.proximo.x, o.proximo.y));
  if (o.transito) out.push(kp(o.transito.para, o.transito.destino.x, o.transito.destino.y));
  return out;
}

export function visualAndar(o, alturaPav) {
  const base = pav => (pav === 'superior' ? alturaPav : 0);
  if (!o.transito) return { pav: o.pavimento, y: base(o.pavimento) };
  const f = o.transito.progresso, yO = base(o.pavimento), yD = base(o.transito.para);
  return { pav: f < 0.5 ? o.pavimento : o.transito.para, y: yO + (yD - yO) * f };
}

export function ligacaoEscada(escada, chegada) {
  const n = Math.min(escada.w, chegada.w), out = [];
  for (let i = 0; i < n; i++) out.push({ terreo: { x: escada.x + i, y: escada.baseY }, superior: { x: chegada.x + i, y: chegada.y } });
  return out;
}
