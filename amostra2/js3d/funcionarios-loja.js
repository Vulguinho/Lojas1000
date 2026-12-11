// Lojas 1000 — M4.6: LÓGICA dos funcionários presentes na loja (sem Three.js, sem movimentação, sem atendimento).
// Cada vendedor da Equipe Ativa tem exatamente UM ocupante, identificado por `contratadoId`. Quem sai da escala
// é removido. Quem já está na loja mantém o lugar quando outro entra ou sai.
// `destino` e `estado` são ganchos para a movimentação/atendimento futuros (não usados agora).
import { FUNCIONARIOS_LOJA } from '../dados/funcionarios-loja.js';
import { PERSONAGENS_EXEMPLO } from '../dados/cartas-funcionarios.js';

const sobrepoe = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// `pisos`: { terreo: { piso, areasProibidas, objetos:[{grade}] }, ... } — o MESMO objeto que a construção atualiza
// ao confirmar um móvel (consulta de ocupação sem alterar construcao.js).
export function criarFuncionariosLoja({ pisos, config = FUNCIONARIOS_LOJA, personagens = PERSONAGENS_EXEMPLO } = {}) {
  let ocupantes = []; // na ordem de entrada

  function tileLivre(pav, x, y, ignorarId = null) {
    const p = pisos[pav]; if (!p) return false;
    const t = { x, y, w: 1, h: 1 };
    if (x < p.piso.x || y < p.piso.y || x + 1 > p.piso.x + p.piso.w || y + 1 > p.piso.y + p.piso.h) return false;
    if ((p.areasProibidas || []).some(a => sobrepoe(t, a))) return false;
    if ((p.objetos || []).some(o => sobrepoe(t, o.grade))) return false; // pilar, escada, móveis construídos
    return !ocupantes.some(o => o.contratadoId !== ignorarId && o.pavimento === pav && o.tile.x === x && o.tile.y === y);
  }
  function escolherTile(pav, ignorarId = null) {
    const pref = (config.postosPreferidos[pav] || []);
    for (const t of pref) if (tileLivre(pav, t.x, t.y, ignorarId)) return { x: t.x, y: t.y };
    if (!config.varrerRestante || !pisos[pav]) return null;
    const p = pisos[pav].piso, ref = pref[0] || { x: p.x, y: p.y };
    const todos = [];
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) todos.push({ x, y, d: Math.abs(y - ref.y) * 100 + Math.abs(x - ref.x) });
    todos.sort((a, b) => a.d - b.d);
    for (const t of todos) if (tileLivre(pav, t.x, t.y, ignorarId)) return { x: t.x, y: t.y };
    return null;
  }
  const poe = (o, tile) => { o.tile = tile; o.posicao = { x: tile.x + 0.5, y: tile.y + 0.5 }; };

  // Reconcilia com o estado de recrutamento. Devolve o que mudou.
  function sincronizar(estado) {
    const ids = estado.equipe, r = { entraram: [], sairam: [], realocados: [], semLugar: [] };
    const sai = ocupantes.filter(o => !ids.includes(o.contratadoId));
    ocupantes = ocupantes.filter(o => ids.includes(o.contratadoId));
    r.sairam = sai.map(o => o.contratadoId);
    for (const id of ids) {
      if (ocupantes.some(o => o.contratadoId === id)) continue;
      const h = estado.contratados.find(c => c.contratadoId === id); if (!h) continue;
      const pav = config.pavimentoInicial;
      const tile = ocupantes.length >= config.maxOcupantes ? null : escolherTile(pav);
      if (!tile) { r.semLugar.push(id); continue; }
      const pers = personagens.find(p => p.personagemId === h.personagemId);
      const o = { contratadoId: id, personagemId: h.personagemId, cartaId: h.carta.cartaId, raridade: h.raridade, especialidade: h.carta.especialidade,
        retrato: pers ? structuredClone(pers.retrato) : null, pavimento: pav, tile: null, posicao: null, destino: null, estado: 'parado' };
      poe(o, tile); ocupantes.push(o); r.entraram.push(id);
    }
    r.realocados = revalidar().map(o => o.contratadoId);
    return r;
  }
  // Se algo foi construído em cima de um funcionário, ele é reposicionado no tile livre mais próximo (reposição, não movimentação).
  function revalidar() {
    const mov = [];
    for (const o of ocupantes) {
      const p = pisos[o.pavimento], t = { x: o.tile.x, y: o.tile.y, w: 1, h: 1 };
      const bloqueado = !p || (p.areasProibidas || []).some(a => sobrepoe(t, a)) || (p.objetos || []).some(x => sobrepoe(t, x.grade));
      if (!bloqueado) continue;
      const novo = escolherTile(o.pavimento, o.contratadoId);
      if (novo) { poe(o, novo); mov.push(o); }
    }
    return mov;
  }
  return { sincronizar, revalidar, ocupantes: () => structuredClone(ocupantes), tileLivre, config: () => config };
}
