// Etapa 3.0 — idas ocasionais e VISUAIS de vendedores ao refeitório. Todos os valores são provisórios de TESTE.
// Sem estamina, humor ou produtividade. A compra do refeitório (D-393) está fora desta etapa: considerado disponível.
export const REFEITORIO_TESTE = Object.freeze({
  ativa: true,
  somentePisoSuperior: true,    // restrição temporária de TESTE; a versão definitiva incluirá o térreo, pela escada
  chance: 0.12,                 // por decisão de patrulha em que a rotina espontânea da 2.9 não iniciou
  recargaSeg: [45, 90],         // por vendedor, independente da recarga da 2.9
  maxSimultaneos: 2,            // base do GDD (D-393): 2 lugares
  maxPassos: 45,                // rota máxima até o ponto
  maxIdaSeg: 30,
  pesos: { beber: 3, micro: 2, mesa: 2 },
  duracaoSeg: { beber: [4, 7], micro: [5, 8], mesa: [5, 9] },
  simbolos: { beber: '💧', micro: '🍽️', mesa: '💭' },
});
