import test from 'node:test';
import assert from 'node:assert/strict';
import {criarClientesLoja} from '../amostra2/js3d/clientes-loja.js';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {GRUPOS_CLIENTES} from '../amostra2/dados/grupos-clientes-teste.js';
import {iniciarNegociacao,avancarNegociacao} from '../amostra2/js3d/negociacao.js';
const mk=(grupos=GRUPOS_CLIENTES,rngGrupo=Math.random)=>{
 const piso={piso:{x:0,y:0,w:15,h:24},objetos:[],areasProibidas:[]};
 const base=criarFuncionariosLoja({pisos:{terreo:piso,superior:{...piso,objetos:[]}}});
 const clientes=criarClientesLoja({base,entrada:{x:5,y:23,w:3,h:1},fila:[{x:1,y:7,h:7},{x:2,y:7,w:9},{x:10,y:5,h:2}],grupos,rngGrupo});
 const movimento=criarMovimentoLoja({loja:clientes.loja,ligacoes:[{terreo:{x:0,y:6},superior:{x:0,y:14},degraus:6}]});
 return {clientes,movimento};
};
const sorteio=valores=>{let i=0;return()=>valores[i++%valores.length];};
test('3.8 probabilidades de composição: 70/18/8/4 (configuráveis) e grupo inteiro na geração',()=>{
 const cont={A:0,B:0,C:0,D:0},N=4000;
 let r=1;const rng=()=>{r=(r*1103515245+12345)%2147483648;return r/2147483648;};
 for(let i=0;i<N;i++){const {clientes}=mk(GRUPOS_CLIENTES,rng);clientes.criar();const o=clientes.ocupantesRef()[0];cont[o.grupo.tipo]++;
  const n={A:0,B:1,C:2,D:2}[o.grupo.tipo];assert.equal(clientes.acompanhantes().length,n);assert.equal(o.grupo.acompanhantes,n);}
 assert.ok(Math.abs(cont.A/N-.70)<.03&&Math.abs(cont.B/N-.18)<.03&&Math.abs(cont.C/N-.08)<.02&&Math.abs(cont.D/N-.04)<.015,JSON.stringify(cont));
 const {clientes}=mk({...GRUPOS_CLIENTES,composicoes:GRUPOS_CLIENTES.composicoes.map(c=>({...c,peso:c.id==='D'?1:0}))});clientes.criar();
 const ac=clientes.acompanhantes();assert.deepEqual(ac.map(a=>a.crianca),[false,true]);
});
test('3.8 sem configuração (testes antigos): só comprador individual',()=>{
 const {clientes}=mk(null);clientes.criar();assert.equal(clientes.acompanhantes().length,0);assert.equal(clientes.ocupantesRef()[0].grupo,undefined);
});
test('3.8 influência: sorteada uma vez por visita, ±15 para o grupo inteiro; sozinho = 0; 50/50',()=>{
 let pos=0,neg=0;
 for(let i=0;i<2000;i++){const {clientes}=mk();clientes.criar();const o=clientes.ocupantesRef()[0];
  if(o.grupo.acompanhantes===0)assert.equal(o.grupo.influencia,0);
  else{assert.ok([15,-15].includes(o.grupo.influencia));o.grupo.influencia>0?pos++:neg++;}}
 assert.ok(Math.abs(pos/(pos+neg)-.5)<.07,pos+'/'+neg);
 const {clientes}=mk({...GRUPOS_CLIENTES,composicoes:GRUPOS_CLIENTES.composicoes.map(c=>({...c,peso:c.id==='C'?1:0}))});clientes.criar();
 const g=clientes.ocupantesRef()[0].grupo;const i0=g.influencia;for(let k=0;k<20;k++)clientes.atualizarGrupos(.05);assert.equal(g.influencia,i0,'fixa na visita');assert.ok(Math.abs(i0)===15,'um modificador só, não ×2');
});
test('3.8 modificador de venda: ±15 pp uma vez; limites 5–100; segunda chance parte da chance já modificada (sem somar de novo)',()=>{
 const A={negociacao:5,fechamento:10,objecoes:0,humor:0}; // base simples 70 + 15 = 85
 const run=(mod,modG,sorteios,at=A)=>{const n=iniciarNegociacao('simples',at,false,null,mod,modG);let k=0;const s=()=>sorteios[k++]??0.99;let r;for(let i=0;i<400&&!r;i++)r=avancarNegociacao(n,.05,s,()=>.5);return r;};
 assert.equal(run(0,0,[0]).chance,85);assert.equal(run(0,0,[0]).modGrupo,undefined);
 assert.equal(run(0,15,[0]).chance,100);assert.equal(run(0,15,[0]).modGrupo,15);
 assert.equal(run(0,-15,[0]).chance,70);
 assert.equal(run(-10,15,[0]).chance,90,'humor momentâneo preservado e somado uma vez');
 const B={negociacao:0,fechamento:10,objecoes:10,humor:10}; // chance 70; falha → segunda chance (aceitação 30%)
 const r=run(0,-15,[.99,0,0],B);assert.equal(r.tentativas,2);assert.equal(r.chance,Math.max(5,55-20),'segunda chance = chance modificada −20, sem somar o grupo outra vez');
 const baixo=iniciarNegociacao('simples',{negociacao:0,fechamento:10,objecoes:0,humor:0},false,null,-70,-15);let rr;for(let i=0;i<400&&!rr;i++)rr=avancarNegociacao(baixo,.05,()=>0,()=>.5);assert.equal(rr.chance,5,'piso 5');
});
test('3.8 negociação: duração e quantidade de falas não dependem do grupo',()=>{
 const A={negociacao:5,fechamento:6,objecoes:0,humor:0};
 const conta=mg=>{const n=iniciarNegociacao('simples',A,false,null,0,mg);let f=0,ultima=null;for(let i=0;i<800&&!n.resultado;i++){avancarNegociacao(n,.05,()=>.99,()=>.5);if(n.fala&&n.fala!==ultima){f++;ultima=n.fala;}}return {f,d:n.duracao};};
 assert.deepEqual(conta(15),conta(0));assert.deepEqual(conta(-15),conta(0));assert.equal(conta(0).d,14);
});
test('3.8 grupo anda em fila pelo percurso do comprador, sem sobreposição e sem teletransporte; sai junto',()=>{
 const {clientes,movimento}=mk({...GRUPOS_CLIENTES,composicoes:GRUPOS_CLIENTES.composicoes.map(c=>({...c,peso:c.id==='C'?1:0}))});
 clientes.criar();const o=clientes.ocupantesRef()[0];movimento.ordenar(o.contratadoId,{x:6,y:6,pav:'terreo'});
 let anterior=clientes.acompanhantes().map(a=>({...a.posicao})),maxPasso=0,minDist=9;
 for(let i=0;i<600;i++){movimento.tick(.05);clientes.atualizarGrupos(.05);
  const ac=clientes.acompanhantes();
  ac.forEach((a,k)=>{maxPasso=Math.max(maxPasso,Math.hypot(a.posicao.x-anterior[k].x,a.posicao.y-anterior[k].y));anterior[k]={...a.posicao};
   minDist=Math.min(minDist,Math.hypot(a.posicao.x-o.posicao.x,a.posicao.y-o.posicao.y));});
  if(ac.length===2)minDist=Math.min(minDist,Math.hypot(ac[0].posicao.x-ac[1].posicao.x,ac[0].posicao.y-ac[1].posicao.y));}
 assert.ok(maxPasso<=GRUPOS_CLIENTES.velocidadeMaxTilesSeg*.05+1e-6,'sem salto: '+maxPasso);assert.ok(minDist>=.6,'sem sobreposição: '+minDist);
 assert.ok(Math.hypot(clientes.acompanhantes()[0].posicao.x-o.posicao.x,clientes.acompanhantes()[0].posicao.y-o.posicao.y)<2.5,'perto do comprador');
 // saída: removido o comprador, os acompanhantes terminam o percurso e desaparecem
 clientes.remover(o.contratadoId);for(let i=0;i<400&&clientes.acompanhantes().length;i++)clientes.atualizarGrupos(.05);
 assert.equal(clientes.acompanhantes().length,0,'sem órfãos');assert.equal(clientes.totalPersonagens(),0);
});
test('3.8 teto de personagens: grupo nunca parcial; sem espaço, entra sozinho (composição A)',()=>{
 const {clientes}=mk({...GRUPOS_CLIENTES,maxPersonagens:4,composicoes:GRUPOS_CLIENTES.composicoes.map(c=>({...c,peso:c.id==='C'?1:0}))});
 const tipos=[];for(let i=0;i<6;i++){const r=clientes.criar();if(!r.ok)break;tipos.push(clientes.ocupantesRef().at(-1).grupo.tipo);assert.ok(clientes.totalPersonagens()<=4||tipos.at(-1)==='A');}
 assert.ok(tipos.includes('C')&&tipos.includes('A'),tipos.join());
 for(const o of clientes.ocupantesRef())assert.equal(clientes.acompanhantes().filter(a=>a.liderId===o.clienteId).length,o.grupo.acompanhantes,'nenhum grupo parcial');
});
