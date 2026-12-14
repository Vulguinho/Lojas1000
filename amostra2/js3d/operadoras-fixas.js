import { criarMelhoriasCaixas } from './melhorias-caixas.js';
// D-503. Estrutura de quatro postos. Somente o primeiro começa ativo.
// D-505. Desbloqueio provisório explícito, sem preços ou cobrança.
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
  const melhorias = criarMelhoriasCaixas();
  const obter = id => {
    const p=postos.find(p=>p.id===id);
    if(!p) throw Error('Caixa inexistente');
    return p;
  };
  const bonus = () => {
    const ativos=postos.filter(p=>p.desbloqueado && p.ativo).length;
    const faixa=Math.max(0,ativos-1);
    return {ativos,agilidade:faixa*.04,organizacao:faixa*.03};
  };
  function desbloquearTeste(id){
    const p=obter(id), i=postos.indexOf(p);
    if(i>0 && !postos[i-1].desbloqueado) throw Error('Desbloqueie o posto anterior');
    p.desbloqueado=true;
  }
  function definirAtivo(id,ativo){
    const p=obter(id);
    if(!p.desbloqueado) throw Error('Caixa bloqueado');
    p.ativo=!!ativo;
  }
  return {
    postos, bonus, desbloquearTeste, definirAtivo, melhorias,
    get melhoriasAdquiridas(){return Object.freeze(melhorias.estado().adquiridas);},
    ocupantes:()=>modelos.filter((o,i)=>postos[i].desbloqueado && (postos[i].ativo || !!o.caixaAtividade)),
    resumo:()=>postos.map(p=>({...p,operadora:{...p.operadora},cliente:{...p.cliente}}))
  };
}
