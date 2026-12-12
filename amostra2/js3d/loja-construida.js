// Lojas 1000 — M4.8: REGISTRO dos objetos construídos na loja (lógica pura, serializável).
// Cada objeto separa a identidade da ESTRUTURA FÍSICA (`estruturaId`) da do PRODUTO (`produtoId`).
// Um expositor nasce com `produtoId: null` e poderá receber produtos no futuro. Sem mover/remover nesta etapa.
export function criarLojaConstruida() {
  let seq = 0, objetos = [];
  function registrar({ estruturaId, tipoEstrutura = null, produtoId = null, versao = null, pavimento, grade, rotacaoGraus = 0, origemCatalogo = null }) {
    if (!estruturaId || !pavimento || !grade) throw new Error('registro incompleto');
    const o = { objetoId: `obj-${++seq}`, estruturaId, tipoEstrutura, produtoId, versao, pavimento,
      grade: { x: grade.x, y: grade.y, w: grade.w, h: grade.h }, rotacaoGraus, origemCatalogo };
    objetos.push(o);
    return structuredClone(o);
  }
  return {
    registrar, lista: () => structuredClone(objetos), porPavimento: p => structuredClone(objetos.filter(o => o.pavimento === p)),
    serializar: () => JSON.stringify({ seq, objetos }),
    restaurar: j => { const e = JSON.parse(j); seq = e.seq; objetos = e.objetos; },
  };
}
