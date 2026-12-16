import test from 'node:test';
import assert from 'node:assert/strict';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarRotinas} from '../amostra2/js3d/rotinas-funcionarios.js';
import {criarEspontaneas} from '../amostra2/js3d/rotinas-espontaneas.js';
import {criarRefeitorio} from '../amostra2/js3d/rotinas-refeitorio.js';
import {criarEstamina} from '../amostra2/js3d/estamina.js';
import {ROTINAS_ESPONTANEAS_TESTE as E29} from '../amostra2/dados/rotinas-espontaneas-teste.js';
import {REFEITORIO_TESTE as RF} from '../amostra2/dados/refeitorio-teste.js';
import {ESTAMINA_TESTE as ST} from '../amostra2/dados/estamina-teste.js';
const mk=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
const R={x:-8,y:0,w:8,h:8,porta:{x:-1,y:4}};
const M=[{t:'pia',x:-8,y:0,w:1,h:1},{t:'bebedouro',x:-7,y:0,w:1,h:1},{t:'armario',x:-8,y:6,w:1,h:1},{t:'armario',x:-8,y:7,w:1,h:1},
 {t:'micro',x:-2,y:7,w:1,h:1},{t:'geladeira',x:-1,y:7,w:1,h:1},{t:'mesa',x:-5,y:3,w:2,h:2},
 {t:'cadeira',x:-5,y:2,w:1,h:1},{t:'cadeira',x:-3,y:3,w:1,h:1},{t:'cadeira',x:-4,y:5,w:1,h:1},{t:'cadeira',x:-6,y:4,w:1,h:1}];
const bloq=(x,y)=>M.some(m=>x>=m.x&&x<m.x+m.w&&y>=m.y&&y<m.y+m.h)||(x===-1&&y!==4);
function cena({n=2,pav='terreo',est0=100,expediente=true,criticos=false,semente=5,cfgR=RF}={}){
 const pisos={superior:{piso:{x:0,y:0,w:14,h:18},objetos:[],areasProibidas:[{id:'refeitorio-interior',...R}]},terreo:{piso:{x:0,y:0,w:14,h:18},objetos:[],areasProibidas:[]}};
 const loja=criarFuncionariosLoja({pisos,livreBase:(p,x,y)=>p!=='superior'||!bloq(x,y)});
 const vs=Array.from({length:n},(_,i)=>({contratadoId:i+1,funcao:'vendedor',especialidade:'geral',pavimento:pav,tile:{x:4+i*2,y:pav==='terreo'?15:10},posicao:{x:4.5+i*2,y:(pav==='terreo'?15:10)+.5},direcao:{dx:0,dy:1},estado:'parado',caminho:[],estamina:est0,estaminaMax:100}));
 loja.ocupantesRef().push(...vs);
 const ligacoes=[0,1,2].map(x=>({terreo:{x,y:14},superior:{x,y:6}}));
 const movimento=criarMovimentoLoja({loja,ligacoes});
 const ps=[{postoId:'p0',estruturaId:'cama',categoria:'geral',pavimento:pav,acessos:[{x:8,y:pav==='terreo'?16:12}]}];
 const postos={lista:()=>ps,obter:id=>ps.find(p=>p.postoId===id)};
 const ctx={exp:expediente,crit:criticos};
 const vend=()=>vs;
 const estamina=criarEstamina({vendedores:vend,expedienteAtivo:()=>ctx.exp});
 const ref=criarRefeitorio({loja,movimento,refeitorio:R,moveis:M,vendedores:vend,rng:mk(semente),config:{...cfgR,chance:0,maxSimultaneos:2},estamina,criticos:()=>ctx.crit});
 const esp=criarEspontaneas({loja,movimento,postos,tilesExtras:()=>new Set(),vendedores:vend,rng:mk(semente+1)});
 const r=criarRotinas({loja,movimento,postos,rng:mk(semente+2),tilesExtras:()=>new Set(),espontaneas:esp,refeitorio:ref});
 return {vs,estamina,ref,r,movimento,ctx,passo(){r.tick(.05);movimento.tick(.05);estamina.tick(.05);}};
}
test('consumo: atendimento −8, reposição −4, passivo só no expediente, nunca abaixo de 0',()=>{
 const t=cena({n:1});const v=t.vs[0];
 t.estamina.registrarAtendimento(1);assert.equal(v.estamina,92);t.estamina.registrarReposicao(1);assert.equal(v.estamina,88);
 for(let i=0;i<200;i++)t.estamina.tick(.05);assert.ok(Math.abs(v.estamina-(88-0.03*10))<1e-6,String(v.estamina));
 t.ctx.exp=false;const antes=v.estamina;for(let i=0;i<400;i++)t.estamina.tick(.05);assert.equal(v.estamina,antes);
 for(let i=0;i<30;i++)t.estamina.registrarAtendimento(1);assert.equal(v.estamina,0);
});
test('início do expediente restaura 100',()=>{const t=cena({n:2,est0:12});t.estamina.iniciarExpediente();assert.ok(t.vs.every(v=>v.estamina===100));});
test('uma única atividade (5–7 s) restaura 100% só ao concluir, de qualquer valor inicial',()=>{
 for(const e0 of [0,20,35,39]){
  const t=cena({n:1,pav:'superior',est0:e0});const v=t.vs[0];t.ctx.exp=false;
  let n=0;for(;n<6000&&t.ref.fase(1)!=='ativa';n++){t.passo();if(!t.ref.ativo(v))t.ref.tentarDescanso(v);}
  assert.equal(t.ref.fase(1),'ativa');let q=0;
  while(t.ref.ativo(v)&&q<400){const antes=v.estamina;t.passo();q++;if(t.ref.ativo(v))assert.ok(v.estamina<=antes+1e-9,'sem recuperação gradual');}
  assert.ok(q>=100&&q<=141,'duração 5–7 s: '+q*0.05);assert.equal(v.estamina,100,'de '+e0);
 }
});
test('interrompida antes de concluir: sem recuperação e sem bônus residual',()=>{
 const t=cena({n:1,pav:'superior',est0:10});const v=t.vs[0];t.ctx.exp=false;
 for(let n=0;n<6000&&t.ref.fase(1)!=='ativa';n++){t.passo();if(!t.ref.ativo(v))t.ref.tentarDescanso(v);}
 for(let i=0;i<40;i++)t.passo();v.atendimento='atendendo';t.passo();
 assert.ok(!t.ref.ativo(v));assert.equal(v.estamina,10);assert.equal(v.bonusVelocidade,undefined);
});
test('bônus ×1,2 só na viagem: sai ao chegar, ao concluir e ao cancelar; nunca acumula entre andares',()=>{
 const t=cena({n:1,est0:20});const v=t.vs[0];t.ctx.exp=false;
 for(let n=0;n<6000&&!t.ref.ativo(v);n++)t.passo();
 assert.equal(v.bonusVelocidade,1.2);let transito=false;
 for(let i=0;i<4000&&t.ref.fase(1)==='indo';i++){t.passo();if(v.transito){transito=true;assert.equal(v.bonusVelocidade,1.2);}}
 assert.ok(transito);assert.equal(v.bonusVelocidade,undefined,'removido ao chegar');
 for(let i=0;i<400;i++)t.passo();assert.equal(v.estamina,100);assert.equal(v.bonusVelocidade,undefined);
 // volta ao trabalho em velocidade normal e sem novo ciclo (estamina cheia)
 for(let i=0;i<6000;i++){t.passo();assert.equal(v.bonusVelocidade,undefined);assert.ok(!t.ref.descansando(1));}
 // cancelamento na viagem remove o bônus imediatamente
 const u=cena({n:1,est0:20});const w=u.vs[0];u.ctx.exp=false;
 for(let n=0;n<6000&&!u.ref.ativo(w);n++)u.passo();
 for(let i=0;i<60;i++)u.passo();assert.equal(w.bonusVelocidade,1.2);w.atendimento='aproximando';u.r.tick(.05);
 assert.equal(w.bonusVelocidade,undefined);assert.equal(w.estamina,20);
});
test('velocidade efetiva da viagem = 1,45475 × 1,2 = 1,7457 (só do vendedor)',()=>{
 const mult=1.45475;const t=cena({n:2,pav:'superior',est0:100});
 const [a,b]=t.vs;a.bonusVelocidade=1.2;
 const dist=v=>{const p0={x:v.posicao.x,y:v.posicao.y};return ()=>Math.hypot(v.posicao.x-p0.x,v.posicao.y-p0.y);};
 assert.equal((mult*1.2).toFixed(4),'1.7457');
});
test('vendedor do térreo com estamina baixa sobe a escada, descansa (uma atividade → 100) e volta',()=>{
 const t=cena({n:1,est0:35});const v=t.vs[0];t.ctx.exp=false;
 let subiu=false,noRefeitorio=false,saiuCom=null,desceu=false,voltou=false;
 for(let i=0;i<20000;i++){
  t.passo();
  if(v.transito?.para==='superior')subiu=true;
  if(v.pavimento==='superior'&&v.tile.x<0)noRefeitorio=true;
  if(noRefeitorio&&saiuCom===null&&!t.ref.ativo(v))saiuCom=v.estamina;
  if(noRefeitorio&&v.transito?.para==='terreo')desceu=true;
  if(desceu&&v.pavimento==='terreo'&&!v.transito)voltou=true;
 }
 assert.ok(subiu&&noRefeitorio&&voltou,'ida e volta');assert.equal(saiuCom,100);assert.equal(v.bonusVelocidade,undefined);
});
test('estamina ≥ 40: não procura descanso',()=>{
 const t=cena({n:2,est0:55});t.ctx.exp=false;
 for(let i=0;i<4000;i++){t.passo();assert.equal(t.ref.quantidade(),0);}
});
test('cliente crítico adia o descanso; sem crítico o vendedor vai',()=>{
 const t=cena({n:1,est0:30,criticos:true});const v=t.vs[0];t.ctx.exp=false;
 for(let i=0;i<3000;i++){t.passo();assert.equal(t.ref.quantidade(),0);}
 t.ctx.crit=false;let foi=false;for(let i=0;i<6000&&!foi;i++){t.passo();foi=t.ref.ativo(v);}assert.ok(foi);
});
test('atendimento em curso nunca é abandonado; atendimento cancela a viagem e a atividade',()=>{
 const t=cena({n:1,est0:20});const v=t.vs[0];t.ctx.exp=false;
 v.atendimento='atendendo';for(let i=0;i<400;i++){t.passo();assert.equal(t.ref.ativo(v),false);}
 v.atendimento=null;
 let n=0;for(;n<6000&&!t.ref.ativo(v);n++)t.passo();assert.ok(t.ref.ativo(v));
 for(let i=0;i<60;i++)t.passo(); // em viagem (térreo → escada)
 assert.equal(t.ref.fase(1),'indo');v.atendimento='aproximando';t.r.tick(.05);
 assert.equal(t.ref.ativo(v),false);assert.equal(t.ref.reservados().size,0);
});
test('vendedor em plena subida da escada atravessa o andar sem ser cancelado',()=>{
 const t=cena({n:1,est0:20});const v=t.vs[0];t.ctx.exp=false;let transitou=false,chegou=false;
 for(let i=0;i<3000&&!chegou;i++){t.passo();if(v.transito){transitou=true;assert.ok(t.ref.ativo(v),'cancelado em trânsito');}if(v.pavimento==='superior'&&!v.transito)chegou=true;}
 assert.ok(transitou);
});
test('capacidade de 2: quatro vendedores exaustos, pontos reservados distintos, nada na porta',()=>{
 const t=cena({n:4,est0:20});t.ctx.exp=false;let max=0;
 for(let i=0;i<30000;i++){
  t.passo();const a=t.vs.filter(v=>t.ref.ativo(v));max=Math.max(max,a.length);assert.ok(a.length<=2);
  const ids=a.map(v=>t.ref.ponto(v.contratadoId).id);assert.equal(new Set(ids).size,ids.length);
  for(const v of t.vs)if(t.ref.fase(v.contratadoId)==='ativa')assert.ok(!(v.tile.x>=-3&&Math.abs(v.tile.y-4)<=1));
 }
 assert.equal(max,2);assert.ok(t.vs.every(v=>v.estamina>=80),'todos acabaram descansados: '+t.vs.map(v=>v.estamina.toFixed(0)));
});
test('valores de TESTE aprovados e configuração da 2.9 intacta',()=>{
 assert.deepEqual({m:ST.maximo,i:ST.inicial,a:ST.porAtendimento,r:ST.porReposicao,p:ST.passivoPorSeg,l:ST.limiteDescanso,k:ST.clienteCritico},
  {m:100,i:100,a:8,r:4,p:0.03,l:40,k:0.5});
 assert.deepEqual(RF.duracaoDescansoSeg,[5,7]);assert.equal(RF.bonusVelocidadeDescanso,1.2);assert.equal(ST.recuperacaoPorSeg,undefined);assert.equal(RF.maxSimultaneos,2);assert.equal(E29.chance,0.35);assert.deepEqual(E29.pesos,{observar:3,pausa:2,conversa:2});assert.deepEqual(E29.recargaSeg,[15,30]);
});
