import test from 'node:test';
import assert from 'node:assert/strict';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarRotinas} from '../amostra2/js3d/rotinas-funcionarios.js';
import {criarEspontaneas} from '../amostra2/js3d/rotinas-espontaneas.js';
import {criarRefeitorio} from '../amostra2/js3d/rotinas-refeitorio.js';
import {ROTINAS_ESPONTANEAS_TESTE as E29} from '../amostra2/dados/rotinas-espontaneas-teste.js';
import {REFEITORIO_TESTE as CFG} from '../amostra2/dados/refeitorio-teste.js';
const mk=s=>()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};
const R={x:-8,y:0,w:8,h:8,porta:{x:-1,y:4}};
const M=[{t:'pia',x:-8,y:0,w:1,h:1},{t:'bebedouro',x:-7,y:0,w:1,h:1},{t:'armario',x:-8,y:6,w:1,h:1},{t:'armario',x:-8,y:7,w:1,h:1},
 {t:'micro',x:-2,y:7,w:1,h:1},{t:'geladeira',x:-1,y:7,w:1,h:1},{t:'mesa',x:-5,y:3,w:2,h:2},
 {t:'cadeira',x:-5,y:2,w:1,h:1},{t:'cadeira',x:-3,y:3,w:1,h:1},{t:'cadeira',x:-4,y:5,w:1,h:1},{t:'cadeira',x:-6,y:4,w:1,h:1}];
const bloqueado=(x,y)=>M.some(m=>x>=m.x&&x<m.x+m.w&&y>=m.y&&y<m.y+m.h)||(x===-1&&y!==4);
function cena({n=3,semente=21,config=CFG,pav='superior',ativoE=true}={}){
 const piso={piso:{x:0,y:0,w:14,h:18},objetos:[],areasProibidas:[{id:'refeitorio-interior',...R}]};
 const loja=criarFuncionariosLoja({pisos:{superior:piso,terreo:{piso:{x:0,y:0,w:14,h:18},objetos:[],areasProibidas:[]}},livreBase:(p,x,y)=>p!=='superior'||!bloqueado(x,y)});
 const vs=Array.from({length:n},(_,i)=>({contratadoId:i+1,funcao:'vendedor',especialidade:'geral',pavimento:pav,tile:{x:3+i*2,y:10},posicao:{x:3.5+i*2,y:10.5},direcao:{dx:0,dy:1},estado:'parado',caminho:[]}));
 loja.ocupantesRef().push(...vs);
 const ps=Array.from({length:4},(_,i)=>({postoId:'m'+i,estruturaId:'cama',categoria:'geral',pavimento:pav,acessos:[{x:3+i*3,y:14},{x:3+i*3,y:15}]}));
 const postos={lista:()=>ps,obter:id=>ps.find(p=>p.postoId===id)};
 const movimento=criarMovimentoLoja({loja});
 const baloes=new Map(),vend=()=>vs;
 const esp=criarEspontaneas({loja,movimento,postos,tilesExtras:()=>new Set(),vendedores:vend,balao:(i,s)=>baloes.set('e'+i,s),rng:mk(semente),config:{...E29,ativa:ativoE}});
 const ref=criarRefeitorio({loja,movimento,refeitorio:R,moveis:M,vendedores:vend,balao:(i,s)=>baloes.set(i,s),rng:mk(semente+5),config});
 const r=criarRotinas({loja,movimento,postos,rng:mk(semente+1),tilesExtras:()=>new Set(),espontaneas:esp,refeitorio:ref});
 return {vs,esp,ref,r,movimento,baloes,loja,passo(){r.tick(.05);movimento.tick(.05);}};
}
const rapida={...CFG,chance:1,recargaSeg:[0,0]};
test('pontos derivados dos móveis: bebedouro, micro e mesa; nunca a porta nem o tile à frente',()=>{
 const t=cena(),p=t.ref.pontos();
 for(const tp of ['beber','micro','mesa'])assert.ok(p.some(x=>x.tipo===tp),tp);
 for(const x of p){assert.ok(t.loja.andavelEstatico('superior',x.tile.x,x.tile.y));assert.ok(x.tile.x<=-2&&!(x.tile.x>=-3&&Math.abs(x.tile.y-4)<=1),x.id);}
});
test('vendedores vão ao refeitório, usam os três tipos e voltam à patrulha',()=>{
 const t=cena({config:rapida}),tipos=new Set(),estiveDentro=new Set();let dentro=false,fora=0;
 for(let i=0;i<30000;i++){
  t.passo();
  for(const v of t.vs){const tp=t.ref.tipo(v.contratadoId);if(tp)tipos.add(tp);if(v.tile.x<0){dentro=true;estiveDentro.add(v.contratadoId);}
   else if(estiveDentro.has(v.contratadoId)&&v.tile.x>=0&&!t.ref.ativo(v)){fora++;estiveDentro.delete(v.contratadoId);}}
 }
 assert.deepEqual([...tipos].sort(),['beber','mesa','micro']);assert.ok(dentro&&fora>0);
});
test('no máximo dois simultâneos, pontos reservados e distintos, nada na porta',()=>{
 const t=cena({n:4,config:rapida});let max=0;
 for(let i=0;i<30000;i++){
  t.passo();
  const ativos=t.vs.filter(v=>t.ref.ativo(v));max=Math.max(max,ativos.length);assert.ok(ativos.length<=2);
  const ids=ativos.map(v=>t.ref.ponto(v.contratadoId).id);assert.equal(new Set(ids).size,ids.length);
  for(const v of t.vs){
   const p=v.proximo;
   if(v.tile.x>=-1&&v.tile.x<=-1&&!v.proximo&&!v.ordem)assert.fail('parado na porta/parede');
   if(t.ref.fase(v.contratadoId)==='ativa'){assert.ok(!v.ordem&&!v.proximo);assert.ok(!(v.tile.x===-2&&Math.abs(v.tile.y-4)<=1));}
  }
 }
 assert.equal(max,2);
});
test('atendimento interrompe na hora (indo e usando) e libera o ponto',()=>{
 const t=cena({config:rapida});let n=0;
 for(let i=0;i<8000&&n<6;i++){
  t.passo();const v=t.vs.find(x=>t.ref.ativo(x));if(!v)continue;n++;
  const id=v.contratadoId;v.atendimento='aproximando';t.r.tick(.05);
  assert.equal(t.ref.ativo(v),false);assert.equal(t.baloes.get(id),null);assert.equal(t.ref.reservados().size,[...t.vs].filter(x=>t.ref.ativo(x)).length);
  v.atendimento=null;
 }
 assert.ok(n>=4);
});
test('restrição de TESTE: vendedor do térreo não vai ao refeitório',()=>{
 const t=cena({config:rapida,pav:'terreo'});
 for(let i=0;i<6000;i++){t.passo();assert.equal(t.ref.quantidade(),0);}
});
test('desligado: nada acontece; desligar durante a atividade cancela',()=>{
 const a=cena({config:{...rapida,ativa:false}});for(let i=0;i<4000;i++){a.passo();assert.equal(a.ref.quantidade(),0);}
 const b=cena({config:rapida});for(let i=0;i<8000&&!b.ref.quantidade();i++)b.passo();
 assert.ok(b.ref.quantidade()>0);b.ref.definirAtiva(false);assert.equal(b.ref.quantidade(),0);assert.equal(b.ref.reservados().size,0);
});
test('ocasional com valores de TESTE: poucas idas e a rotina 2.9 não é alterada',()=>{
 const a=cena({n:3}),b=cena({n:3,config:{...CFG,ativa:false}});
 let idas=0;const antes=new Map();
 const contaE=t=>{let c=0,ant=new Set();return {passo(){for(const v of t.vs){const x=t.esp.ativo(v);if(x&&!ant.has(v.contratadoId))c++;x?ant.add(v.contratadoId):ant.delete(v.contratadoId);}},get n(){return c;}};};
 const ca=contaE(a),cb=contaE(b);
 for(let i=0;i<40000;i++){a.passo();b.passo();ca.passo();cb.passo();for(const v of a.vs){const x=a.ref.ativo(v);if(x&&!antes.get(v.contratadoId))idas++;antes.set(v.contratadoId,x);}}
 console.log('IDAS',idas,'2.9 com',ca.n,'sem',cb.n);assert.ok(idas>0&&idas<150,'idas '+idas);
 // a configuração da 2.9 permanece idêntica e a taxa de rotinas 2.9 fica próxima com e sem refeitório
 assert.equal(E29.chance,0.35);assert.deepEqual(E29.pesos,{observar:3,pausa:2,conversa:2});
 assert.ok(Math.abs(ca.n-cb.n)/cb.n<0.25,'2.9 com '+ca.n+' sem '+cb.n);
});
