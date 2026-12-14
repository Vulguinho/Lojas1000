// D-509. Relógio e variação exclusivamente visuais, sem usar o RNG da simulação.
export const SIMBOLOS_CAIXA = Object.freeze(['...', '$', '❤️', '😍', '😊']);
export function criarInteracaoCaixa(){
 const estados=new Map();
 function criar(chave,t){
  let s=2166136261;
  for(const letra of chave)s=Math.imul(s^letra.codePointAt(0),16777619);
  const variar=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};
  return {variar,proxima:t+.25+variar()*.45,ocultar:0,fala:null,operadora:false,anteriores:[]};
 }
 return {
  atualizar(clientes,vinculos,t){
   const falas=new Map(),presentes=new Set();
   for(const c of clientes){
    const v=vinculos.find(v=>v.clienteId===c.clienteId);
    if(!v || c.estadoCliente!=='no_caixa' || c.proximo || c.transito || c.rotina.pagamento)continue;
    const chave=c.clienteId+':'+v.operadoraId;
    presentes.add(chave);
    let e=estados.get(chave);
    if(!e){e=criar(chave,t);estados.set(chave,e);}
    if(e.fala && t>=e.ocultar)e.fala=null;
    if(!e.fala && t>=e.proxima){
     const opcoes=SIMBOLOS_CAIXA.filter(s=>!e.anteriores.includes(s));
     const simbolo=opcoes[Math.floor(e.variar()*opcoes.length)];
     e.fala={simbolo,operadora:e.operadora,operadoraId:v.operadoraId};
     e.operadora=!e.operadora;
     e.anteriores=[...e.anteriores.slice(-1),simbolo];
     e.ocultar=t+.85+e.variar()*.2;
     e.proxima=e.ocultar+.85+e.variar()*.6;
    }
    if(e.fala)falas.set(c.clienteId,e.fala);
   }
   for(const chave of estados.keys())if(!presentes.has(chave))estados.delete(chave);
   return falas;
  }
 };
}
