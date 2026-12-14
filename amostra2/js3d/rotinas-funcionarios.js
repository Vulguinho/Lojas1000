// Lojas 1000 — M5.0: ROTINAS de trabalho (lógica pura; usa o movimento existente, sem Three.js).
// Atribui postos a funcionários ociosos: compatíveis com a especialidade primeiro, depois qualquer um (só PRIORIDADE — sem bônus, D-387;
// a penalidade de D-237/D-247 só existe como dado). Só atribui postos ALCANÇÁVEIS (hoje: mesmo pavimento + caminho existente);
// `caminhoAte` é o ponto de extensão para quando houver escada. Postos inalcançáveis entram em bloqueio temporário (sem tentar para sempre).
// Funcionário no posto fica aguardando (`no_posto`) sem passear; sem posto continua ocioso e passeando.
import { criarPatrulha } from './patrulha-vendedores.js';
import { ROTINAS } from '../dados/rotinas-trabalho.js';

import { kp } from './tiles-andar.js';

export function criarRotinas({ loja, movimento, postos, config = ROTINAS, rng = Math.random, caminhoAte = null, tilesExtras = () => new Set() }) {
  const asg = new Map();   // contratadoId -> { postoId, tile, tentativas }
  const bloq = new Map();  // contratadoId -> Map(postoId -> segundos restantes)
  let acumulado = 0;
  const patrulha=criarPatrulha({loja,movimento,postos,tilesExtras,rng});
  const refs = () => loja.ocupantesRef();
  const igual = (a, b) => a.x === b.x && a.y === b.y;
  // o ocupante está no tile do posto (no pavimento certo)
  const noPosto = (o, a) => o.pavimento === a.pav && igual(o.tile, a.tile);
  const bloqueado = (id, postoId) => (bloq.get(id)?.get(postoId) ?? 0) > 0;
  const compat = (o, p) => o.especialidade === p.categoria;
  // nº de passos até o tile do posto (pelo caminho entre pavimentos, escada incluída) ou null se inalcançável
  function distancia(o, p, tile) {
    if (o.pavimento === 'terreo' && !o.transito && p.pavimento === 'superior' && !movimento.podeSubir(o)) return null;
    if (caminhoAte) return caminhoAte(o, p, tile);
    const c = movimento.planejarRota(o.transito ? o.transito.para : o.pavimento, o.transito ? o.transito.destino : (o.proximo || o.tile), p.pavimento, tile, o);
    return c ? c.length : null;
  }
  const ocupadoPor = p => { for (const [id, a] of asg) if (a.postoId === p.postoId) return id; return null; };

  const tilesReservados = () => new Set([...asg.values()].map(a => kp(a.pav, a.tile.x, a.tile.y)).concat([...patrulha.tilesReservados()]));
  function escolher(o, soCompativeis) {
    const tomados = new Set([...tilesReservados(), ...tilesExtras()]); // [M5.1] tiles de espera de clientes também ficam fora
    let melhor = null;
    for (const p of postos.lista()) {
      if (ocupadoPor(p) !== null || bloqueado(o.contratadoId, p.postoId)) continue;
      if (soCompativeis && !compat(o, p)) continue;
      for (const t of p.acessos) {
        if (tomados.has(kp(p.pavimento, t.x, t.y))) continue;
        const d = distancia(o, p, t);
        if (d == null) continue;
        if (!melhor || d < melhor.d) melhor = { postoId: p.postoId, tile: { ...t }, pav: p.pavimento, d };
        break; // 1º acesso alcançável desse posto (ordem = frente primeiro)
      }
    }
    return melhor;
  }
  function liberar(id) { asg.delete(id); }
  function ir(o) {
    const a = asg.get(o.contratadoId); if (!a || noPosto(o, a) && !o.proximo) return true;
    const r = movimento.ordenar(o.contratadoId, { x: a.tile.x, y: a.tile.y, pav: a.pav });
    return r.ok;
  }
  function bloquear(id, postoId) { if (!bloq.has(id)) bloq.set(id, new Map()); bloq.get(id).set(postoId, config.bloqueioPostoSeg); }

  // Revalida atribuições existentes e distribui postos livres. Chamada após construir/editar/remover, mudança de equipe e periodicamente.
  function reavaliar() {
    patrulha.reavaliar();
    for(const o of refs())if(o.funcao==='vendedor')liberar(o.contratadoId);
    const vivos = new Set(refs().map(o => o.contratadoId));
    for (const id of [...asg.keys()]) if (!vivos.has(id)) liberar(id);
    for (const id of [...bloq.keys()]) if (!vivos.has(id)) bloq.delete(id);
    // 1) mantém só atribuições ainda válidas (posto existe, tile ainda é acesso andável)
    for (const o of refs()) {
      const a = asg.get(o.contratadoId); if (!a) continue;
      const p = postos.obter(a.postoId);
      if (!p || p.pavimento !== a.pav || !p.acessos.some(t => igual(t, a.tile))) liberar(o.contratadoId);
    }
    const distribuir = soCompativeis => { for (const o of refs()) {
      if (o.funcao === 'operadora_caixa' || o.funcao==='vendedor' || o.atendimento || asg.has(o.contratadoId)) continue;
      const m = escolher(o, soCompativeis);
      if (m) asg.set(o.contratadoId, { postoId: m.postoId, tile: m.tile, pav: m.pav, tentativas: 0 });
    } };
    // 2) ociosos pegam primeiro postos compatíveis com a especialidade
    distribuir(true);
    // 3) quem trabalha fora da especialidade troca por um posto compatível livre, se houver
    for (const o of refs()) {
      const a = asg.get(o.contratadoId); if (o.atendimento || !a || compat(o, postos.obter(a.postoId))) continue;
      const m = escolher(o, true);
      if (m) asg.set(o.contratadoId, { postoId: m.postoId, tile: m.tile, pav: m.pav, tentativas: 0 });
    }
    // 4) ociosos restantes aceitam qualquer posto alcançável
    distribuir(false);
    for (const o of refs()) { const a = asg.get(o.contratadoId); if (a && !o.atendimento && !o.ordem && !noPosto(o, a)) ir(o); }
  }

  function tick(dt) {
    for (const m of bloq.values()) for (const [k, v] of m) { if (v - dt <= 0) m.delete(k); else m.set(k, v - dt); }
    acumulado += dt;
    if (acumulado >= config.reavaliarACadaSeg) { acumulado = 0; reavaliar(); }
    for (const o of refs()) {
      if(o.funcao === 'operadora_caixa'){o.fixo=true;continue;}
      if(o.funcao==='vendedor'){patrulha.tick(o,dt);continue;}
      const a = asg.get(o.contratadoId);
      if (o.atendimento) { o.fixo = true; continue; }
      o.fixo = !!a; // impede o passeio aleatório de quem tem posto
      if (!a) continue;
      if (o.ordem || o.proximo) continue;                 // andando (a ordem existente cuida do resto)
      if (noPosto(o, a)) { a.tentativas = 0; continue; }
      // parou longe do posto (ordem falhou/terminou em outro lugar): tenta de novo, no máximo N vezes
      if ((a.espera = (a.espera || 0) - dt) > 0) continue;
      if (++a.tentativas > config.maxTentativasPorPosto) { bloquear(o.contratadoId, a.postoId); liberar(o.contratadoId); o.fixo = false; continue; }
      if (!ir(o)) a.espera = config.esperaRetentativaSeg;
    }
  }

  function estadoDe(o) {
    if (o.atendimento) return o.atendimento;
    if(o.funcao==='vendedor')return patrulha.estado(o);
    const a = asg.get(o.contratadoId);
    if (!a) return 'ocioso';
    return noPosto(o, a) && !o.proximo ? 'no_posto' : 'deslocando';
  }
  function resumo() {
    return refs().map(o => {
      const a = asg.get(o.contratadoId), p = a && postos.obter(a.postoId);
      return { contratadoId: o.contratadoId, especialidade: o.especialidade, estado: estadoDe(o), postoId: a ? a.postoId : null,
        estrutura: p ? p.estruturaId : null, foraDaEspecialidade: p ? !compat(o, p) : null };
    });
  }
  return { patrulha, reavaliar, tick, resumo, estadoDe, distancia, tilesReservados, tileDoPosto: postoId => { for (const a of asg.values()) if (a.postoId === postoId) return { ...a.tile, pav: a.pav }; return null; }, postoDe: id => asg.get(id)?.postoId || null };
}
