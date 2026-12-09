// Lojas 1000 — Estudo experimental de câmera 3D (planos/estudo-camera-3d)
// [ESTUDO EXPERIMENTAL] Dados de grade do ambiente de teste. Independente da Amostra 2: não importa
// nem referencia nenhum arquivo de amostra2/js/mundo.js — é um recorte pequeno, só para validar a
// tecnologia (D-461 a D-463). Convenção de eixos: x e y são coordenadas de grade (1 unidade = 1
// tile); no Three.js, x vira X, y vira Z (profundidade), e a altura vira Y (para cima).
//
// Nada aqui é posição definitiva de loja — é só o suficiente para ter piso, paredes, pilar,
// escada e alguns móveis para testar rotação livre, transparência de parede e construção por grade.

export const GRADE = {
  // piso retangular do ambiente de teste
  piso: { x: 0, y: 0, w: 10, h: 14 },

  // paredes externas (D-462): só nos dois lados "de fundo" do ambiente de teste, com abertura de
  // entrada (porta) e abertura de vão — igual ao princípio já usado na Amostra 2 de não desenhar
  // parede em cima de uma abertura existente
  paredes: [
    // parede norte (y=0), com porta de entrada entre x:4 e x:6
    { id: 'norte-a', x0: 0, x1: 4, y: 0, alt: 4, eixo: 'x', normalForaZ: -1 },
    { id: 'norte-b', x0: 6, x1: 10, y: 0, alt: 4, eixo: 'x', normalForaZ: -1 },
    // parede oeste (x=0), com vão entre y:6 e y:8
    { id: 'oeste-a', y0: 0, y1: 6, x: 0, alt: 4, eixo: 'y', normalForaX: -1 },
    { id: 'oeste-b', y0: 8, y1: 14, x: 0, alt: 4, eixo: 'y', normalForaX: -1 },
  ],

  pilar: { x: 4.5, y: 6.5, w: 1, h: 1, alt: 6 },

  escada: { x: 7, y: 1, w: 2, h: 3, alt: 3 }, // bloco simplificado (sem degraus individuais)

  // móveis já existentes na cena, usados para testar bloqueio de sobreposição na construção
  moveisExistentes: [
    { id: 'mesa-1', tipo: 'mesa', x: 2, y: 9, w: 2, h: 1, alt: 0.9, cor: 0x8b5a2b },
    { id: 'estante-1', tipo: 'estante', x: 8, y: 9, w: 1, h: 2, alt: 1.8, cor: 0xb07d4f },
  ],

  // área proibida sem parede física — mantém a entrada livre (D-462: "impedir posicionamento
  // incompatível de móveis" também vale para áreas sem parede, não só para sobreposição de objeto)
  areasProibidas: [
    { id: 'frente-porta', x: 4, y: 0, w: 2, h: 1 },
  ],
};

// catálogo de móveis que podem ser posicionados pela tela no teste de construção (E6) — tipos e
// tamanhos fictícios, só para ter o que testar; não tem relação com o catálogo real do M3
export const CATALOGO_TESTE = [
  { tipo: 'mesa', nome: 'Mesa', w: 2, h: 1, alt: 0.9, cor: 0x8b5a2b },
  { tipo: 'cadeira', nome: 'Cadeira', w: 1, h: 1, alt: 0.8, cor: 0xc0392b },
  { tipo: 'estante', nome: 'Estante', w: 1, h: 2, alt: 1.8, cor: 0xb07d4f },
  { tipo: 'sofa', nome: 'Sofá', w: 2, h: 1, alt: 0.7, cor: 0x5b7fae },
];

// paleta aproximada da Amostra 2 (render.js), só para a leitura visual do estudo ficar parecida
export const PALETA = {
  piso: 0xece7dc,
  parede: 0xe2dccd,
  pilar: 0x8a8a8a,
  escada: 0x9aa0a6,
  fundo: 0xf4f1ea,
};
