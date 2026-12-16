// Etapa 3.2 — estamina dos vendedores. TODOS os valores são provisórios de TESTE (aprovados só para avaliação).
// Ponto de partida: P-19 do GDD (proposta 💡, não aprovada), escalado para o expediente de 210 s.
// Descanso: uma única atividade no refeitório (5–7 s, ver refeitorio-teste.js) restaura 100% ao ser concluída.
// Sem lentidão por estamina baixa, sem exaustão, sem demissão e sem efeito econômico nesta etapa.
export const ESTAMINA_TESTE = Object.freeze({
  ativa: true,
  maximo: 100,
  inicial: 100,            // no início de cada expediente
  porAtendimento: 8,       // por atendimento concluído (P-19: 4, dobrado para 210 s)
  porReposicao: 4,         // por reposição (P-19: 2, dobrado). Reposição ainda não existe no jogo: gancho sem uso
  passivoPorSeg: 0.03,     // só durante o expediente (não no período livre de organização)
  limiteDescanso: 40,      // abaixo disto o vendedor livre prioriza o refeitório (P-19)
  clienteCritico: 0.5,     // fração de paciência (≤) considerada crítica: o descanso espera
});
