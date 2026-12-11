// Lojas 1000 — M4.3: DADOS OFICIAIS editáveis das campanhas de recrutamento. Sem lógica.
// `null` = ainda NÃO aprovado ("A definir"): a campanha recusa iniciar enquanto faltar custo, prazo ou validade.
// Fontes: D-467 (modalidades, 3 candidatos, validade limitada), D-469 (pagamento), D-473 (Lendária da TV),
// D-211 (mês de 10 dias). Regra aprovada na M4.3: só UMA campanha em andamento por vez, de qualquer modalidade.
export const DIAS_POR_MES = 10;            // D-211
export const MAX_CAMPANHAS_EM_ANDAMENTO = 1; // regra aprovada (M4.3), vale para todas as modalidades
export const CANDIDATOS_POR_CAMPANHA = 3;  // D-467
// Dias, a partir da revelação, em que cada candidato fica disponível. Valor sugerido "para teste" no GDD, NÃO aprovado.
export const VALIDADE_OFERTA_DIAS = null;

export const MODALIDADES_RECRUTAMENTO = {
  // pagamento: 'imediato' (debitado ao iniciar) ou 'fechamento' (despesa programada, cobrada no fim do mês — D-469).
  // diasParaRevelar da televisão = 2: REGRA OFICIAL (iniciada no dia 3, revela no dia 5). Panfletagem e jornal: null (a definir).
  // limitePorMes: máximo de campanhas da modalidade iniciadas no mesmo mês (null = sem limite).
  panfletagem: { rotulo: 'Panfletagem', custo: null, diasParaRevelar: null, pagamento: 'imediato',  limitePorMes: null },
  jornal:      { rotulo: 'Jornal',      custo: null, diasParaRevelar: null, pagamento: 'imediato',  limitePorMes: null },
  televisao:   { rotulo: 'Televisão',   custo: null, diasParaRevelar: 2,     pagamento: 'fechamento', limitePorMes: 1 }, // D-468/D-473
};

export const CONFIG_OFICIAL = {
  diasPorMes: DIAS_POR_MES, maxEmAndamento: MAX_CAMPANHAS_EM_ANDAMENTO, candidatosPorCampanha: CANDIDATOS_POR_CAMPANHA,
  validadeOfertaDias: VALIDADE_OFERTA_DIAS, modalidades: MODALIDADES_RECRUTAMENTO, teste: false,
};
