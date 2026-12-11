// Lojas 1000 — M4.2: DADOS EDITÁVEIS da geração de candidatos. Sem lógica.
// `null` = probabilidade ainda NÃO aprovada ("A definir"); o gerador recusa sortear com peso null.
// Fontes: D-467 (modalidades e raridades permitidas; 3 candidatos por campanha), D-473 (Lendária só na
// televisão, ~3,45% por candidato; substitui os 0,6% da D-468; ≈10% de ao menos uma Lendária por campanha de 3). Nenhuma outra probabilidade foi aprovada.
export const CANDIDATOS_POR_CAMPANHA = 3; // D-467

export const MODALIDADES_CAMPANHA = {
  // Só Simples: com uma única raridade permitida não há probabilidade a inventar (100%).
  panfletagem: { rotulo: 'Panfletagem', pesos: { simples: 1 } },
  jornal:      { rotulo: 'Jornal',      pesos: { simples: null, comum: null } },
  televisao:   { rotulo: 'Televisão',   pesos: { comum: null, epica: null, lendaria: 0.0345 } },
};
