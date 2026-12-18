// Lojas 1000 — Migração Three.js, M3.1 + M3.3 + M3.4: janela flutuante do catálogo.
// M3.1: estrutura visual (abrir/fechar, 8 categorias com ícones 2.5D). M3.3: navegação — tocar numa
// categoria troca a grade pelos produtos dela (miniatura provisória + nome) e "Voltar" retorna às
// categorias. M3.4: tocar num produto o destaca (um por vez; limpa ao voltar/fechar). M3.5/M3.6: 3ª tela = detalhes ao lado da lista de versões (Simples/Comum/Premium); Comum e Premium bloqueadas, mas consultáveis (sem desbloqueio) (miniatura, nome, descrição, custos/preço — "A definir" onde o GDD não tem valor). NÃO tem compra, construção, preço, raridade nem desbloqueio.
// Os produtos vêm de catalogo-produtos.js (só o que o GDD já define). Ícones e miniaturas são
// ilustrações SVG isométricas provisórias, desenhadas aqui (sem imagem externa).

import { ICONE_CATEGORIA, iconeComFallback, urlKit15 } from './ui-kit15.js';

// ---- mini-projeção isométrica para os ícones (x → direita-baixo, y → esquerda-baixo, z → cima) ----
const K = 10, C30 = 0.866;
const proj = (x, y, z) => [(x - y) * C30 * K, (x + y) * 0.5 * K - z * K];
const CONTORNO = '#3a2a1c';

// cores [topo, face +y (esquerda), face +x (direita)]
const COR = {
  madeira: ['#d9a15b', '#b9803f', '#94632f'],
  madeiraClara: ['#e8bd7c', '#cf9c57', '#a97a3f'],
  creme: ['#fbf3df', '#e8dcc0', '#cdbf9f'],
  branco: ['#f4f6f8', '#d7dce3', '#b4bcc7'],
  cinza: ['#6b7480', '#4f5762', '#3d444e'],
  escuro: ['#3b4350', '#2b323d', '#21262f'],
  azul: ['#5a9ee6', '#3f82cc', '#2f68a8'],
  laranja: ['#f5a04a', '#e0802a', '#b9631b'],
  vermelho: ['#e0524a', '#c03a33', '#97292a'],
  vidro: ['#cfeaf7', '#a9d3ea', '#8abbd6'],
  tela: ['#2a2f3a', '#7c6be0', '#2a2f3a'],
  verde: ['#6cc36a', '#47a049', '#34802f'],
  roxoLoja: ['#8b78c8', '#6f5aa8', '#564584'],
};

function criarIcone(boxes, linhas = []) {
  const pts = [];
  let svg = '';
  const poly = (p, fill) => {
    p.forEach(q => pts.push(q));
    svg += `<polygon points="${p.map(q => q.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${CONTORNO}" stroke-width="1.5" stroke-linejoin="round"/>`;
  };
  for (const [x, y, z, w, d, h, cor] of boxes) {
    const c = COR[cor];
    poly([proj(x, y + d, z), proj(x + w, y + d, z), proj(x + w, y + d, z + h), proj(x, y + d, z + h)], c[1]);
    poly([proj(x + w, y, z), proj(x + w, y + d, z), proj(x + w, y + d, z + h), proj(x + w, y, z + h)], c[2]);
    poly([proj(x, y, z + h), proj(x + w, y, z + h), proj(x + w, y + d, z + h), proj(x, y + d, z + h)], c[0]);
  }
  for (const [a, b, esp = 1.3] of linhas) { // detalhes (portas, gavetas, alças) em coordenadas de mundo
    const p = proj(...a), q = proj(...b);
    pts.push(p, q);
    svg += `<line x1="${p[0].toFixed(1)}" y1="${p[1].toFixed(1)}" x2="${q[0].toFixed(1)}" y2="${q[1].toFixed(1)}" stroke="${CONTORNO}" stroke-width="${esp}" stroke-linecap="round"/>`;
  }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs) - 3, y0 = Math.min(...ys) - 3, x1 = Math.max(...xs) + 3, y1 = Math.max(...ys) + 3;
  // sombra suave no chão, sob o conjunto
  const sx = (x0 + x1) / 2, sy = y1 - 2;
  const sombra = `<ellipse cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" rx="${((x1 - x0) * 0.42).toFixed(1)}" ry="${((y1 - y0) * 0.07).toFixed(1)}" fill="#3a2a1c" opacity=".16"/>`;
  return `<svg viewBox="${x0.toFixed(1)} ${y0.toFixed(1)} ${(x1 - x0).toFixed(1)} ${(y1 - y0 + 3).toFixed(1)}" aria-hidden="true" focusable="false">${sombra}${svg}</svg>`;
}

const ICONES = {
  camas: () => criarIcone([
    [0, 0, 0, 3.4, 4.2, 0.7, 'madeira'],             // base
    [0.1, 0.5, 0.7, 3.2, 3.7, 0.7, 'azul'],           // colchão
    [0, 0, 0.7, 0.35, 4.2, 1.9, 'madeiraClara'],     // cabeceira (lado do fundo-esquerdo)
    [0.5, 0.7, 1.4, 1.2, 0.9, 0.35, 'branco'],        // travesseiros
    [0.5, 1.9, 1.4, 1.2, 0.9, 0.35, 'branco'],
  ], [[[0.3, 3.4, 1.7], [3.3, 3.4, 1.7], 1.2]]),
  guarda: () => criarIcone([
    [0, 0, 0, 2.6, 1.5, 4.2, 'madeira'],
    [0.15, 1.5, 0.35, 1.15, 0.05, 3.5, 'creme'],      // portas (fachada +y)
    [1.35, 1.5, 0.35, 1.1, 0.05, 3.5, 'creme'],
    [0.15, 1.5, 0.05, 2.3, 0.05, 0.3, 'madeiraClara'],
  ], [[[1.3, 1.56, 0.4], [1.3, 1.56, 3.8], 1.3], [[1.05, 1.58, 2.0], [1.05, 1.58, 2.7], 1.8], [[1.55, 1.58, 2.0], [1.55, 1.58, 2.7], 1.8]]),
  cozinha: () => criarIcone([
    [0, 0, 0, 4.2, 1.5, 1.7, 'creme'],               // balcão
    [0, 0, 1.7, 4.2, 1.5, 0.22, 'escuro'],           // tampo
    [0, 0, 3.0, 4.2, 0.8, 1.2, 'madeira'],           // armário alto
    [1.6, 0.9, 1.95, 0.9, 0.55, 0.18, 'branco'],     // pia
  ], [[[1.4, 1.56, 0.2], [1.4, 1.56, 1.6], 1.1], [[2.8, 1.56, 0.2], [2.8, 1.56, 1.6], 1.1], [[2.1, 0.5, 2.15], [2.1, 0.5, 2.9], 1.5]]),
  salas: () => criarIcone([
    [0, 0, 0, 4, 1.8, 0.9, 'laranja'],               // assento
    [0, 0, 0.9, 4, 0.55, 1.2, 'laranja'],            // encosto
    [0, 0, 0, 0.5, 1.8, 1.5, 'laranja'],             // braço esq.
    [3.5, 0, 0, 0.5, 1.8, 1.5, 'laranja'],           // braço dir.
    [1.0, 0.7, 0.9, 0.9, 0.7, 0.8, 'azul'],          // almofada
    [2.1, 0.7, 0.9, 0.9, 0.7, 0.8, 'creme'],
  ]),
  mesas: () => criarIcone([
    [0.9, 0.9, 1.5, 2.6, 2.6, 0.28, 'madeira'],      // tampo
    [1.0, 1.0, 0, 0.28, 0.28, 1.5, 'madeiraClara'],
    [3.2, 1.0, 0, 0.28, 0.28, 1.5, 'madeiraClara'],
    [1.0, 3.2, 0, 0.28, 0.28, 1.5, 'madeiraClara'],
    [3.2, 3.2, 0, 0.28, 0.28, 1.5, 'madeiraClara'],
    [0, 1.5, 0.35, 0.8, 1.2, 0.2, 'creme'],          // cadeira esq. (assento)
    [0, 1.5, 0.55, 0.15, 1.2, 1.3, 'creme'],          // encosto
    [1.5, 3.9, 0.35, 1.2, 0.8, 0.2, 'creme'],        // cadeira frontal
    [1.5, 4.55, 0.55, 1.2, 0.15, 1.3, 'creme'],
  ]),
  branca: () => criarIcone([
    [0, 0, 0, 2.2, 2.0, 5.0, 'branco'],
  ], [[[0, 2.0, 3.2], [2.2, 2.0, 3.2], 1.3], [[0.35, 2.06, 3.4], [0.35, 2.06, 4.5], 1.8], [[0.35, 2.06, 2.0], [0.35, 2.06, 2.9], 1.8], [[1.0, 2.06, 4.55], [1.6, 2.06, 4.55], 1.4]]),
  tvs: () => criarIcone([
    [0, 0, 0, 4.4, 1.6, 1.0, 'madeira'],             // móvel
    [0.9, 0.5, 1.0, 2.6, 0.2, 1.9, 'tela'],          // TV (tela na face +y)
    [0, 0.2, 1.0, 0.6, 0.7, 1.6, 'escuro'],          // caixa de som esq.
    [3.8, 0.2, 1.0, 0.6, 0.7, 1.6, 'escuro'],        // caixa de som dir.
  ], [[[0.1, 1.66, 0.5], [4.3, 1.66, 0.5], 1.2], [[0.2, 1.66, 0.12], [4.2, 1.66, 0.12], 1.0]]),
  expositores: () => criarIcone([
    [0, 0.2, 0, 4.2, 1.6, 0.25, 'cinza'],              // base
    [0, 0.2, 0.25, 0.25, 1.6, 3.9, 'cinza'],           // montante esq.
    [3.95, 0.2, 0.25, 0.25, 1.6, 3.9, 'cinza'],        // montante dir.
    [0.25, 0.3, 1.3, 3.7, 1.4, 0.16, 'creme'],         // prateleira baixa
    [0.25, 0.3, 2.6, 3.7, 1.4, 0.16, 'creme'],         // prateleira alta
    [0.5, 0.5, 0.25, 1.4, 0.25, 1.0, 'tela'], [2.3, 0.5, 0.25, 1.4, 0.25, 1.0, 'tela'],
    [0.5, 0.5, 1.46, 1.4, 0.25, 1.0, 'tela'], [2.3, 0.5, 1.46, 1.4, 0.25, 1.0, 'tela'],
    [1.3, 0.5, 2.76, 1.6, 0.25, 1.1, 'tela'],
  ]),
  decoracao: () => criarIcone([ // [3.14] vaso com planta (provisório; sem ícone no Kit 15)
    [0.9, 0.9, 0, 2.2, 2.2, 1.5, 'vermelho'],        // vaso
    [1.2, 1.2, 1.5, 1.6, 1.6, 2.6, 'vidro'],         // planta
  ]),
  portateis: () => criarIcone([
    [0.2, 0.2, 0, 1.9, 1.9, 1.2, 'vermelho'],        // base do liquidificador
    [0.4, 0.4, 1.2, 1.5, 1.5, 2.6, 'vidro'],         // jarra
    [0.3, 0.3, 3.8, 1.7, 1.7, 0.25, 'cinza'],        // tampa
  ], [[[1.15, 2.14, 0.35], [1.15, 2.14, 0.85], 2.4]]),
};

export const CATEGORIAS = [
  { id: 'camas', nome: 'Camas e Colchões' },
  { id: 'guarda', nome: 'Guarda-roupas' },
  { id: 'cozinha', nome: 'Cozinhas' },
  { id: 'salas', nome: 'Salas' },
  { id: 'mesas', nome: 'Mesas e Cadeiras' },
  { id: 'branca', nome: 'Linha Branca' },
  { id: 'tvs', nome: 'TVs e Áudio' },
  { id: 'portateis', nome: 'Portáteis' },
  { id: 'expositores', nome: 'Expositores' }, // [3.11c, D-651]
  { id: 'decoracao', nome: 'Decoração' },     // [3.14, D-672] categoria criada vazia: nenhum objeto decorativo nesta rodada
];

// ---- miniaturas provisórias dos produtos (M3.3): mesmo estilo dos ícones, só volumes simples ----
const MINIATURAS = {
  'cama': () => ICONES.camas(),
  'guarda-casal': () => ICONES.guarda(),
  'guarda-solteiro': () => criarIcone([[0, 0, 0, 1.6, 1.5, 4.2, 'madeira'], [0.12, 1.5, 0.35, 1.36, 0.05, 3.5, 'creme']],
    [[[0.9, 1.56, 0.5], [0.9, 1.56, 1.2], 1.8]]),
  'armario-cozinha': () => criarIcone([[0, 0, 0, 2.8, 1.3, 2.6, 'madeira'], [0.15, 1.3, 0.25, 1.2, 0.05, 2.1, 'creme'], [1.45, 1.3, 0.25, 1.2, 0.05, 2.1, 'creme']]),
  'balcao': () => criarIcone([[0, 0, 0, 3.6, 1.5, 1.7, 'creme'], [0, 0, 1.7, 3.6, 1.5, 0.22, 'escuro']],
    [[[1.2, 1.56, 0.2], [1.2, 1.56, 1.5], 1.1], [[2.4, 1.56, 0.2], [2.4, 1.56, 1.5], 1.1]]),
  'cozinha-completa': () => ICONES.cozinha(),
  'sofa': () => ICONES.salas(),
  'poltrona': () => criarIcone([
    [0, 0, 0, 1.9, 1.8, 0.9, 'laranja'], [0, 0, 0.9, 1.9, 0.5, 1.2, 'laranja'],
    [0, 0, 0, 0.4, 1.8, 1.5, 'laranja'], [1.5, 0, 0, 0.4, 1.8, 1.5, 'laranja'], [0.5, 0.6, 0.9, 0.9, 0.8, 0.4, 'azul']]),
  'mesa-pequena': () => mesaSimples(1.6),
  'mesa-media': () => mesaSimples(2.6),
  'mesa-grande': () => mesaSimples(3.8),
  'conjunto-jantar': () => ICONES.mesas(),
  'refrigerador': () => ICONES.branca(),
  'lavadora': () => criarIcone([[0, 0, 0, 2.4, 2.2, 2.8, 'branco'], [0.7, 2.2, 0.5, 1.0, 0.05, 1.0, 'tela']],
    [[[0, 2.26, 2.4], [2.4, 2.26, 2.4], 1.2]]),
  'fogao': () => criarIcone([[0, 0, 0, 2.4, 2.2, 2.4, 'branco'], [0.3, 0.3, 2.4, 0.8, 0.8, 0.1, 'escuro'], [1.3, 0.3, 2.4, 0.8, 0.8, 0.1, 'escuro'],
    [0.3, 1.2, 2.4, 0.8, 0.8, 0.1, 'escuro'], [1.3, 1.2, 2.4, 0.8, 0.8, 0.1, 'escuro'], [0.3, 2.2, 0.3, 1.8, 0.05, 1.4, 'escuro']]),
  'ar-condicionado': () => criarIcone([[0, 0, 0, 4.2, 1.1, 1.4, 'branco']], [[[0.2, 1.16, 0.45], [4.0, 1.16, 0.45], 1.2], [[0.2, 1.16, 0.9], [4.0, 1.16, 0.9], 1]]),
  'televisor': () => ICONES.tvs(),
  'expositor-tv': () => ICONES.expositores(),
  'expositor-portateis': () => criarIcone([
    [0, 0.2, 0, 3.6, 1.5, 0.25, 'cinza'], [0, 0.2, 0.25, 0.22, 1.5, 3.2, 'cinza'], [3.38, 0.2, 0.25, 0.22, 1.5, 3.2, 'cinza'],
    [0.22, 0.3, 1.2, 3.16, 1.3, 0.14, 'creme'], [0.22, 0.3, 2.2, 3.16, 1.3, 0.14, 'creme'],
    [0.5, 0.6, 0.25, 1.0, 0.8, 0.8, 'escuro'], [2.0, 0.6, 0.25, 1.0, 0.8, 0.8, 'azul'],
    [0.5, 0.6, 1.34, 0.9, 0.8, 0.7, 'vidro'], [2.1, 0.6, 1.34, 0.9, 0.8, 0.7, 'laranja'],
  ]),
  'expositor-celulares': () => criarIcone([
    [0, 0, 0, 2.2, 2.2, 0.9, 'roxoLoja'], [0.2, 0.3, 0.9, 0.5, 0.9, 0.04, 'escuro'], [0.9, 0.3, 0.9, 0.5, 0.9, 0.04, 'escuro'],
    [1.5, 0.3, 0.9, 0.5, 0.9, 0.04, 'escuro'], [0.2, 1.1, 1.1, 1.8, 0.1, 0.9, 'cinza'],
  ]),
  'expositor-ar': () => criarIcone([
    [0, 0.2, 0, 3.8, 1.4, 0.3, 'cinza'], [0.2, 0.3, 0.3, 3.4, 1.2, 0.4, 'branco'], [0.2, 0.3, 1.2, 3.4, 1.2, 0.4, 'branco'],
    [0.2, 0.3, 2.1, 3.4, 1.2, 0.4, 'branco'],
  ], [[[0.4, 1.56, 0.5], [3.4, 1.56, 0.5], 1], [[0.4, 1.56, 1.4], [3.4, 1.56, 1.4], 1]]),
  'expositor-chapinhas': () => criarIcone([ // [3.14] provisório
    [0, 0, 0, 2.2, 2.2, 0.9, 'vermelho'], [0.3, 0.4, 0.9, 0.3, 1.4, 0.06, 'escuro'], [0.9, 0.4, 0.9, 0.3, 1.4, 0.06, 'escuro'], [1.5, 0.4, 0.9, 0.3, 1.4, 0.06, 'escuro'],
  ]),
  'expositor-notebooks': () => criarIcone([
    [0, 0, 0, 3.4, 1.6, 0.8, 'azul'], [0.3, 0.2, 0.8, 1.2, 1.0, 0.06, 'escuro'], [0.3, 0.2, 0.86, 1.2, 0.05, 0.8, 'tela'], [1.9, 0.2, 0.8, 1.2, 1.0, 0.06, 'escuro'], [1.9, 0.2, 0.86, 1.2, 0.05, 0.8, 'tela'],
  ]),
  'expositor-caixas-som': () => criarIcone([
    [0, 0, 0, 2.2, 2.2, 0.7, 'escuro'], [0.3, 0.4, 0.7, 0.7, 0.7, 1.2, 'cinza'], [1.2, 0.4, 0.7, 0.7, 0.7, 1.2, 'cinza'],
  ]),
  'chapinha': () => criarIcone([[0, 0, 0, 0.5, 2.8, 0.25, 'escuro'], [0.9, 0, 0, 0.5, 2.8, 0.25, 'escuro'], [0, 0, 0.25, 0.5, 0.8, 0.12, 'vermelho'], [0.9, 0, 0.25, 0.5, 0.8, 0.12, 'vermelho']]),
  'notebook': () => criarIcone([[0, 0, 0, 2.6, 1.8, 0.14, 'cinza'], [0.1, 1.7, 0.14, 2.4, 0.1, 1.6, 'escuro'], [0.2, 1.62, 0.2, 2.2, 0.05, 1.4, 'tela']]),
  'caixa-som': () => criarIcone([[0, 0, 0, 1.5, 1.5, 2.6, 'escuro'], [0.35, 0.3, 0.2, 0.8, 0.05, 0.8, 'cinza'], [0.35, 0.3, 1.4, 0.8, 0.05, 0.8, 'cinza']]),
  'celular': () => criarIcone([[0, 0, 0, 1.3, 2.4, 0.22, 'escuro'], [0.15, 0.15, 0.22, 1.0, 2.1, 0.02, 'tela']]),
  'cafeteira': () => criarIcone([[0, 0, 0, 2.0, 1.8, 0.35, 'escuro'], [0.15, 0.15, 0.35, 0.9, 1.5, 2.4, 'escuro'], [1.0, 0.5, 0.35, 0.8, 0.8, 0.9, 'vidro'], [0.1, 0.1, 2.75, 1.7, 1.6, 0.35, 'cinza']]),
  'aspirador': () => criarIcone([[0, 0.4, 0, 2.6, 1.6, 0.9, 'azul'], [2.2, 0.8, 0.9, 0.35, 0.35, 2.2, 'cinza'], [0.3, 0.8, 0.9, 1.2, 0.8, 0.5, 'escuro']]),
};
function mesaSimples(lado) {
  const l = 0.28, a = 1.5;
  return criarIcone([
    [0, 0, a, lado, lado, 0.28, 'madeira'],
    [0.1, 0.1, 0, l, l, a, 'madeiraClara'], [lado - l - 0.1, 0.1, 0, l, l, a, 'madeiraClara'],
    [0.1, lado - l - 0.1, 0, l, l, a, 'madeiraClara'], [lado - l - 0.1, lado - l - 0.1, 0, l, l, a, 'madeiraClara'],
  ]);
}

const DUR_MS = 300;

import { definicaoParaProduto, brlCentavos, infoExpositor, NOME_RARIDADE } from './construcao-catalogo.js';
import { EXPOSITOR_DO_PRODUTO, PRODUTO_PARA_ESTRUTURA } from '../dados/moveis-construiveis.js';
import { PRODUTOS_POR_CATEGORIA, versoesDoProduto, RARIDADES, NOTA_AQUISICAO, NOTA_MENSAL, NOTA_MENSAL_MARCA } from './catalogo-produtos.js';

// raiz: elemento #app. aoMudar(aberto) é chamado ao abrir/fechar (para o botão Construir).
// [3.11c] podeConstruirRaridade(estruturaId, raridade) → bool (injetado pelo coordenador; padrão: só Simples). Lido a cada abertura.
export function criarCatalogoUI({ raiz, aoMudar = () => {}, aoConstruir = null, podeConstruirRaridade = null }) {
  const podeRar = (estruturaId, raridade) => podeConstruirRaridade ? !!podeConstruirRaridade(estruturaId, raridade) : raridade === 'simples';
  const fundo = document.createElement('div');
  fundo.id = 'catalogo3d';
  fundo.hidden = true;
  fundo.innerHTML = `
    <section class="cat-janela" role="dialog" aria-modal="true" aria-labelledby="cat-titulo">
      <header class="cat-topo">
        <svg class="cat-carrinho" viewBox="0 0 48 40" aria-hidden="true" focusable="false"><path d="M3 5h7l5 20h20l5-14H13" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="19" cy="33" r="3.6" fill="#fff"/><circle cx="33" cy="33" r="3.6" fill="#fff"/><path d="M40 3l2 4M45 8l-4 1.5M36 1l.5 4" stroke="#ffd44d" stroke-width="2.6" stroke-linecap="round"/></svg>
        <h2 id="cat-titulo">CATÁLOGO</h2>
        <button type="button" class="cat-fechar" aria-label="Fechar catálogo"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="4.4" stroke-linecap="round"/></svg></button>
      </header>
      <div class="cat-corpo">
        <ul class="cat-grade cat-tela" data-tela="categorias">${CATEGORIAS.map(c => `
          <li><button type="button" class="cat-card" data-cat="${c.id}"><span class="cat-icone">${ICONE_CATEGORIA[c.id] ? iconeComFallback(urlKit15('icones', ICONE_CATEGORIA[c.id]), ICONES[c.id]()) : ICONES[c.id]()}</span><span class="cat-nome">${c.nome}</span></button></li>`).join('')}
        </ul>
        <div class="cat-tela cat-produtos" data-tela="produtos" hidden>
          <div class="cat-barra">
            <button type="button" class="cat-voltar" aria-label="Voltar às categorias"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Voltar</span></button>
            <h3 class="cat-subtitulo"></h3>
          </div>
          <ul class="cat-grade cat-grade-prod" data-sub="lista"></ul>
          <div class="cat-conteudo com-det" data-sub="detalhes" hidden>
            <ul class="cat-grade cat-grade-prod cat-versoes" aria-label="Versões do produto"></ul>
            <aside class="cat-detalhe" aria-live="polite" aria-label="Detalhes do produto"></aside>
          </div>
        </div>
      </div>
    </section>`;
  raiz.appendChild(fundo);
  const janela = fundo.querySelector('.cat-janela');
  const btnFechar = fundo.querySelector('.cat-fechar');
  let aberto = false, t = 0, focoAnterior = null;

  function origemDe(el) { // a janela "nasce" do botão que a abriu (ou do centro)
    const j = janela.getBoundingClientRect();
    let cx = j.left + j.width / 2, cy = j.top + j.height / 2;
    if (el) { const r = el.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; }
    janela.style.transformOrigin = `${(cx - j.left).toFixed(0)}px ${(cy - j.top).toFixed(0)}px`;
  }

  function abrir(origem) {
    if (aberto) return;
    aberto = true; clearTimeout(t);
    focoAnterior = document.activeElement;
    limpar(); // sempre abre na tela das oito categorias
    fundo.hidden = false;
    fundo.classList.remove('vis');
    origemDe(origem);
    void fundo.offsetWidth;             // força o estado inicial antes de animar
    fundo.classList.add('vis');
    btnFechar.focus({ preventScroll: true });
    aoMudar(true);
  }
  function fechar() {
    if (!aberto) return;
    aberto = false; clearTimeout(t);
    limpar();
    fundo.classList.remove('vis');
    t = setTimeout(() => { fundo.hidden = true; }, DUR_MS);
    if (focoAnterior && focoAnterior.focus) focoAnterior.focus({ preventScroll: true });
    aoMudar(false);
  }

  btnFechar.addEventListener('click', fechar);
  window.addEventListener('keydown', e => { if (aberto && e.key === 'Escape') fechar(); });
  // ---- navegação: Categorias → Produtos → Detalhes + versões (M3.3 / M3.5b). Só informação: sem
  // compra, construção nem desbloqueio. ----
  const telaCats = janela.querySelector('[data-tela="categorias"]');
  const telaProds = janela.querySelector('[data-tela="produtos"]');
  const gradeProds = telaProds.querySelector('[data-sub="lista"]');
  const conteudo = telaProds.querySelector('[data-sub="detalhes"]');
  const listaVersoes = conteudo.querySelector('.cat-versoes');
  const detalhe = conteudo.querySelector('.cat-detalhe');
  const subtitulo = telaProds.querySelector('.cat-subtitulo');
  const btnVoltar = telaProds.querySelector('.cat-voltar');
  let catAtual = null, prodAtual = null, versaoAtual = null, versoesAtuais = [];
  janela.dataset.vista = 'categorias';

  // vistas: 'categorias' | 'produtos' | 'detalhes' (a de detalhes vive dentro da tela de produtos)
  function mostrar(vista, foco, anim) {
    const emProdutos = vista !== 'categorias';
    telaCats.hidden = emProdutos; telaProds.hidden = !emProdutos;
    gradeProds.hidden = vista !== 'produtos'; conteudo.hidden = vista !== 'detalhes';
    janela.dataset.vista = vista;
    btnVoltar.setAttribute('aria-label', vista === 'detalhes' ? 'Voltar à lista de produtos' : 'Voltar às categorias');
    const el = vista === 'categorias' ? telaCats : vista === 'produtos' ? gradeProds : conteudo;
    el.classList.remove('entra-dir', 'entra-esq');
    if (anim) { void el.offsetWidth; el.classList.add(anim); }
    if (foco) foco.focus({ preventScroll: true });
  }
  const brl = v => 'R$ ' + v.toLocaleString('pt-BR');
  function linha(rotulo, valor, nota) {
    const def = valor == null;
    return `<div class="det-item"><div class="det-linha"><dt>${rotulo}</dt><dd class="${def ? 'def' : ''}">${def ? 'A definir' : brl(valor)}</dd></div>${nota ? `<small>${nota}</small>` : ''}</div>`;
  }
  const CADEADO = '<svg viewBox="0 0 24 28" aria-hidden="true" focusable="false"><path d="M7 12V8.5a5 5 0 0 1 10 0V12" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round"/><rect x="3.5" y="11.5" width="17" height="13.5" rx="3" fill="#111"/><circle cx="12" cy="17.2" r="1.9" fill="#d8d3c6"/><rect x="11.1" y="17.5" width="1.8" height="4" rx=".9" fill="#d8d3c6"/></svg>';

  // detalhes da versão selecionada (só dados aprovados; o resto "A definir"). Comum/Premium: só
  // visualização — o painel avisa que o nível está bloqueado; nada é desbloqueado ou utilizável.
  const val = v => v == null ? '<span class="def">A definir</span>' : brl(v);
  function preencherSkin(prod, versao) {
    const bloq = versao.bloqueada, d = versao.dados, rar = RARIDADES[versao.raridade].nome;
    detalhe.classList.toggle('bloqueado', bloq);
    detalhe.classList.toggle('skin-bloq', bloq);
    const cond = versao.condicao || 'A definir';
    const topo = `<div class="det-topo"><div class="det-mini">${MINIATURAS[prod.id]()}</div><div class="det-titulo"><h4 class="det-nome">${bloq ? '???' : (versao.nome || 'A definir')}</h4><span class="det-versao">Skin ${rar}${bloq ? '' : ' · ' + prod.nome}</span></div></div>`;
    if (bloq) {
      detalhe.innerHTML = topo + `<div class="det-bloqueio" role="status"><span class="det-cadeado">${CADEADO}</span><span><b>Skin ${rar} bloqueada</b><small>Condição de desbloqueio: ${cond}</small></span></div><p class="det-desc def">Detalhes ocultos até o desbloqueio.</p>`;
    } else {
      const item = (r, v, n) => `<div class="det-item"><div class="det-linha"><dt>${r}</dt><dd>${v}</dd></div>${n ? `<small>${n}</small>` : ''}</div>`;
      const txt = v => v ? v : '<span class="def">A definir</span>';
      const bon = d.bonus.length ? `<ul class="det-bonus">${d.bonus.map(b => `<li>${b}</li>`).join('')}</ul>` : '<span class="def">A definir</span>';
      detalhe.innerHTML = topo + `<p class="det-desc${d.descricao ? '' : ' def'}">${d.descricao || 'A definir'}</p>
        <dl class="det-lista">
          ${item('Raridade', rar)}
          ${item('Fabricante', txt(d.marca))}
          ${item('Custo de aquisição', val(d.custoAquisicao), NOTA_AQUISICAO)}
          ${item('Preço de venda', val(d.precoVenda))}
          ${item('Custo mensal', val(d.custoMensal), d.marca ? NOTA_MENSAL_MARCA : NOTA_MENSAL)}
          ${item('Bônus e atributos', bon)}
          ${item('Condição de desbloqueio', txt(versao.condicao))}
        </dl>`;
    }
    detalhe.scrollTop = 0;
    detalhe.classList.remove('troca'); void detalhe.offsetWidth; detalhe.classList.add('troca');
  }
  // M4.8: ação "Construir" no TOPO do detalhe (não aumenta a altura do painel, que não pode rolar).
  // Só versão Simples com tamanho definido; senão fica desabilitada e o rótulo diz o motivo.
  // [3.11c] estrutura de um produto que É expositor ou área de exposição direta (D-651); null nos demais
  const estruturaDe = prod => {
    const id = prod.estruturaId || (EXPOSITOR_DO_PRODUTO[prod.id] ? null : PRODUTO_PARA_ESTRUTURA[prod.id]);
    return id && infoExpositor(id) ? id : null;
  };
  const nomeProduto = id => { for (const l of Object.values(PRODUTOS_POR_CATEGORIA)) { const p = l.find(x => x.id === id); if (p) return p.nome; } return id; };
  function acaoConstruir(prod, versao) {
    if (!aoConstruir) return '';
    if (EXPOSITOR_DO_PRODUTO[prod.id]) return ''; // [3.11c] precisa de expositor: o atalho está no corpo do detalhe
    const r = definicaoParaProduto(prod.id, versao.id, undefined, undefined, podeRar);
    if (!r.ok) return ''; // sem botão quando não pode construir: o painel fica idêntico ao anterior
    const rot = '🔨';
    const dica = `${r.def.nome} · ${r.def.w}×${r.def.h}` + (r.def.custoCentavos != null ? ' · ' + brlCentavos(r.def.custoCentavos) : '');
    return `<button type="button" class="det-construir" data-construir="${prod.id}" data-versao="${versao.id}" title="${dica}" aria-label="Construir: ${dica}"${r.ok ? '' : ' disabled'}>${rot}</button>`;
  }
  // [3.11c] linhas do detalhe de expositor / área de exposição direta (custo, capacidade, produtos aceitos)
  function linhasExpositor(estruturaId, rar) {
    const info = infoExpositor(estruturaId), direta = info.exposicaoDireta;
    const item = (r, v, n) => `<div class="det-item"><div class="det-linha"><dt>${r}</dt><dd>${v}</dd></div>${n ? `<small>${n}</small>` : ''}</div>`;
    const aceita = rar === 'simples' ? null : rar === 'comum' ? 'Aceita produtos Simples e Comum.' : 'Aceita produtos de todas as raridades.';
    return item(direta ? 'Custo de implantação' : 'Custo de construção', brlCentavos(info.custoCentavos?.[rar]), direta ? 'Maior que o de um expositor.' : null)
      + item('Capacidade', `${info.capacidade?.[rar] ?? 'A definir'} unidades`, aceita)
      + item(direta ? 'Produto' : 'Produtos aceitos', info.produtos.map(nomeProduto).join(', '))
      + item('Tamanho', `${info.w}×${info.h}`);
  }
  function avisoExpositor(prod, estruturaId) {
    const alvo = EXPOSITOR_DO_PRODUTO[prod.id];
    if (alvo) return `<div class="det-aviso" role="status"><span><b>Precisa de expositor</b><small>${nomeProduto(alvo)}</small></span><button type="button" class="det-ir-expositor" data-expositor="${alvo}">Ver expositor</button></div>`;
    if (estruturaId && infoExpositor(estruturaId).exposicaoDireta) return `<div class="det-aviso det-area" role="status"><span><b>Área de exposição direta</b><small>O produto fica à mostra, sem prateleira.</small></span></div>`;
    return '';
  }
  function preencherDetalhe(prod, versao) {
    if (versao.skin) return preencherSkin(prod, versao);
    const estId = estruturaDe(prod);
    const bloq = versao.bloqueada;
    const desc = versao.skin ? (versao.descricao || null) : bloq ? ((prod.niveis || {})[versao.id] || null) : (prod.descricao || '');
    const venda = !bloq && prod.precoVenda ? prod.precoVenda : null;
    detalhe.classList.toggle('bloqueado', bloq && !estId); // expositor bloqueado mostra os valores (o jogador vê o que falta liberar)
    detalhe.classList.toggle('skin-bloq', !!versao.skin && bloq);
    detalhe.innerHTML = `
      <div class="det-topo"><div class="det-mini">${MINIATURAS[prod.id]()}</div><div class="det-titulo"><h4 class="det-nome">${versao.skin ? (bloq ? '???' : versao.nome) : prod.nome}</h4><span class="det-versao">${versao.skin ? 'Skin ' + RARIDADES[versao.raridade].nome + (bloq ? '' : ' · ' + prod.nome) : 'Versão ' + versao.nome}</span></div>${acaoConstruir(prod, versao)}</div>
      ${bloq ? `<div class="det-bloqueio" role="status"><span class="det-cadeado">${CADEADO}</span><span><b>${estId ? 'Versão bloqueada' : 'Nível bloqueado'}</b><small>${estId ? 'Ainda não autorizada.' : 'Condição de desbloqueio: A definir'}</small></span></div>` : ''}
      ${avisoExpositor(prod, estId)}
      <p class="det-desc${desc || estId ? '' : ' def'}">${estId && bloq ? (prod.descricao || '') : (desc || 'A definir')}</p>
      <dl class="det-lista">
        ${estId ? linhasExpositor(estId, versao.id) : EXPOSITOR_DO_PRODUTO[prod.id] ? (venda ? linha('Preço de venda', venda.valor, venda.nota) : '') // produto de expositor: o custo está no expositor
          : `${linha('Custo de aquisição', prod.custoAquisicao && !bloq ? prod.custoAquisicao.valor : null, NOTA_AQUISICAO)}
        ${linha('Preço de venda', venda ? venda.valor : null, venda ? venda.nota : '')}
        ${linha('Custo mensal', prod.custoMensal && !bloq ? prod.custoMensal.valor : null, NOTA_MENSAL)}`}
      </dl>`;
    detalhe.scrollTop = 0;
    detalhe.classList.remove('troca'); void detalhe.offsetWidth; detalhe.classList.add('troca');
  }
  function selecionarVersao(id) {
    const v = versoesAtuais.find(x => x.id === id); if (!v || !prodAtual) return;
    versaoAtual = v.id;
    listaVersoes.querySelectorAll('.cat-versao[data-versao]').forEach(c => {
      const on = c.dataset.versao === v.id;
      c.classList.toggle('sel', on); c.setAttribute('aria-pressed', String(on));
    });
    preencherDetalhe(prodAtual, v);
  }
  function abrirProduto(pid) {
    const prod = (PRODUTOS_POR_CATEGORIA[catAtual] || []).find(p => p.id === pid); if (!prod) return;
    prodAtual = prod; versaoAtual = null;
    subtitulo.textContent = prod.nome;
    const mini = MINIATURAS[prod.id]();
    versoesAtuais = versoesDoProduto(prod.id);
    const estProd = estruturaDe(prod); // [3.11c] expositor/área: a versão libera conforme a autorização do coordenador
    if (estProd) versoesAtuais = versoesAtuais.map(v => v.skin ? v : { ...v, bloqueada: !podeRar(estProd, v.id) });
    listaVersoes.innerHTML = versoesAtuais.map(v => {
      const cls = 'cat-card cat-produto cat-versao' + (v.skin ? ' skin-esp ' + v.raridade : '') + (v.bloqueada ? ' bloq' : '');
      const sty = v.skin ? ` style="--raridade:${RARIDADES[v.raridade].fundo}"` : '';
      const rot = v.bloqueada ? `<span class="cat-cadeado">${CADEADO}</span>` : `<span class="cat-nome">${v.nome}</span>`;
      return `<li><button type="button" class="${cls}"${sty} data-versao="${v.id}" aria-pressed="false"${v.bloqueada ? ' aria-label="Versão bloqueada"' : ''}><span class="cat-icone">${mini}</span>${rot}</button></li>`;
    }).join('');
    mostrar('detalhes', btnVoltar, 'entra-dir');
    selecionarVersao('simples'); // Simples vem selecionada por padrão
  }
  function abrirCategoria(id) {
    catAtual = id; prodAtual = null;
    const cat = CATEGORIAS.find(c => c.id === id); if (!cat) return;
    subtitulo.textContent = cat.nome;
    gradeProds.innerHTML = (PRODUTOS_POR_CATEGORIA[id] || []).map(p => `
      <li><button type="button" class="cat-card cat-produto" data-produto="${p.id}"><span class="cat-icone">${MINIATURAS[p.id]()}</span><span class="cat-nome">${p.nome}</span></button></li>`).join('') || '<li class="cat-vazio" style="grid-column:1/-1;list-style:none;padding:18px 8px;text-align:center;opacity:.8">Nenhum objeto decorativo disponível ainda.</li>';
    mostrar('produtos', btnVoltar, 'entra-dir');
  }
  function voltar() {
    if (janela.dataset.vista === 'detalhes') {
      const pid = prodAtual && prodAtual.id; prodAtual = null; versaoAtual = null;
      subtitulo.textContent = (CATEGORIAS.find(c => c.id === catAtual) || {}).nome || '';
      mostrar('produtos', gradeProds.querySelector(`[data-produto="${pid}"]`) || btnVoltar, 'entra-esq');
    } else {
      mostrar('categorias', telaCats.querySelector(`[data-cat="${catAtual}"]`) || btnFechar, 'entra-esq');
      catAtual = null;
    }
  }
  function limpar() { catAtual = prodAtual = versaoAtual = null; mostrar('categorias', null, null); }
  telaCats.addEventListener('click', e => { const b = e.target.closest('.cat-card[data-cat]'); if (b) abrirCategoria(b.dataset.cat); });
  gradeProds.addEventListener('click', e => { const c = e.target.closest('.cat-produto'); if (c) abrirProduto(c.dataset.produto); });
  listaVersoes.addEventListener('click', e => { const c = e.target.closest('.cat-versao'); if (c && c.dataset.versao) selecionarVersao(c.dataset.versao); });
  btnVoltar.addEventListener('click', voltar);
  detalhe.addEventListener('click', e => { // [3.11c] atalho "Precisa de expositor" → entrada do expositor
    const ir = e.target.closest('.det-ir-expositor'); if (!ir) return;
    abrirCategoria('expositores'); abrirProduto(ir.dataset.expositor);
  });
  detalhe.addEventListener('click', e => { const b = e.target.closest('.det-construir'); if (b && !b.disabled && aoConstruir) aoConstruir(b.dataset.construir, b.dataset.versao); });

  return { abrir, fechar, alternar: o => (aberto ? fechar() : abrir(o)), aberto: () => aberto };
}
