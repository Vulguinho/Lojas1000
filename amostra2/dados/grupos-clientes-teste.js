// Lojas 1000 — Etapa 3.8: clientes ACOMPANHADOS. Todos os valores são de TESTE (não registrados no GDD).
// Acompanhantes não são compradores: não negociam, não pagam e não contam no orçamento diário de clientes.
export const GRUPOS_CLIENTES = {
  teste: true,
  ativo: true,
  // probabilidade (peso) de cada composição, sorteada na geração do comprador
  composicoes: [
    { id: 'A', rotulo: 'Sozinho',            adultos: 0, criancas: 0, peso: 70 },
    { id: 'B', rotulo: '+1 acompanhante',    adultos: 1, criancas: 0, peso: 18 },
    { id: 'C', rotulo: '+2 acompanhantes',   adultos: 2, criancas: 0, peso: 8 },
    { id: 'D', rotulo: '+1 acompanhante e 1 criança', adultos: 1, criancas: 1, peso: 4 },
  ],
  // influência sorteada UMA vez por visita; vale para o grupo inteiro (não multiplica por acompanhante)
  influencia: { chancePositivaPct: 50, pontos: 15 },
  maxPersonagens: 16,          // TESTE: teto de personagens (compradores + acompanhantes) simultâneos; sem espaço → o comprador entra sozinho
  espacamentoTiles: 0.85,      // distância ao longo do percurso entre integrantes
  separacaoMinTiles: 0.6,      // distância visual mínima entre integrantes do grupo
  velocidadeMaxTilesSeg: 3,    // alcance máximo do acompanhante (nunca teletransporta)
  coresAdultos: ['#d98a6a', '#8fb36a', '#b98ad9', '#d9c46a'],
  corCrianca: '#f0a0c0',
  escalaCrianca: 0.68,
};
