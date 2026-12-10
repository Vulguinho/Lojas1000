// Lojas 1000 — Migração Three.js, Etapa 4: catálogo experimental de construção
// [MIGRAÇÃO ETAPA 4] Mesmos 4 itens de teste (tipo, nome, dimensões de grade, altura, cor) já
// usados e aprovados no Estudo 3D experimental (planos/estudo-camera-3d/mapa-loja.js:
// CATALOGO_LOJA) — tipos e tamanhos fictícios, sem relação com o catálogo real do M3 (D-453 a
// D-460, ainda não decidido). Só para validar o sistema de construção por grade em si (prévia,
// rotação, colisão, confirmação), não uma proposta de produtos.
export const CATALOGO_LOJA = [
  { tipo: 'gondola', nome: 'Góndola', w: 3, h: 1, alt: 1.3, cor: 0x8b5a2b },
  { tipo: 'prateleira', nome: 'Prateleira', w: 1, h: 2, alt: 1.8, cor: 0xb07d4f },
  { tipo: 'balcao', nome: 'Balcão', w: 2, h: 1, alt: 1.0, cor: 0x5b7fae },
  { tipo: 'expositor', nome: 'Expositor', w: 1, h: 1, alt: 1.5, cor: 0x9b6b43 },
];
