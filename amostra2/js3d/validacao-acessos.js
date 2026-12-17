// Lojas 1000 — 3.11, D-357: validação de acessos na construção/edição (lógica pura, sem THREE).
// Um expositor/setor (estrutura com categoria na tabela de postos) nunca pode ficar sem NENHUM tile de acesso,
// nem o candidato, nem outro expositor do mesmo pavimento que tinha acesso antes.
import { POSTO_POR_ESTRUTURA } from '../dados/rotinas-trabalho.js';
import { tilesCandidatosAcesso } from './postos-trabalho.js';

const dentro = (g, x, y) => x >= g.x && x < g.x + g.w && y >= g.y && y < g.y + g.h;
const chave = t => t.x + ',' + t.y;

// candidato:{estruturaId, pavimento, grade, rotacaoGraus, objetoId?}; objetos: lojaConstruida.lista();
// andavel(pav,x,y): andabilidade estática atual (com todos os objetos); proibida?(pav,x,y): área proibida (opcional).
export function verificarAcessos({ candidato, objetos = [], andavel, proibida = () => false, tabela = POSTO_POR_ESTRUTURA }) {
  const ok = { ok: true, tiles: [], motivo: null };
  const c = candidato; if (!c || !c.grade) return ok;
  const antigo = c.objetoId != null ? objetos.find(o => o.objetoId === c.objetoId) : null;
  // andabilidade hipotética: pegada antiga livre; pegada candidata bloqueada
  const livreAtual = (pav, x, y) => andavel(pav, x, y) && !proibida(pav, x, y);
  const livreHip = (pav, x, y) => {
    if (pav === c.pavimento && dentro(c.grade, x, y)) return false;
    if (antigo && pav === antigo.pavimento && dentro(antigo.grade, x, y)) return !proibida(pav, x, y);
    return livreAtual(pav, x, y);
  };
  const acessosDe = (o, livre) => tilesCandidatosAcesso(o).filter(t => livre(o.pavimento, t.x, t.y));

  // (a) o próprio candidato
  if (tabela[c.estruturaId]) {
    const obj = { estruturaId: c.estruturaId, pavimento: c.pavimento, grade: c.grade, rotacaoGraus: c.rotacaoGraus ?? 0 };
    if (acessosDe(obj, livreHip).length === 0)
      return { ok: false, tiles: tilesCandidatosAcesso(obj), motivo: 'Esta posição deixa o expositor sem acesso para os funcionários.' };
  }
  // (b) outros expositores do mesmo pavimento
  const tapados = [];
  for (const o of objetos) {
    if (!tabela[o.estruturaId] || o.pavimento !== c.pavimento || o.objetoId === c.objetoId) continue;
    const antes = acessosDe(o, livreAtual);
    if (antes.length === 0) continue;
    if (acessosDe(o, livreHip).length === 0) {
      for (const t of antes) if (!livreHip(o.pavimento, t.x, t.y)) tapados.push(t);
    }
  }
  if (tapados.length) {
    const vistos = new Set(), tiles = tapados.filter(t => !vistos.has(chave(t)) && vistos.add(chave(t)));
    return { ok: false, tiles, motivo: 'Esta posição bloqueia o único acesso de outro expositor.' };
  }
  return ok;
}
