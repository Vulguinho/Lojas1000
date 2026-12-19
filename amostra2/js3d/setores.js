// Lojas 1000 — 3.14 bloco 3: SETORES (lógica pura, serializável). Um setor = departamento + área retangular + placa.
// Criação manual (placa + demarcação) ou automática (sugestão com confirmação). Construir fora de setor continua livre;
// só dentro do setor o produto recebe o bônus de organização (valor ainda indefinido → neutro).
import { DEPARTAMENTOS, AGRUPAMENTO_MINIMO, FOLGA_AGRUPAMENTO, NIVEIS_SETOR, PARAMETROS_SETORISTA, PARAMETROS_ORGANIZACAO } from '../dados/setores.js';

const dentro = (a, x, y) => x >= a.x && y >= a.y && x < a.x + a.w && y < a.y + a.h;
const cruza = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
export const departamentoDaEstrutura = id => Object.keys(DEPARTAMENTOS).find(d => DEPARTAMENTOS[d].estruturas.includes(id)) ?? null;

// objetos(): [{objetoId, estruturaId, pavimento, grade}] · limites(pav): {w,h} · bloqueado(pav,x,y): obstáculo fixo/área proibida
// (escada, entrada, estoque...) · fixosDoDepartamento(dep,pav): áreas fixas compatíveis (ex.: balcão em U dos portáteis)
export function criarSetores({ objetos, limites, bloqueado = () => false, fixosDoDepartamento = () => [], parametros = PARAMETROS_SETORISTA, organizacao = PARAMETROS_ORGANIZACAO }) {
  let seq = 0, setores = [], setoristas = new Map(), recusadas = new Set();
  const lista = () => structuredClone(setores);
  const placaDe = a => ({ x: a.x + Math.floor(a.w / 2), y: a.y });

  function validarArea(departamento, pavimento, area, ignorarId = null) {
    const dep = DEPARTAMENTOS[departamento]; if (!dep) return { ok: false, motivo: 'Departamento desconhecido.' };
    const l = limites(pavimento); if (!l) return { ok: false, motivo: 'Pavimento inválido.' };
    const a = { x: area.x, y: area.y, w: area.w, h: area.h };
    if (![a.x, a.y, a.w, a.h].every(Number.isInteger) || a.w < 1 || a.h < 1) return { ok: false, motivo: 'Área inválida.' };
    if (a.x < 0 || a.y < 0 || a.x + a.w > l.w || a.y + a.h > l.h) return { ok: false, motivo: 'Área fora da loja.' };
    if (setores.some(s => s.id !== ignorarId && s.pavimento === pavimento && cruza(s.area, a))) return { ok: false, motivo: 'Já existe um setor nesta área.' };
    for (const o of objetos()) {
      if (o.pavimento !== pavimento || !cruza(o.grade, a)) continue;
      if (!dep.estruturas.includes(o.estruturaId)) return { ok: false, motivo: 'Há móveis de outro departamento na área.' };
    }
    const fixos = fixosDoDepartamento(departamento, pavimento);
    for (let i = 0; i < a.w; i++) for (let j = 0; j < a.h; j++) {
      const x = a.x + i, y = a.y + j;
      if (bloqueado(pavimento, x, y) && !fixos.some(f => dentro(f, x, y))) return { ok: false, motivo: 'A área cobre entrada, escada ou estrutura fixa (corredores preservados).' };
    }
    return { ok: true };
  }
  function criar({ departamento, pavimento, area, origem = 'manual' }) {
    const v = validarArea(departamento, pavimento, area); if (!v.ok) return v;
    const s = { id: `setor-${++seq}`, departamento, pavimento, area: { x: area.x, y: area.y, w: area.w, h: area.h }, placa: placaDe(area), origem, nivel: NIVEIS_SETOR[0] };
    setores.push(s); return { ok: true, setor: structuredClone(s) };
  }
  function remover(id) {
    const i = setores.findIndex(s => s.id === id); if (i < 0) return false;
    setores.splice(i, 1); for (const [v, s] of [...setoristas]) if (s === id) setoristas.delete(v); return true;
  }
  const obter = id => { const s = setores.find(x => x.id === id); return s ? structuredClone(s) : null; };
  const setorDoTile = (pav, x, y) => { const s = setores.find(s => s.pavimento === pav && dentro(s.area, x, y)); return s ? structuredClone(s) : null; };

  // objeto está "em setor" se o centro da pegada cai na área e a estrutura é do departamento do setor
  function setorDoObjeto(o) {
    const cx = Math.floor(o.grade.x + (o.grade.w - 1) / 2), cy = Math.floor(o.grade.y + (o.grade.h - 1) / 2);
    const s = setores.find(s => s.pavimento === o.pavimento && dentro(s.area, cx, cy) && DEPARTAMENTOS[s.departamento].estruturas.includes(o.estruturaId));
    return s ? structuredClone(s) : null;
  }
  // bônus de organização: só para produtos dentro de setor. valor = parâmetro (null = ainda não definido → fator 1)
  function organizacaoDe(o) { const s = setorDoObjeto(o); return { ativo: !!s, setorId: s?.id ?? null, valor: s ? organizacao.valor : null, fator: s && organizacao.valor != null ? organizacao.valor : 1 }; }

  // ---- sugestão automática: >= 3 móveis comerciais compatíveis agrupados, ainda fora de setor ----
  function agrupamentos() {
    const res = [];
    for (const pav of ['terreo', 'superior']) for (const dep of Object.keys(DEPARTAMENTOS)) {
      const livres = objetos().filter(o => o.pavimento === pav && departamentoDaEstrutura(o.estruturaId) === dep && !setorDoObjeto(o));
      const vis = new Set();
      for (const ini of livres) {
        if (vis.has(ini.objetoId)) continue;
        const comp = [], fila = [ini]; vis.add(ini.objetoId);
        while (fila.length) {
          const a = fila.pop(); comp.push(a);
          for (const b of livres) if (!vis.has(b.objetoId) && Math.max(Math.max(a.grade.x, b.grade.x) - Math.min(a.grade.x + a.grade.w, b.grade.x + b.grade.w), Math.max(a.grade.y, b.grade.y) - Math.min(a.grade.y + a.grade.h, b.grade.y + b.grade.h)) <= FOLGA_AGRUPAMENTO) { vis.add(b.objetoId); fila.push(b); }
        }
        if (comp.length < AGRUPAMENTO_MINIMO) continue;
        const x0 = Math.min(...comp.map(o => o.grade.x)), y0 = Math.min(...comp.map(o => o.grade.y));
        const x1 = Math.max(...comp.map(o => o.grade.x + o.grade.w)), y1 = Math.max(...comp.map(o => o.grade.y + o.grade.h));
        res.push({ departamento: dep, pavimento: pav, area: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, objetoIds: comp.map(o => o.objetoId).sort(), chave: `${pav}|${dep}|${comp.map(o => o.objetoId).sort().join(',')}` });
      }
    }
    return res;
  }
  // sugestões válidas ainda não recusadas (nunca move móveis: só propõe a área que os envolve)
  const sugestoes = () => agrupamentos().filter(g => !recusadas.has(g.chave) && validarArea(g.departamento, g.pavimento, g.area).ok);
  const recusar = chave => { recusadas.add(chave); };
  function aceitar(chave) { const g = sugestoes().find(x => x.chave === chave); return g ? criar({ departamento: g.departamento, pavimento: g.pavimento, area: g.area, origem: 'automatico' }) : { ok: false, motivo: 'Sugestão não está mais disponível.' }; }

  // ---- setoristas ----
  function designar(vendedorId, setorId) {
    if (setorId == null) { setoristas.delete(vendedorId); return { ok: true }; }
    if (!setores.some(s => s.id === setorId)) return { ok: false, motivo: 'Setor inexistente.' };
    setoristas.set(vendedorId, setorId); return { ok: true };
  }
  // raridade do setor (futura evolução; custos/requisitos ainda NÃO definidos — só muda o nível existente)
  function definirNivel(id, nivel) { const s = setores.find(x => x.id === id); if (!s || !NIVEIS_SETOR.includes(nivel)) return false; s.nivel = nivel; return true; }
  const setorDe = vendedorId => obter(setoristas.get(vendedorId));
  const setoristasDe = setorId => [...setoristas].filter(([, s]) => s === setorId).map(([v]) => v);
  // bônus exclusivos só valem DENTRO do próprio setor; fora, o vendedor atende normalmente (fatores 1)
  function bonusSetorista(vendedorId, pav, x, y) {
    const s = setores.find(s => s.id === setoristas.get(vendedorId));
    const ativo = !!s && s.pavimento === pav && dentro(s.area, x, y);
    const tab = parametros[s?.nivel] ?? parametros; // por raridade real do setor (ou tabela plana, em testes)
    const f = k => (ativo && tab[k] != null ? tab[k] : 1);
    return { ativo, nivel: s?.nivel ?? null, setorId: s?.id ?? null, negociacao: f('negociacao'), consumoEstamina: f('consumoEstamina'), perdaHumor: f('perdaHumor'), eficienciaReposicao: f('eficienciaReposicao') };
  }
  // tiles do setor próprios para ociosos voltarem (andáveis, fora de pegadas de móveis, fornecidos pelo chamador)
  const tilesDoSetor = (setorId, livre) => { const s = setores.find(x => x.id === setorId); if (!s) return []; const r = []; for (let j = 0; j < s.area.h; j++) for (let i = 0; i < s.area.w; i++) if (livre(s.pavimento, s.area.x + i, s.area.y + j)) r.push({ x: s.area.x + i, y: s.area.y + j, pav: s.pavimento }); return r; };

  return { criar, remover, obter, lista, setorDoTile, setorDoObjeto, organizacaoDe, validarArea, agrupamentos, sugestoes, recusar, aceitar, designar, definirNivel, setorDe, setoristasDe, bonusSetorista, tilesDoSetor,
    serializar: () => JSON.stringify({ seq, setores, setoristas: [...setoristas], recusadas: [...recusadas] }),
    restaurar: j => { const e = JSON.parse(j); seq = e.seq; setores = e.setores; setoristas = new Map(e.setoristas); recusadas = new Set(e.recusadas); } };
}
