// Lojas 1000 — D-707/D-708: indicador de BÔNUS ATIVO acima do setorista (camada DOM projetada) e conjunto de setores com bônus ativo.
// Só representação: o bônus em si vem de `setores.bonusSetorista` (setorista dentro do próprio setor). Some quando ele sai da área.
import { VISUAL_RARIDADE } from '../dados/setores.js';

export function criarIndicadoresBonus({ raiz, projetar, pavimentoAtual, setores, vendedores, setores3d }) {
  const camada = document.createElement('div'); camada.id = 'bonusSetor3d'; camada.setAttribute('aria-hidden', 'true'); raiz.appendChild(camada);
  const els = new Map(); let ativos = [];
  const pos = o => ({ pav: o.pavimento, x: o.posicao?.x ?? (o.tile.x + 0.5), y: o.posicao?.y ?? (o.tile.y + 0.5) });
  function atualizar() {
    const novos = [];
    for (const o of vendedores()) {
      if (!o.tile) continue;
      const b = setores.bonusSetorista(o.contratadoId, o.pavimento, o.tile.x, o.tile.y);
      if (b.ativo) novos.push({ id: o.contratadoId, setorId: b.setorId, nivel: b.nivel, o });
    }
    ativos = novos;
    setores3d?.definirAtivos(new Set(novos.map(n => n.setorId)));
    const vivos = new Set();
    for (const n of novos) {
      vivos.add(n.id);
      let el = els.get(n.id);
      if (!el) { el = document.createElement('span'); el.className = 'st-bonus'; el.textContent = '▲'; camada.appendChild(el); els.set(n.id, el); }
      el.style.setProperty('--cor', (VISUAL_RARIDADE[n.nivel] ?? VISUAL_RARIDADE.simples).css);
      const p = pos(n.o), visivel = p.pav === pavimentoAtual(), a = visivel ? projetar(p, 2.05) : null;
      el.hidden = !a; if (a) { el.style.left = a.x + 'px'; el.style.top = a.y + 'px'; }
    }
    for (const [id, el] of els) if (!vivos.has(id)) { el.remove(); els.delete(id); }
  }
  return { atualizar, ativos: () => ativos.map(a => ({ vendedorId: a.id, setorId: a.setorId, nivel: a.nivel })), indicadores: () => [...els.keys()] };
}
