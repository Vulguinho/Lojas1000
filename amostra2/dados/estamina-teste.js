// Etapas 3.2/3.3 — estamina e humor momentâneo dos vendedores. TODOS os valores são provisórios de TESTE.
// Raridades oficiais no código e no GDD (D-381/D-472): simples, comum, epica, lendaria (não existe "incomum"/"rara" separada).
// Tudo em números inteiros: o desgaste natural usa contador de tempo (1 ponto a cada N segundos), sem arredondar acumulado.
export const ESTAMINA_TESTE = Object.freeze({
  ativa: true,
  maximo: 100,
  inicial: 100,            // no início de cada expediente
  // Desgaste natural: 1 ponto a cada N segundos de expediente (não no período de organização nem durante a atividade de descanso).
  // Proposta inicial do responsável (mapeada às 4 raridades reais): 2 / 3 / 5 / 6. Valor simulado e ajustado: ver STATUS.md.
  intervaloSeg: Object.freeze({ simples: 2, comum: 2.5, epica: 3.5, lendaria: 4.5 }), // 3.5 (TESTE): simples/comum/épica pedidos; lendária (não especificada) mantém a mesma proporção (×0,5 do valor de 3.4)
  // Custo por atendimento concluído conforme o estado emocional no INÍCIO do atendimento.
  custoPorEstado: Object.freeze({ euforico: 4, feliz: 6, desanimado: 10, irritado: 15, muito_irritado: 20 }), // 3.5 (TESTE)
  // 3.5 (TESTE): modificador da chance de venda pelo estado emocional no INÍCIO do atendimento, em pontos percentuais somados à chance da venda.
  // Aplicado uma única vez (a segunda chance herda a chance já modificada − 20, D-493). Não substitui o atributo Humor da carta (D-496 continua igual).
  modificadorVenda: Object.freeze({ euforico: 5, feliz: 0, desanimado: -10, irritado: -20, muito_irritado: -30 }),
  modificadorVendaAtivo: true,
  // 3.5 (TESTE): o refeitório devolve 100% da estamina, mas só uma parte do humor base: 20 + 5 × atributo Humor da carta (teto 100).
  recuperacaoHumor: Object.freeze({ parcial: true, base: 20, porPonto: 5 }),
  // Alternativas contra ciclo de humor baixo (DESLIGADAS; só para simulação — não adotadas sem aprovação)
  pisoPosDescanso: 0,       // humor base mínimo ao sair do refeitório (0 = sem piso)
  limiteHumorDescanso: 0,   // humor base abaixo do qual o vendedor livre também procura o refeitório (0 = desligado)
  regeneracaoHumorSeg: 0,   // +1 de humor base a cada N s de expediente fora do descanso (0 = desligada)
  porReposicao: 4,         // gancho para a reposição futura (ainda sem sistema de reposição)
  limiteDescanso: 40,      // com cliente esperando no andar: abaixo disto o vendedor livre vai ao refeitório
  limiteDescansoLivre: 50, // 3.4 (TESTE): sem cliente esperando no andar, o vendedor livre já pode ir com menos de 50
  clienteCritico: 0.5,     // fração de paciência (≤) considerada crítica: o descanso espera
  // Humor momentâneo (0–100 base; buffs somam por cima, sem teto)
  humorInicial: 100,
  perdaHumorBase: 15,      // perda por atendimento bem-sucedido = 15 − atributo Humor da carta (1–10), nunca < 0
  perdaHumorFracasso: 45,  // 3.4 (TESTE): negociação fracassada SUBSTITUI a perda normal: 45 − atributo Humor (3→42, 5→40, 8→37, 10→35)
  faixas: Object.freeze([  // limites inferiores do humor efetivo (ordem decrescente)
    { id: 'euforico',       minimo: 101, emoji: '🥰', rotulo: 'Eufórico' },
    { id: 'feliz',          minimo: 70,  emoji: '☺️', rotulo: 'Feliz' },
    { id: 'desanimado',     minimo: 40,  emoji: '🫩', rotulo: 'Desanimado' },
    { id: 'irritado',       minimo: 30,  emoji: '😤', rotulo: 'Irritado' },
    { id: 'muito_irritado', minimo: 0,   emoji: '😡', rotulo: 'Muito irritado' },
  ]),
  duracaoEmojiSeg: 2,      // tempo do emoji acima do personagem ao mudar de estado
});
