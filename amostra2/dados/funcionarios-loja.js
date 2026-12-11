// Lojas 1000 — M4.6: DADOS EDITÁVEIS da presença física dos vendedores escalados na loja.
// Tudo aqui é PROVISÓRIO (posições e aparência dos bonecos de teste). Sem movimentação nem atendimento.
export const FUNCIONARIOS_LOJA = {
  pavimentoInicial: 'terreo',   // por ora só o térreo; o campo `pavimento` já existe em cada ocupante para uso futuro
  maxOcupantes: 10,             // posições preparadas para até 10 (limite máximo de vagas, D-394)
  // Tiles preferidos (x,y da grade) por pavimento, na ordem de ocupação. Valem só se estiverem livres
  // (fora de pilar, escada, entrada, áreas proibidas, objetos construídos e outros funcionários).
  // Faltando posto livre aqui, procura-se o tile livre mais próximo da primeira linha preferida (`varrerRestante`).
  postosPreferidos: {
    terreo: Array.from({ length: 10 }, (_, i) => ({ x: 3 + i, y: 20 })),
    superior: [],
  },
  varrerRestante: true,
};

// Aparência provisória dos bonecos (caixas simples). A identidade (pele, cabelo, roupa) vem do `retrato` do personagem.
export const BONECO_PROVISORIO = {
  corpo: { w: 0.5, d: 0.32, h: 0.75 },
  cabeca: 0.34,
  cabelo: { h: 0.1 },
  corPadrao: { pele: '#e8b98f', cabelo: '#4a2f1b', roupa: '#6b7b8c' }, // se o personagem não tiver retrato
  // marcador de especialidade (faixa sobre a cabeça): provisório, sem efeito de jogo
  marcador: { geral: '#e0b020', portatil: '#20a6a6', altura: 0.09 },
};
