// Lojas 1000 — M4.6/M4.7: LÓGICA dos funcionários presentes na loja (sem Three.js, sem movimentação, sem atendimento).
// Cada vendedor da Equipe Ativa tem exatamente UM ocupante, identificado por `contratadoId`. Quem sai da escala
// é removido. Quem já está na loja mantém o lugar quando outro entra ou sai.
// `destino` e `estado` são ganchos para a movimentação/atendimento futuros (não usados agora).
import { reservasDe, kp } from './tiles-andar.js';
import { FUNCIONARIOS_LOJA } from '../dados/funcionarios-loja.js';
import { PERSONAGENS_EXEMPLO } from '../dados/cartas-funcionarios.js';

const sobrepoe = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

// `pisos`: { terreo: { piso, areasProibidas, objetos:[{grade}] }, ... } — o MESMO objeto que a construção atualiza
// ao confirmar um móvel (consulta de ocupação sem alterar construcao.js).
// `livreBase(pav,x,y)` (opcional): critério de tile andável do grafo de navegação (paredes, pilar, móveis construídos).
// Postos e movimentação usam o MESMO critério (M4.7).
export function criarFuncionariosLoja({ pisos, outros = () => [], config = FUNCIONARIOS_LOJA, personagens = PERSONAGENS_EXEMPLO, fixos = () => [], livreBase = null } = {}) {
  let ocupantes = []; // na ordem de entrada
  let ultimosSemTile = []; // retirados da loja por falta de tile válido na última revalidação

  // critério estático (sem funcionários): dentro do piso, andável no grafo, fora de pilar/escada/móveis construídos
  function andavelEstatico(pav, x, y, faixaReservada = false) {
    const p = pisos[pav]; if (!p) return false;
    const t = { x, y, w: 1, h: 1 };
    if ((x < p.piso.x && !refeitorio(pav, x, y)) || y < p.piso.y || x + 1 > p.piso.x + p.piso.w || y + 1 > p.piso.y + p.piso.h) return false;
    if (faixaReservada !== true && livreBase && !livreBase(pav, x, y)) return false;
    return !(p.objetos || []).some(o => sobrepoe(t, o.grade));
  }
  function emAreaProibida(pav, x, y) {
    const p = pisos[pav]; return !!p && (p.areasProibidas || []).some(a => sobrepoe({ x, y, w: 1, h: 1 }, a));
  }
  // [correção 18/12] áreas proibidas em que o VENDEDOR pode circular (porta do estoque)
  function liberadaVendedor(pav, x, y) {
    const p = pisos[pav]; return !!p && (p.areasLiberadasVendedor || []).some(a => sobrepoe({ x, y, w: 1, h: 1 }, a));
  }
  function refeitorio(pav, x, y) {
    return pav === 'superior' && (pisos[pav].areasProibidas || []).some(a =>
      a.id === 'refeitorio-interior' && sobrepoe({ x, y, w: 1, h: 1 }, a));
  }
  // posto: andável e fora de áreas proibidas (entrada) e de outros funcionários (tile atual ou próximo passo)
  function tileLivre(pav, x, y, ignorarId = null) {
    if (!andavelEstatico(pav, x, y) || emAreaProibida(pav, x, y)) return false;
    return ![...ocupantes, ...outros()].some(o => o.contratadoId !== ignorarId &&
      reservasDe(o).includes(kp(pav, x, y)));
  }
  function escolherTile(pav, ignorarId = null) {
    const pref = (config.postosPreferidos[pav] || []);
    for (const t of pref) if (tileLivre(pav, t.x, t.y, ignorarId)) return { x: t.x, y: t.y };
    if (!config.varrerRestante || !pisos[pav]) return null;
    const p = pisos[pav].piso, ref = pref[0] || { x: p.x, y: p.y };
    const todos = [];
    for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) todos.push({ x, y, d: Math.abs(y - ref.y) * 100 + Math.abs(x - ref.x) });
    todos.sort((a, b) => a.d - b.d);
    for (const t of todos) if (tileLivre(pav, t.x, t.y, ignorarId)) return { x: t.x, y: t.y };
    return null;
  }
  const poe = (o, tile) => { o.tile = tile; o.posicao = { x: tile.x + 0.5, y: tile.y + 0.5 }; };

  // Reconcilia com o estado de recrutamento. Devolve o que mudou.
  function sincronizar(estado) {
    const ids = estado.equipe, r = { entraram: [], sairam: [], realocados: [], semLugar: [] };
    const sai = ocupantes.filter(o => !o.postoFixo && !ids.includes(o.contratadoId));
    ocupantes = ocupantes.filter(o => o.postoFixo || ids.includes(o.contratadoId));
    r.sairam = sai.map(o => o.contratadoId);
    for (const id of ids) {
      if (ocupantes.some(o => o.contratadoId === id)) continue;
      const h = estado.contratados.find(c => c.contratadoId === id); if (!h) continue;
      if(h.funcao === 'operadora_caixa') continue; // Cadastros antigos não geram operadoras.
      const pav = config.pavimentoInicial;
      const tile = ocupantes.filter(o=>!o.postoFixo).length >= config.maxOcupantes ? null : escolherTile(pav);
      if (!tile) { r.semLugar.push(id); continue; }
      const pers = personagens.find(p => p.personagemId === h.personagemId);
      const o = { contratadoId: id, funcao: h.funcao ?? 'vendedor', personagemId: h.personagemId, cartaId: h.carta.cartaId, raridade: h.raridade, especialidade: h.carta.especialidade, atributos: { ...h.carta.atributos },
        retrato: pers ? structuredClone(pers.retrato) : null, pavimento: pav, tile: null, posicao: null, destino: null, estado: 'parado',
        // M4.7 (movimentação): passo em curso, caminho, ordem (gancho das rotinas futuras), falha, espera e direção
        proximo: null, progresso: 0, caminho: [], ordem: null, motivoFalha: null, espera: 0, replanejamentos: 0, pausaPasseio: null, direcao: { dx: 0, dy: 1 } };
      poe(o, tile); ocupantes.push(o); r.entraram.push(id);
    }
    ocupantes.sort((a,b)=>Number(!!a.postoFixo)-Number(!!b.postoFixo));
    r.realocados = revalidar().map(o => o.contratadoId);
    return r;
  }
  // Se algo foi construído em cima de um funcionário, ele é reposicionado no tile livre mais próximo (reposição, não movimentação).
  function revalidar() {
    const atuais = fixos();
    for(let i=ocupantes.length-1;i>=0;i--) if(ocupantes[i].postoFixo && !atuais.includes(ocupantes[i])) ocupantes.splice(i,1);
    for(const o of atuais) if(!ocupantes.includes(o)) ocupantes.push(o);
    const mov = [], semTile = [];
    for (const o of ocupantes) {
      if(o.postoFixo && o.pavimento==='superior' && o.tile.y===2 && o.tile.x>=8 && o.tile.x<=11) continue;
      if (o.transito) continue; // [M5.2] subindo/descendo a escada: a rota cuida da chegada
      // passo em curso cujo tile de destino virou obstáculo: volta para o centro do tile atual (a rota é recalculada depois)
      if (o.proximo && !andavelEstatico(o.pavimento, o.proximo.x, o.proximo.y)) { o.proximo = null; o.progresso = 0; o.caminho = []; poe(o, o.tile); }
      const { x, y } = o.tile;
      const permitido = !emAreaProibida(o.pavimento, x, y) ||
        (o.funcao === 'vendedor' && (refeitorio(o.pavimento, x, y) || liberadaVendedor(o.pavimento, x, y)));
      if (permitido && andavelEstatico(o.pavimento, x, y)) continue;
      const novo = escolherTile(o.pavimento, o.contratadoId);
      if (novo) { o.proximo = null; o.progresso = 0; o.caminho = []; poe(o, novo); mov.push(o); }
      else if (o.pavimento !== 'superior') semTile.push(o);
    }
    if (semTile.length) { ocupantes = ocupantes.filter(o => !semTile.includes(o)); ultimosSemTile = semTile.map(o => o.contratadoId); } else ultimosSemTile = [];
    return mov;
  }
  const poses = () => ocupantes.map(o => ({ contratadoId: o.contratadoId, pavimento: o.pavimento, transito: o.transito || null, x: o.posicao.x, y: o.posicao.y, dx: o.direcao.dx, dy: o.direcao.dy }));
  return { sincronizar, revalidar, ocupantes: () => structuredClone(ocupantes), ocupantesRef: () => ocupantes, poses, tileLivre,
    andavelEstatico, emAreaProibida, liberadaVendedor, refeitorio, semTileUltimaRevalidacao: () => [...ultimosSemTile], pisoDe: pav => pisos[pav].piso, config: () => config };
}
