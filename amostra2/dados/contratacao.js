// Lojas 1000 — M4.4: DADOS OFICIAIS da contratação de funcionários (vendedores). Edite só este arquivo para balancear.
// O que o GDD não define é `null` e a contratação recusa com "A definir".
// Fontes: D-394 (limite inicial de 5 vendedores; até 10 por marcos — ainda não implementado), D-469 (taxa paga na hora +
// salário mensal), D-282 (salários-base, lidos de cartas-funcionarios.js). A taxa de contratação NÃO está definida
// (a P-14 do GDD é só proposta), por isso é null. Salário da Lendária também é null (D-466).
import { RARIDADES_CARTA } from './cartas-funcionarios.js';

export const CONTRATACAO_OFICIAL = {
  limiteVendedores: 5, // conta todos os vendedores contratados (a futura Equipe Ativa será um sistema separado)
  taxaPorRaridade: { simples: null, comum: null, epica: null, lendaria: null }, // R$ pagos ao contratar
  salarioPorRaridade: Object.fromEntries(Object.entries(RARIDADES_CARTA).map(([k, r]) => [k, r.salarioBase])), // R$/mês
  // Regra de personagens repetidos (decisão do projeto): o mesmo personagem não pode ser contratado duas vezes,
  // exceto um par {Épica, Lendária} do mesmo personagem.
  excecaoRepetido: ['epica', 'lendaria'],
};
