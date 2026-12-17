// Etapa 3.10 — reposição FÍSICA de expositores comerciais (TESTE). Plug-in da patrulha de vendedores (mesmo modelo do refeitório:
// tentar / tick / ativo / cancelar). O vendedor ocioso pega UMA tarefa de `comercio.proximaTarefa()`, anda até um tile de acesso do
// expositor, fica `duracaoSeg` parado (balão de caixa) e só então chama `comercio.concluirReposicao(tarefa)`.
// Nada muda no estoque antes de concluir; cancelar nunca altera estoque. Não consome estamina extra nesta etapa.
// Dois vendedores nunca seguram a mesma tarefa (chave expositor+oferta). Sem `comercio` não faz nada.
// Complementação 3.11: funciona para QUALQUER expositor/área registrado no comercio (TV, portáteis, celulares, ar-condicionado e áreas de
// exposição direta como sofá): a escolha vem só de `comercio.proximaTarefa`, o acesso vem de `postos` (perímetro do objeto, frente da TV).
// Tarefa cujo expositor não tem posto/acesso alcançável para ESTE vendedor é ignorada por `bloqueioExpositorSeg` e a próxima é tentada,
// para uma prateleira inacessível nunca prender a fila dos demais. Nenhuma unidade muda antes de `concluirReposicao` (que revalida).
const PAD = { duracaoSeg: 2, intervaloTentativaSeg: 1, maxIdaSeg: 30, bloqueioExpositorSeg: 5, maxTarefasPorTentativa: 6 }; // TESTE
// Estruturas que geram posto de trabalho. Passe em criarPostosTrabalho({tabela}) para os expositores novos terem acesso/reposição/clientes
// (a tabela padrão de dados/rotinas-trabalho.js só conhece setor_tv, prateleira_portateis, sofa, cama, lavadora e setor_refrigerador).
export const POSTOS_COMPLEMENTO_3_11 = { expositor_celulares: 'portatil', expositor_ar: 'geral' };

export function criarReposicao({ loja, movimento, postos, comercio, vendedores = () => [], balao = () => {}, config = null, apto = () => true }) {
  const cfg = { ...PAD, ...(config?.reposicao ?? config ?? {}) };
  const est = new Map();      // contratadoId -> { tarefa, chave, posto, tile, fase, resta, idaResta }
  const recargas = new Map(); // contratadoId -> segundos até nova tentativa
  const inalcancaveis = new Map(); // contratadoId -> Map(expositorId -> segundos ignorado)
  const ignorados = id => [...(inalcancaveis.get(id)?.keys() ?? [])];
  const ignorar = (id, expositorId) => { if (!inalcancaveis.has(id)) inalcancaveis.set(id, new Map()); inalcancaveis.get(id).set(expositorId, cfg.bloqueioExpositorSeg); };
  const chave = t => t.expositorId + '|' + (t.ofertaId ?? '');
  const emUso = (excetoId = null) => { const s = new Set(); for (const [id, e] of est) if (id !== excetoId) s.add(e.chave); return s; };
  const parado = o => !o.ordem && !o.proximo && !o.transito;
  const livreDeServico = o => !o.atendimento && !o.carga && !o.transportando && !/repon|transport|organiz|descans/i.test(o.estado ?? '');
  const ocupadoPorOutro = (t, pav, o) => vendedores().some(v => v !== o && v.pavimento === pav &&
    ((v.tile.x === t.x && v.tile.y === t.y) || (v.proximo && v.proximo.x === t.x && v.proximo.y === t.y)));
  const tilesReservados = (o) => { const s = new Set(); for (const [id, e] of est) if (id !== o.contratadoId) s.add(e.posto.pavimento + ',' + e.tile.x + ',' + e.tile.y); return s; };
  const postoDe = expositorId => postos.lista().find(p => p.objetoId === expositorId) ?? null;
  // expositores que ninguém pode repor agora: já têm repositor ou não têm tile de acesso (ex.: frente contra a parede).
  // Sem isso, a prateleira inacessível (sempre vazia, logo a "mais prioritária") prenderia a fila de reposição.
  const semAcesso = () => postos.lista().filter(p => !p.acessos?.length).map(p => p.objetoId);

  function liberar(id, cooldown = true) {
    if (!est.delete(id)) return;
    balao(id, null);
    if (cooldown) recargas.set(id, cfg.intervaloTentativaSeg);
  }
  function cancelar(o) {
    const s = est.get(o.contratadoId); if (!s) return;
    if (s.fase === 'indo' && o.ordem && !o.atendimento) movimento.parar(o.contratadoId);
    liberar(o.contratadoId); // sem efeito no estoque
  }
  function tentar(o) {
    if (!comercio || est.has(o.contratadoId) || !livreDeServico(o) || !parado(o) || !apto(o)) return false;
    if ((recargas.get(o.contratadoId) ?? 0) > 0) return false;
    for (let n = 0; n < cfg.maxTarefasPorTentativa; n++) {
      const tarefa = comercio.proximaTarefa(new Set([...[...est.values()].map(e => e.tarefa.expositorId), ...semAcesso(), ...ignorados(o.contratadoId)]));
      if (!tarefa) break;
      if (emUso().has(chave(tarefa))) break; // outro vendedor já cuida
      const posto = postoDe(tarefa.expositorId);
      if (!posto) { ignorar(o.contratadoId, tarefa.expositorId); continue; }
      if (iniciarIda(o, tarefa, posto)) return true;
      ignorar(o.contratadoId, tarefa.expositorId);
    }
    recargas.set(o.contratadoId, cfg.intervaloTentativaSeg);
    return false;
  }
  function iniciarIda(o, tarefa, posto) {
    const ja = tilesReservados(o);
    const ordem = [...posto.acessos].sort((a, b) => (Math.abs(a.x - o.tile.x) + Math.abs(a.y - o.tile.y)) - (Math.abs(b.x - o.tile.x) + Math.abs(b.y - o.tile.y)));
    for (const t of ordem) {
      if (ja.has(posto.pavimento + ',' + t.x + ',' + t.y)) continue;
      const mesmo = o.pavimento === posto.pavimento && o.tile.x === t.x && o.tile.y === t.y;
      if (!mesmo) {
        if (ocupadoPorOutro(t, posto.pavimento, o)) continue;
        if (o.pavimento === 'terreo' && posto.pavimento === 'superior' && movimento.podeSubir && !movimento.podeSubir(o)) continue;
        if (!loja.andavelEstatico(posto.pavimento, t.x, t.y)) continue;
        const rota = movimento.planejarRota(o.pavimento, o.tile, posto.pavimento, t, o);
        if (!rota) continue;
        if (!movimento.ordenar(o.contratadoId, { x: t.x, y: t.y, pav: posto.pavimento }).ok) continue;
      }
      est.set(o.contratadoId, { tarefa, chave: chave(tarefa), posto, tile: { x: t.x, y: t.y }, fase: mesmo ? 'repondo' : 'indo', resta: cfg.duracaoSeg, idaResta: cfg.maxIdaSeg });
      if (mesmo) balao(o.contratadoId, '📦');
      return true;
    }
    return false;
  }
  // true enquanto a reposição mantém o vendedor (a patrulha não deve agir)
  function tick(o, dt) {
    const id = o.contratadoId;
    const ig = inalcancaveis.get(id);
    if (ig) { for (const [k, r] of ig) { if (r - dt <= 0) ig.delete(k); else ig.set(k, r - dt); } if (!ig.size) inalcancaveis.delete(id); }
    if (recargas.has(id)) { const r = recargas.get(id) - dt; if (r <= 0) recargas.delete(id); else recargas.set(id, r); }
    const s = est.get(id); if (!s) return false;
    if (!comercio || o.atendimento || !livreDeServico(o) || !postoDe(s.tarefa.expositorId)) { cancelar(o); return false; }
    if (s.fase === 'indo') {
      if ((s.idaResta -= dt) <= 0) { cancelar(o); return false; }
      if (o.ordem || o.proximo || o.transito) return true;
      if (o.pavimento !== s.posto.pavimento || o.tile.x !== s.tile.x || o.tile.y !== s.tile.y) { cancelar(o); return false; }
      s.fase = 'repondo'; s.resta = cfg.duracaoSeg; balao(id, '📦');
    } else if (o.ordem || o.proximo || o.transito) { cancelar(o); return false; } // ordem alheia interrompe
    if ((s.resta -= dt) > 0) return true;
    const r = comercio.concluirReposicao(s.tarefa); // revalida; pode falhar sem efeito
    if (r && r.ok === false) { liberar(id); return false; }
    // continua sem andar se ainda houver tarefa para o mesmo expositor e ninguém a segura
    const prox = comercio.proximaTarefa(new Set([...[...est.entries()].filter(([k]) => k !== id).map(([, e]) => e.tarefa.expositorId), ...semAcesso(), ...ignorados(id)]));
    if (prox && prox.expositorId === s.tarefa.expositorId && !emUso(id).has(chave(prox))) {
      s.tarefa = prox; s.chave = chave(prox); s.resta = cfg.duracaoSeg; return true;
    }
    liberar(id, false); return false;
  }
  return {
    tentar, tick, cancelar,
    ativo: o => est.has(o.contratadoId),
    estado: id => { const s = est.get(id); return s ? (s.fase === 'indo' ? 'indo_repor' : 'repondo_expositor') : null; },
    fase: id => est.get(id)?.fase ?? null,
    tarefas: () => [...est.entries()].map(([contratadoId, e]) => ({ contratadoId, ...e.tarefa, fase: e.fase })),
    quantidade: () => est.size,
  };
}
