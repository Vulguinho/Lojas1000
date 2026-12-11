// ⚠ PESOS DE TESTE — NÃO OFICIAIS. Só servem para exercitar o gerador e a tela de testes (M4.2).
// Não estão no GDD (exceto a Lendária da televisão, copiada do valor aprovado D-473). Não usar no jogo.
import { MODALIDADES_CAMPANHA } from './geracao-cartas.js';
export const PESOS_TESTE = {
  panfletagem: { simples: 1 },
  jornal:      { simples: 0.7, comum: 0.3 },                                   // TESTE
  televisao:   { comum: 0.6655, epica: 0.3, lendaria: MODALIDADES_CAMPANHA.televisao.pesos.lendaria }, // TESTE (exceto lendaria)
};
