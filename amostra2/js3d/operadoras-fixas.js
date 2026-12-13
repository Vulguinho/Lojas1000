// D-503. Estrutura de quatro postos. Somente o primeiro começa ativo.
// Não desbloqueia, cobra, aplica bônus ou modifica a planta.
export function criarOperadorasFixas() {
  const postos = [8,9,10,11].map((x,i)=>({
    id:'caixa-'+(i+1), desbloqueado:i===0, ativo:i===0,
    operadora:{x,y:2}, cliente:{x,y:4}
  }));
  const modelos = postos.map((p,i)=>({
    contratadoId:'operadora-fixa-'+(i+1),postoId:p.id,postoFixo:true,
    nome:'Operadora do caixa '+(i+1),funcao:'operadora_caixa',
    retrato:{pele:'#e8b98f',cabelo:'#4a2f1b',roupa:'#6b7b8c'},
    pavimento:'superior',tile:{...p.operadora},
    posicao:{x:p.operadora.x+.5,y:2.5},direcao:{dx:0,dy:1},
    estado:'parado',fixo:true,proximo:null,transito:null,caminho:[],ordem:null,
    progresso:0,atributos:{}
  }));
  return {
    postos,
    ocupantes:()=>modelos.filter((o,i)=>postos[i].desbloqueado && postos[i].ativo),
    resumo:()=>postos.map(p=>({...p,operadora:{...p.operadora},cliente:{...p.cliente}}))
  };
}
