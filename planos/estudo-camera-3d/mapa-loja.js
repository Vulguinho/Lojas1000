// Lojas 1000 — Estudo experimental 2: mapa completo + multidão
// [ESTUDO EXPERIMENTAL] Dados de grade dos DOIS pavimentos, reproduzindo as dimensões e elementos
// fixos REAIS da Amostra 2 (amostra2/js/mundo.js, amostra2/js/config.js), para validar se o
// Three.js aguenta a complexidade futura do Lojas 1000. Este arquivo NÃO importa nem altera nenhum
// arquivo de amostra2/ — os valores são reproduzidos aqui manualmente, mantendo o estudo isolado.
//
// Fonte de cada valor: comentário ao lado indica de onde veio (mundo.js/config.js + nº da decisão).
// Posições de parede EXATAS ainda não são decisão do GDD (D-462: "posições exatas a definir") — a
// disposição abaixo é uma reconstrução plausível para fins de teste técnico, não uma proposta de
// design final.
//
// Convenção de eixos (igual ao Estudo 1): x = largura, y = profundidade (y=0 é o fundo da loja,
// conforme mundo.js). No Three.js, x vira X, y vira Z; altura vira Y.

export const ALTURA_PAV = 4;   // altura de pé-direito de cada pavimento (unidades de mundo)
// Ajuste de 09/12/2026 (9), pedido do Ítalo: altura visual das paredes reduzida para ~50% do
// valor anterior (era igual a ALTURA_PAV, pé-direito cheio). Constante puramente cosmética — não
// tem nenhuma ligação com a grade, a altura estrutural entre pavimentos (ALTURA_PAV, inalterada),
// colisão ou navegação (todas essas leem a grade/ALTURA_PAV, nunca ALT_PAREDE).
export const ALT_PAREDE = 2;
export const ALT_PILAR = 4;    // pilar só aparece no térreo [mundo.js: "o pilar aparece só no térreo"]

// ---------- TÉRREO 15×24 [GDD D-317] ----------
const TERREO = { x: 0, y: 0, w: 15, h: 24 };

// escada: x 0–2, y 6–14 (9 degraus de 3 tiles de largura) [GDD D-353/348/356, mundo.js]
const ESCADA = { x: 0, y: 6, w: 3, topoY: 6, baseY: 14 }; // topoY = chegada (ALTURA_PAV); baseY = chão (0)

// pilar central 2×2 em (7,11) [GDD D-348, mundo.js]
const PILAR = { x: 7, y: 11, w: 2, h: 2 };

// entrada livre 3×2 + tapete 3×1, centrados na frente (y alto = frente) [GDD D-262/246/363, mundo.js]
const ENTRADA = { x: 6, y: 22, w: 3, h: 2 };
const TAPETE = { x: 6, y: 23, w: 3, h: 1 };

// paredes do térreo: perímetro com abertura da entrada (sul) e do vão da escada (oeste, onde a
// própria escada já ocupa a largura toda, então não há wall ali) [reconstrução plausível, D-462 pendente]
const PAREDES_TERREO = [
  // norte (fundo), y=0, inteira
  { id: 't-norte', x0: 0, x1: 15, y: 0, alt: ALT_PAREDE, eixo: 'x', normalForaZ: -1 },
  // sul (frente), y=24, com vão de 3 tiles da entrada (x:6–9)
  { id: 't-sul-a', x0: 0, x1: 6, y: 24, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
  { id: 't-sul-b', x0: 9, x1: 15, y: 24, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
  // oeste, x=0, com vão onde a escada já ocupa (y:6–15)
  { id: 't-oeste-a', y0: 0, y1: 6, x: 0, alt: ALT_PAREDE, eixo: 'y', normalForaX: -1 },
  { id: 't-oeste-b', y0: 15, y1: 24, x: 0, alt: ALT_PAREDE, eixo: 'y', normalForaX: -1 },
  // leste, x=15, inteira
  { id: 't-leste', y0: 0, y1: 24, x: 15, alt: ALT_PAREDE, eixo: 'y', normalForaX: 1 },
];

// ---------- ANDAR SUPERIOR 14×18, posição C [mundo.js, ajustado 09/12/2026] ----------
const SUPERIOR = { x: 0, y: 0, w: 14, h: 18 };

// chegada da escada (3×1) e vão (buraco na laje, 3×6) [mundo.js]
const CHEGADA = { x: 0, y: 6, w: 3, h: 1 };
const VAO = { x: 0, y: 7, w: 3, h: 6 }; // y 7–12, sem laje aqui (abertura sobre a escada do térreo)

// estoque: só porta, sem interior [GDD D-317]; canto superior esquerdo [GDD D-449]
// porta no tile (1,2): aproximada pela chegada (1,6) descendo y — abertura na parede sul do estoque
const ESTOQUE = { x: 0, y: 0, w: 3, h: 3, porta: { x: 1, y: 2 } };

// faixa reservada do caixa (sem balcão desenhado ainda) [PENDENTE — D-348 × D-360]
const CAIXA_PENDENTE = { x: 3, y: 0, w: 11, h: 2 };

// refeitório 8×8, canto inferior direito [mundo.js], porta no tile (13,10)
const REFEITORIO = { x: 6, y: 10, w: 8, h: 8, porta: { x: 13, y: 10 } };

// móveis fixos do refeitório (só visual/obstáculo, não removíveis) [mundo.js]
const REFEITORIO_MOVEIS = [
  { t: 'pia', x: 6, y: 10, w: 1, h: 1, alt: 0.9, cor: 0x9aa0a6 },
  { t: 'bebedouro', x: 7, y: 10, w: 1, h: 1, alt: 1.1, cor: 0x7f8c8d },
  { t: 'armario', x: 6, y: 16, w: 1, h: 1, alt: 1.8, cor: 0xb07d4f },
  { t: 'armario', x: 6, y: 17, w: 1, h: 1, alt: 1.8, cor: 0xb07d4f },
  { t: 'micro', x: 12, y: 17, w: 1, h: 1, alt: 1.0, cor: 0x5b6672 },
  { t: 'geladeira', x: 13, y: 17, w: 1, h: 1, alt: 1.8, cor: 0xe8e8e8 },
  { t: 'mesa', x: 9, y: 13, w: 2, h: 2, alt: 0.9, cor: 0x8b5a2b },
  { t: 'cadeira', x: 9, y: 12, w: 1, h: 1, alt: 0.8, cor: 0xc0392b },
  { t: 'cadeira', x: 11, y: 13, w: 1, h: 1, alt: 0.8, cor: 0xc0392b },
  { t: 'cadeira', x: 10, y: 15, w: 1, h: 1, alt: 0.8, cor: 0xc0392b },
  { t: 'cadeira', x: 8, y: 14, w: 1, h: 1, alt: 0.8, cor: 0xc0392b },
];

const PAREDES_SUPERIOR = [
  // norte (fundo), y=0 — com vão da porta do estoque não entra aqui (porta é na parede sul do estoque)
  { id: 's-norte', x0: 0, x1: 14, y: 0, alt: ALT_PAREDE, eixo: 'x', normalForaZ: -1 },
  // sul (frente), y=18, inteira (sem abertura documentada no andar de cima)
  { id: 's-sul', x0: 0, x1: 14, y: 18, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
  // oeste, x=0 — vão onde fica a chegada/escada (y:6–13) fica sem parede (abertura da escada)
  { id: 's-oeste-a', y0: 0, y1: 6, x: 0, alt: ALT_PAREDE, eixo: 'y', normalForaX: -1 },
  { id: 's-oeste-b', y0: 13, y1: 18, x: 0, alt: ALT_PAREDE, eixo: 'y', normalForaX: -1 },
  // leste, x=14, inteira
  { id: 's-leste', y0: 0, y1: 18, x: 14, alt: ALT_PAREDE, eixo: 'y', normalForaX: 1 },
  // divisórias do estoque (3×3, canto superior esquerdo), com porta de 1 tile na parede sul (x:1–2)
  { id: 'estoque-norte', x0: 0, x1: 3, y: 0, alt: ALT_PAREDE, eixo: 'x', normalForaZ: -1 },
  { id: 'estoque-leste', y0: 0, y1: 3, x: 3, alt: ALT_PAREDE, eixo: 'y', normalForaX: 1 },
  { id: 'estoque-sul-a', x0: 0, x1: 1, y: 3, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
  { id: 'estoque-sul-b', x0: 2, x1: 3, y: 3, alt: ALT_PAREDE, eixo: 'x', normalForaZ: 1 },
  // divisórias do refeitório (8×8), com porta de 1 tile na parede norte (x:13–14)
  { id: 'refe-norte-a', x0: 6, x1: 13, y: 10, alt: ALT_PAREDE, eixo: 'x', normalForaZ: -1 },
  { id: 'refe-oeste', y0: 10, y1: 18, x: 6, alt: ALT_PAREDE, eixo: 'y', normalForaX: -1 },
];

export const MAPA = {
  terreo: {
    nome: 'terreo',
    piso: TERREO,
    escada: ESCADA,
    pilar: PILAR,
    entrada: ENTRADA,
    tapete: TAPETE,
    paredes: PAREDES_TERREO,
    areasProibidas: [
      { id: 'frente-entrada', x: ENTRADA.x, y: ENTRADA.y, w: ENTRADA.w, h: ENTRADA.h },
    ],
  },
  superior: {
    nome: 'superior',
    piso: SUPERIOR,
    chegada: CHEGADA,
    vao: VAO,
    estoque: ESTOQUE,
    caixaPendente: CAIXA_PENDENTE,
    refeitorio: REFEITORIO,
    refeitorioMoveis: REFEITORIO_MOVEIS,
    paredes: PAREDES_SUPERIOR,
    // áreas onde NÃO é permitido construir móvel de loja (checado só por construcao.js)
    areasProibidas: [
      { id: 'estoque-interior', x: ESTOQUE.x, y: ESTOQUE.y, w: ESTOQUE.w, h: ESTOQUE.h }, // sem interior [D-317]
      { id: 'caixa-pendente', x: CAIXA_PENDENTE.x, y: CAIXA_PENDENTE.y, w: CAIXA_PENDENTE.w, h: CAIXA_PENDENTE.h },
      { id: 'refeitorio-interior', x: REFEITORIO.x, y: REFEITORIO.y, w: REFEITORIO.w, h: REFEITORIO.h },
    ],
    // áreas onde os PERSONAGENS não podem pisar (checado só por navegacao.js) — mais restrito que
    // as de construção: o refeitório e a faixa do caixa continuam andáveis, só o estoque (sem
    // interior nenhum, D-317) é bloqueado também para navegação
    bloqueiosNavegacao: [
      { id: 'estoque-interior', x: ESTOQUE.x, y: ESTOQUE.y, w: ESTOQUE.w, h: ESTOQUE.h },
    ],
  },
};

// catálogo de móveis provisórios para a construção dinâmica (mesma ideia do Estudo 1, tipos/tamanhos
// fictícios, sem relação com o catálogo real do M3)
export const CATALOGO_LOJA = [
  { tipo: 'gondola', nome: 'Góndola', w: 3, h: 1, alt: 1.3, cor: 0x8b5a2b },
  { tipo: 'prateleira', nome: 'Prateleira', w: 1, h: 2, alt: 1.8, cor: 0xb07d4f },
  { tipo: 'balcao', nome: 'Balcão', w: 2, h: 1, alt: 1.0, cor: 0x5b7fae },
  { tipo: 'expositor', nome: 'Expositor', w: 1, h: 1, alt: 1.5, cor: 0x9b6b43 },
];

// gerador determinístico (seed simples) de móveis provisórios espalhados pela área útil de cada
// pavimento, formando "corredores" plausíveis — só para dar obstáculos reais à navegação, sem
// qualquer pretensão de layout de catálogo (isso é M3, fora de escopo aqui)
export function gerarMoveisProvisorios(piso, escada, pilar, outrasReservas, seed) {
  let s = seed;
  const rnd = () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
  const moveis = [];
  const passo = 3; // corredores a cada 3 tiles
  for (let gy = 2; gy < piso.h - 2; gy += passo) {
    for (let gx = 1; gx < piso.w - 2; gx += 3) {
      if (rnd() > 0.6) continue; // deixa corredores livres
      const w = 1 + Math.floor(rnd() * 2), h = 1;
      const cand = { x: gx, y: gy, w, h };
      const colideFixo = sobrepoe(cand, escada && { x: escada.x, y: escada.y, w: escada.w, h: escada.baseY - escada.topoY }) ||
        sobrepoe(cand, pilar) ||
        (outrasReservas || []).some(r => sobrepoe(cand, r));
      if (colideFixo) continue;
      if (cand.x + cand.w > piso.w - 1 || cand.y + cand.h > piso.h - 1) continue;
      const def = CATALOGO_LOJA[Math.floor(rnd() * CATALOGO_LOJA.length)];
      moveis.push({ x: gx, y: gy, w, h, alt: def.alt, cor: def.cor });
    }
  }
  return moveis;
}

function sobrepoe(a, b) {
  if (!a || !b) return false;
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
