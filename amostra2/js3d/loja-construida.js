// Lojas 1000 — M4.8: REGISTRO dos objetos construídos na loja (lógica pura, serializável).
// Cada objeto separa a identidade da ESTRUTURA FÍSICA (`estruturaId`) da do PRODUTO (`produtoId`).
// Um expositor nasce com `produtoId: null` e poderá receber produtos no futuro. M4.9: atualizar/remover (ids nunca reutilizados).
export function criarLojaConstruida() {
  let seq = 0, objetos = [];
  function registrar({ estruturaId, tipoEstrutura = null, produtoId = null, versao = null, pavimento, grade, rotacaoGraus = 0, origemCatalogo = null }) {
    if (!estruturaId || !pavimento || !grade) throw new Error('registro incompleto');
    const o = { objetoId: `obj-${++seq}`, estruturaId, tipoEstrutura, produtoId, versao, pavimento,
      grade: { x: grade.x, y: grade.y, w: grade.w, h: grade.h }, rotacaoGraus, origemCatalogo, produtosPermitidos: null };
    objetos.push(o);
    return structuredClone(o);
  }
  // [M4.9] atualiza posição/rotação/pavimento MANTENDO o objetoId (e estrutura/produto/versão); remover não reutiliza ids
  function atualizar(objetoId, { pavimento, grade, rotacaoGraus }) {
    const o = objetos.find(x => x.objetoId === objetoId); if (!o) return null;
    if (pavimento) o.pavimento = pavimento;
    if (grade) o.grade = { x: grade.x, y: grade.y, w: grade.w, h: grade.h };
    if (rotacaoGraus !== undefined) o.rotacaoGraus = rotacaoGraus;
    return structuredClone(o);
  }
  function remover(objetoId) {
    const i = objetos.findIndex(x => x.objetoId === objetoId); if (i < 0) return false;
    objetos.splice(i, 1); return true;
  }
  // [3.11c] evolução de raridade: muda só a versão (mesmo objetoId, mesma posição). Quem cobra/valida é o gancho aoEvoluir.
  function definirVersao(objetoId, versao) {
    const o = objetos.find(x => x.objetoId === objetoId); if (!o || !versao) return null;
    o.versao = versao; return structuredClone(o);
  }
  // [3.11c] produtos permitidos na prateleira de portáteis (D-120). null = todos (padrão).
  function definirProdutos(objetoId, produtos) {
    const o = objetos.find(x => x.objetoId === objetoId); if (!o) return null;
    o.produtosPermitidos = Array.isArray(produtos) ? [...new Set(produtos)] : null; return structuredClone(o);
  }
  const obter = objetoId => { const o = objetos.find(x => x.objetoId === objetoId); return o ? structuredClone(o) : null; };
  return {
    registrar, atualizar, remover, obter, definirVersao, definirProdutos, lista: () => structuredClone(objetos), porPavimento: p => structuredClone(objetos.filter(o => o.pavimento === p)),
    serializar: () => JSON.stringify({ seq, objetos }),
    restaurar: j => { const e = JSON.parse(j); seq = e.seq; objetos = e.objetos; },
  };
}
