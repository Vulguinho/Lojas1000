// Lojas 1000 — M4.5: DADOS EDITÁVEIS da Equipe Ativa (vendedores escalados para trabalhar na loja).
// A Equipe Ativa guarda só REFERÊNCIAS (contratadoId) a vendedores já contratados; não copia cartas.
// Decisão do projeto: sem limite próprio menor que o de contratados — dá para escalar todos os contratados,
// respeitando o limite geral de vagas da loja (contratacao.js, limiteVendedores). `limiteProprio: null` = sem limite próprio.
// Sem cotas por especialidade e sem exigência de equipe mínima nesta etapa.
export const EQUIPE_ATIVA_CONFIG = {
  limiteProprio: null,
};
