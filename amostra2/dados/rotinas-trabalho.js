// Lojas 1000 — M5.0: DADOS EDITÁVEIS das rotinas de trabalho (valores de TESTE, não oficiais).
// Estados: ocioso (sem posto) · deslocando (indo ao posto) · no_posto (aguardando tarefa real) · executando (RESERVADO:
// ainda não há tarefa real). Reservados para o futuro: atendendo, repondo, descansando (não implementados).
export const ESTADOS_ROTINA = ['ocioso', 'deslocando', 'no_posto', 'executando'];
export const ESTADOS_RESERVADOS = ['atendendo', 'repondo', 'descansando'];

// Categoria de especialidade de cada estrutura que gera posto (D-187: geral = setores que não são de portáteis;
// portátil = prateleiras de portáteis). A especialidade só dá PRIORIDADE na atribuição (D-387: sem bônus automático).
export const POSTO_POR_ESTRUTURA = {
  cama: 'geral', sofa: 'geral', lavadora: 'geral', setor_refrigerador: 'geral', setor_tv: 'geral',
  prateleira_portateis: 'portatil',
};

// Penalidade de 20% nos atributos ao atender fora da especialidade (D-237/D-247): SÓ O DADO, ainda sem uso (sem atendimento nesta etapa).
export const PENALIDADE_FORA_ESPECIALIDADE = 0.2;

export const ROTINAS = {
  teste: true,
  reavaliarACadaSeg: 1,        // reavaliação periódica (equipe mudou, etc.); construção/edição reavaliam na hora
  esperaRetentativaSeg: 1,     // intervalo entre tentativas de ir ao posto
  maxTentativasPorPosto: 3,    // ordens falhas seguidas para o mesmo posto antes de desistir dele
  bloqueioPostoSeg: 15,        // quanto tempo o funcionário evita um posto que não conseguiu alcançar (TESTE)
};
