// Lojas 1000 — M5.0: POSTOS de trabalho (lógica pura). Um posto = local de trabalho DISPONÍVEL junto a um setor/expositor
// construído (não é uma tarefa). Derivado do registro de objetos; recalculado a cada construção/edição/remoção.
import { POSTO_POR_ESTRUTURA } from '../dados/rotinas-trabalho.js';

export function criarPostosTrabalho({ loja, objetos, tabela = POSTO_POR_ESTRUTURA }) {
  let postos = [];
  // tiles andáveis encostados na pegada do objeto (frente = sul primeiro; ordem determinística)
  function acessos(o) {
    const { x, y, w, h } = o.grade, c = [];
    for (let i = 0; i < w; i++) c.push({ x: x + i, y: y + h });
    for (let j = 0; j < h; j++) c.push({ x: x - 1, y: y + j }, { x: x + w, y: y + j });
    for (let i = 0; i < w; i++) c.push({ x: x + i, y: y - 1 });
    return c.filter(t => loja.andavelEstatico(o.pavimento, t.x, t.y) && !loja.emAreaProibida(o.pavimento, t.x, t.y));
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
