// Lojas 1000 — M5.0: POSTOS de trabalho (lógica pura). Um posto = local de trabalho DISPONÍVEL junto a um setor/expositor
// construído (não é uma tarefa). Derivado do registro de objetos; recalculado a cada construção/edição/remoção.
import { POSTO_POR_ESTRUTURA } from '../dados/rotinas-trabalho.js';

// Frente do expositor de TV (mesma convenção de estoque-visual-3d.js): rotação 0° = leste (+x da grade) e gira junto
// (90° norte -y, 180° oeste -x, 270° sul +y). A pegada 1×2 já vem girada em `grade`, então a frente é sempre uma face longa.
export const FRENTE_POR_ROTACAO = { 0: { dx: 1, dy: 0 }, 90: { dx: 0, dy: -1 }, 180: { dx: -1, dy: 0 }, 270: { dx: 0, dy: 1 } };
const ESTRUTURAS_COM_FRENTE = new Set(['setor_tv']);
export function tilesDaFrente(grade, rotacaoGraus = 0) {
  const { x, y, w, h } = grade, f = FRENTE_POR_ROTACAO[((Math.round(rotacaoGraus / 90) % 4) + 4) % 4 * 90], c = [];
  if (f.dx) for (let j = 0; j < h; j++) c.push({ x: f.dx > 0 ? x + w : x - 1, y: y + j });
  else for (let i = 0; i < w; i++) c.push({ x: x + i, y: f.dy > 0 ? y + h : y - 1 });
  return c;
}

// [3.11] candidatos a acesso (antes do filtro de andabilidade): TV = só a frente; demais = perímetro inteiro.
export function tilesCandidatosAcesso(o) {
  if (ESTRUTURAS_COM_FRENTE.has(o.estruturaId)) return tilesDaFrente(o.grade, o.rotacaoGraus ?? 0);
  const { x, y, w, h } = o.grade, c = [];
  for (let i = 0; i < w; i++) c.push({ x: x + i, y: y + h });
  for (let j = 0; j < h; j++) c.push({ x: x - 1, y: y + j }, { x: x + w, y: y + j });
  for (let i = 0; i < w; i++) c.push({ x: x + i, y: y - 1 });
  return c;
}
// mesma regra de acessos() com o critério de "livre" injetável: livre(pavimento, x, y) → boolean
export function tilesDeAcesso(o, livre) { return tilesCandidatosAcesso(o).filter(t => livre(o.pavimento, t.x, t.y)); }

export function criarPostosTrabalho({ loja, objetos, tabela = POSTO_POR_ESTRUTURA }) {
  let postos = [];
  // tiles andáveis encostados na pegada do objeto (frente = sul primeiro; ordem determinística)
  function acessos(o) {
    return tilesDeAcesso(o, (pav, x, y) => loja.andavelEstatico(pav, x, y) && !loja.emAreaProibida(pav, x, y));
  }
  function sincronizar() {
    postos = [];
    for (const o of objetos()) {
      const categoria = tabela[o.estruturaId]; if (!categoria) continue;
      postos.push({ postoId: 'posto-' + o.objetoId, objetoId: o.objetoId, estruturaId: o.estruturaId, produtoId:o.produtoId ?? null, categoria, pavimento: o.pavimento, acessos: acessos(o) });
    }
    return postos.length;
  }
  return { sincronizar, lista: () => postos, obter: id => postos.find(p => p.postoId === id) || null };
}
