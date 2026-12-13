// Lojas 1000 — M5.1/M5.2: LÓGICA dos clientes presentes na loja (sem Three.js). Cada cliente é um ocupante com os MESMOS campos
// de movimento dos funcionários, então usa o mesmo A* (movimento-loja.js). Só nasce cliente de tipo ATIVO (hoje: simples),
// sempre no térreo, pela entrada. Pode subir pela escada para visitar expositores do superior.
import { CLIENTES, TIPOS_CLIENTE } from '../dados/clientes.js';
import { kp, reservasDe } from './tiles-andar.js';

export function criarClientesLoja({ base, entrada, fila, config = CLIENTES, tipos = TIPOS_CLIENTE, rng = Math.random }) {
  let seq = 0;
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
    ocupantes.push(o);
    return { ok: true, clienteId: id };
  }
  function remover(id) { const i = ocupantes.findIndex(o => o.contratadoId === id); if (i < 0) return false; ocupantes.splice(i, 1); return true; }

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
  return { criar, remover, revalidar, loja, acesso, percurso, ocupantesRef: () => ocupantes, poses, tilesEntrada, naEntrada, reservados, config: () => config };
}
