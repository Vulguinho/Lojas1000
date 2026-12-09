// Lojas 1000 — Amostra jogável 2 · configuração (etapa 1: M0 + M1 + M2)
// Implementação independente: não usa nem altera o protótipo, a Amostra 1, o GDD ou os estudos.
// Fonte de cada valor:
//   [GDD D-xxx]      decisão registrada
//   [ORIENTAÇÃO A2]  definido pelo Ítalo em 09/12/2026 só para a Amostra 2 (fora do GDD; ver DIVERGENCIAS.md)
//   [ESTUDO VISUAL]  valor do estudo de HUD inferior / dois pavimentos (provisório, não oficial)
//   [COMPOSIÇÃO]     escolha de composição desta amostra, para avaliação
window.L2 = window.L2 || {};
L2.CFG = {
  // projeção isométrica do protótipo e dos estudos: tile 32×16 [AMOSTRA / ESTUDO VISUAL]
  TILE_W: 32, TILE_H: 16,
  TERREO: { w: 15, d: 24 },                 // [GDD D-317]
  SUPERIOR: { x: 1, y: 0, w: 14, d: 18 },   // 14×18 na posição C [ORIENTAÇÃO A2] (GDD D-317: 14×14)
  SEPARACAO: 240,     // distância na tela entre o térreo e o andar superior [ESTUDO VISUAL]
  LAJE: 6,            // espessura desenhada da laje [ESTUDO VISUAL]
  ALT_ESCADA: 49,     // altura desenhada da escada, igual em todos os zooms (H = 2,5) [ESTUDO VISUAL]
  // 3 níveis de zoom [ORIENTAÇÃO A2]; valores 1× / 1,6× / 2,6× [ESTUDO VISUAL, provisórios]
  NIVEIS: [1, 1.6, 2.6],
  // pavimento ativo por nível: afastado e intermediário = superior; aproximado = térreo [ESTUDO VISUAL]
  PAV_NIVEL: ['u', 'u', 'g'],
  NIVEL_ICONE: 0,     // no nível afastado o refeitório vira ícone [ESTUDO VISUAL]
  TRAVA_MS: 400,      // trava de toque depois da troca de pavimento [ESTUDO VISUAL, proposta ⚠]
  TOQUE_DP: 8,        // movimento máximo para contar como toque [ESTUDO VISUAL]
  RODA_MS: 250,       // computador: a roda parou = "soltou" [ESTUDO VISUAL]
  ANIM_MS: 200,       // encaixe suave no nível ao soltar [COMPOSIÇÃO]
  HUD_H: 62,          // altura da barra inferior [ESTUDO VISUAL]
  PILAR_ALFA_PERTO: 0.35 // pilar transparente ao aproximar [GDD D-348, D-238]; valor [COMPOSIÇÃO]
};
