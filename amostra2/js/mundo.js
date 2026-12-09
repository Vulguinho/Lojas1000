// Lojas 1000 — Amostra jogável 2 · plantas dos dois pavimentos (só elementos fixos; loja começa vazia, D-327)
// Coordenadas em tiles: x cresce para a direita da planta, y para a frente (y = 0 é o fundo da loja).
// O andar superior usa o mesmo sistema do térreo (posição C do estudo): ocupa x 1–15, y 0–18.
L2.MUNDO = {
  // ---------- térreo 15×24 [GDD D-317] ----------
  // escada à esquerda [GDD D-353], 9 degraus de 3 tiles de largura, fixa [GDD D-348, D-356];
  // posição na planta igual ao estudo (x 1–3, y 6–14) [ESTUDO VISUAL]
  escada: { x: 1, y: 6, w: 3, degraus: 9 },
  // pilar 2×2 central [GDD D-348]; 15 é ímpar, então fica meio tile à direita do centro [COMPOSIÇÃO]
  pilar: { x: 7, y: 11, w: 2, h: 2 },
  // entrada: área livre 3×2 [GDD D-262, D-246] centrada na frente [COMPOSIÇÃO]; tapete vermelho fixo [GDD D-363]
  entrada: { x: 6, y: 22, w: 3, h: 2 },
  tapete: { x: 6, y: 23, w: 3, h: 1 },

  // ---------- andar superior 14×18, posição C [ORIENTAÇÃO A2] ----------
  chegada: { x: 1, y: 6, w: 3, h: 1 },   // onde termina a escada [ESTUDO VISUAL]
  vao: { x: 1, y: 7, w: 3, h: 6 },       // vão da escada no piso de cima (K = 6) [ESTUDO VISUAL]
  // estoque: só a porta escrita "Estoque", sem interior [GDD D-317]; canto superior esquerdo, perto da escada [GDD D-449]
  // porta no tile (2,2): da chegada (2,6) são 4 passos — (2,5) (2,4) (2,3) (2,2) — em 4 direções [GDD D-449]
  estoque: { x: 1, y: 0, w: 3, h: 3, porta: { x: 2, y: 2 } },
  // caixa: ao fundo do andar de cima [GDD D-317, D-348]. Tamanho e disposição do balcão PENDENTES
  // (D-348 "ponta a ponta" × D-360 "1×5"): só uma faixa reservada, sem balcão desenhado [PENDENTE]
  caixaPendente: { x: 4, y: 0, w: 11, h: 2 },
  // refeitório 8×8 [ORIENTAÇÃO A2]; canto inferior direito do andar de cima (x 7–14, y 10–17), pedido do Ítalo
  // em 09/12/2026. O pilar aparece só no térreo (escolha do Ítalo, 09/12/2026), então não há colisão.
  // Versão 1 desta etapa: y 3–10. Corredor x 4–6 continua livre da escada até o fundo.
  refeitorio: { x: 7, y: 10, w: 8, h: 8, porta: { x: 14, y: 10 } },
  // móveis do refeitório (só visual nesta etapa). Cantos lidos na planta (fundo = "superior") [COMPOSIÇÃO]
  //   pia e bebedouro: superior esquerdo · porta: superior direito · armários: inferior esquerdo
  //   geladeira e micro-ondas: inferior direito · mesa 2×2 no centro com 4 cadeiras [ORIENTAÇÃO A2]
  refeMoveis: [
    { t: 'pia', x: 7, y: 10, w: 1, h: 1 },
    { t: 'bebedouro', x: 8, y: 10, w: 1, h: 1 },
    { t: 'armario', x: 7, y: 16, w: 1, h: 1 },
    { t: 'armario', x: 7, y: 17, w: 1, h: 1 },
    { t: 'micro', x: 13, y: 17, w: 1, h: 1 },     // micro-ondas sobre uma bancada
    { t: 'geladeira', x: 14, y: 17, w: 1, h: 1 },
    { t: 'mesa', x: 10, y: 13, w: 2, h: 2 },
    { t: 'cadeira', x: 10, y: 12, w: 1, h: 1, costas: 'n' },
    { t: 'cadeira', x: 12, y: 13, w: 1, h: 1, costas: 'e' },
    { t: 'cadeira', x: 11, y: 15, w: 1, h: 1, costas: 's' },
    { t: 'cadeira', x: 9, y: 14, w: 1, h: 1, costas: 'w' }
  ]
};
