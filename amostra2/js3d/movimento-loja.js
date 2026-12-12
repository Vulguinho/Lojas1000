// Lojas 1000 — M4.7/M5.2: LÓGICA de movimentação (sem Three.js) de funcionários e clientes.
// Grade de tiles, A* em 4 direções (sem diagonais). Um ocupante por tile DENTRO de cada pavimento (chave kp).
// Entre pavimentos só pela escada: `ligacoes` (tiles-andar.js) liga o pé no térreo à chegada no superior. A subida/descida é
// um trecho de duração fixa (config.escadaSegundos); durante ele o ocupante também reserva o tile de chegada.
// `ordem` é o gancho das rotinas (hoje: { tipo: 'ir_para', destino: {x, y, pav} }).
import { MOVIMENTO_LOJA } from '../dados/movimento-loja.js';
import { kp, reservasDe } from './tiles-andar.js';

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const chave = (x, y) => x + ',' + y;
const CUSTO_ESCADA = 4; // peso de cada troca de pavimento no planejamento (prefere caminhos sem escada quando há empate)

export function criarMovimentoLoja({ loja, config = MOVIMENTO_LOJA, rng = Math.random, bloqueadores = () => [], ligacoes = [] }) {
  let passeioOn = !!config.passeio.ligadoInicial;
  const refs = () => loja.ocupantesRef();
  const get = id => refs().find(o => o.contratadoId === id) || null;
  const andavel = (pav, x, y) => loja.andavelEstatico(pav, x, y) && !(config.bloquearAreasProibidas && loja.emAreaProibida(pav, x, y));
  const reservados = ignorar => {
    const s = new Set();
    for (const o of [...refs(), ...bloqueadores()]) if (o !== ignorar) for (const k of reservasDe(o)) s.add(k);
    return s;
  };
  const aleatorio = (a, b) => a + rng() * (b - a);

  // A* dentro de UM pavimento: devolve os tiles SEM o inicial ({x,y}), ou null. `bloqueados`: Set de kp(pav,x,y).
  function planejar(pav, ini, fim, bloqueados) {
    if (ini.x === fim.x && ini.y === fim.y) return [];
    if (!andavel(pav, fim.x, fim.y) || bloqueados.has(kp(pav, fim.x, fim.y))) return null;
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
        if (fechado.has(nk) || bloqueados.has(kp(pav, nx, ny)) || !andavel(pav, nx, ny)) continue;
        const ng = g.get(ck) + 1;
        if (ng < (g.get(nk) ?? Infinity)) { g.set(nk, ng); veio.set(nk, ck); aberta.push({ x: nx, y: ny, f: ng + h(nx, ny) }); }
      }
    }
    return null;
  }

  // Rota entre pavimentos. Devolve passos {x, y, pav}; a troca de pavimento é o passo cujo `pav` é o do destino
  // (a partir do pé da escada). Testa cada ligação e fica com a de menor custo. Sem escada útil → null.
  function planejarRota(pavO, ini, pavD, fim, bloqueados) {
    if (pavO === pavD) {
      const c = planejar(pavO, ini, fim, bloqueados);
      return c && c.map(t => ({ x: t.x, y: t.y, pav: pavO }));
    }
    let melhor = null;
    for (const L of ligacoes) {
      const a = L[pavO], b = L[pavD];
      if (!a || !b || !andavel(pavO, a.x, a.y) || !andavel(pavD, b.x, b.y)) continue;
      const c1 = planejar(pavO, ini, a, bloqueados); if (!c1) continue;
      const c2 = planejar(pavD, b, fim, bloqueados); if (!c2) continue;
      const custo = c1.length + c2.length + CUSTO_ESCADA;
      if (!melhor || custo < melhor.custo) melhor = { custo, c1, b, c2 };
    }
    if (!melhor) return null;
    return [...melhor.c1.map(t => ({ x: t.x, y: t.y, pav: pavO })), { x: melhor.b.x, y: melhor.b.y, pav: pavD },
      ...melhor.c2.map(t => ({ x: t.x, y: t.y, pav: pavD }))];
  }

  const origemDe = o => o.proximo || o.tile; // se está no meio de um passo, o planejamento parte do fim dele
  // origem do planejamento: durante uma subida/descida, a rota parte da chegada (o ocupante já está lá logicamente)
  const origemRota = o => (o.transito ? { pav: o.transito.para, tile: o.transito.destino } : { pav: o.pavimento, tile: origemDe(o) });

  // destino: {x, y, pav?} (sem `pav` = pavimento do ocupante)
  function ordenar(id, destino) {
    const o = get(id); if (!o) return { ok: false, motivo: 'funcionário inexistente' };
    const pavD = destino.pav || o.pavimento;
    if (!andavel(pavD, destino.x, destino.y)) return { ok: false, motivo: 'destino não andável' };
    const res = reservados(o);
    if (res.has(kp(pavD, destino.x, destino.y))) return { ok: false, motivo: 'destino ocupado' };
    const org = origemRota(o);
    const cam = planejarRota(org.pav, org.tile, pavD, destino, res);
    if (!cam) return { ok: false, motivo: 'sem caminho' };
    o.ordem = { tipo: 'ir_para', destino: { x: destino.x, y: destino.y, pav: pavD } };
    o.destino = { x: destino.x, y: destino.y, pav: pavD };
    o.caminho = cam; o.motivoFalha = null; o.espera = 0; o.replanejamentos = 0;
    if (o.transito) o.transito.replanejado = true; // a rota nova já começa depois da chegada: não consumir o passo da escada
    o.estado = o.proximo || o.transito || cam.length ? 'andando' : 'parado';
    if (!o.proximo && !o.transito && !cam.length) { o.ordem = null; o.destino = null; } // já está lá
    return { ok: true, passos: cam.length };
  }
  function limparOrdem(o) { o.ordem = null; o.destino = null; o.caminho = []; o.espera = 0; o.replanejamentos = 0; }
  function falhar(o, motivo, ev) { limparOrdem(o); o.motivoFalha = motivo; o.estado = o.proximo ? 'andando' : 'parado'; ev.push({ tipo: 'falhou', contratadoId: o.contratadoId, motivo }); }
  function parar(id) { const o = get(id); if (!o) return false; limparOrdem(o); o.motivoFalha = null; if (!o.proximo && !o.transito) o.estado = 'parado'; return true; }
  function replanejar(o, ev) {
    const org = origemRota(o);
    const cam = planejarRota(org.pav, org.tile, o.ordem.destino.pav, o.ordem.destino, reservados(o));
    if (!cam) { falhar(o, 'sem caminho', ev); return false; }
    o.caminho = cam; if (o.transito) o.transito.replanejado = true;
    ev.push({ tipo: 'replanejou', contratadoId: o.contratadoId }); return true;
  }
  function chegou(o, ev) {
    limparOrdem(o); o.estado = 'parado'; o.motivoFalha = null;
    o.pausaPasseio = aleatorio(...config.passeio.pausaSeg);
    ev.push({ tipo: 'chegou', contratadoId: o.contratadoId, tile: { ...o.tile }, pavimento: o.pavimento });
  }
  const atualizarPosicao = o => {
    const a = o.tile, b = o.proximo || o.tile, t = o.progresso;
    o.posicao = { x: a.x + 0.5 + (b.x - a.x) * t, y: a.y + 0.5 + (b.y - a.y) * t };
  };

  // subida/descida: o ocupante anda pela escada (plano) e troca de pavimento ao final; o tile de chegada já está reservado
  function avancarEscada(o, dt, ev) {
    const tr = o.transito, a = o.tile, b = tr.destino;
    tr.progresso = Math.min(1, tr.progresso + dt / config.escadaSegundos);
    const f = tr.progresso;
    o.posicao = { x: a.x + 0.5 + (b.x - a.x) * f, y: a.y + 0.5 + (b.y - a.y) * f };
    o.direcao = { dx: b.x - a.x, dy: b.y - a.y };
    if (f < 1) return;
    o.pavimento = tr.para; o.tile = { x: b.x, y: b.y }; o.transito = null; o.proximo = null; o.progresso = 0;
    if (!tr.replanejado && o.caminho.length) o.caminho.shift(); // o passo da escada era caminho[0]
    atualizarPosicao(o);
    o.estado = o.ordem ? 'andando' : 'parado';
    ev.push({ tipo: 'trocou_pavimento', contratadoId: o.contratadoId, pavimento: o.pavimento });
  }

  function avancar(o, dt, ev) {
    if (o.transito) { avancarEscada(o, dt, ev); return; }
    const vel = config.velocidadeTilesPorSegundo * (o.fatorVelocidade || 1); // fator individual opcional (cliente observando)
    let orcamento = vel * dt;
    for (let guarda = 0; guarda < 1000; guarda++) {
      if (!o.proximo) {
        if (!o.ordem) { o.estado = 'parado'; return; }
        if (!o.caminho.length) { chegou(o, ev); return; }
        if (!o.caminho.every(t => andavel(t.pav || o.pavimento, t.x, t.y))) { if (!replanejar(o, ev)) return; continue; } // construção bloqueou a rota
        const prox = o.caminho[0], pavProx = prox.pav || o.pavimento;
        if (reservados(o).has(kp(pavProx, prox.x, prox.y))) { // outro ocupante no caminho: espera e, depois, replaneja
          o.estado = 'esperando'; o.espera += orcamento / vel;
          if (o.espera >= config.esperaAntesDeReplanejarSeg) {
            o.espera = 0;
            if (++o.replanejamentos > config.maxReplanejamentosPorOrdem) { falhar(o, 'bloqueado por outros funcionários', ev); return; }
            replanejar(o, ev);
          }
          return;
        }
        if (pavProx !== o.pavimento) { // degrau da escada (o pé já é o tile atual)
          o.transito = { para: pavProx, destino: { x: prox.x, y: prox.y }, progresso: 0, replanejado: false };
          o.estado = pavProx === 'superior' ? 'subindo' : 'descendo'; o.espera = 0;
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
      r = ordenar(id, { x: d.x, y: d.y, pav: o.pavimento }); if (r.ok) return r;
    }
    return r;
  }

  function tick(dt) {
    const ev = [];
    for (const o of refs()) {
      if (o.transito || o.ordem || o.proximo) { avancar(o, dt, ev); continue; }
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
    planejarRota: (pavO, a, pavD, b) => planejarRota(pavO, a, pavD, b, new Set()),
    passeio: v => { passeioOn = !!v; }, passeioLigado: () => passeioOn, config: () => config };
}
