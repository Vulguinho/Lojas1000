// Lojas 1000 — M4.7: LÓGICA de movimentação dos funcionários (sem Three.js, sem clientes/atendimento/estamina).
// Trabalha sobre os ocupantes de funcionarios-loja.js. Grade de tiles, A* em 4 direções (sem diagonais),
// um funcionário por tile (tile atual + tile de destino do passo ficam reservados).
// `ordem` é o gancho das rotinas futuras (atendimento, reposição, descanso): hoje só existe { tipo: 'ir_para', destino }.
import { MOVIMENTO_LOJA } from '../dados/movimento-loja.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const chave = (x, y) => x + ',' + y;

export function criarMovimentoLoja({ loja, config = MOVIMENTO_LOJA, rng = Math.random }) {
  let passeioOn = !!config.passeio.ligadoInicial;
  const refs = () => loja.ocupantesRef();
  const get = id => refs().find(o => o.contratadoId === id) || null;
  const andavel = (pav, x, y) => loja.andavelEstatico(pav, x, y) && !(config.bloquearAreasProibidas && loja.emAreaProibida(pav, x, y));
  const reservados = ignorar => {
    const s = new Set();
    for (const o of refs()) if (o !== ignorar) { s.add(chave(o.tile.x, o.tile.y)); if (o.proximo) s.add(chave(o.proximo.x, o.proximo.y)); }
    return s;
  };
  const aleatorio = (a, b) => a + rng() * (b - a);

  // A* (4 direções) de `ini` até `fim`, evitando `bloqueados` (Set de chaves). Devolve os tiles SEM o inicial, ou null.
  function planejar(pav, ini, fim, bloqueados) {
    if (ini.x === fim.x && ini.y === fim.y) return [];
    if (!andavel(pav, fim.x, fim.y) || bloqueados.has(chave(fim.x, fim.y))) return null;
    const h = (x, y) => Math.abs(x - fim.x) + Math.abs(y - fim.y);
    const g = new Map([[chave(ini.x, ini.y), 0]]), veio = new Map(), fechado = new Set();
    let aberta = [{ x: ini.x, y: ini.y, f: h(ini.x, ini.y) }], nos = 0;
    while (aberta.length && nos++ < config.limiteNosBusca) {
      let mi = 0; for (let i = 1; i < aberta.length; i++) if (aberta[i].f < aberta[mi].f) mi = i;
      const c = aberta.splice(mi, 1)[0], ck = chave(c.x, c.y);
      if (fechado.has(ck)) continue; fechado.add(ck);
      if (c.x === fim.x && c.y === fim.y) {
        const cam = []; let k = ck;
        while (k !== chave(ini.x, ini.y)) { const [x, y] = k.split(',').map(Number); cam.push({ x, y }); k = veio.get(k); }
        return cam.reverse();
      }
      for (const [dx, dy] of DIRS) {
        const nx = c.x + dx, ny = c.y + dy, nk = chave(nx, ny);
        if (fechado.has(nk) || bloqueados.has(nk) || !andavel(pav, nx, ny)) continue;
        const ng = g.get(ck) + 1;
        if (ng < (g.get(nk) ?? Infinity)) { g.set(nk, ng); veio.set(nk, ck); aberta.push({ x: nx, y: ny, f: ng + h(nx, ny) }); }
      }
    }
    return null;
  }
  const origemDe = o => o.proximo || o.tile; // se está no meio de um passo, o planejamento parte do fim dele

  function ordenar(id, destino) {
    const o = get(id); if (!o) return { ok: false, motivo: 'funcionário inexistente' };
    if (!andavel(o.pavimento, destino.x, destino.y)) return { ok: false, motivo: 'destino não andável' };
    const res = reservados(o);
    if (res.has(chave(destino.x, destino.y))) return { ok: false, motivo: 'destino ocupado' };
    const cam = planejar(o.pavimento, origemDe(o), destino, res);
    if (!cam) return { ok: false, motivo: 'sem caminho' };
    o.ordem = { tipo: 'ir_para', destino: { x: destino.x, y: destino.y } };
    o.destino = { x: destino.x, y: destino.y };
    o.caminho = cam; o.motivoFalha = null; o.espera = 0; o.replanejamentos = 0;
    o.estado = o.proximo || cam.length ? 'andando' : 'parado';
    if (!o.proximo && !cam.length) { o.ordem = null; o.destino = null; } // já está lá
    return { ok: true, passos: cam.length };
  }
  function limparOrdem(o) { o.ordem = null; o.destino = null; o.caminho = []; o.espera = 0; o.replanejamentos = 0; }
  function falhar(o, motivo, ev) { limparOrdem(o); o.motivoFalha = motivo; o.estado = o.proximo ? 'andando' : 'parado'; ev.push({ tipo: 'falhou', contratadoId: o.contratadoId, motivo }); }
  function parar(id) { const o = get(id); if (!o) return false; limparOrdem(o); o.motivoFalha = null; if (!o.proximo) o.estado = 'parado'; return true; }
  function replanejar(o, ev) {
    const cam = planejar(o.pavimento, origemDe(o), o.ordem.destino, reservados(o));
    if (!cam) { falhar(o, 'sem caminho', ev); return false; }
    o.caminho = cam; ev.push({ tipo: 'replanejou', contratadoId: o.contratadoId }); return true;
  }
  function chegou(o, ev) {
    limparOrdem(o); o.estado = 'parado'; o.motivoFalha = null;
    o.pausaPasseio = aleatorio(...config.passeio.pausaSeg);
    ev.push({ tipo: 'chegou', contratadoId: o.contratadoId, tile: { ...o.tile } });
  }
  const atualizarPosicao = o => {
    const a = o.tile, b = o.proximo || o.tile, t = o.progresso;
    o.posicao = { x: a.x + 0.5 + (b.x - a.x) * t, y: a.y + 0.5 + (b.y - a.y) * t };
  };

  function avancar(o, dt, ev) {
    const vel = config.velocidadeTilesPorSegundo;
    let orcamento = vel * dt;
    for (let guarda = 0; guarda < 1000; guarda++) {
      if (!o.proximo) {
        if (!o.ordem) { o.estado = 'parado'; return; }
        if (!o.caminho.length) { chegou(o, ev); return; }
        if (!o.caminho.every(t => andavel(o.pavimento, t.x, t.y))) { if (!replanejar(o, ev)) return; continue; } // construção bloqueou a rota
        const prox = o.caminho[0];
        if (reservados(o).has(chave(prox.x, prox.y))) { // outro funcionário no caminho: espera e, depois, replaneja
          o.estado = 'esperando'; o.espera += orcamento / vel;
          if (o.espera >= config.esperaAntesDeReplanejarSeg) {
            o.espera = 0;
            if (++o.replanejamentos > config.maxReplanejamentosPorOrdem) { falhar(o, 'bloqueado por outros funcionários', ev); return; }
            replanejar(o, ev);
          }
          return;
        }
        o.proximo = { x: prox.x, y: prox.y }; o.progresso = 0; o.estado = 'andando'; o.espera = 0;
        o.direcao = { dx: prox.x - o.tile.x, dy: prox.y - o.tile.y };
      }
      const falta = 1 - o.progresso;
      if (orcamento >= falta) {
        orcamento -= falta; o.tile = o.proximo; o.proximo = null; o.progresso = 0; o.caminho.shift(); atualizarPosicao(o);
        if (orcamento <= 1e-9 && o.caminho.length) return;
      } else { o.progresso += orcamento; atualizarPosicao(o); return; }
    }
  }

  function ordenarAleatorio(id) {
    const o = get(id); if (!o) return { ok: false, motivo: 'funcionário inexistente' };
    const p = loja.pisoDe(o.pavimento), cand = [];
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) if (andavel(o.pavimento, x, y)) cand.push({ x, y });
    let r = { ok: false, motivo: 'sem destino livre' };
    for (let i = 0; i < config.passeio.tentativasDestino && cand.length; i++) {
      const d = cand[Math.floor(rng() * cand.length)];
      if (d.x === o.tile.x && d.y === o.tile.y) continue;
      r = ordenar(id, d); if (r.ok) return r;
    }
    return r;
  }

  function tick(dt) {
    const ev = [];
    for (const o of refs()) {
      if (o.ordem || o.proximo) { avancar(o, dt, ev); continue; }
      if (passeioOn && !o.fixo) { // [M5.0] quem tem posto de trabalho não passeia
        o.pausaPasseio = (o.pausaPasseio ?? aleatorio(...config.passeio.pausaSeg)) - dt;
        if (o.pausaPasseio <= 0) { const r = ordenarAleatorio(o.contratadoId); if (!r.ok) o.pausaPasseio = config.passeio.pausaAposFalhaSeg; }
      }
    }
    return ev;
  }
  // Depois de uma construção: recalcula as rotas de quem tem ordem (a posição já foi corrigida por loja.revalidar()).
  function replanejarTodos() {
    const ev = [];
    for (const o of refs()) if (o.ordem) replanejar(o, ev);
    return ev;
  }
  return { ordenar, ordenarAleatorio, parar, tick, replanejarTodos, planejar: (pav, a, b) => planejar(pav, a, b, new Set()),
    passeio: v => { passeioOn = !!v; }, passeioLigado: () => passeioOn, config: () => config };
}
