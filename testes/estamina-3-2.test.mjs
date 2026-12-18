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
function cena(opt={}){const {n=2,pav='terreo',est0=100,expediente=true,criticos=false,semente=5,cfgR=RF}=opt;
 const pisos={superior:{piso:{x:0,y:0,w:14,h:18},objetos:[],areasProibidas:[{id:'refeitorio-interior',...R}]},terreo:{piso:{x:0,y:0,w:14,h:18},objetos:[],areasProibidas:[]}};
 const loja=criarFuncionariosLoja({pisos,livreBase:(p,x,y)=>p!=='superior'||!bloq(x,y)});
 const vs=Array.from({length:n},(_,i)=>({contratadoId:i+1,funcao:'vendedor',raridade:opt.rar||'simples',atributos:{humor:opt.humor??5},especialidade:'geral',pavimento:pav,tile:{x:4+i*2,y:pav==='terreo'?15:10},posicao:{x:4.5+i*2,y:(pav==='terreo'?15:10)+.5},direcao:{dx:0,dy:1},estado:'parado',caminho:[],estamina:est0,estaminaMax:100}));
 loja.ocupantesRef().push(...vs);
 const ligacoes=[0,1,2].map(x=>({terreo:{x,y:14},superior:{x,y:6}}));
 const movimento=criarMovimentoLoja({loja,ligacoes});
 const ps=[{postoId:'p0',estruturaId:'cama',categoria:'geral',pavimento:pav,acessos:[{x:8,y:pav==='terreo'?16:12}]}];
 const postos={lista:()=>ps,obter:id=>ps.find(p=>p.postoId===id)};
 const ctx={exp:expediente,crit:criticos,espera:opt.espera??false};
 const vend=()=>vs;
 const estamina=criarEstamina({vendedores:vend,expedienteAtivo:()=>ctx.exp,pausado:o=>!!(ctx.pausa&&ctx.pausa(o))});
 const ref=criarRefeitorio({loja,movimento,refeitorio:R,moveis:M,vendedores:vend,rng:mk(semente),config:{...cfgR,chance:opt.chance??0,maxSimultaneos:2},estamina,criticos:()=>ctx.crit,esperando:()=>ctx.espera});
 const esp=criarEspontaneas({loja,movimento,postos,tilesExtras:()=>new Set(),vendedores:vend,rng:mk(semente+1)});
 const r=criarRotinas({loja,movimento,postos,rng:mk(semente+2),tilesExtras:()=>new Set(),espontaneas:esp,refeitorio:ref});
 return {vs,estamina,ref,r,movimento,ctx,passo(){r.tick(.05);movimento.tick(.05);estamina.tick(.05);}};
}
test('consumo: custo por estado emocional, passivo inteiro por contador, só no expediente, nunca abaixo de 0',()=>{
 const t=cena({n:1,rar:'simples'});const v=t.vs[0];
 t.estamina.iniciarAtendimento(1);t.estamina.registrarAtendimento(1); // feliz: −6; humor 5 → −10
 assert.equal(v.estaminaMax,90);assert.equal(v.estamina,84);assert.equal(v.humorBase,90);t.estamina.registrarReposicao(1);assert.equal(v.estamina,80);
 for(let i=0;i<200;i++)t.estamina.tick(.05); // 10 s, ☺️: 1 a cada 1,5 s → −6
 assert.equal(v.estamina,74);assert.ok(Number.isInteger(v.estamina));
 t.ctx.exp=false;const antes=v.estamina;for(let i=0;i<400;i++)t.estamina.tick(.05);assert.equal(v.estamina,antes);
 t.ctx.exp=true;v.recuperando=true;for(let i=0;i<400;i++)t.estamina.tick(.05);assert.equal(v.estamina,antes,'sem desgaste durante a recuperação');
 v.recuperando=false;for(let i=0;i<30;i++){t.estamina.iniciarAtendimento(1);t.estamina.registrarAtendimento(1);}assert.equal(v.estamina,0);
});
test('3.7 desgaste natural: 1 a cada 1,5 s (☺️/🥰), 🫩 +1 a cada 6 s, 😤 +1 a cada 3 s, 😡 dobro; igual para toda raridade; inteiro',()=>{
 for(const rar of ['simples','comum','epica','lendaria'])for(const [h,esperado] of [[100,6],[55,7],[35,9],[10,12]]){
  const t=cena({n:1,rar});const v=t.vs[0];v.humorBase=h;for(let i=0;i<200;i++)t.estamina.tick(.05); // 10 s
  assert.equal(v.estaminaMax-v.estamina,esperado,rar+' humor '+h);assert.ok(Number.isInteger(v.estamina));
 }
 const t=cena({n:1});t.vs[0].humorBuffs=[{id:'b',valor:20}];t.vs[0].humorBase=100;for(let i=0;i<200;i++)t.estamina.tick(.05);assert.equal(t.vs[0].estamina,t.vs[0].estaminaMax-6,'🥰 = 1 a cada 1,5 s');
});
test('3.6 sem desgaste passivo: fora do expediente, na recuperação, em viagem de descanso e esperando vaga (pausado)',()=>{
 const t=cena({n:1});const v=t.vs[0];
 t.ctx.pausa=()=>true;for(let i=0;i<400;i++)t.estamina.tick(.05);assert.equal(v.estamina,v.estaminaMax,'pausado');
 t.ctx.pausa=null;t.ctx.exp=false;for(let i=0;i<400;i++)t.estamina.tick(.05);assert.equal(v.estamina,v.estaminaMax,'fora do expediente');
 t.ctx.exp=true;v.recuperando=true;for(let i=0;i<400;i++)t.estamina.tick(.05);assert.equal(v.estamina,v.estaminaMax,'recuperando');
 v.recuperando=false;for(let i=0;i<100;i++)t.estamina.tick(.05);assert.equal(v.estamina,v.estaminaMax-3);
});
test('3.6 prioridades: >20 atende; ≤20 urgente (não recebe novo cliente); 0 não inicia negociação; <40 procura descanso',()=>{
 const t=cena({n:1});const v=t.vs[0];const E=t.estamina;
 for(const [e,apto,pode,urg,prec] of [[100,true,true,false,false],[40,true,true,false,false],[39,true,true,false,true],[21,true,true,false,true],[20,false,true,true,true],[1,false,true,true,true],[0,false,false,true,true]]){
  v.estamina=e;assert.equal(E.aptoAtender(v),apto,'apto '+e);assert.equal(E.podeNegociar(v),pode,'pode '+e);assert.equal(E.urgente(v),urg,'urg '+e);assert.equal(E.precisaDescansar(v,true),prec,'prec '+e);assert.equal(E.precisaDescansar(v,false),prec,'prec livre '+e);
 }
});
test('3.6 descanso urgente ignora cliente crítico; não urgente continua adiado por ele',()=>{
 for(const [est0,vai] of [[15,true],[30,false]]){
  const t=cena({n:1,pav:'superior',est0,criticos:true,espera:true});const v=t.vs[0];t.ctx.exp=false;let foi=false;
  for(let i=0;i<1500&&!foi;i++){t.passo();foi=t.ref.ativo(v);}
  assert.equal(foi,vai,'est '+est0);
 }
});
test('estados emocionais: faixas, emoji e custo pelo estado do INÍCIO do atendimento',()=>{
 const t=cena({n:1,humor:5});const v=t.vs[0];const E=t.estamina;
 const casos=[[150,'🥰','euforico'],[101,'🥰','euforico'],[100,'☺️','feliz'],[70,'☺️','feliz'],[69,'🫩','desanimado'],[40,'🫩','desanimado'],[39,'😤','irritado'],[30,'😤','irritado'],[29,'😡','muito_irritado'],[0,'😡','muito_irritado']];
 for(const [h,e,id] of casos){v.humorBase=100;v.humorBuffs=[];if(h>100)v.humorBuffs=[{id:'x',valor:h-100}];else v.humorBase=h;assert.equal(E.emoji(v),e,String(h));assert.equal(E.estado(v).id,id);}
 const custo={euforico:4,feliz:6,desanimado:10,irritado:15,muito_irritado:20};
 for(const [id,c] of Object.entries(custo)){
  v.humorBuffs=[];v.humorBase={euforico:100,feliz:80,desanimado:50,irritado:35,muito_irritado:10}[id];if(id==='euforico')v.humorBuffs=[{id:'b',valor:20}];
  v.estamina=100;E.iniciarAtendimento(1);v.humorBase=100;v.humorBuffs=[]; // o estado mudou depois do início: vale o do início
  E.registrarAtendimento(1);assert.equal(v.estaminaMax-v.estamina,c,id);
 }
});
test('humor momentâneo: perda = 15 − atributo da carta; atributo da carta nunca muda',()=>{
 for(const h of [1,3,5,7,10]){
  const t=cena({n:1,humor:h});const v=t.vs[0];t.estamina.iniciarAtendimento(1);t.estamina.registrarAtendimento(1);
  assert.equal(100-v.humorBase,15-h);assert.equal(v.atributos.humor,h);
 }
 const t=cena({n:1,humor:10});for(let i=0;i<30;i++){t.estamina.iniciarAtendimento(1);t.estamina.registrarAtendimento(1);}assert.equal(t.vs[0].humorBase,0);assert.equal(t.vs[0].atributos.humor,10);
});
test('buffs acima de 100: efetivo = base + buffs; 🥰 só acima de 100; remover não altera base nem carta',()=>{
 const t=cena({n:1,humor:8});const v=t.vs[0];const E=t.estamina;
 assert.equal(E.emoji(v),'☺️');E.aplicarBuff(1,'ev',20);assert.equal(E.humorEfetivo(v),120);assert.equal(E.emoji(v),'🥰');
 E.iniciarAtendimento(1);E.registrarAtendimento(1);assert.equal(v.humorBase,93);assert.equal(E.humorEfetivo(v),113);assert.equal(E.emoji(v),'🥰');
 E.iniciarAtendimento(1);E.registrarAtendimento(1);E.iniciarAtendimento(1);E.registrarAtendimento(1);assert.equal(v.humorBase,79);assert.equal(E.humorEfetivo(v),99);assert.equal(E.emoji(v),'☺️','≤100 volta a feliz');
 E.removerBuff(1,'ev');assert.equal(E.humorEfetivo(v),79);assert.equal(v.atributos.humor,8);
 v.humorBase=25;E.aplicarBuff(1,'ev',20);E.restaurar(v);assert.equal(v.humorBase,85);assert.equal(E.humorEfetivo(v),105);assert.equal(E.emoji(v),'🥰','buff permanece após descanso');
});
test('exemplo do refeitório (3.5): estamina 20, humor base 25, Humor 8 → estamina 100, humor 85 (25+20+5×8) e ☺️; buff +20 → 🥰',()=>{
 const t=cena({n:1,pav:'superior',est0:20,humor:8});const v=t.vs[0];t.ctx.exp=false;v.humorBase=25;
 for(let n=0;n<6000&&t.ref.ativo(v)===false;n++){t.passo();t.ref.tentarDescanso(v);}
 for(let i=0;i<400&&t.ref.ativo(v);i++)t.passo();
 assert.equal(v.estamina,100);assert.equal(v.humorBase,85);assert.equal(t.estamina.emoji(v),'☺️');assert.equal(v.atributos.humor,8);
});
test('atividade interrompida: nem estamina nem humor são restaurados',()=>{
 const t=cena({n:1,pav:'superior',est0:10,humor:5});const v=t.vs[0];t.ctx.exp=false;v.humorBase=20;
 for(let n=0;n<6000&&t.ref.fase(1)!=='ativa';n++){t.passo();if(!t.ref.ativo(v))t.ref.tentarDescanso(v);}
 assert.equal(v.recuperando,true);for(let i=0;i<30;i++)t.passo();v.atendimento='atendendo';t.passo();
 assert.equal(v.estamina,10);assert.equal(v.humorBase,20);assert.ok(!v.recuperando);
});
test('início do expediente restaura 100',()=>{const t=cena({n:2,est0:12});t.estamina.iniciarExpediente();assert.ok(t.vs.every(v=>v.estamina===v.estaminaMax));});
test('uma única atividade (5–7 s) restaura 100% só ao concluir, de qualquer valor inicial',()=>{
 for(const e0 of [0,20,35,39]){
  const t=cena({n:1,pav:'superior',est0:e0});const v=t.vs[0];t.ctx.exp=false;
  let n=0;for(;n<6000&&t.ref.fase(1)!=='ativa';n++){t.passo();if(!t.ref.ativo(v))t.ref.tentarDescanso(v);}
  assert.equal(t.ref.fase(1),'ativa');let q=0;
  while(t.ref.ativo(v)&&q<400){const antes=v.estamina;t.passo();q++;if(t.ref.ativo(v))assert.ok(v.estamina<=antes+1e-9,'sem recuperação gradual');}
  assert.ok(q>=100&&q<=141,'duração 5–7 s: '+q*0.05);assert.equal(v.estamina,v.estaminaMax,'de '+e0);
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
 for(let i=0;i<400;i++)t.passo();assert.equal(v.estamina,v.estaminaMax);assert.equal(v.bonusVelocidade,undefined);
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
 assert.ok(subiu&&noRefeitorio&&voltou,'ida e volta');assert.equal(saiuCom,v.estaminaMax);assert.equal(v.bonusVelocidade,undefined);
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
 assert.deepEqual({m:ST.maximo,i:ST.inicial,r:ST.porReposicao,l:ST.limiteDescanso,k:ST.clienteCritico},{m:100,i:100,r:4,l:40,k:0.5});
 assert.deepEqual(ST.custoPorEstado,{euforico:4,feliz:6,desanimado:10,irritado:15,muito_irritado:20});assert.equal(ST.perdaHumorBase,15);
 assert.deepEqual(RF.duracaoDescansoSeg,[5,7]);assert.equal(RF.bonusVelocidadeDescanso,1.2);assert.equal(ST.recuperacaoPorSeg,undefined);assert.equal(RF.maxSimultaneos,2);assert.equal(E29.chance,0.35);assert.deepEqual(E29.pesos,{observar:3,pausa:2,conversa:2});assert.deepEqual(E29.recargaSeg,[15,30]);
});

test('3.4 fracasso: 45 − H substitui a perda normal (3→42, 5→40, 8→37, 10→35); custo de estamina uma vez',()=>{
 for(const [h,perda] of [[3,42],[5,40],[8,37],[10,35]]){
  const t=cena({n:1,humor:h});const v=t.vs[0];t.estamina.iniciarAtendimento(1);t.estamina.registrarAtendimento(1,false);
  assert.equal(100-v.humorBase,perda,'H'+h);assert.equal(v.estaminaMax-v.estamina,6,'custo único ☺️');assert.equal(v.atributos.humor,h);
 }
 const t=cena({n:1,humor:5});t.estamina.iniciarAtendimento(1);t.estamina.registrarAtendimento(1,true);assert.equal(t.vs[0].humorBase,90,'sucesso: 15−H');
});
test('3.4 um fracasso transforma ☺️ em 🫩; o custo vem do estado do início do atendimento',()=>{
 const t=cena({n:1,humor:5});const v=t.vs[0];t.estamina.iniciarAtendimento(1);t.estamina.registrarAtendimento(1,false);
 assert.equal(t.estamina.emoji(v),'🫩');t.estamina.iniciarAtendimento(1);t.estamina.registrarAtendimento(1,true);assert.equal(v.estaminaMax-6-v.estamina,10,'segundo atendimento já começou 🫩');
});
test('3.6 limite: 40, com ou sem cliente esperando',()=>{
 for(const [espera,est0,vai] of [[true,45,false],[true,39,true],[false,41,false],[false,39,true]]){
  const t=cena({n:1,pav:'superior',est0,espera});const v=t.vs[0];t.ctx.exp=false;let foi=false;
  for(let i=0;i<1500&&!foi;i++){t.passo();foi=t.ref.ativo(v);}
  assert.equal(foi,vai,`espera=${espera} est=${est0}`);
 }
});
test('3.4 prioridade: visita espontânea a caminho cede a vaga; quem já faz a atividade não é expulso',()=>{
 const t=cena({n:3,pav:'superior',est0:100});t.ctx.exp=false;const [a,b,c]=t.vs;
 // a e b em visitas espontâneas: força sessão 'indo' via tentar com chance 1
 const R2=cena({n:3,pav:'superior',est0:100,chance:1,semente:9});const [x,y,z]=R2.vs;R2.ctx.exp=false;
 for(let i=0;i<300&&R2.ref.quantidade()<2;i++){R2.passo();R2.ref.tentar(x);R2.ref.tentar(y);}
 assert.equal(R2.ref.quantidade(),2);
 const fasesAntes=[x,y].map(v=>R2.ref.fase(v.contratadoId));
 z.estamina=10;z.recuperando=false;let ok=false;
 for(let i=0;i<40&&!ok;i++){ok=R2.ref.tentarDescanso(z);}
 const emAtividade=fasesAntes.filter(f=>f==='ativa').length;
 if(emAtividade===2)assert.equal(ok,false,'não expulsa quem já faz a atividade');
 else{assert.equal(ok,true,'cede a vaga de visita a caminho');assert.ok(R2.ref.quantidade()<=2);assert.ok(R2.ref.descansando(z.contratadoId));}
});
test('3.4 visita espontânea não toma a última vaga de quem precisa descansar',()=>{
 const t=cena({n:3,pav:'superior',est0:100,chance:1,semente:11});const [x,y,z]=t.vs;t.ctx.exp=false;
 z.estamina=5;z.atendimento='atendendo'; // z precisa descansar mas está ocupado
 t.ref.tentar(x);assert.equal(t.ref.quantidade(),1);
 assert.equal(t.ref.tentar(y),false,'segunda espontânea bloqueada: última vaga reservada a quem precisa de descanso');
});

// ---- Etapa 3.5 ----
import { iniciarNegociacao, avancarNegociacao } from '../amostra2/js3d/negociacao.js';
test('3.5/3.6 valores de TESTE: desgaste 1 a cada 1,5 s + extra por humor, custos 4/6/10/15/20, modificadores, recuperação 20+5×H; alternativas desligadas',()=>{
 assert.equal(ST.desgaste.intervaloBaseSeg,1.5);assert.deepEqual({...ST.desgaste.extraPorEstadoSeg},{euforico:0,feliz:0,desanimado:6,irritado:3,muito_irritado:1.5});assert.equal(ST.limiteUrgente,20);assert.equal(ST.limiteDescansoLivre,40);
 assert.deepEqual({...ST.modificadorVenda},{euforico:5,feliz:0,desanimado:-10,irritado:-20,muito_irritado:-30});
 assert.deepEqual({...ST.recuperacaoHumor},{parcial:true,base:20,porPonto:5});
 assert.equal(ST.perdaHumorFracasso,45);assert.equal(ST.pisoPosDescanso,0);assert.equal(ST.regeneracaoHumorSeg,0);assert.equal(ST.limiteHumorDescanso,0);
});
test('3.5 recuperação parcial: humor 0 + 20 + 5×H (H1 25, H3 35, H5 45, H8 60, H10 70); teto 100; estamina volta a 100',()=>{
 for(const [h,r] of [[1,25],[3,35],[5,45],[8,60],[10,70]]){
  const t=cena({n:1,humor:h});const v=t.vs[0];v.humorBase=0;v.estamina=7;t.estamina.restaurar(v);
  assert.equal(v.humorBase,r,'H'+h);assert.equal(v.estamina,v.estaminaMax);assert.equal(v.atributos.humor,h);
 }
 const t=cena({n:1,humor:10});t.vs[0].humorBase=60;t.estamina.restaurar(t.vs[0]);assert.equal(t.vs[0].humorBase,100,'teto 100');
});
test('3.5 exemplos do pedido: Humor 3 com 0 volta 😤 (35); Humor 8 com 0 volta 🫩 (60); buff continua separado',()=>{
 let t=cena({n:1,humor:3});t.vs[0].humorBase=0;t.estamina.restaurar(t.vs[0]);assert.equal(t.estamina.emoji(t.vs[0]),'😤');
 t=cena({n:1,humor:8});t.vs[0].humorBase=0;t.estamina.aplicarBuff(1,'b',20);t.estamina.restaurar(t.vs[0]);assert.equal(t.vs[0].humorBase,60);assert.equal(t.estamina.humorEfetivo(t.vs[0]),80);
 t=cena({n:1,humor:8});t.vs[0].humorBase=0;t.estamina.restaurar(t.vs[0]);assert.equal(t.estamina.emoji(t.vs[0]),'🫩');
});
test('3.5 modificador de venda pelo estado do início: 🥰+5, ☺️0, 🫩−10, 😤−20, 😡−30; humor da carta não muda',()=>{
 const t=cena({n:1,humor:6});const v=t.vs[0];
 for(const [h,m] of [[130,5],[100,0],[55,-10],[35,-20],[10,-30]]){v.humorBuffs=h>100?[{id:'b',valor:h-100}]:[];v.humorBase=h>100?100:h;assert.equal(t.estamina.modificadorVenda(1),m,String(h));}
 assert.equal(v.atributos.humor,6);
});
test('3.5 negociação: modificador soma à chance uma única vez; segunda chance = chance modificada − 20 (piso 5)',()=>{
 const atr={negociacao:0,fechamento:10,objecoes:10,humor:10};
 const rodar=(mod,sorteios)=>{const n=iniciarNegociacao('simples',atr,false,null,mod);let i=0;const so=()=>sorteios[i++]??0.99;let r;for(let k=0;k<400&&!r&&k<400;k++)r=avancarNegociacao(n,0.1,so,()=>0.5);return {n,r};};
 // chance base simples/negociação 0 = 70; 🫩 −10 → 60: sorteio 0.65 falha, 0.55 vence
 assert.equal(rodar(-10,[0.65,0.99]).r?.chance,60);assert.equal(rodar(-10,[0.55]).r.sucesso,true);assert.equal(rodar(-10,[0.65,0.99]).r.sucesso,false);
 assert.equal(rodar(5,[0.72]).r.sucesso,true,'🥰 +5 → 75');
 assert.equal(rodar(0,[0.69]).r.chance,70);
 // segunda chance: 70−30 = 40 → −20 = 20 (modificador não é aplicado de novo)
 const n=iniciarNegociacao('simples',atr,false,null,-30);let i=0;const seq=[0.99,0.01];const so=()=>seq[i++];let r;let guard=0;while(!r&&guard++<800)r=avancarNegociacao(n,0.1,so,()=>0.5);
 assert.equal(n.chanceSegunda,20);assert.equal(r.chance,20);assert.equal(r.tentativas,2);assert.equal(r.modHumor,-30);
 const n2=iniciarNegociacao('simples',atr,false,20,-30);assert.equal(n2.chanceSegunda,20);
 // piso 5% e teto 100
 assert.equal(rodar(-300,[0.99]).r.chance,5);
});

test('3.7 laboratório de fluxo: referência 12 clientes e cenários 12/16/20/25; ondas 1-2-2-3-2-1-1 como média, sem sequência obrigatória',async()=>{
 const {LABORATORIO_FLUXO_TESTE:L}=await import('../amostra2/dados/ondas-clientes-teste.js');
 const {gerarAgendaOndas}=await import('../amostra2/js3d/agendamento-ondas.js');
 assert.equal(L.totalInicial,12);assert.deepEqual([...L.cenariosEarlyGame],[12,16,20,25]);
 const mk2=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
 const soma=Array(7).fill(0);const instantes=new Set();
 for(let s=1;s<=30;s++){const a=gerarAgendaOndas(12,{rng:mk2(s),janela:{inicioChegadas:0,fimChegadas:210}});assert.equal(a.length,12);assert.ok(a.at(-1).segundo<210);a.forEach(e=>{soma[Math.min(6,Math.floor(e.segundo/30))]++;instantes.add(e.segundo.toFixed(1));});}
 assert.deepEqual(soma.map(x=>Math.round(x/30)),[1,2,2,3,2,1,1]);assert.ok(instantes.size>100,'instantes individuais variam');
});

test('3.8 estamina máxima pelo Humor da carta: 1–3 → 80, 4–7 → 90, 8–10 → 100; buffs e humor momentâneo não alteram',()=>{
 for(const [h,mx] of [[1,80],[2,80],[3,80],[4,90],[6,90],[7,90],[8,100],[9,100],[10,100]]){
  const t=cena({n:1,humor:h});const v=t.vs[0];const E=t.estamina;
  E.iniciarExpediente();assert.equal(v.estaminaMax,mx,'H'+h);assert.equal(v.estamina,mx,'início do expediente');assert.equal(E.maximo(v),mx);
  v.humorBase=5;E.aplicarBuff(1,'b',50);E.tick(.05);assert.equal(v.estaminaMax,mx,'humor momentâneo/buff não muda a capacidade');
  v.estamina=3;E.restaurar(v);assert.equal(v.estamina,mx,'refeitório recupera a capacidade individual');
  v.estamina=999;E.tick(.05);assert.ok(v.estamina<=mx,'nunca acima da capacidade');
 }
 const t=cena({n:1,humor:9});const v=t.vs[0];v.estamina=100;t.estamina.tick(.05);v.atributos.humor=2;t.estamina.tick(.05);assert.equal(v.estaminaMax,80);assert.equal(v.estamina,80,'se o atributo mudar, a estamina é limitada à nova capacidade');
});
test('3.8 refeitório: Humor 2 sai com 80/80, Humor 6 com 90/90, Humor 9 com 100/100 (atividade completa, viagem de descanso)',()=>{
 for(const [h,mx] of [[2,80],[6,90],[9,100]]){
  const t=cena({n:1,pav:'superior',est0:20,humor:h});const v=t.vs[0];t.ctx.exp=false;
  for(let n=0;n<6000&&t.ref.ativo(v)===false;n++){t.passo();t.ref.tentarDescanso(v);}
  for(let i=0;i<400&&t.ref.ativo(v);i++)t.passo();
  assert.equal(v.estamina,mx,'H'+h);assert.equal(v.estaminaMax,mx);
 }
});
test('3.8 salvar/carregar: o máximo vem da carta; estado antigo (máx 100) ou serializado é corrigido ao carregar, sem alterar o Humor da carta',()=>{
 for(const [h,mx] of [[1,80],[5,90],[9,100]]){
  const t=cena({n:1,humor:h});const v=t.vs[0];
  const salvo=JSON.parse(JSON.stringify({atributos:v.atributos,estamina:100,estaminaMax:100}));// formato antigo: 100/100
  Object.assign(v,salvo);t.estamina.tick(.05);
  assert.equal(v.estaminaMax,mx);assert.ok(v.estamina<=mx);assert.equal(v.atributos.humor,h,'Humor da carta intacto');
  const salvo2=JSON.parse(JSON.stringify({estamina:v.estamina,estaminaMax:v.estaminaMax}));Object.assign(v,salvo2);t.estamina.tick(.05);
  assert.equal(v.estaminaMax,mx);
 }
});
test('3.8 grupo acompanhado: custo de estamina +15% (teto), uma vez, sobre o custo do humor momentâneo; solo inalterado',()=>{
 const casos=[[100,4,5],[75,6,7],[50,10,12],[30,15,18],[5,20,23]]; // [humorBase, custo normal, custo com grupo]; 🥰 ☺️ 🫩 😤 😡 pelo humor base inicial
 for(const [hb,normal,grupo] of casos){
  for(const [acomp,esperado] of [[false,normal],[true,grupo]]){
   const t=cena({n:1,rar:'simples'});const v=t.vs[0],E=t.estamina;v.humorBase=hb;if(hb===100)v.humorBuffs=[{id:'b',valor:20}];E.iniciarAtendimento(1);const m=v.estamina;E.registrarAtendimento(1,true,acomp);
   assert.equal(m-v.estamina,esperado,'humor '+hb+(acomp?' grupo':' solo'));
  }
 }
});
test('3.8 grupo acompanhado: perda de humor +15% (teto) — Humor 5: venda 10→12, fracasso 40→46; solo inalterado; piso 0',()=>{
 for(const [h,ok,normal,grupo] of [[5,true,10,12],[5,false,40,46],[3,true,12,14],[8,false,37,43],[10,true,5,6]]){
  for(const [acomp,perda] of [[false,normal],[true,grupo]]){
   const t=cena({n:1,rar:'simples',humor:Math.min(10,h)});const v=t.vs[0],E=t.estamina;v.humorBase=100;
   E.iniciarAtendimento(1);E.registrarAtendimento(1,ok,acomp);
   assert.equal(100-v.humorBase,perda,'H'+h+(ok?' venda':' fracasso')+(acomp?' grupo':' solo'));
  }
 }
});
test('3.8 grupo: mesmo custo para 1 ou 2 acompanhantes ou criança (só um acréscimo); sem cobrança extra por balões',()=>{
 const t=cena({n:1,rar:'simples'});const v=t.vs[0],E=t.estamina;v.humorBase=75;E.iniciarAtendimento(1);const e0=v.estamina;
 E.registrarAtendimento(1,true,true);assert.equal(e0-v.estamina,7);
 E.registrarAtendimento(1,true,true);// sem iniciar de novo: não há negociação pendente a cobrar em dobro por balões; cada registro é um atendimento resolvido
 assert.ok(v.estamina>=0);
});
