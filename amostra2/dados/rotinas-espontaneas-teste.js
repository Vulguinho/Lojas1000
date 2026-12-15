// Etapa 2.9 — rotinas espontâneas VISUAIS dos vendedores. Todos os valores são provisórios de TESTE (não balanceamento).
// Sem efeito em humor, estamina, economia, paciência ou vendas.
export const ROTINAS_ESPONTANEAS_TESTE = Object.freeze({
  ativa: true,
  chance: 0.35,                 // chance de iniciar uma rotina quando a pausa da patrulha termina
  pesos: { observar: 3, pausa: 2, conversa: 2 },
  duracaoSeg: { observar: [3, 6], pausa: [3, 6], conversa: [4, 7] },
  recargaSeg: [15, 30],         // intervalo mínimo por vendedor entre rotinas
  maxSimultaneas: 2,            // no máximo N vendedores em rotina (conversa conta 2); nunca duas do mesmo tipo ao mesmo tempo
  vizinhosAbertosMin: 5,        // dos 8 vizinhos, quantos devem ser andáveis (evita parar em corredores/gargalos)
  raioColega: 6,                // distância máxima (tiles) até o colega para conversar
  maxIdaSeg: 8,                 // tempo máximo para o vendedor chegar ao colega
  alternarFalaSeg: 1.5,
  simbolos: { observar: '👀', pausa: '💭', conversa: '💬' },
});
