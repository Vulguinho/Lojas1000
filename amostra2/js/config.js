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
  SUPERIOR: { x: 0, y: 0, w: 14, d: 18 },   // 14×18 na posição C, 1 grid à esquerda do estudo original
  // (GDD D-317: 14×14) [ORIENTAÇÃO A2, ajustado 09/12/2026 a pedido do Ítalo]
  SEPARACAO: 240,     // distância na tela entre o térreo e o andar superior [ESTUDO VISUAL]
  LAJE: 6,            // espessura desenhada da laje [ESTUDO VISUAL]
  ALT_ESCADA: 49,     // altura desenhada da escada, igual em todos os zooms (H = 2,5) [ESTUDO VISUAL]
  // altura do pilar central, independente da escada (antes usava ALT_ESCADA) — mesma base,
  // largura e comprimento de sempre (M.pilar); +1 grid (TILE_H) para dar mais presença
  // arquitetônica, pedido do Ítalo em 09/12/2026 (5)
  PILAR_ALT: 49 + 16, // = ALT_ESCADA + TILE_H = 65
  // zoom livre e contínuo, só com os dois extremos como referência: 1× (andar superior) a
  // 2,6× (térreo) [ORIENTAÇÃO A2 09/12/2026: só duas visualizações de pavimento, sem parada
  // fixa no meio — ver DIVERGENCIAS.md]
  NIVEIS: [1, 2.6],
  // faixa de zoom em que o andar superior desce, perde opacidade e dá lugar ao térreo (mixG).
  // De 1,0 (zoom mínimo) a DESCE_INI o andar superior fica parado e 100% visível, para dar
  // tempo de observá-lo; só depois disso ele começa a descer, de forma gradual, terminando
  // bem antes do zoom máximo [ORIENTAÇÃO A2 09/12/2026, ajustado 09/12/2026 (2)]
  DESCE_INI: 1.35, DESCE_FIM: 1.9,
  // os móveis do refeitório não têm mais faixa própria nem ícone de substituição: acompanham a
  // mesma opacidade do resto do andar de cima (mixG/"u"), continuando visíveis sempre que o
  // andar estiver visível, inclusive no zoom mínimo [ORIENTAÇÃO A2 09/12/2026 (2)]
  // sensibilidade da pinça: expoente aplicado à razão de distância dos dedos, só no gesto de
  // pinça (não afeta roda/trackpad do computador) [ORIENTAÇÃO A2 09/12/2026, reduzido 09/12/2026 (2)]
  PINCA_SENS: 1.4,
  // "ímã" da câmera, só na pinça [ORIENTAÇÃO A2 09/12/2026 (3)]:
  // resistência ao entrar na transição (perto de DESCE_INI) — não tem estado entre quadros, só
  // reformata a resposta da pinça bem perto desse ponto
  RESIST_FORCA: 0.025, RESIST_LARG: 0.06,
  // atração ao se aproximar de qualquer um dos extremos da transição — com estado (dura
  // ATRAI_DUR ms), dispara ao ultrapassar ATRAI_FRACAO do caminho (em qualquer sentido) e
  // conduz suavemente até completar o lado mais próximo; é cancelada por uma reversão clara
  ATRAI_FRACAO: 0.8, ATRAI_DUR: 180,
  PAV_NIVEL: ['u', 'u', 'g'],   // não usado desde o zoom contínuo (Correção 1.2); mantido só de referência histórica
  NIVEL_ICONE: 0,     // idem — não usado desde o zoom contínuo (Correção 1.2)
  TRAVA_MS: 400,      // trava de toque depois da troca de pavimento [ESTUDO VISUAL, proposta ⚠]
  TOQUE_DP: 8,        // movimento máximo para contar como toque [ESTUDO VISUAL]
  RODA_MS: 250,       // computador: a roda parou = "soltou" [ESTUDO VISUAL]
  ANIM_MS: 200,       // encaixe suave no nível ao soltar [COMPOSIÇÃO]
  HUD_H: 62,          // altura da barra inferior [ESTUDO VISUAL]
  PILAR_ALFA_PERTO: 0.35 // pilar transparente ao aproximar [GDD D-348, D-238]; valor [COMPOSIÇÃO]
};
