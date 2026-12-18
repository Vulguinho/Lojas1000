// Lojas 1000 — 3.14 bloco 4: DADOS EDITÁVEIS do fluxo dinâmico de clientes (valores de TESTE; o GDD define a direção, não os números finais).
// Média = base + pesoLoja×evolução da loja + pesoMoveis×evolução dos móveis + pesoEquipe×evolução da equipe (fatores 0–1).
export const FLUXO_DINAMICO = Object.freeze({
  mediaInicial: 16,                       // substitui a referência fixa de 12 (não é limite fixo)
  pesoLoja: 12, pesoMoveis: 12, pesoEquipe: 14,
  equipeMinima: 3, equipeMaxima: 10,      // equipe evolui de 3 a 10 funcionários ativos
  variacaoInicial: 2, variacaoFinal: 4,   // ± por dia, interpolada pelo progresso geral
  reputacaoBase: 2, reputacaoMaxima: 5,   // reputação 0–5 corações (D-443); o protótipo ainda usa 2 fixo → fator 0 até existir o sistema
  bonusMoveisMaximo: 55,                  // teto do bônus D-443 de variedade (sem evento) usado para normalizar a evolução dos móveis
  // Limites de simultaneidade (TESTE): crescem com a evolução para a loja comportar o fluxo; não são teto de clientes por turno.
  simultaneosInicial: 8, simultaneosFinal: 24, personagensPorSimultaneo: 2,
  // Perfil de ondas do dia (janela de chegadas dividida em faixas)
  faixas: 14, calmoMin: 3, calmoMax: 10, picosMin: 1, picosMax: 2, picoAmpMin: 22, picoAmpMax: 48, picoLarguraMin: 0.9, picoLarguraMax: 1.7,
  pausaChance: 0.65, pausaFaixas: 2, segundaPausaChance: 0.3,
});
