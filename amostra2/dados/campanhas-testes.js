// ⚠ VALORES DE TESTE — NÃO OFICIAIS (M4.3). Servem só para exercitar a mecânica das campanhas.
// Custos são ILUSTRATIVOS e inventados para teste. Prazos 5/3/1 dias e validade de 2 dias foram apenas
// "sugeridos para teste" no GDD (D-467). Nada aqui é decisão de balanceamento nem deve ir para o jogo.
import { CONFIG_OFICIAL } from './campanhas-recrutamento.js';
export const VALORES_TESTE = {
  validadeOfertaDias: 2,
  modalidades: {
    panfletagem: { custo: 100,  diasParaRevelar: 5 },  // TESTE
    jornal:      { custo: 300,  diasParaRevelar: 3 },  // TESTE
    televisao:   { custo: 1000 },                     // TESTE (o prazo de 2 dias da TV é oficial, fica em campanhas-recrutamento.js)
  },
};
// Configuração = oficial + valores de TESTE por cima (cópia; o objeto oficial não é alterado).
export function configComValoresTeste() {
  const c = structuredClone(CONFIG_OFICIAL);
  c.validadeOfertaDias = VALORES_TESTE.validadeOfertaDias;
  for (const k in VALORES_TESTE.modalidades) Object.assign(c.modalidades[k], VALORES_TESTE.modalidades[k]);
  c.teste = true;
  return c;
}
