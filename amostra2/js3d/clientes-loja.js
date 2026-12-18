// Lojas 1000 — M5.1/M5.2: LÓGICA dos clientes presentes na loja (sem Three.js). Cada cliente é um ocupante com os MESMOS campos
// de movimento dos funcionários, então usa o mesmo A* (movimento-loja.js). Só nasce cliente de tipo ATIVO (hoje: simples),
// sempre no térreo, pela entrada. Pode subir pela escada para visitar expositores do superior.
import { CLIENTES, TIPOS_CLIENTE } from '../dados/clientes.js';
import { kp, reservasDe } from './tiles-andar.js';

export function criarClientesLoja({ base, entrada, fila, config = CLIENTES, tipos = TIPOS_CLIENTE, rng = Math.random, grupos = null, rngGrupo = Math.random }) {
  const limites = { maxSimultaneos: config.maxSimultaneos, maxPersonagens: grupos?.maxPersonagens ?? Infinity }; // [3.14] dinâmicos: crescem com a evolução da loja (definirLimites)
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
    if (ocupantes.length >= limites.maxSimultaneos) return { ok: false, motivo: 'limite de clientes' };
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
    if (n && totalPersonagens() + 1 + n > limites.maxPersonagens) comp = gruposCfg.composicoes.find(c => !c.adultos && !c.criancas) ?? comp;
    const total = comp.adultos + comp.criancas;
    o.grupo = { tipo: comp.id, acompanhantes: total, influencia: 0 };
    if (!total) return;
    o.grupo.influencia = rngGrupo() * 100 < gruposCfg.influencia.chancePositivaPct ? gruposCfg.influencia.pontos : -gruposCfg.influencia.pontos; // sorteada uma vez por visita
    const esp = gruposCfg.espacamentoTiles, trilha = [];
    const px = o.posicao.x, py = o.posicao.y;
    for (let k = Math.ceil(total * esp / 0.3) + 2; k >= 0; k--) trilha.push({ s: -k * 0.3, pav: 'terreo', x: px, y: py + k * 0.3, dx: 0, dy: -1, transito: null }); // "atrás" da porta: entram andando
    const g = { lider: o, trilha, s: 0, ultimo: { pav: o.pavimento, x: px, y: py, prog: null }, sFinal: null, membros: [], heading: { x: 0, y: -1 }, sinal: 1 };
    for (let i = 0; i < total; i++) {
      const crianca = i >= comp.adultos;
      // slots laterais (formação): B [+1]; C [−1,+1]; D adulto +2 e criança +1 (comprador, criança, adulto). Ordem na fila do caixa: criança antes do adulto.
      const slot = comp.criancas ? (crianca ? 1 : 2) : (total === 1 ? 1 : (i === 0 ? -1 : 1));
      const ordemFila = comp.criancas ? (crianca ? 1 : 2) : i + 1;
      const m = { slot, ordemFila, clienteId: 'ac-' + (++seqAc), liderId: o.clienteId, crianca, cor: crianca ? gruposCfg.corCrianca : gruposCfg.coresAdultos[(seqAc) % gruposCfg.coresAdultos.length],
        lag: ordemFila * esp, s: -ordemFila * esp, pavimento: 'terreo', posicao: { x: px, y: py + ordemFila * esp }, direcao: { dx: 0, dy: -1 }, transito: null, grupo: g };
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
  const ESTADOS_FILA = new Set(['indo_ao_caixa', 'aguardando_caixa', 'aguardando_operadora', 'indo_ao_posto_caixa', 'no_caixa']);
  const ESTADOS_ATENDIMENTO = new Set(['sendo_atendido', 'conversa_inicial']);
  const eixo = (x, y) => Math.abs(x) >= Math.abs(y) ? { x: Math.sign(x) || 0, y: 0 } : { x: 0, y: Math.sign(y) };
  const andaTile = (pav, x, y) => andavel(pav, Math.floor(x), Math.floor(y));
  // Formação: lado a lado, perpendicular ao rumo (caminhando) ou à linha comprador→vendedor (atendimento). Criança sempre entre os adultos.
  // Sem espaço (corredor estreito, objeto, escada, fila do caixa) o grupo vira fila indiana pela trilha do comprador e volta à formação depois.
  function alvosFormacao(g, o, rumo, sinal) {
    const esp = gruposCfg.espacamentoTiles, px = -rumo.y, py = rumo.x, out = [];
    for (const m of g.membros) {
      const x = o.posicao.x + px * m.slot * esp * sinal, y = o.posicao.y + py * m.slot * esp * sinal;
      if (!andaTile(o.pavimento, x, y)) return null;
      out.push({ x, y });
    }
    return out;
  }
  // Atendimento em espaço apertado (expositor/parede ao lado): cada integrante escolhe um ponto livre próximo e FIXO ao redor do comprador, longe do vendedor
  function alvosAoRedor(g, o, rumo, vend) {
    const esp = gruposCfg.espacamentoTiles, px = -rumo.y, py = rumo.x, sep = gruposCfg.separacaoMinTiles, escolhidos = [];
    const cand = [];
    for (const d of [1, 2]) for (const [lat, lon] of [[1, 0], [-1, 0], [1, -1], [-1, -1], [0, -1], [1, 1], [-1, 1]]) cand.push({ x: o.posicao.x + (px * lat + rumo.x * lon) * esp * d, y: o.posicao.y + (py * lat + rumo.y * lon) * esp * d });
    for (const m of g.membros) {
      const c = cand.filter(c => andaTile(o.pavimento, c.x, c.y) && Math.hypot(c.x - o.posicao.x, c.y - o.posicao.y) >= sep &&
        (!vend || Math.hypot(c.x - vend.posicao.x, c.y - vend.posicao.y) >= sep) && escolhidos.every(e => Math.hypot(c.x - e.x, c.y - e.y) >= sep))
        .sort((a, b) => Math.hypot(a.x - m.posicao.x, a.y - m.posicao.y) - Math.hypot(b.x - m.posicao.x, b.y - m.posicao.y))[0];
      if (!c) return null;
      escolhidos.push(c);
    }
    return escolhidos;
  }
  const passoAte = (pos, alvo, max) => { const dx = alvo.x - pos.x, dy = alvo.y - pos.y, d = Math.hypot(dx, dy); return d <= max ? { x: alvo.x, y: alvo.y } : { x: pos.x + dx / d * max, y: pos.y + dy / d * max }; };
  function atualizarGrupos(dt) {
    if (!gruposCfg) return;
    const vmax = gruposCfg.velocidadeMaxTilesSeg;
    for (let gi = gruposAtivos.length - 1; gi >= 0; gi--) {
      const g = gruposAtivos[gi], o = g.lider;
      let rumo = g.heading, formacao = null, vend = null;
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
        // rumo do grupo: no atendimento, voltado ao vendedor; caminhando, o rumo do comprador (suavizado)
        if (ESTADOS_ATENDIMENTO.has(o.estadoCliente)) vend = base.ocupantesRef().find(v => v.contratadoId === o.rotina.vendedorId && v.pavimento === o.pavimento) ?? null;
        let alvoRumo = null;
        if (vend) alvoRumo = eixo(vend.posicao.x - o.posicao.x, vend.posicao.y - o.posicao.y);
        else if ((o.proximo || o.transito) && (o.direcao.dx || o.direcao.dy)) alvoRumo = eixo(o.direcao.dx, o.direcao.dy);
        if (alvoRumo && (alvoRumo.x || alvoRumo.y)) {
          // gira o rumo pelo ângulo (interpolar vetores opostos travaria o grupo virado para o lado errado)
          const ang = Math.atan2(g.heading.y, g.heading.x), alvoAng = Math.atan2(alvoRumo.y, alvoRumo.x);
          const da = Math.atan2(Math.sin(alvoAng - ang), Math.cos(alvoAng - ang)), novo = ang + da * Math.min(1, 10 * dt);
          g.heading = { x: Math.cos(novo), y: Math.sin(novo) };
        }
        rumo = g.heading;
        if (!ESTADOS_FILA.has(o.estadoCliente) && !o.transito) {
          // escolhe o lado da formação que exige menos deslocamento dos acompanhantes (evita cruzar o comprador)
          const custo = al => al.reduce((t, a, i) => t + Math.hypot(a.x - g.membros[i].posicao.x, a.y - g.membros[i].posicao.y), 0);
          for (const sg of [1, -1]) { const al = alvosFormacao(g, o, rumo, sg); if (al && (!formacao || custo(al) < custo(formacao) - 0.05)) { formacao = al; g.sinal = sg; } }
          if (!formacao && vend) formacao = alvosAoRedor(g, o, rumo, vend);
        }
      }
      for (let mi = g.membros.length - 1; mi >= 0; mi--) {
        const m = g.membros[mi];
        const alvoS = o ? g.s - m.lag : g.sFinal;
        m.s = o ? Math.min(alvoS, m.s + vmax * dt) : Math.min(g.sFinal, m.s + vmax * 0.75 * dt);
        const a = amostrar(g, m.s);
        let T = a, emFormacao = false;
        if (formacao && !m.transito && m.pavimento === o.pavimento) { T = { ...a, x: formacao[mi].x, y: formacao[mi].y, pav: o.pavimento, transito: null }; emFormacao = true; }
        if (a.transito || (!emFormacao && a.pav !== m.pavimento) || m.transito) { // escada / troca de andar: segue exatamente o percurso do comprador
          m.pavimento = a.pav; m.posicao = { x: a.x, y: a.y }; m.transito = a.transito;
        } else {
          let novo = passoAte(m.posicao, T, vmax * dt);
          if (emFormacao && !andaTile(m.pavimento, novo.x, novo.y)) novo = passoAte(m.posicao, a, vmax * dt); // nunca atravessa objeto: volta ao percurso do comprador
          m.pavimento = emFormacao ? o.pavimento : a.pav; m.posicao = novo; m.transito = null;
        }
        // orientação: atendimento → vendedor; formação → rumo do grupo; fila/percurso → sentido do percurso
        if (vend) { const fx = vend.posicao.x - m.posicao.x, fy = vend.posicao.y - m.posicao.y; if (fx || fy) m.direcao = { dx: fx, dy: fy }; }
        else if (emFormacao) m.direcao = { dx: rumo.x, dy: rumo.y };
        else if (a.dx || a.dy) m.direcao = { dx: a.dx, dy: a.dy };
        // separação visual mínima (comprador e demais integrantes): ao cruzar o próprio percurso numa volta, o acompanhante abre espaço de lado
        if (!m.transito) {
          const refs = [...g.membros.slice(0, mi).filter(n => n.pavimento === m.pavimento && !n.transito).map(n => n.posicao), ...(o && o.pavimento === m.pavimento && !o.transito ? [o.posicao] : [])];
          for (const r of [...refs, ...refs]) { // duas passadas: o comprador (último) tem prioridade
            let ex = m.posicao.x - r.x, ey = m.posicao.y - r.y, dd = Math.hypot(ex, ey);
            if (dd >= gruposCfg.separacaoMinTiles) continue;
            if (dd < 1e-3) { ex = -m.direcao.dy || 1; ey = m.direcao.dx; dd = Math.hypot(ex, ey) || 1; }
            const k = gruposCfg.separacaoMinTiles / dd, ant = m.posicao, novo = { x: r.x + ex * k, y: r.y + ey * k };
            if (!andaTile(m.pavimento, novo.x, novo.y) && andaTile(m.pavimento, ant.x, ant.y)) { // a separação nunca empurra para dentro de objeto: procura o ponto livre mais próximo a 'separação' de distância
              let melhor = null;
              for (let q = 0; q < 8; q++) { const an = q * Math.PI / 4, c = { x: r.x + Math.cos(an) * gruposCfg.separacaoMinTiles, y: r.y + Math.sin(an) * gruposCfg.separacaoMinTiles };
                if (andaTile(m.pavimento, c.x, c.y) && refs.every(f => Math.hypot(c.x - f.x, c.y - f.y) >= gruposCfg.separacaoMinTiles - 1e-6) && (!melhor || Math.hypot(c.x - ant.x, c.y - ant.y) < Math.hypot(melhor.x - ant.x, melhor.y - ant.y))) melhor = c; }
              m.posicao = melhor ?? ant;
            } else m.posicao = novo;
          }
        }
        // atendimento: se o integrante começa a OSCILAR (passo atual inverte o anterior — separação mínima × parede/canto), ou já
        // chegou ao lugar, fica PARADO até o fim da negociação (inclui a 2ª chance). O grupo não anda durante a conversa (3.8).
        if (vend && !m.transito) {
          const ant = m.ultimoPasso, dx = m.posicao.x - (m.posAnt?.x ?? m.posicao.x), dy = m.posicao.y - (m.posAnt?.y ?? m.posicao.y);
          if (m.fixoAtend && m.fixoAtend.pav === m.pavimento) m.posicao = { x: m.fixoAtend.x, y: m.fixoAtend.y };
          else if ((emFormacao && Math.hypot(m.posicao.x - T.x, m.posicao.y - T.y) < 0.05) || (ant && dx * ant.x + dy * ant.y < -1e-4))
            m.fixoAtend = { pav: m.pavimento, x: m.posicao.x, y: m.posicao.y };
          m.ultimoPasso = { x: dx, y: dy };
          const fx = vend.posicao.x - m.posicao.x, fy = vend.posicao.y - m.posicao.y; if (fx || fy) m.direcao = { dx: fx, dy: fy };
        } else { m.fixoAtend = null; m.ultimoPasso = null; }
        m.posAnt = { x: m.posicao.x, y: m.posicao.y };
        m.emFormacao = emFormacao; m.alvoDbg = emFormacao ? { x: T.x, y: T.y } : null;
        if (!o && m.s >= g.sFinal - 0.02 && Math.hypot(m.posicao.x - a.x, m.posicao.y - a.y) < 0.3) { g.membros.splice(mi, 1); acomp.splice(acomp.indexOf(m), 1); } // chegou à saída: sai com o comprador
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
  const posesAcompanhantes = () => acomp.map(m => ({ clienteId: m.clienteId, liderId: m.liderId, crianca: m.crianca, cor: m.cor, emFormacao: !!m.emFormacao, alvoDbg: m.alvoDbg, pavimento: m.pavimento, transito: m.transito, posicao: m.posicao, direcao: m.direcao }));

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
  return { criar, remover, revalidar, atualizarGrupos, acompanhantes: posesAcompanhantes, totalPersonagens, grupoDe: id => ocupantes.find(o => o.contratadoId === id)?.grupo ?? null, loja, acesso, percurso, ocupantesRef: () => ocupantes, definirLimites: l => { if (Number.isInteger(l?.maxSimultaneos) && l.maxSimultaneos > 0) limites.maxSimultaneos = l.maxSimultaneos; if (Number.isInteger(l?.maxPersonagens) && l.maxPersonagens > 0) limites.maxPersonagens = l.maxPersonagens; }, limites: () => ({ ...limites }), poses, tilesEntrada, naEntrada, reservados, config: () => config };
}
