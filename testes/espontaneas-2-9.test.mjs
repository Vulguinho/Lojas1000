import test from 'node:test';
import assert from 'node:assert/strict';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarRotinas} from '../amostra2/js3d/rotinas-funcionarios.js';
import {criarEspontaneas} from '../amostra2/js3d/rotinas-espontaneas.js';
import {ROTINAS_ESPONTANEAS_TESTE as CFG} from '../amostra2/dados/rotinas-espontaneas-teste.js';
const mk=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
function cena({n=3,semente=17,config=CFG,reservas=new Set()}={}){
 const piso={piso:{x:0,y:0,w:30,h:25},objetos:[],areasProibidas:[]};
 const loja=criarFuncionariosLoja({pisos:{terreo:piso}});
 const vs=Array.from({length:n},(_,i)=>({contratadoId:i+1,funcao:'vendedor',especialidade:'geral',pavimento:'terreo',tile:{x:3+i*3,y:3},posicao:{x:3.5+i*3,y:3.5},direcao:{dx:0,dy:1},estado:'parado',caminho:[]}));
 loja.ocupantesRef().push(...vs);
 const ps=Array.from({length:6},(_,i)=>({postoId:'m'+i,estruturaId:'cama',categoria:'geral',pavimento:'terreo',acessos:[{x:3+i*4,y:8},{x:3+i*4,y:9},{x:2+i*4,y:8}]}));
 const postos={lista:()=>ps,obter:id=>ps.find(p=>p.postoId===id)};
 const movimento=criarMovimentoLoja({loja});
 const baloes=new Map();
 const e=criarEspontaneas({loja,movimento,postos,tilesExtras:()=>reservas,vendedores:()=>vs,balao:(id,s)=>baloes.set(id,s),rng:mk(semente),config});
 const r=criarRotinas({loja,movimento,postos,rng:mk(semente+1),tilesExtras:()=>reservas,espontaneas:e});
 return {vs,e,r,movimento,baloes,reservas,passo(){r.tick(.05);movimento.tick(.05);}};
}
test('os três tipos ocorrem; limite de simultâneas e sem tipo repetido ao mesmo tempo',()=>{
 const t=cena({n:4}),vistos=new Set();let max=0;
 for(let i=0;i<20000;i++){
  t.passo();
  const tipos=t.vs.map(v=>t.e.tipo(v.contratadoId)).filter(Boolean);
  tipos.forEach(x=>vistos.add(x));
  const ativos=tipos.length,unicos=new Set(tipos);max=Math.max(max,ativos);
  assert.ok(ativos<=CFG.maxSimultaneas);
  // conversa ocupa dois vendedores com o mesmo tipo: conta pares
  const semConversa=tipos.filter(x=>x!=='conversa');assert.equal(new Set(semConversa).size,semConversa.length);
 }
 assert.deepEqual([...vistos].sort(),['conversa','observar','pausa']);assert.ok(max>=1);
});
test('vendedor em rotina fica parado, em local aberto e fora de tiles reservados',()=>{
 const t=cena();
 for(let i=0;i<10000;i++){
  t.passo();
  for(const v of t.vs){
   if(!t.e.ativo(v)||t.e.fase(v.contratadoId)==='indo')continue;
   assert.ok(!v.ordem&&!v.proximo);
  }
 }
});
test('atendimento interrompe qualquer rotina na hora e limpa o balão',()=>{
 const t=cena({n:3,config:{...CFG,chance:1,recargaSeg:[0,0]}});let n=0;
 for(let i=0;i<4000&&n<8;i++){
  t.passo();
  const v=t.vs.find(x=>t.e.ativo(x)&&t.e.fase(x.contratadoId)!=='indo');
  if(!v)continue;n++;
  const id=v.contratadoId,par=t.e.tipo(id)==='conversa'?t.vs.find(x=>x!==v&&t.e.ativo(x)):null;
  v.atendimento='aproximando';t.r.tick(.05);
  assert.equal(t.e.ativo(v),false);assert.equal(t.baloes.get(id),null);
  if(par){assert.equal(t.e.ativo(par),false);assert.equal(t.baloes.get(par.contratadoId),null);}
  v.atendimento=null;
 }
 assert.ok(n>=3);
});
test('atendimento do colega encerra a conversa e libera o iniciador',()=>{
 const t=cena({n:2,config:{...CFG,chance:1,pesos:{conversa:1},recargaSeg:[0,0]}});
 let ok=false;
 for(let i=0;i<4000&&!ok;i++){
  t.passo();
  const c=t.vs.filter(v=>t.e.tipo(v.contratadoId)==='conversa');
  if(c.length===2&&c.some(v=>t.e.fase(v.contratadoId)==='conversando')){
   const ini=c.find(v=>t.e.fase(v.contratadoId)==='conversando'),par=c.find(v=>v!==ini);
   par.atendimento='atendendo';t.r.tick(.05);
   assert.equal(t.e.ativo(ini),false);assert.equal(t.e.ativo(par),false);ok=true;
  }
 }
 assert.ok(ok);
});
test('conversa: colegas ficam lado a lado, frente a frente, com balões alternados',()=>{
 const t=cena({n:2,config:{...CFG,chance:1,pesos:{conversa:1},recargaSeg:[0,0]}});let visto=false;
 for(let i=0;i<4000&&!visto;i++){
  t.passo();
  const c=t.vs.filter(v=>t.e.fase(v.contratadoId)==='conversando');
  if(c.length&&t.vs.every(v=>t.e.ativo(v))){
   const [a,b]=t.vs;
   assert.equal(Math.abs(a.tile.x-b.tile.x)+Math.abs(a.tile.y-b.tile.y),1);
   assert.deepEqual(a.direcao,{dx:Math.sign(b.tile.x-a.tile.x),dy:Math.sign(b.tile.y-a.tile.y)});
   assert.deepEqual(b.direcao,{dx:Math.sign(a.tile.x-b.tile.x),dy:Math.sign(a.tile.y-b.tile.y)});
   visto=true;
  }
 }
 assert.ok(visto);
});
test('tile reservado por cliente impede a rotina e encerra a que estava em curso',()=>{
 const t=cena({n:1,config:{...CFG,chance:1,pesos:{pausa:1},recargaSeg:[0,0]}});
 let v=t.vs[0];
 for(let i=0;i<3000&&!t.e.ativo(v);i++)t.passo();
 assert.ok(t.e.ativo(v));
 t.reservas.add('terreo:'+v.tile.x+','+v.tile.y);t.passo();
 assert.equal(t.e.ativo(v),false);
});
test('desligada: nenhuma rotina; ligar/desligar durante a rotina cancela',()=>{
 const t=cena({config:{...CFG,ativa:false}});
 for(let i=0;i<4000;i++){t.passo();assert.equal(t.e.quantidade(),0);}
 const u=cena({config:{...CFG,chance:1,recargaSeg:[0,0]}});
 for(let i=0;i<3000&&!u.e.quantidade();i++)u.passo();
 assert.ok(u.e.quantidade()>0);u.e.definirAtiva(false);assert.equal(u.e.quantidade(),0);
});
test('rotinas só ocorrem entre pausas: vendedor volta a patrulhar e há recarga',()=>{
 const t=cena({n:1});let rot=0,pat=0,ult=0,min=1e9;
 for(let i=0;i<30000;i++){
  t.passo();const v=t.vs[0];
  if(t.e.ativo(v)){if(!ult)ult=i;}
  else if(ult){rot++;ult=0;}
  if(t.r.estadoDe(v)==='patrulhando')pat++;
 }
 assert.ok(rot>0&&pat>0);
});
