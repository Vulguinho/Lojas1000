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
 return {clientes,movimento,piso,base};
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
 assert.ok(maxPasso<=GRUPOS_CLIENTES.velocidadeMaxTilesSeg*.05+1e-6,'sem salto: '+maxPasso);assert.ok(minDist>=.59,'sem sobreposição: '+minDist);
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

const forca=id=>({...GRUPOS_CLIENTES,composicoes:GRUPOS_CLIENTES.composicoes.map(c=>({...c,peso:c.id===id?1:0}))});
const rodar=(cena,n,f)=>{for(let i=0;i<n;i++){cena.movimento.tick(.05);cena.clientes.atualizarGrupos(.05);f?.(i);}};
const lateral=(a,l)=>({dx:Math.abs(a.posicao.x-l.posicao.x),dy:Math.abs(a.posicao.y-l.posicao.y)});
test('3.8 caminhada lado a lado: dupla adulto–adulto, trio acompanhante–comprador–acompanhante, ao longo do rumo',()=>{
 for(const [id,n] of [['B',1],['C',2]]){
  const c=mk(forca(id));c.clientes.criar();const l=c.clientes.ocupantesRef()[0];c.movimento.ordenar(l.contratadoId,{x:5,y:4,pav:'terreo'});
  rodar(c,120);const ac=c.clientes.acompanhantes();assert.equal(ac.length,n);assert.ok(l.proximo||l.estado==='andando');
  for(const a of ac){const d=lateral(a,l);assert.ok(Math.abs(d.dx-.85)<.2&&d.dy<.35,id+' lado a lado '+JSON.stringify(d));}
  if(id==='C'){const xs=ac.map(a=>a.posicao.x-l.posicao.x).sort((a,b)=>a-b);assert.ok(xs[0]<0&&xs[1]>0,'comprador no centro');}
 }
});
test('3.8 grupo com criança: ADULTO — CRIANÇA — ADULTO (criança no meio) durante a circulação',()=>{
 const c=mk(forca('D'));c.clientes.criar();const l=c.clientes.ocupantesRef()[0];c.movimento.ordenar(l.contratadoId,{x:5,y:4,pav:'terreo'});
 rodar(c,120,i=>{if(i>60){const ac=c.clientes.acompanhantes(),cr=ac.find(a=>a.crianca),ad=ac.find(a=>!a.crianca);
  const xs=[l.posicao.x,cr.posicao.x,ad.posicao.x];assert.ok((xs[1]-xs[0])*(xs[2]-xs[1])>0,'criança entre os adultos '+xs.map(v=>v.toFixed(2)));}});
});
test('3.8 corredor estreito: fila indiana, nunca dentro de obstáculo, e volta à formação lado a lado',()=>{
 const c=mk(forca('C'));for(const x of [0,6])c.piso.objetos.push({grade:{x:x===0?0:6,y:10,w:x===0?5:9,h:5}}); // passagem de 1 tile em x=5, y 10–14
 c.clientes.criar();const l=c.clientes.ocupantesRef()[0];c.movimento.ordenar(l.contratadoId,{x:5,y:4,pav:'terreo'});
 let estreito=false;
 rodar(c,500,()=>{for(const a of c.clientes.acompanhantes()){const tx=Math.floor(a.posicao.x),ty=Math.floor(a.posicao.y);
   if(ty>=10&&ty<=14)assert.equal(tx,5,'acompanhante dentro do obstáculo '+a.posicao.x.toFixed(2)+','+a.posicao.y.toFixed(2));}
  if(Math.floor(l.posicao.y)===12)estreito=true;});
 assert.ok(estreito,'passou pelo corredor');
 rodar(c,80);const ac=c.clientes.acompanhantes();for(const a of ac){const d=lateral(a,l);assert.ok(d.dx>.5&&d.dy<.5,'voltou ao lado a lado '+JSON.stringify(d));}
});
test('3.8 atendimento: grupo parado ao lado do comprador, todos voltados ao vendedor (posição e orientação mantidas)',()=>{
 const c=mk(forca('C'));c.clientes.criar();const l=c.clientes.ocupantesRef()[0];
 Object.assign(l,{tile:{x:5,y:8},posicao:{x:5.5,y:8.5},estadoCliente:'sendo_atendido'});l.rotina.vendedorId='v1';
 const v={contratadoId:'v1',pavimento:'terreo',posicao:{x:5.5,y:7.5},tile:{x:5,y:7}};c.base.ocupantesRef().push(v);
 rodar(c,120);const p0=c.clientes.acompanhantes().map(a=>({...a.posicao}));
 for(const a of c.clientes.acompanhantes()){const n=Math.hypot(a.direcao.dx,a.direcao.dy);assert.ok((a.direcao.dx*(v.posicao.x-a.posicao.x)+a.direcao.dy*(v.posicao.y-a.posicao.y))/(n*Math.hypot(v.posicao.x-a.posicao.x,v.posicao.y-a.posicao.y))>.99,'olha para o vendedor '+JSON.stringify(a.direcao));assert.ok(Math.abs(a.posicao.y-l.posicao.y)<.35,'alinhados ao comprador');}
 rodar(c,100);c.clientes.acompanhantes().forEach((a,k)=>assert.ok(Math.hypot(a.posicao.x-p0[k].x,a.posicao.y-p0[k].y)<.05,'parados durante a negociação (e 2ª chance)'));
});
test('3.8 fila do caixa: um atrás do outro (comprador à frente; criança antes do adulto); retorna ao lado a lado depois',()=>{
 const c=mk(forca('D'));c.clientes.criar();const l=c.clientes.ocupantesRef()[0];l.estadoCliente='aguardando_caixa';c.movimento.ordenar(l.contratadoId,{x:5,y:4,pav:'terreo'});
 rodar(c,400);const ac=c.clientes.acompanhantes(),cr=ac.find(a=>a.crianca),ad=ac.find(a=>!a.crianca);
 const d=a=>Math.hypot(a.posicao.x-l.posicao.x,a.posicao.y-l.posicao.y);
 assert.ok(d(cr)<d(ad),'criança entre comprador e adulto '+d(cr).toFixed(2)+' '+d(ad).toFixed(2)+' '+JSON.stringify([l.posicao,cr.posicao,ad.posicao]));assert.ok(Math.abs(cr.posicao.x-l.posicao.x)<.35&&Math.abs(ad.posicao.x-l.posicao.x)<.35,'em fila indiana, não lado a lado');
 assert.equal(c.clientes.ocupantesRef().length,1,'uma única posição lógica');
 l.estadoCliente='saindo';rodar(c,60);assert.ok(Math.abs(cr.posicao.x-l.posicao.x)>.5||lateral(c.clientes.acompanhantes().find(a=>a.crianca),l).dx>.5,'retoma a formação');
});
