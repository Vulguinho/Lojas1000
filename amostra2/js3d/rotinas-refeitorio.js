// Etapa 3.0 — vendedor livre vai ocasionalmente ao refeitório: beber água, usar o micro-ondas ou pausar ao lado da mesa.
// Só visual. Chamado pela patrulha; atendimento ou qualquer ordem alheia interrompe na hora.
import { REFEITORIO_TESTE } from '../dados/refeitorio-teste.js';
import { kp } from './tiles-andar.js';

const PAV = 'superior';
export function criarRefeitorio({ loja, movimento, refeitorio, moveis, vendedores, balao = () => {}, rng = Math.random, config: configBase = REFEITORIO_TESTE, estamina = null, criticos = () => false, esperando = () => false }) {
  const config = { ...configBase }; // cópia ajustável (simulações de TESTE)
  const est = new Map();      // contratadoId -> { tipo, ponto, fase, resta, idaResta }
  const reservas = new Map(); // id do ponto -> contratadoId
  const recargas = new Map();
  let ativa = config.ativa;
  const sorteia = ([a, b]) => a + rng() * (b - a);
  const vivos = () => vendedores();
  const porId = id => vivos().find(o => o.contratadoId === id);
  const parado = o => !o.ordem && !o.proximo && !o.transito;
  const livreDeServico = o => !o.atendimento && !o.carga && !o.transportando && !/repon|transport|organiz|descans/i.test(o.estado ?? '');
  const porta = refeitorio.porta;
  const interior = (x, y) => x >= refeitorio.x && x < refeitorio.x + refeitorio.w && y >= refeitorio.y && y < refeitorio.y + refeitorio.h;
  const andavel = (x, y) => loja.andavelEstatico(PAV, x, y);
  // tiles da porta e o tile interno logo à frente nunca são pontos: a circulação fica livre
  const proibidoParar = (x, y) => x === porta.x || (x >= porta.x - 2 && Math.abs(y - porta.y) <= 1);
  const centro = m => ({ x: m.x + (m.w - 1) / 2, y: m.y + (m.h - 1) / 2 });

  // pontos derivados dos móveis do próprio dado da planta
  function pontos() {
    const lista = [], ocupadosPorMovel = new Set();
    for (const m of moveis) for (let i = 0; i < m.w; i++) for (let j = 0; j < m.h; j++) ocupadosPorMovel.add(m.x + i + ',' + (m.y + j));
    const vizinhos = m => {
      const v = [];
      for (let i = 0; i < m.w; i++) v.push({ x: m.x + i, y: m.y - 1 }, { x: m.x + i, y: m.y + m.h });
      for (let j = 0; j < m.h; j++) v.push({ x: m.x - 1, y: m.y + j }, { x: m.x + m.w, y: m.y + j });
      return v.filter(t => interior(t.x, t.y) && !ocupadosPorMovel.has(t.x + ',' + t.y) && andavel(t.x, t.y) && !proibidoParar(t.x, t.y));
    };
    for (const m of moveis) {
      const tipo = m.t === 'bebedouro' ? 'beber' : m.t === 'micro' ? 'micro' : m.t === 'mesa' ? 'mesa' : null;
      if (!tipo) continue;
      for (const t of vizinhos(m)) lista.push({ id: tipo + ':' + t.x + ',' + t.y, tipo, tile: t, alvo: centro(m) });
    }
    return lista;
  }
  const olhar = (o, de, para) => {
    const dx = para.x - de.x, dy = para.y - de.y;
    if (!dx && !dy) return;
    o.direcao = Math.abs(dx) >= Math.abs(dy) ? { dx: Math.sign(dx), dy: 0 } : { dx: 0, dy: Math.sign(dy) };
  };
  function liberar(id) {
    const s = est.get(id); if (!s) return;
    reservas.delete(s.ponto.id); est.delete(id); balao(id, null);
    const o = vivos().find(v => v.contratadoId === id); if (o) { delete o.bonusVelocidade; o.recuperando = false; } // remove o bônus em qualquer saída (conclusão ou cancelamento)
    recargas.set(id, sorteia(config.recargaSeg));
  }
  function cancelar(o) {
    const s = est.get(o.contratadoId); if (!s) return;
    if (s.fase === 'indo' && o.ordem && !o.atendimento) movimento.parar(o.contratadoId);
    liberar(o.contratadoId);
  }
  const ocupadoPorOutro = (t, o) => vivos().some(v => v !== o && v.pavimento === PAV &&
    ((v.tile.x === t.x && v.tile.y === t.y) || (v.proximo && v.proximo.x === t.x && v.proximo.y === t.y)));

  function tentar(o) {
    if (!ativa || est.has(o.contratadoId) || !livreDeServico(o) || !parado(o)) return false;
    if (config.somentePisoSuperior && o.pavimento !== PAV) return false;
    if ((recargas.get(o.contratadoId) ?? 0) > 0 || est.size >= config.maxSimultaneos || rng() >= config.chance) return false;
    if (config.prioridadeDescanso && est.size >= config.maxSimultaneos - 1 && precisamDescanso(o)) return false; // 3.4: não toma a última vaga de quem precisa descansar
    const livres = pontos().filter(p => !reservas.has(p.id) && !ocupadoPorOutro(p.tile, o));
    const tipos = Object.keys(config.pesos).filter(t => livres.some(p => p.tipo === t));
    const total = tipos.reduce((s, t) => s + config.pesos[t], 0);
    if (!total) return false;
    let n = rng() * total, tipo = tipos.at(-1);
    for (const t of tipos) { n -= config.pesos[t]; if (n <= 0) { tipo = t; break; } }
    const cand = livres.filter(p => p.tipo === tipo).sort(() => rng() - 0.5);
    for (const p of cand) {
      const mesmo = p.tile.x === o.tile.x && p.tile.y === o.tile.y;
      if (!mesmo) {
        const rota = movimento.planejarRota(PAV, o.tile, PAV, p.tile, o);
        if (!rota || rota.length > config.maxPassos) continue;
        if (!movimento.ordenar(o.contratadoId, { ...p.tile, pav: PAV }).ok) continue;
      }
      reservas.set(p.id, o.contratadoId);
      est.set(o.contratadoId, { tipo, ponto: p, fase: mesmo ? 'ativa' : 'indo', resta: sorteia(config.duracaoSeg[tipo]), idaResta: config.maxIdaSeg });
      if (mesmo) { olhar(o, o.tile, p.alvo); balao(o.contratadoId, config.simbolos[tipo]); }
      return true;
    }
    return false;
  }
  // 3.4: uma visita espontânea que ainda está a caminho (sem atividade iniciada) cede a vaga ao descanso por estamina.
  // Nunca expulsa quem já realiza a atividade.
  function liberarVagaEspontanea() {
    for (const [id, s] of est) {
      if (s.descanso || s.fase !== 'indo') continue;
      const v = porId(id); if (!v) continue;
      cancelar(v); return est.size < config.maxSimultaneos;
    }
    return false;
  }
  const precisamDescanso = o => !!estamina && vivos().some(v => v !== o && !est.has(v.contratadoId) && estamina.precisaDescansar(v, esperando(v)));
  // Etapa 3.2: vendedor com estamina baixa e livre prioriza o refeitório, de qualquer andar (pela escada).
  // Nunca abandona atendimento; cliente crítico (paciência ≤ limite) adia o descanso. Capacidade e reservas compartilhadas.
  function tentarDescanso(o) {
    if (!ativa || !estamina || est.has(o.contratadoId)) return false;
    if (!estamina.precisaDescansar(o, esperando(o))) { o.aguardandoVaga = false; return false; }
    if (!livreDeServico(o) || !parado(o)) return false;
    const urgente = estamina.urgente(o);
    if (criticos(o) && !urgente) return false; // 3.6: descanso urgente (≤20) não é adiado por cliente crítico
    if (est.size >= config.maxSimultaneos && !(config.prioridadeDescanso && liberarVagaEspontanea())) { o.aguardandoVaga = true; return false; } // 3.4: descanso por estamina tem prioridade sobre visitas espontâneas; 3.6: espera por vaga não gasta estamina
    const livres = pontos().filter(p => !reservas.has(p.id) && !ocupadoPorOutro(p.tile, o)).sort(() => rng() - 0.5);
    if (!livres.length) o.aguardandoVaga = true; // todos os pontos reservados
    for (const p of livres) {
      const mesmo = o.pavimento === PAV && p.tile.x === o.tile.x && p.tile.y === o.tile.y;
      if (!mesmo) {
        const rota = movimento.planejarRota(o.pavimento, o.tile, PAV, p.tile, o);
        if (!rota || rota.length > config.maxPassosDescanso) continue;
        if (!movimento.ordenar(o.contratadoId, { ...p.tile, pav: PAV }).ok) continue;
      }
      o.aguardandoVaga = false;
      reservas.set(p.id, o.contratadoId);
      est.set(o.contratadoId, { tipo: p.tipo, ponto: p, fase: mesmo ? 'ativa' : 'indo', resta: sorteia(config.duracaoDescansoSeg), idaResta: config.maxIdaDescansoSeg, descanso: true });
      if (!mesmo) o.bonusVelocidade = config.bonusVelocidadeDescanso; // +20% só durante a viagem de descanso
      if (mesmo) { o.recuperando = true; olhar(o, o.tile, p.alvo); balao(o.contratadoId, config.simbolos[p.tipo]); }
      return true;
    }
    return false;
  }
  // true enquanto a atividade mantém o vendedor (a patrulha não deve agir)
  function tick(o, dt) {
    const id = o.contratadoId;
    if (recargas.has(id)) { const r = recargas.get(id) - dt; if (r <= 0) recargas.delete(id); else recargas.set(id, r); }
    const s = est.get(id); if (!s) { if (o.bonusVelocidade) delete o.bonusVelocidade; if (o.recuperando) o.recuperando = false; return false; }
    const viagem = s.descanso && s.fase === 'indo'; // a viagem de descanso atravessa andares e a escada
    if (!ativa || o.atendimento || !livreDeServico(o) || (o.transito && !viagem) || (o.pavimento !== PAV && !viagem)) { cancelar(o); return false; }
    if (s.fase === 'indo') {
      if ((s.idaResta -= dt) <= 0) { cancelar(o); return false; }
      if (o.ordem || o.proximo || o.transito) return true;
      if (o.pavimento !== PAV) { cancelar(o); return false; }
      if (o.tile.x !== s.ponto.tile.x || o.tile.y !== s.ponto.tile.y) { cancelar(o); return false; }
      s.fase = 'ativa'; o.recuperando = true; delete o.bonusVelocidade; olhar(o, o.tile, s.ponto.alvo); balao(id, config.simbolos[s.tipo]);
    } else if (o.ordem || o.proximo) { cancelar(o); return false; }
    olhar(o, o.tile, s.ponto.alvo);
    if ((s.resta -= dt) <= 0) {
      if (s.descanso) estamina?.restaurar(o); // só a atividade concluída restaura 100%
      liberar(id); return false;
    }
    return true;
  }
  return {
    tentar, tentarDescanso, tick, urgente: o => !!estamina && estamina.urgente(o), cancelar, ajustar: p => Object.assign(config, p),
    ativo: o => est.has(o.contratadoId),
    tipo: id => est.get(id)?.tipo ?? null,
    fase: id => est.get(id)?.fase ?? null,
    ponto: id => est.get(id)?.ponto ?? null,
    descansando: id => !!est.get(id)?.descanso,
    pontos, quantidade: () => est.size,
    reservados: () => new Set(reservas.keys()),
    definirAtiva: v => { ativa = !!v; if (!ativa) for (const id of [...est.keys()]) { const o = porId(id); if (o) cancelar(o); else liberar(id); } },
    estaAtiva: () => ativa,
  };
}
