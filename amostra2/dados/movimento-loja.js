// Lojas 1000 — M4.7: DADOS EDITÁVEIS da movimentação dos funcionários (valores de TESTE, não oficiais).
export const MOVIMENTO_LOJA = {
  teste: true,
  velocidadeTilesPorSegundo: 2,      // TESTE (valor provisório; o GDD não define)
  // Acessos: com `true`, funcionários não passam pelas áreas proibidas do pavimento (hoje, a entrada).
  // Configurável porque no futuro clientes e funcionários vão usar os acessos apropriados.
  bloquearAreasProibidas: true,
  // Parâmetros legados, sem efeito na circulação híbrida.
  esperaAntesDeReplanejarSeg: 0.6,
  maxReplanejamentosPorOrdem: 3,
  limiteNosBusca: 4000,
  escadaSegundos: 3,            // TESTE: duração de cada subida/descida pela escada (provisório; sem animação definitiva)
  // Passeio aleatório (botão de teste; começa desligado)
  passeio: { ligadoInicial: false, pausaSeg: [0.5, 2], tentativasDestino: 6, pausaAposFalhaSeg: 0.5 },
};
