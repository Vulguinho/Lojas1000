// Configuração TESTE do integrador comercial da Etapa 3.10. Nada aqui é decisão oficial do GDD.
export const COMERCIO_TESTE = Object.freeze({
  teste: true,                       // TESTE: dados de fabricantes e valores provisórios.
  ativo: true,                       // TESTE: liga/desliga a integração comercial de televisores.
  reputacaoTeste: 2,                 // TESTE: reputação provisória fixa (corações) até existir o sistema real.
  produtosComerciais: Object.freeze(['televisor']), // único produto com capacidade oficial (D-581/582).
  reposicao: Object.freeze({
    duracaoSeg: 2,                   // TESTE: tempo parado do vendedor repondo 1 unidade.
    intervaloTentativaSeg: 1,        // TESTE: intervalo entre tentativas de pegar nova tarefa.
  }),
});
