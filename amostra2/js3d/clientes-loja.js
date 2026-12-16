// Lojas 1000 — M5.1/M5.2: LÓGICA dos clientes presentes na loja (sem Three.js). Cada cliente é um ocupante com os MESMOS campos
// de movimento dos funcionários, então usa o mesmo A* (movimento-loja.js). Só nasce cliente de tipo ATIVO (hoje: simples),
// sempre no térreo, pela entrada. Pode subir pela escada para visitar expositores do superior.
import { CLIENTES, TIPOS_CLIENTE } from '../dados/clientes.js';
import { kp, reservasDe } from './tiles-andar.js';

export function criarClientesLoja({ base, entrada, fila, config = CLIENTES, tipos = TIPOS_CLIENTE, rng = Math.random, grupos = null, rngGrupo = Math.random }) {
  let seq = 0, seqAc = 0;
  const gruposCfg = grupos?.ativo ? grupos : null; // 3.8: sem configuração, só compradores individuais (comportamento anterior)
  const ocupantes = [];
  // "loja" para o movimento: clientes + critérios de andabilidade da loja (os mesmos dos funcionários)
  // A faixa entre as fitas é reservada na planta e não admite construção.
  // A ordem das células define a única abertura de entrada e as duas curvas.
  const percurso = [];
  let acesso;
  if (fila) {
    const [lateral, curva, final] = fila;
    acesso = { x:lateral.x, y:lateral.y + lateral.h };
    for (let y=acesso.y-1; y>=lateral.y; y--) percurso.push({x:lateral.x,y});
    for (let x=curva.x; x<curva.x+curva.w; x++) percurso.push({x,y:curva.y});
    for (let y=final.y+final.h-1; y>=final.y; y--) percurso.push({x:final.x,y});
  }
  const indice = new Map(percurso.map((t,i) => [kp('superior',t.x,t.y),i]));
  const andavel = (pav, x, y, o) => {
    if (pav === 'superior' && base.emAreaProibida(pav, x, y)) return false;
    if (pav === 'superior' && indice.has(kp(pav,x,y))) {
      if (!o?.rotina?.resultado?.sucesso) return false;
      return base.andavelEstatico(pav,x,y,true);
    }
    return base.andavelEstatico(pav,x,y);
  };
  function passagem(pav, de, x, y) {
    if (pav !== 'superior') return true;
    const i = indice.get(kp(pav,x,y));
    if (i == null) return !indice.has(kp(pav,de.x,de.y)) ||
      (de.x === percurso.at(-1)?.x && de.y === percurso.at(-1)?.y && x===de.x && y===de.y-1);
    const anterior = i === 0 ? acesso : percurso[i-1];
    return (de.x === anterior.x && de.y === anterior.y) ||
      (i===percurso.length-1 && de.x===x && de.y===y-1);
  }
  const loja = { ocupantesRef: () => ocupantes, andavelEstatico: andavel, passagem, emAreaProibida: base.emAreaProibida, pisoDe: base.pisoDe };
  const naEntrada = (x, y) => !!entrada && x >= entrada.x && x < entrada.x + entrada.w && y >= entrada.y && y < entrada.y + entrada.h;
  // tiles reservados por funcionários e clientes (por pavimento), exceto os de `ignorarId`
  function reservados(ignorarId = null) {
    const s = new Set();
    for (const o of [...base.ocupantesRef(), ...ocupantes]) if (o.contratadoId !== ignorarId) for (const k of reservasDe(o)) s.add(k);
    return s;
  }
  const tilesEntrada = () => { const r = []; if (entrada) for (let i = 0; i < entrada.w; i++) r.push({ x: entrada.x + i, y: entrada.y }); return r.filter(t => base.andavelEstatico('terreo', t.x, t.y)); };
  const tiposAtivos = () => Object.keys(tipos).filter(k => tipos[k].ativo);

  function criar() {
    if (ocupantes.length >= config.maxSimultaneos) return { ok: false, motivo: 'limite de clientes' };
    const ativos = tiposAtivos(); if (!ativos.length) return { ok: false, motivo: 'nenhum tipo ativo' };
    const res = reservados();
    const livres = tilesEntrada().filter(t => !res.has(kp('terreo', t.x, t.y)));
    if (!livres.length) return { ok: false, motivo: 'entrada ocupada' };
    const t = livres[Math.floor(rng() * livres.length)];
    const id = 'cli-' + (++seq);
    const o = { contratadoId: id, clienteId: id, tipo: ativos[0], // só o simples é gerado (D-267: padrão); sem chances inventadas
      pavimento: 'terreo', tile: { x: t.x, y: t.y }, posicao: { x: t.x + 0.5, y: t.y + 0.5 }, destino: null, estado: 'parado', estadoCliente: 'chegando',
      proximo: null, progresso: 0, transito: null, caminho: [], ordem: null, motivoFalha: null, espera: 0, replanejamentos: 0, pausaPasseio: null, direcao: { dx: 0, dy: -1 }, fixo: true,
      rotina: { postoId: null, tile: null, pav: null, bloqueios: new Map(), tentativas: 0, retentar: 0, paciencia: config.pacienciaSeg } };
    if (gruposCfg) montarGrupo(o);
    ocupantes.push(o);
    return { ok: true, clienteId: id };
  }
  // ---------- 3.8: clientes acompanhados ----------
  // O grupo é uma unidade lógica: o comprador (líder) decide tudo; os acompanhantes seguem a TRILHA do líder (mesmo percurso,
  // inclusive escadas), sem A* próprio, sem pedir atendimento e sem teletransporte. Nunca nasce grupo parcial: sem espaço no teto
  // de personagens, o comprador entra sozinho (composição A).
  const acomp = [];                 // todos os acompanhantes presentes (qualquer grupo)
  const gruposAtivos = [];          // { lider|null, trilha, s, sFinal, membros }
  const totalPersonagens = () => ocupantes.length + acomp.length;
  function sortearComposicao() {
    const lista = gruposCfg.composicoes, soma = lista.reduce((t, c) => t + c.peso, 0);
    let r = rngGrupo() * soma;
    for (const c of lista) { if ((r -= c.peso) < 0) return c; }
    return lista[0];
  }
  function montarGrupo(o) {
    let comp = sortearComposicao();
    const n = comp.adultos + comp.criancas;
    if (n && totalPersonagens() + 1 + n > gruposCfg.maxPersonagens) comp = gruposCfg.composicoes.find(c => !c.adultos && !c.criancas) ?? comp;
    const total = comp.adultos + comp.criancas;
    o.grupo = { tipo: comp.id, acompanhantes: total, influencia: 0 };
    if (!total) return;
    o.grupo.influencia = rngGrupo() * 100 < gruposCfg.influencia.chancePositivaPct ? gruposCfg.influencia.pontos : -gruposCfg.influencia.pontos; // sorteada uma vez por visita
    const esp = gruposCfg.espacamentoTiles, trilha = [];
    const px = o.posicao.x, py = o.posicao.y;
    for (let k = Math.ceil(total * esp / 0.3) + 2; k >= 0; k--) trilha.push({ s: -k * 0.3, pav: 'terreo', x: px, y: py + k * 0.3, dx: 0, dy: -1, transito: null }); // "atrás" da porta: entram andando
    const g = { lider: o, trilha, s: 0, ultimo: { pav: o.pavimento, x: px, y: py, prog: null }, sFinal: null, membros: [] };
    for (let i = 0; i < total; i++) {
      const crianca = i >= comp.adultos;
      const m = { clienteId: 'ac-' + (++seqAc), liderId: o.clienteId, crianca, cor: crianca ? gruposCfg.corCrianca : gruposCfg.coresAdultos[(seqAc) % gruposCfg.coresAdultos.length],
        lag: (i + 1) * esp, s: -(i + 1) * esp, pavimento: 'terreo', posicao: { x: px, y: py + (i + 1) * esp }, direcao: { dx: 0, dy: -1 }, transito: null, grupo: g };
      g.membros.push(m); acomp.push(m);
    }
    gruposAtivos.push(g); Object.defineProperty(o.grupo, 'ref', { value: g, enumerable: false }); // não enumerável: evita referência circular em serialização
  }
  const amostrar = (g, s) => {
    const t = g.trilha; let i = t.length - 1;
    while (i > 0 && t[i].s > s) i--;
    const a = t[i], b = t[i + 1];
    if (!b || b.s === a.s || a.pav !== b.pav || !!a.transito !== !!b.transito) return a;
    const f = Math.min(1, Math.max(0, (s - a.s) / (b.s - a.s)));
    return { ...a, x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f,
      transito: a.transito && b.transito && a.transito.para === b.transito.para ? { para: a.transito.para, progresso: a.transito.progresso + (b.transito.progresso - a.transito.progresso) * f } : a.transito };
  };
  function atualizarGrupos(dt) {
    if (!gruposCfg) return;
    for (let gi = gruposAtivos.length - 1; gi >= 0; gi--) {
      const g = gruposAtivos[gi], o = g.lider;
      if (o) { // registra o percurso do comprador
        const u = g.ultimo, tr = o.transito;
        const mudouAndar = o.pavimento !== u.pav, prog = tr ? tr.progresso : null;
        let d = Math.hypot(o.posicao.x - u.x, o.posicao.y - u.y);
        if (mudouAndar || tr || u.prog != null) d = (tr && u.prog != null) ? Math.abs(prog - u.prog) * 3 : 0.3;
        if (d > 0.02) {
          g.s += d;
          g.trilha.push({ s: g.s, pav: o.pavimento, x: o.posicao.x, y: o.posicao.y, dx: o.direcao.dx, dy: o.direcao.dy, transito: tr ? { para: tr.para, progresso: tr.progresso } : null });
          g.ultimo = { pav: o.pavimento, x: o.posicao.x, y: o.posicao.y, prog };
        }
      }
      const vmax = gruposCfg.velocidadeMaxTilesSeg;
      for (let mi = g.membros.length - 1; mi >= 0; mi--) {
        const m = g.membros[mi];
        const alvo = o ? g.s - m.lag : g.sFinal;
        m.s = Math.min(alvo, m.s + vmax * dt);
        const a = amostrar(g, m.s);
        if (a.dx || a.dy) m.direcao = { dx: a.dx, dy: a.dy };
        m.pavimento = a.pav; m.posicao = { x: a.x, y: a.y }; m.transito = a.transito;
        // separação visual mínima (comprador e demais integrantes): ao cruzar o próprio percurso numa volta, o acompanhante abre espaço de lado
        if (!m.transito) {
          const refs = [...g.membros.slice(0, mi).filter(n => n.pavimento === m.pavimento && !n.transito).map(n => n.posicao), ...(o && o.pavimento === m.pavimento && !o.transito ? [o.posicao] : [])];
          for (const r of [...refs, ...refs]) { // duas passadas: o comprador (último) tem prioridade
            let ex = m.posicao.x - r.x, ey = m.posicao.y - r.y, dd = Math.hypot(ex, ey);
            if (dd >= gruposCfg.separacaoMinTiles) continue;
            if (dd < 1e-3) { ex = -m.direcao.dy || 1; ey = m.direcao.dx; dd = Math.hypot(ex, ey) || 1; }
            const k = gruposCfg.separacaoMinTiles / dd; m.posicao = { x: r.x + ex * k, y: r.y + ey * k };
          }
        }
        if (!o && m.s >= g.sFinal - 0.02) { g.membros.splice(mi, 1); acomp.splice(acomp.indexOf(m), 1); } // chegou à saída: sai com o comprador
      }
      const livre = g.trilha.findIndex(p => p.s >= Math.min(...g.membros.map(m => m.s), g.s) - 2);
      if (livre > 1) g.trilha.splice(0, livre - 1);
      if (!g.membros.length) gruposAtivos.splice(gi, 1);
    }
  }
  function remover(id) {
    const i = ocupantes.findIndex(o => o.contratadoId === id); if (i < 0) return false;
    const [o] = ocupantes.splice(i, 1);
    const g = o.grupo?.ref;
    if (g) { g.lider = null; g.sFinal = g.s; } // o grupo termina o percurso até a saída e desaparece junto
    return true;
  }
  const posesAcompanhantes = () => acomp.map(m => ({ clienteId: m.clienteId, liderId: m.liderId, crianca: m.crianca, cor: m.cor, pavimento: m.pavimento, transito: m.transito, posicao: m.posicao, direcao: m.direcao }));

  // Depois de construir/editar/remover: cliente sobre tile que virou obstáculo é realocado perto (no mesmo andar). No superior, preserva o cliente mesmo sem vaga.
  function revalidar() {
    const mov = [], rem = [];
    for (const o of [...ocupantes]) {
      if (o.transito) continue; // subindo/descendo a escada: a rota cuida da chegada
      const pav = o.pavimento;
      if (o.proximo && !andavel(pav, o.proximo.x, o.proximo.y, o)) { o.proximo = null; o.progresso = 0; o.caminho = []; o.posicao = { x: o.tile.x + 0.5, y: o.tile.y + 0.5 }; }
      const ruim = !andavel(pav, o.tile.x, o.tile.y, o);
      if (!ruim) continue;
      const res = reservados(o.contratadoId);
      let novo = null;
      const preservar = pav === 'superior' || o.rotina.resultado || o.estadoCliente === 'saindo';
      const raio = preservar ? Math.max(base.pisoDe(pav).w, base.pisoDe(pav).h) : config.raioRealocacao;
      for (let r = 1; r <= raio && !novo; r++)
        for (let dy = -r; dy <= r && !novo; dy++) for (let dx = -r; dx <= r && !novo; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = o.tile.x + dx, y = o.tile.y + dy, k = kp(pav, x, y);
          if (andavel(pav, x, y) && !res.has(k)) novo = { x, y };
        }
      if (novo) { o.proximo = null; o.progresso = 0; o.caminho = []; o.ordem = null; o.tile = novo; o.posicao = { x: novo.x + 0.5, y: novo.y + 0.5 }; mov.push(o.contratadoId); }
      else if (!preservar) { remover(o.contratadoId); rem.push(o.contratadoId); }
    }
    return { realocados: mov, removidos: rem };
  }
  const poses = () => ocupantes.map(o => ({ clienteId: o.clienteId, pavimento: o.pavimento, transito: o.transito || null, x: o.posicao.x, y: o.posicao.y, dx: o.direcao.dx, dy: o.direcao.dy }));
  return { criar, remover, revalidar, atualizarGrupos, acompanhantes: posesAcompanhantes, totalPersonagens, grupoDe: id => ocupantes.find(o => o.contratadoId === id)?.grupo ?? null, loja, acesso, percurso, ocupantesRef: () => ocupantes, poses, tilesEntrada, naEntrada, reservados, config: () => config };
}
