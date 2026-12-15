import {JANELA_EXPEDIENTE as J,ONDAS_CLIENTES_TESTE as C} from '../dados/ondas-clientes-teste.js';
// Recebe o total já calculado externamente. Não conhece reputação, produtos ou economia.
export function gerarAgendaOndas(total,{rng=Math.random,modo='ondas',config=C,janela=J}={}){
 if(!Number.isSafeInteger(total)||total<0)throw Error('Total diário deve ser inteiro não negativo');
 if(!['ondas','curva'].includes(modo))throw Error('Modo de agendamento inválido');
 const aleatorio=()=>{const n=rng();if(!Number.isFinite(n)||n<0||n>=1)throw Error('Sorteio inválido');return n;};
 if(!total)return Object.freeze([]);
 const [inicio,fim]=[janela.inicioChegadas,janela.fimChegadas];
 // Maiores restos, priorizando o centro em empates. O primeiro evento é imediato
 // mesmo em cenários tão pequenos que a primeira faixa ficaria vazia.
 const pesos=config.pesos,soma=pesos.reduce((a,b)=>a+b,0);
 const faixas=pesos.map(p=>Math.floor(total*p/soma));
 const ordem=pesos.map((p,i)=>({i,resto:total*p%soma}))
  .sort((a,b)=>b.resto-a.resto||pesos[b.i]-pesos[a.i]);
 const faltam=total-faixas.reduce((a,b)=>a+b,0);
 for(let i=0;i<faltam;i++)faixas[ordem[i].i]++;
 if(!faixas[0]){faixas[faixas.findIndex(Boolean)]--;faixas[0]++;}
 const agenda=[],duracao=(fim-inicio)/pesos.length;
 faixas.forEach((n,i)=>{
  for(let k=0;k<n;k++){
   const variacao=modo==='ondas'?(2*aleatorio()-1)*config.jitterIntervalo:0;
   // Faixas esparsas recebem menos oscilação para não abrir lacunas longas.
   let offset=.5+variacao*(n===1?.4:1);
   if(i===0)offset=variacao;
   else if(i===1&&k===0&&faixas[0]===1)offset=n===1?.3+variacao*.4:Math.abs(variacao);
   const segundo=!agenda.length?inicio:inicio+duracao*(i+(k+offset)/n);
   agenda.push(Object.freeze({id:agenda.length+1,segundo}));
  }
 });
 return Object.freeze(agenda);
}
