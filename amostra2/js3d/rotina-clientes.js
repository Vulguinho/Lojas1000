// Lojas 1000 — M5.1/M5.2: ROTINA dos clientes (lógica pura). Chega pela entrada (térreo) → escolhe um expositor em QUALQUER
// pavimento (subindo a escada se preciso) → vai a um tile livre perto dele → observa circulando devagar (balão "?" + paciência)
// → paciência acaba: ÚLTIMA TENTATIVA curta em outro expositor → sai pela entrada (descendo a escada se estiver em cima).
// Vários clientes por expositor (cada um no seu tile). NÃO há atendimento, negociação, venda ou fila.
import { CLIENTES } from '../dados/clientes.js';
import { kp } from './tiles-andar.js';

export function criarRotinaClientes({ clientes, movimento, base, postos, tilesVendedores = () => new Set(), vendedores = () => [], config = CLIENTES, rng = Math.random }) {
  let auto = !!config.chegadaAutomatica.ligadaInicial, acum = 0, saiu = 0;
  const refs = () => clientes.ocupantesRef();
  const igual = (a, b) => a && b && a.x === b.x && a.y === b.y;
  const em = (o, st) => { o.estadoCliente = st; };
  const [cMin, cMax] = config.circulacaoIntervaloSeg;
  const pausa = () => cMin + rng() * (cMax - cMin);
  const ATIVOS = new Set(['procurando', 'indo_ao_setor', 'aguardando_atendimento', 'ultima_tentativa']);
  // o cliente está no próprio ponto de espera (no pavimento certo, parado)
  const noPonto = c => !!c.rotina.tile && c.pavimento === c.rotina.pav && igual(c.tile, c.rotina.tile) && !c.proximo && !c.transito;
  // origem da rota: se está subindo/descendo, a rota parte da chegada
  const origemDe = c => (c.transito ? { pav: c.transito.para, tile: c.transito.destino } : { pav: c.pavimento, tile: c.proximo || c.tile });
  // zona da entrada (e a linha logo à frente) fica livre, só no térreo
  function zonaEntrada(pav, x, y) {
    if (pav !== 'terreo') return false;
    for (let dx = -1; dx <= 1; dx++) for (let dy = 0; dy <= 1; dy++) if (clientes.naEntrada(x + dx, y + dy)) return true;
    return false;
  }

  function liberarPosto(c) { delete c.rotina.vendedorId; c.rotina.postoId = null; c.rotina.tile = null; c.rotina.pav = null; c.rotina.tentativas = 0; c.fatorVelocidade = 1; }
  function iniciarSaida(c) { liberarPosto(c); movimento.parar(c.contratadoId); em(c, 'saindo'); c.rotina.retentar = 0; c.rotina.tSaida = 0; }
  function evitar(c, postoId) { if (postoId) c.rotina.bloqueios.set(postoId, config.bloqueioPostoSeg); }

  // tiles livres na região de um expositor (qualquer pavimento): andáveis, até `raioCirculacao` dos acessos,
  // fora da zona da entrada, sem postos reservados nem pontos de espera de outros clientes
  function regiao(c, p) {
    const pav = p.pavimento, vend = tilesVendedores(), R = config.raioCirculacao;
    const outros = new Set(refs().filter(x => x !== c && x.rotina.tile && x.rotina.pav).map(x => kp(x.rotina.pav, x.rotina.tile.x, x.rotina.tile.y)));
    const vistos = new Set(), r = [];
    for (const a of p.acessos) for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      if (Math.abs(dx) + Math.abs(dy) > R) continue;
      const x = a.x + dx, y = a.y + dy, k = kp(pav, x, y);
      if (vistos.has(k)) continue; vistos.add(k);
      if (!clientes.loja.andavelEstatico(pav, x, y) || zonaEntrada(pav, x, y)) continue;
      if (vend.has(k) || outros.has(k)) continue;
      r.push({ x, y, d: Math.abs(dx) + Math.abs(dy) });
    }
    return r;
  }
  // escolhe um expositor (sorteado: vários clientes podem querer o mesmo) e um tile livre perto dele, alcançável (escada incluída)
  function escolher(c, excluir = null) {
    const lista = postos.lista().filter(p => p.postoId !== excluir && !((c.rotina.bloqueios.get(p.postoId) || 0) > 0));
    for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]]; }
    const org = origemDe(c);
    for (const p of lista) {
      if (org.pav === 'terreo' && p.pavimento === 'superior' && !movimento.podeSubir(c)) continue;
      const cand = regiao(c, p).sort((a, b) => a.d - b.d);
      for (const t of cand.slice(0, 6)) if (movimento.planejarRota(org.pav, org.tile, p.pavimento, t)) return { postoId: p.postoId, tile: { x: t.x, y: t.y }, pav: p.pavimento };
    }
    return null;
  }
  // sem lugar agora: não fica parado na entrada
  function afastarDaEntrada(c) {
    if (c.ordem || c.proximo || c.transito || !zonaEntrada(c.pavimento, c.tile.x, c.tile.y)) return;
    const res = clientes.reservados(c.contratadoId); let melhor = null;
    for (let dy = -5; dy <= 0; dy++) for (let dx = -5; dx <= 5; dx++) {
      const x = c.tile.x + dx, y = c.tile.y + dy, d = Math.abs(dx) + Math.abs(dy);
      if (zonaEntrada(c.pavimento, x, y) || res.has(kp(c.pavimento, x, y)) || !clientes.loja.andavelEstatico(c.pavimento, x, y) || (melhor && d >= melhor.d)) continue;
      if (movimento.planejar(c.pavimento, c.tile, { x, y })) melhor = { x, y, d };
    }
    if (melhor) movimento.ordenar(c.contratadoId, { x: melhor.x, y: melhor.y, pav: c.pavimento });
  }
  function irPara(c, m) {
    c.rotina.postoId = m.postoId; c.rotina.tile = m.tile; c.rotina.pav = m.pav; c.rotina.tentativas = 0; c.fatorVelocidade = 1;
    if (noPonto(c)) return true;
    if (movimento.ordenar(c.contratadoId, { x: m.tile.x, y: m.tile.y, pav: m.pav }).ok) return true;
    evitar(c, m.postoId); liberarPosto(c); return false;
  }
  function procurar(c) {
    if (!postos.lista().length) { iniciarSaida(c); return; } // não há expositor nenhum: sai
    const m = escolher(c);
    if (!m) { afastarDaEntrada(c); return; }   // há expositores, mas nenhum livre/alcançável agora: continua procurando
    if (irPara(c, m)) { em(c, 'indo_ao_setor'); c.rotina.circular = 0.5; }
  }
  // observação: de tempos em tempos anda devagar para outro tile livre da região do mesmo expositor
  function circular(c) {
    const p = postos.obter(c.rotina.postoId); if (!p) return;
    const cand = regiao(c, p).filter(t => !(c.pavimento === p.pavimento && igual(t, c.tile)) && Math.abs(t.x - c.tile.x) + Math.abs(t.y - c.tile.y) <= 3);
    for (let n = 0; n < 4 && cand.length; n++) {
      const t = cand.splice(Math.floor(rng() * cand.length), 1)[0];
      c.fatorVelocidade = config.fatorVelocidadeCirculacao;
      if (movimento.ordenar(c.contratadoId, { x: t.x, y: t.y, pav: p.pavimento }).ok) { c.rotina.tile = { x: t.x, y: t.y }; c.rotina.pav = p.pavimento; return; }
    }
    c.fatorVelocidade = 1;
  }
  function sair(c, dt) {
    if (!c.transito && c.pavimento === 'terreo') c.rotina.tSaida += dt;
    if (c.rotina.tSaida > config.saidaMaxSeg) { clientes.remover(c.contratadoId); saiu++; return; } // nunca prende a entrada
    if (c.ordem || c.proximo || c.transito) return;
    if (c.pavimento === 'terreo' && clientes.naEntrada(c.tile.x, c.tile.y)) { clientes.remover(c.contratadoId); saiu++; return; }
    if ((c.rotina.retentar -= dt) > 0) return;
    c.rotina.retentar = config.esperaRetentativaSeg;
    let melhor = null;
    for (const t of clientes.tilesEntrada()) {
      const cam = movimento.planejarRota(c.pavimento, c.tile, 'terreo', t); if (!cam) continue;
      if (!melhor || cam.length < melhor.d) melhor = { t, d: cam.length };
    }
    if (melhor) movimento.ordenar(c.contratadoId, { x: melhor.t.x, y: melhor.t.y, pav: 'terreo' });
  }
  // paciência principal acabou: uma única tentativa curta em OUTRO expositor (qualquer pavimento); a paciência não volta
  function ultimaTentativa(c) {
    const anterior = c.rotina.postoId;
    movimento.parar(c.contratadoId); liberarPosto(c); em(c, 'ultima_tentativa');
    c.rotina.ultima = config.ultimaTentativaSeg; c.rotina.paciencia = 0;
    const m = escolher(c, anterior);
    if (m) irPara(c, m); // se não há outro, fica onde está até o período acabar
  }

  // revalida expositor/ponto depois de construir/mover/remover (chamada pela página)
  function reavaliar() {
    for (const c of refs()) {
      if (!c.rotina.postoId) continue;
      const p = postos.obter(c.rotina.postoId);
      if (p && p.pavimento === c.rotina.pav && c.rotina.tile && clientes.loja.andavelEstatico(c.rotina.pav, c.rotina.tile.x, c.rotina.tile.y)) continue;
      const ultima = c.estadoCliente === 'ultima_tentativa';
      liberarPosto(c); movimento.parar(c.contratadoId); c.rotina.retentar = 0;
      if (ultima) { const m = escolher(c); if (m) irPara(c, m); } else em(c, 'procurando'); // expositor removido: procura outro (ou sai)
    }
  }

  function tick(dt) {
    if (auto) { acum += dt; if (acum >= config.chegadaAutomatica.intervaloSeg) { acum = 0; clientes.criar(); } }
    for (const c of [...refs()]) {
      for (const [id, v] of c.rotina.bloqueios) { if (v - dt <= 0) c.rotina.bloqueios.delete(id); else c.rotina.bloqueios.set(id, v - dt); }
      const e = c.estadoCliente;
      if (e === 'sendo_atendido') continue; // [futuro] atendimento assumido por um vendedor: paciência pausada
      if (e === 'ultima_tentativa') { if ((c.rotina.ultima -= dt) <= 0) { iniciarSaida(c); sair(c, 0); } continue; }
      if (e !== 'saindo') { c.rotina.paciencia -= dt; if (c.rotina.paciencia <= 0) { ultimaTentativa(c); continue; } }
      if (e === 'chegando') { em(c, 'procurando'); procurar(c); }
      else if (e === 'procurando') { if ((c.rotina.retentar -= dt) <= 0) { c.rotina.retentar = config.esperaRetentativaSeg; procurar(c); } }
      else if (e === 'indo_ao_setor') {
        if (c.ordem || c.proximo || c.transito) continue;
        if (noPonto(c)) { em(c, 'aguardando_atendimento'); c.rotina.circular = pausa(); continue; }
        if ((c.rotina.retentar -= dt) > 0) continue; // parou antes (ordem falhou): tenta poucas vezes, depois procura outro
        c.rotina.retentar = config.esperaRetentativaSeg;
        if (++c.rotina.tentativas > config.maxTentativasPorPosto) { evitar(c, c.rotina.postoId); liberarPosto(c); em(c, 'procurando'); continue; }
        const m = escolher(c); if (m) irPara(c, m);
      }
      else if (e === 'aguardando_atendimento') {
        if (c.ordem || c.proximo || c.transito) continue;
        if (!noPonto(c)) { // ordem de circulação não concluída: fica perto do produto, senão volta ao ponto de espera
          const p = postos.obter(c.rotina.postoId);
          if (!p) { liberarPosto(c); em(c, 'procurando'); continue; }
          if (c.pavimento === p.pavimento && regiao(c, p).some(t => igual(t, c.tile))) { c.rotina.tile = { ...c.tile }; c.rotina.pav = p.pavimento; }
          else { const r = regiao(c, p).sort((a, b) => a.d - b.d)[0]; if (r) irPara(c, { postoId: p.postoId, tile: { x: r.x, y: r.y }, pav: p.pavimento }); }
          continue;
        }
        c.fatorVelocidade = 1;
        if ((c.rotina.circular -= dt) <= 0) { c.rotina.circular = pausa(); circular(c); }
      }
      else if (e === 'saindo') sair(c, dt);
    }
  }

  // fração (0..1) mostrada no indicador: paciência principal, ou o período da última tentativa
  function indicador(c) {
    if (!ATIVOS.has(c.estadoCliente)) return null;
    if (c.estadoCliente === 'ultima_tentativa') return { fracao: Math.max(0, c.rotina.ultima / config.ultimaTentativaSeg), ultima: true };
    return { fracao: Math.max(0, Math.min(1, c.rotina.paciencia / config.pacienciaSeg)), ultima: false };
  }
  // Gancho inativo. A reserva é do par de IDs, independente da posição visual.
  function marcarAtendimento(id, vendedorId) {
    const c = refs().find(x => x.clienteId === id);
    if (!c || !noPonto(c) || c.estadoCliente !== 'aguardando_atendimento') return false;
    if (!vendedores().some(v => v.contratadoId === vendedorId && v.funcao === 'vendedor')) return false;
    if (refs().some(x => x.estadoCliente === 'sendo_atendido' && x.rotina.vendedorId === vendedorId)) return false;
    c.rotina.vendedorId = vendedorId;
    movimento.parar(c.contratadoId);
    em(c, 'sendo_atendido');
    return true;
  }

  const chamar = () => clientes.criar();
  const resumo = () => refs().map(c => ({ clienteId: c.clienteId, tipo: c.tipo, estado: c.estadoCliente, pavimento: c.pavimento, postoId: c.rotina.postoId, paciencia: Math.max(0, Math.round(c.rotina.paciencia)) }));
  return { tick, chamar, reavaliar, resumo, indicador, marcarAtendimento, automatico: () => auto, definirAutomatico: v => { auto = !!v; acum = 0; }, saidas: () => saiu,
    tilesEsperando: () => new Set(refs().filter(c => c.rotina.tile && c.rotina.pav).map(c => kp(c.rotina.pav, c.rotina.tile.x, c.rotina.tile.y))) };
}
