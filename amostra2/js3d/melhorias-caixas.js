// D-507. Os níveis concretos, preços e efeitos ainda não foram aprovados.
// A ordem de cada lista define o pré-requisito imediato, sem limite inventado.
export const CATALOGO_MELHORIAS_CAIXAS = Object.freeze({
  agilidade:Object.freeze([]),organizacao:Object.freeze([])
});
export const CHAVE_MELHORIAS_CAIXAS = 'lojas1000.melhorias-caixas.v1';

export function criarMelhoriasCaixas({catalogo=CATALOGO_MELHORIAS_CAIXAS}={}){
  const caminhos=['agilidade','organizacao'], adquiridas=[];
  const defs=Object.fromEntries(caminhos.map(c=>[c,(catalogo[c]||[]).map(n=>({...n}))]));
  const ids=caminhos.flatMap(c=>defs[c].map(n=>n.id));
  if(ids.some(id=>typeof id!=='string' || !id) || new Set(ids).size!==ids.length)
    throw Error('Catálogo de melhorias inválido');
  function estado(){
    return {versao:1,adquiridas:[...adquiridas]};
  }
  function restaurar(json){
    const dados=typeof json==='string'?JSON.parse(json):json;
    if(!dados || dados.versao!==1 || !Array.isArray(dados.adquiridas) ||
      dados.adquiridas.some(id=>typeof id!=='string' || !id) ||
      new Set(dados.adquiridas).size!==dados.adquiridas.length)
      throw Error('Estado de melhorias inválido ou versão não suportada');
    for(const c of caminhos)for(let i=1;i<defs[c].length;i++)
      if(dados.adquiridas.includes(defs[c][i].id) && !dados.adquiridas.includes(defs[c][i-1].id))
        throw Error('Melhoria adquirida sem pré-requisito');
    // IDs ainda desconhecidos são preservados, sem conceder efeitos.
    adquiridas.splice(0,adquiridas.length,...dados.adquiridas);
  }
  function resumo(){
    return caminhos.map(caminho=>({
      caminho,nome:caminho==='agilidade'?'Agilidade':'Organização',
      niveis:defs[caminho].map((n,i)=>{
        const anterior=defs[caminho][i-1]?.id || null;
        const adquirida=adquiridas.includes(n.id);
        const requisito=!anterior || adquiridas.includes(anterior);
        const definido=n.aprovado===true && Number.isFinite(n.preco) && n.preco>=0 && n.efeito!=null;
        return {id:n.id,nome:n.nome || n.id,anterior,
          estado:adquirida?'adquirida':requisito && definido?'disponivel':'bloqueada',
          motivo:adquirida?'Estado adquirido restaurado.':!requisito?'Exige a melhoria anterior.':
            !definido?'Preço, efeito e aprovação ainda pendentes.':'Requisitos atendidos. Compra depende da economia.',
          compraHabilitada:false};
      })
    }));
  }
  return {estado,resumo,restaurar,serializar:()=>JSON.stringify(estado())};
}

// Sem gravação automática de estado inicial ou de dados corrompidos.
// A futura transação financeira deverá confirmar a compra antes de salvar.
export function persistenciaMelhorias(melhorias,armazenamento){
  let erro=null;
  function carregar(){
    try{
      const json=armazenamento.getItem(CHAVE_MELHORIAS_CAIXAS);
      if(json!=null)melhorias.restaurar(json);
      erro=null;return true;
    }catch(e){erro=e.message;return false;}
  }
  function salvar(){
    try{armazenamento.setItem(CHAVE_MELHORIAS_CAIXAS,melhorias.serializar());erro=null;return true;}
    catch(e){erro=e.message;return false;}
  }
  return {carregar,salvar,erro:()=>erro};
}
