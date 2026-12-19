// Etapa 3.10 — reposição FÍSICA de expositores comerciais (TESTE). Plug-in da patrulha de vendedores (mesmo modelo do refeitório:
// tentar / tick / ativo / cancelar). O vendedor ocioso pega UMA tarefa de `comercio.proximaTarefa()`, anda até um tile de acesso do
// expositor, fica `duracaoSeg` parado (balão de caixa) e só então chama `comercio.concluirReposicao(tarefa)`.
// Nada muda no estoque antes de concluir; cancelar nunca altera estoque. Não consome estamina extra nesta etapa.
// Dois vendedores nunca seguram a mesma tarefa (chave expositor+oferta). Sem `comercio` não faz nada.
// Complementação 3.11: funciona para QUALQUER expositor/área registrado no comercio (TV, portáteis, celulares, ar-condicionado e áreas de
// exposição direta como sofá): a escolha vem só de `comercio.proximaTarefa`, o acesso vem de `postos` (perímetro do objeto, frente da TV).
// Tarefa cujo expositor não tem posto/acesso alcançável para ESTE vendedor é ignorada por `bloqueioExpositorSeg` e a próxima é tentada,
// para uma prateleira inacessível nunca prender a fila dos demais. Nenhuma unidade muda antes de `concluirReposicao` (que revalida).
// [3.14] Fluxo físico completo (GDD D-486/D-398): o vendedor vai ATÉ A PORTA DO ESTOQUE (pavimento superior), pega uma caixa
// (`pegarSeg`, carrega até `unidadesPorViagem` unidades) e só então leva ao expositor. Sem `estoque` configurado, mantém o
// comportamento anterior (ida direta). Valores de TESTE; nada muda no estoque até `concluirReposicao`.
const PAD = { duracaoSeg: 2, intervaloTentativaSeg: 1, maxIdaSeg: 45, bloqueioExpositorSeg: 5, maxTarefasPorTentativa: 6, pegarSeg: 4, unidadesPorViagem: 3 }; // TESTE (pegarSeg = 4 s de simulação DENTRO do estoque, pedido 18/12)
// Estruturas que geram posto de trabalho. Passe em criarPostosTrabalho({tabela}) para os expositores novos terem acesso/reposição/clientes
// (a tabela padrão de dados/rotinas-trabalho.js só conhece setor_tv, prateleira_portateis, sofa, cama, lavadora e setor_refrigerador).
export const POSTOS_COMPLEMENTO_3_11 = { expositor_celulares: 'portatil', expositor_ar: 'geral', expositor_chapinhas: 'portatil', expositor_notebooks: 'portatil', expositor_caixas_som: 'portatil' }; // [3.14] novos expositores de portáteis

export function criarReposicao({ loja, movimento, postos, comercio, vendedores = () => [], balao = () => {}, config = null, apto = () => true, estoque = null, fatorSetorista = () => 1, aoRepor = () => {} }) {
  const cfg = { ...PAD, ...(config?.reposicao ?? config ?? {}) };
  const est = new Map();      // contratadoId -> { tarefa, chave, posto, tile, fase, resta, idaResta }
  const recargas = new Map(); // contratadoId -> segundos até nova tentativa
  const inalcancaveis = new Map(); // contratadoId -> Map(expositorId -> segundos ignorado)
  const ignorados = id => [...(inalcancaveis.get(id)?.keys() ?? [])];
  const ignorar = (id, expositorId) => { if (!inalcancaveis.has(id)) inalcancaveis.set(id, new Map()); inalcancaveis.get(id).set(expositorId, cfg.bloqueioExpositorSeg); };
  const chave = t => t.expositorId + '|' + (t.ofertaId ?? '');
  const emUso = (excetoId = null) => { const s = new Set(); for (const [id, e] of est) if (id !== excetoId) s.add(e.chave); return s; };
  const parado = o => !o.ordem && !o.proximo && !o.transito;
  // `proprio`: ignora a carga que a PRÓPRIA reposição colocou no vendedor (transportando = 'reposicao')
  const livreDeServico = (o, proprio = false) => !o.atendimento && (proprio ? o.transportando === 'reposicao' || (!o.carga && !o.transportando) : (!o.carga && !o.transportando)) && !/repon|transport|organiz|descans/i.test(o.estado ?? '');
  const ocupadoPorOutro = (t, pav, o) => vendedores().some(v => v !== o && v.pavimento === pav &&
    ((v.tile.x === t.x && v.tile.y === t.y) || (v.proximo && v.proximo.x === t.x && v.proximo.y === t.y)));
  const tilesReservados = (o) => { const s = new Set(); for (const [id, e] of est) if (id !== o.contratadoId) { s.add(e.posto.pavimento + ',' + e.tile.x + ',' + e.tile.y); if (e.tileEstoque) s.add(e.pavEstoque + ',' + e.tileEstoque.x + ',' + e.tileEstoque.y); } return s; };
  const postoDe = expositorId => postos.lista().find(p => p.objetoId === expositorId) ?? null;
  // expositores que ninguém pode repor agora: já têm repositor ou não têm tile de acesso (ex.: frente contra a parede).
  // Sem isso, a prateleira inacessível (sempre vazia, logo a "mais prioritária") prenderia a fila de reposição.
  const semAcesso = () => postos.lista().filter(p => !p.acessos?.length).map(p => p.objetoId);
  const usaEstoque = !!(estoque && estoque.acessos?.length);
  const alvoEstoque = usaEstoque ? { pavimento: estoque.pavimento ?? 'superior', acessos: estoque.acessos } : null;

  function liberar(id, cooldown = true) {
    const s = est.get(id); if (!s) return;
    est.delete(id);
    if (s.o && s.o.transportando === 'reposicao') s.o.transportando = null; // larga a caixa (sem efeito no estoque)
    balao(id, null);
    if (cooldown) recargas.set(id, cfg.intervaloTentativaSeg);
  }
  function cancelar(o) {
    const s = est.get(o.contratadoId); if (!s) return;
    if ((s.fase === 'indo' || s.fase === 'estoque_ida') && o.ordem && !o.atendimento) movimento.parar(o.contratadoId);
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
  // primeiro tile de `alvo.acessos` alcançável a partir de `de` (livre, andável, não reservado, com rota); null se nenhum
  function acessoLivre(o, alvo, de) {
    const ja = tilesReservados(o);
    const ordem = [...alvo.acessos].sort((a, b) => (Math.abs(a.x - de.tile.x) + Math.abs(a.y - de.tile.y)) - (Math.abs(b.x - de.tile.x) + Math.abs(b.y - de.tile.y)));
    for (const t of ordem) {
      if (ja.has(alvo.pavimento + ',' + t.x + ',' + t.y)) continue;
      const mesmo = de.pav === alvo.pavimento && de.tile.x === t.x && de.tile.y === t.y;
      if (!mesmo) {
        if (ocupadoPorOutro(t, alvo.pavimento, o)) continue;
        if (de.pav === 'terreo' && alvo.pavimento === 'superior' && movimento.podeSubir && !movimento.podeSubir(o)) continue;
        if (!loja.andavelEstatico(alvo.pavimento, t.x, t.y)) continue;
        if (!movimento.planejarRota(de.pav, de.tile, alvo.pavimento, t, o)) continue;
      }
      return { t, mesmo };
    }
    return null;
  }
  function iniciarIda(o, tarefa, posto) {
    const origem = { pav: o.pavimento, tile: o.tile };
    if (!usaEstoque) { // comportamento anterior: ida direta ao expositor
      const sh = acessoLivre(o, posto, origem); if (!sh) return false;
      if (!sh.mesmo && !movimento.ordenar(o.contratadoId, { x: sh.t.x, y: sh.t.y, pav: posto.pavimento }).ok) return false;
      est.set(o.contratadoId, { o, tarefa, chave: chave(tarefa), posto, tile: { x: sh.t.x, y: sh.t.y }, fase: sh.mesmo ? 'repondo' : 'indo', resta: cfg.duracaoSeg, idaResta: cfg.maxIdaSeg, restante: Infinity });
      if (sh.mesmo) balao(o.contratadoId, '📦');
      return true;
    }
    // [3.14] 1) porta do estoque  2) pega a caixa  3) leva ao expositor  4) repõe
    const es = acessoLivre(o, alvoEstoque, origem); if (!es) return false;
    const sh = acessoLivre(o, posto, { pav: alvoEstoque.pavimento, tile: es.t }); if (!sh) return false; // o expositor precisa ser alcançável saindo do estoque
    if (!es.mesmo && !movimento.ordenar(o.contratadoId, { x: es.t.x, y: es.t.y, pav: alvoEstoque.pavimento }).ok) return false;
    est.set(o.contratadoId, { o, tarefa, chave: chave(tarefa), posto, tile: { x: sh.t.x, y: sh.t.y }, tileEstoque: { x: es.t.x, y: es.t.y }, pavEstoque: alvoEstoque.pavimento,
      fase: es.mesmo ? 'pegando' : 'estoque_ida', resta: cfg.pegarSeg, idaResta: cfg.maxIdaSeg, restante: cfg.unidadesPorViagem });
    if (es.mesmo) balao(o.contratadoId, '📦');
    return true;
  }
  // true enquanto a reposição mantém o vendedor (a patrulha não deve agir)
  function tick(o, dt) {
    const id = o.contratadoId;
    const ig = inalcancaveis.get(id);
    if (ig) { for (const [k, r] of ig) { if (r - dt <= 0) ig.delete(k); else ig.set(k, r - dt); } if (!ig.size) inalcancaveis.delete(id); }
    if (recargas.has(id)) { const r = recargas.get(id) - dt; if (r <= 0) recargas.delete(id); else recargas.set(id, r); }
    const s = est.get(id); if (!s) return false;
    if (!comercio || o.atendimento || !livreDeServico(o, true) || !postoDe(s.tarefa.expositorId)) { cancelar(o); return false; }
    if (s.fase === 'estoque_ida' || s.fase === 'indo') {
      if ((s.idaResta -= dt) <= 0) { cancelar(o); return false; }
      if (o.ordem || o.proximo || o.transito) return true;
      const noEstoque = s.fase === 'estoque_ida', pav = noEstoque ? s.pavEstoque : s.posto.pavimento, t = noEstoque ? s.tileEstoque : s.tile;
      if (o.pavimento !== pav || o.tile.x !== t.x || o.tile.y !== t.y) { cancelar(o); return false; }
      s.fase = noEstoque ? 'pegando' : 'repondo'; s.resta = noEstoque ? cfg.pegarSeg : cfg.duracaoSeg; balao(id, '📦');
    } else if (o.ordem || o.proximo || o.transito) { cancelar(o); return false; } // ordem alheia interrompe
    if ((s.resta -= dt * (fatorSetorista(o, 'eficienciaReposicao') || 1)) > 0) return true; // [3.14] setorista (neutro = 1)
    if (s.fase === 'pegando') { // caixa na mão: segue para o expositor
      o.transportando = 'reposicao';
      if (!movimento.ordenar(id, { x: s.tile.x, y: s.tile.y, pav: s.posto.pavimento }).ok) { cancelar(o); return false; }
      s.fase = 'indo'; s.idaResta = cfg.maxIdaSeg; return true;
    }
    const r = comercio.concluirReposicao(s.tarefa); // revalida; pode falhar sem efeito
    if (r && r.ok === false) { liberar(id); return false; }
    aoRepor(o, s.tarefa, s.posto); // [3.14] efeito visual de reposição (só quando a reposição de fato ocorreu)
    s.restante -= 1;
    // continua sem andar se ainda houver caixa, tarefa para o mesmo expositor e ninguém a segura
    const prox = s.restante > 0 ? comercio.proximaTarefa(new Set([...[...est.entries()].filter(([k]) => k !== id).map(([, e]) => e.tarefa.expositorId), ...semAcesso(), ...ignorados(id)])) : null;
    if (prox && prox.expositorId === s.tarefa.expositorId && !emUso(id).has(chave(prox))) {
      s.tarefa = prox; s.chave = chave(prox); s.resta = cfg.duracaoSeg; return true;
    }
    liberar(id, false); return false;
  }
  return {
    tentar, tick, cancelar,
    ativo: o => est.has(o.contratadoId),
    estado: id => { const s = est.get(id); return s ? (s.fase === 'estoque_ida' ? 'buscando_estoque' : s.fase === 'pegando' ? 'pegando_caixa' : s.fase === 'indo' ? 'indo_repor' : 'repondo_expositor') : null; },
    fase: id => est.get(id)?.fase ?? null,
    tarefas: () => [...est.entries()].map(([contratadoId, e]) => ({ contratadoId, ...e.tarefa, fase: e.fase })),
    quantidade: () => est.size,
  };
}
