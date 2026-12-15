// Etapa 2.9 — rotinas espontâneas visuais (observar produto, pausa natural, conversa entre colegas).
// Só atua sobre vendedor livre, chamado pela patrulha ao fim de uma pausa. Qualquer atendimento ou ordem externa cancela na hora.
import { ROTINAS_ESPONTANEAS_TESTE } from '../dados/rotinas-espontaneas-teste.js';
import { kp } from './tiles-andar.js';

export function criarEspontaneas({ loja, movimento, postos, tilesExtras = () => new Set(), vendedores, balao = () => {}, rng = Math.random, config = ROTINAS_ESPONTANEAS_TESTE }) {
  const est = new Map(); // contratadoId -> { tipo, resta, fase, parceiro, ida, fala, recarga }
  const recargas = new Map();
  let ativa = config.ativa;
  const sorteia = ([a, b]) => a + rng() * (b - a);
  const vivos = () => vendedores();
  const porId = id => vivos().find(o => o.contratadoId === id);
  const parado = o => !o.ordem && !o.proximo && !o.transito;
  const livreDeServico = o => !o.atendimento && !o.carga && !o.transportando && !/repon|transport|organiz|descans/i.test(o.estado ?? '');
  const aberto = (pav, t) => {
    let n = 0;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) if ((dx || dy) && loja.andavelEstatico(pav, t.x + dx, t.y + dy)) n++;
    return n >= config.vizinhosAbertosMin;
  };
  const ocupado = (pav, t, ignorar) => vivos().some(o => !ignorar.includes(o) && o.pavimento === pav && ((o.tile.x === t.x && o.tile.y === t.y) || (o.proximo && o.proximo.x === t.x && o.proximo.y === t.y)));
  const reservado = (pav, t) => tilesExtras().has(kp(pav, t.x, t.y));
  const olhar = (o, de, para) => {
    const dx = para.x - de.x, dy = para.y - de.y;
    if (!dx && !dy) return;
    o.direcao = Math.abs(dx) >= Math.abs(dy) ? { dx: Math.sign(dx), dy: 0 } : { dx: 0, dy: Math.sign(dy) };
  };
  const ativos = () => [...est.entries()].filter(([, s]) => s.fase !== 'fim');
  const tiposEmUso = () => new Set(ativos().map(([, s]) => s.tipo));

  function liberar(id) {
    const s = est.get(id); if (!s) return;
    balao(id, null);
    est.delete(id);
    recargas.set(id, sorteia(config.recargaSeg));
  }
  function cancelar(o) {
    const s = est.get(o.contratadoId); if (!s) return;
    const par = s.parceiro;
    if (s.tipo === 'conversa' && s.ida && o.ordem && !o.atendimento) movimento.parar(o.contratadoId);
    liberar(o.contratadoId);
    if (par && est.get(par)) liberar(par);
  }
  // posto exposto cujo acesso está a 1 tile (ou é o próprio tile); mira o centro dos acessos
  function postoAdjacente(o) {
    let melhor = null;
    for (const p of postos.lista()) {
      if (p.pavimento !== o.pavimento) continue;
      const perto = p.acessos.some(a => Math.abs(a.x - o.tile.x) + Math.abs(a.y - o.tile.y) <= 1);
      if (!perto) continue;
      const cx = p.acessos.reduce((s, a) => s + a.x, 0) / p.acessos.length, cy = p.acessos.reduce((s, a) => s + a.y, 0) / p.acessos.length;
      const comp = o.especialidade === p.categoria;
      if (!melhor || (comp && !melhor.comp)) melhor = { p, cx, cy, comp };
    }
    return melhor;
  }
  function iniciarSimples(o, tipo) {
    const t = { x: o.tile.x, y: o.tile.y };
    if (!aberto(o.pavimento, t) || reservado(o.pavimento, t)) return false;
    let alvo = null;
    if (tipo === 'observar') {
      const m = postoAdjacente(o); if (!m) return false;
      alvo = { x: m.cx, y: m.cy };
    }
    est.set(o.contratadoId, { tipo, resta: sorteia(config.duracaoSeg[tipo]), fase: 'ativa', alvo });
    if (alvo) olhar(o, t, alvo);
    balao(o.contratadoId, config.simbolos[tipo]);
    return true;
  }
  function iniciarConversa(o) {
    const cand = vivos().filter(p => p !== o && p.pavimento === o.pavimento && !p.transito && parado(p) && livreDeServico(p) && !est.has(p.contratadoId) &&
      Math.abs(p.tile.x - o.tile.x) + Math.abs(p.tile.y - o.tile.y) <= config.raioColega && aberto(p.pavimento, p.tile) && !reservado(p.pavimento, p.tile));
    if (!cand.length) return false;
    const p = cand[Math.floor(rng() * cand.length)];
    const vizinhos = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: p.tile.x + dx, y: p.tile.y + dy }))
      .filter(t => loja.andavelEstatico(o.pavimento, t.x, t.y) && !loja.emAreaProibida(o.pavimento, t.x, t.y) && !ocupado(o.pavimento, t, [o]) && !reservado(o.pavimento, t) && aberto(o.pavimento, t));
    for (const t of vizinhos.sort(() => rng() - 0.5)) {
      const rota = movimento.planejarRota(o.pavimento, o.tile, o.pavimento, t, o);
      if (!rota || rota.length > config.raioColega + 2) continue;
      const mesmo = t.x === o.tile.x && t.y === o.tile.y;
      if (!mesmo && !movimento.ordenar(o.contratadoId, { ...t, pav: o.pavimento }).ok) continue;
      const dur = sorteia(config.duracaoSeg.conversa);
      est.set(o.contratadoId, { tipo: 'conversa', resta: dur, fase: mesmo ? 'conversando' : 'indo', parceiro: p.contratadoId, ida: !mesmo, idaResta: config.maxIdaSeg, fala: 0, destino: t });
      est.set(p.contratadoId, { tipo: 'conversa', resta: dur, fase: 'esperando', parceiro: o.contratadoId, fala: 0.75 });
      return true;
    }
    return false;
  }
  // Chamada pela patrulha quando o vendedor está livre e a pausa terminou. true = a rotina assumiu o vendedor.
  function tentar(o) {
    if (!ativa || est.has(o.contratadoId) || !livreDeServico(o) || !parado(o) || o.pavimento == null) return false;
    if ((recargas.get(o.contratadoId) ?? 0) > 0) return false;
    if (ativos().length >= config.maxSimultaneas || rng() >= config.chance) return false;  // limite em vendedores
    const usados = tiposEmUso();
    const tipos = Object.keys(config.pesos).filter(t => !usados.has(t));
    let total = tipos.reduce((s, t) => s + config.pesos[t], 0);
    if (!total) return false;
    let n = rng() * total;
    for (const t of tipos) { n -= config.pesos[t]; if (n <= 0) return t === 'conversa' ? (ativos().length + 2 <= config.maxSimultaneas && iniciarConversa(o)) : iniciarSimples(o, t); }
    return false;
  }
  // Retorna true enquanto a rotina mantém o vendedor (a patrulha não deve agir).
  function tick(o, dt) {
    const id = o.contratadoId;
    if (recargas.has(id)) { const r = recargas.get(id) - dt; if (r <= 0) recargas.delete(id); else recargas.set(id, r); }
    const s = est.get(id); if (!s) return false;
    const par = s.parceiro ? porId(s.parceiro) : null;
    // interrupção prioritária: atendimento, serviço, ordem alheia, perda do colega ou do local
    if (o.atendimento || !livreDeServico(o) || o.transito || (s.tipo === 'conversa' && (!par || par.atendimento || par.transito || !est.has(par.contratadoId)))) { cancelar(o); return false; }
    if (s.fase === 'indo') {
      if ((s.idaResta -= dt) <= 0) { cancelar(o); return false; }
      if (o.ordem || o.proximo) return true;
      if (o.tile.x !== s.destino.x || o.tile.y !== s.destino.y) { cancelar(o); return false; }
      s.fase = 'conversando'; s.ida = false;
    } else if (o.ordem || o.proximo) { cancelar(o); return false; }
    if (reservado(o.pavimento, o.tile) && s.fase !== 'indo') { cancelar(o); return false; }
    if (s.tipo === 'conversa' && par) {
      if (est.get(par.contratadoId)?.fase === 'esperando' && s.fase === 'indo') return true;
      olhar(o, o.tile, par.tile);
      if (s.fase === 'conversando') {
        const sp = est.get(par.contratadoId);
        olhar(par, par.tile, o.tile);
        s.fala -= dt;
        if (s.fala <= 0) { s.fala = config.alternarFalaSeg; s.minha = !s.minha; balao(id, s.minha ? config.simbolos.conversa : null); balao(par.contratadoId, s.minha ? null : config.simbolos.conversa); }
        // só o iniciador conta o tempo; o colega acompanha
        if ((s.resta -= dt) <= 0) { cancelar(o); return false; }
        if (sp) sp.resta = s.resta;
      }
      return true;
    }
    if (s.tipo === 'conversa') return true; // colega esperando
    if ((s.resta -= dt) <= 0) { liberar(id); return false; }
    return true;
  }
  return {
    tentar, tick, cancelar,
    ativo: o => est.has(o.contratadoId),
    tipo: id => est.get(id)?.tipo ?? null,
    fase: id => est.get(id)?.fase ?? null,
    quantidade: () => est.size,
    definirAtiva: v => { ativa = !!v; if (!ativa) for (const id of [...est.keys()]) { const o = porId(id); if (o) cancelar(o); else liberar(id); } },
    estaAtiva: () => ativa,
    reiniciar: () => { for (const id of [...est.keys()]) liberar(id); recargas.clear(); },
  };
}
