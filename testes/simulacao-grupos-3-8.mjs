// Simulação de probabilidade (Etapa 3.8): composição, influência ±15 e taxa de venda. Uso: node testes/simulacao-grupos-3-8.mjs
import {iniciarNegociacao,avancarNegociacao} from '../amostra2/js3d/negociacao.js';
import {GRUPOS_CLIENTES as G} from '../amostra2/dados/grupos-clientes-teste.js';
let seed=12345;const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
const N=200000,soma=G.composicoes.reduce((t,c)=>t+c.peso,0);
const cont={A:0,B:0,C:0,D:0},inf={pos:0,neg:0,zero:0};
const venda=(attr,mg)=>{let v=0;for(let i=0;i<N;i++){const n=iniciarNegociacao('simples',attr,false,null,0,mg);let r;while(!r)r=avancarNegociacao(n,1,rnd,rnd);v+=r.sucesso;}return v/N*100;};
for(let i=0;i<N;i++){let r=rnd()*soma,c=G.composicoes[0];for(const x of G.composicoes){if((r-=x.peso)<0){c=x;break;}}cont[c.id]++;
 if(c.adultos+c.criancas){rnd()*100<G.influencia.chancePositivaPct?inf.pos++:inf.neg++;}else inf.zero++;}
console.log('composição (%):',Object.fromEntries(Object.entries(cont).map(([k,v])=>[k,+(v/N*100).toFixed(1)])));
console.log('influência (% dos grupos acompanhados):',{positiva:+(inf.pos/(inf.pos+inf.neg)*100).toFixed(1),negativa:+(inf.neg/(inf.pos+inf.neg)*100).toFixed(1)},'| sozinhos sem modificador:',+(inf.zero/N*100).toFixed(1)+'%');
for(const [nome,a] of [['Negociação 3',{negociacao:3,fechamento:5,objecoes:3,humor:5}],['Negociação 6',{negociacao:6,fechamento:5,objecoes:3,humor:5}],['Negociação 10',{negociacao:10,fechamento:5,objecoes:5,humor:5}]]){
 const s=venda(a,0),p=venda(a,15),m=venda(a,-15);
 console.log(`${nome} (simples): taxa de venda sozinho ${s.toFixed(1)}% | grupo +15 ${p.toFixed(1)}% | grupo −15 ${m.toFixed(1)}%`);
}
// média esperada de personagens por comprador
const media=G.composicoes.reduce((t,c)=>t+c.peso*(1+c.adultos+c.criancas),0)/soma;
console.log('personagens por comprador (média):',media.toFixed(2),'| 12 compradores ≈',(12*media).toFixed(1),'personagens');
