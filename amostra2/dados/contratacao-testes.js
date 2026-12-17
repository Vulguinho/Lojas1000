// ⚠ VALORES DE TESTE — NÃO OFICIAIS (M4.4). Só para exercitar a mecânica de contratação.
// As taxas usam os multiplicadores da P-14 (Simples ×1, Comum ×2, Épica ×5 do salário) que são apenas PROPOSTA no GDD.
// Salário e taxa da Lendária são FICTÍCIOS (no modo "jogo" ficam "A definir"). Nada aqui é decisão de balanceamento.
// 3.11 (autorizado em 17/12/2026): o modo "jogo" cobra as taxas provisórias de Simples/Comum/Épica.
import { CONTRATACAO_OFICIAL } from './contratacao.js';

export const VALORES_TESTE_CONTRATACAO = {
  multiplicadorTaxa: { simples: 1, comum: 2, epica: 5 }, // TESTE (P-14, proposta)
  lendaria: { salario: 4000, taxa: 20000 },              // TESTE fictício
};
// Configuração = oficial + valores de TESTE por cima (cópia; o objeto oficial não é alterado).
export function contratacaoComValoresTeste() {
  const c = structuredClone(CONTRATACAO_OFICIAL), v = VALORES_TESTE_CONTRATACAO;
  for (const k in v.multiplicadorTaxa) c.taxaPorRaridade[k] = c.salarioPorRaridade[k] * v.multiplicadorTaxa[k];
  c.salarioPorRaridade.lendaria = v.lendaria.salario;
  c.taxaPorRaridade.lendaria = v.lendaria.taxa;
  c.teste = true;
  return c;
}
