import test from 'node:test';
import assert from 'node:assert/strict';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarRotinas} from '../amostra2/js3d/rotinas-funcionarios.js';
import {criarRotinaClientes} from '../amostra2/js3d/rotina-clientes.js';
import {CLIENTES} from '../amostra2/dados/clientes.js';
import {distanciaGrade} from '../amostra2/js3d/aproximacao.js';
import {iconeProduto} from '../amostra2/js3d/abordagens.js';
function cena(modo='aguardar',superior=false){
 const paredes=new Set(),piso={piso:{x:0,y:0,w:14,h:18},objetos:[],areasProibidas:[]};
 const base=criarFuncionariosLoja({pisos:{terreo:piso,superior:piso},livreBase:(p,x,y)=>!paredes.has(p+':'+x+','+y)});
 const v={contratadoId:'v',funcao:'vendedor',especialidade:'geral',atributos:{negociacao:3,fechamento:3,objecoes:3,humor:3},
   pavimento:'terreo',tile:{x:3,y:5},posicao:{x:3.5,y:5.5},estado:'parado',caminho:[],direcao:{dx:0,dy:1}};
 base.ocupantesRef().push(v);
 const cs=[],links=[{terreo:{x:1,y:6},superior:{x:1,y:14},degraus:6}];
 const loja={...base,ocupantesRef:()=>cs};
 const clientes={loja,ocupantesRef:()=>cs,naEntrada:()=>false,tilesEntrada:()=>[{x:1,y:1}],reservados:()=>new Set(),criar(){
  const id='cli-'+cs.length;cs.push({contratadoId:id,clienteId:id,pavimento:'terreo',tile:{x:4,y:10},
   posicao:{x:4.5,y:10.5},direcao:{dx:0,dy:1},tipo:'simples',estado:'parado',estadoCliente:'chegando',caminho:[],
   rotina:{bloqueios:new Map(),paciencia:60,retentar:0}});return{ok:true,clienteId:id};
 }};
 const mv=criarMovimentoLoja({loja:base,ligacoes:links}),mc=criarMovimentoLoja({loja,ligacoes:links});
 let ps=[{postoId:'sofa',produtoId:'sofa',categoria:'geral',pavimento:superior?'superior':'terreo',acessos:[{x:11,y:5},{x:11,y:6}]}];
 const postos={lista:()=>ps,obter:id=>ps.find(p=>p.postoId===id)};
 const rot=criarRotinas({loja:base,movimento:mv,postos});
 const r=criarRotinaClientes({clientes,base,postos,movimento:mc,movVendedores:mv,vendedores:base.ocupantesRef,distancia:rot.distancia,tilesVendedores:()=>new Set(),config:CLIENTES});
 r.chamar(modo);const c=cs[0],estados=new Set(),falas=new Set();let escada=false;
 function passo(){
  r.tick(.05);for(const o of [v,c]){
   if(o.transito)escada=true;
   assert.ok(base.andavelEstatico(o.pavimento,o.tile.x,o.tile.y));
  }
  mv.tick(.05);mc.tick(.05);r.aproximar();
  estados.add(c.estadoCliente);if(c.rotina.falaAbordagem)falas.add(c.rotina.falaAbordagem.simbolo);
 }
 function ate(cond){for(let i=0;i<4000&&!cond();i++)passo();assert.ok(cond(),c.estadoCliente+' '+JSON.stringify(c.tile));}
 return {r,c,v,base,cs,paredes,mv,mc,estados,falas,passo,ate,escada:()=>escada,remover:()=>ps=[],mover:()=>{ps[0].acessos=[{x:9,y:12}];}};
}
for(const modo of ['produto','aguardar','vendedor']) for(const superior of [false,true]){
 test(modo+' → negociação junto ao produto '+(superior?'superior':'térreo'),()=>{
  const t=cena(modo,superior);t.ate(()=>t.c.estadoCliente==='sendo_atendido');
  assert.equal(t.c.pavimento,superior?'superior':'terreo');
  assert.equal(distanciaGrade(t.v,t.c),1);
  assert.ok(t.c.tile.x===11 && [5,6].includes(t.c.tile.y));
  if(modo!=='produto'){
   assert.ok(t.estados.has('conversa_inicial'));assert.ok(t.estados.has('acompanhando_produto'));
   assert.ok(t.falas.has('🛋️') && t.falas.has('...'));assert.equal(t.c.rotina.desejo,'sofa');
  }
  if(superior)assert.ok(t.escada());
 });
}
test('conversa preliminar não calcula venda; perda do vendedor libera e retoma paciência',()=>{
 const t=cena();t.ate(()=>t.c.estadoCliente==='conversa_inicial');
 assert.equal(t.r.resultados().length,0);assert.equal(t.c.rotina.negociacao,undefined);
 t.base.ocupantesRef().length=0;t.passo();
 assert.equal(t.c.rotina.vendedorId,undefined);assert.equal(t.c.rotina.congelada,false);
 const p=t.c.rotina.paciencia;t.passo();assert.ok(t.c.rotina.paciencia<p);
});
test('remoção e mudança da exposição durante acompanhamento não iniciam venda no local antigo',()=>{
 for(const remover of [true,false]){
  const t=cena();t.ate(()=>t.c.estadoCliente==='acompanhando_produto');
  remover?t.remover():t.mover();t.r.reavaliar();t.passo();
  assert.notEqual(t.c.estadoCliente,'sendo_atendido');assert.equal(t.r.resultados().length,0);
 }
});
test('obstáculos físicos são respeitados durante busca e acompanhamento',()=>{
 const t=cena('vendedor');for(let y=3;y<12;y++)if(y!==8)t.paredes.add('terreo:7,'+y);
 t.ate(()=>t.c.estadoCliente==='sendo_atendido');assert.equal(distanciaGrade(t.v,t.c),1);
});
test('ícones correspondem ao produto, sem item inventado para estrutura vazia',()=>{
 assert.equal(iconeProduto('sofa'),'🛋️');assert.equal(iconeProduto('cama'),'🛏️');
 assert.equal(iconeProduto('celular'),'📱');assert.equal(iconeProduto(null),'...');
});
test('múltiplos clientes não reservam o mesmo vendedor durante a busca em movimento',()=>{
 const t=cena('vendedor');
 t.base.ocupantesRef().push({...structuredClone(t.v),contratadoId:'v2',tile:{x:8,y:3},posicao:{x:8.5,y:3.5}});
 t.r.chamar('aguardar');t.cs[1].tile={x:6,y:10};t.cs[1].posicao={x:6.5,y:10.5};
 const vistos=new Set();
 for(let i=0;i<1500&&vistos.size<2;i++){
  t.passo();
  const ids=t.cs.map(c=>c.rotina.vendedorId).filter(x=>x!=null);
  assert.equal(new Set(ids).size,ids.length,'reserva exclusiva em todo quadro');
  for(const c of t.cs)if(c.estadoCliente==='sendo_atendido')vistos.add(c.clienteId);
 }
 assert.equal(vistos.size,2);
});
test('sem produto real, não inventa intenção nem negociação; a paciência se esgota normalmente',()=>{
 const t=cena('aguardar');t.remover();t.ate(()=>t.c.estadoCliente==='ultima_tentativa');
 assert.equal(t.r.resultados().length,0);assert.equal(t.c.rotina.negociacao,undefined);
});
test('especialidade continua obrigatória acima de 50% para abordagens',()=>{
 const t=cena('vendedor');t.v.especialidade='portatil';
 for(let i=0;i<100;i++)t.passo();
 assert.equal(t.c.rotina.vendedorId,undefined);
 t.c.rotina.paciencia=30;t.ate(()=>t.c.rotina.vendedorId!=null);
});
test('exposição movida: recupera a dupla e negocia no acesso novo',()=>{
 const t=cena();t.ate(()=>t.c.estadoCliente==='acompanhando_produto');
 t.mover();t.r.reavaliar();t.ate(()=>t.c.estadoCliente==='sendo_atendido');
 assert.deepEqual(t.c.tile,{x:9,y:12});assert.equal(distanciaGrade(t.v,t.c),1);
});
test('desistência antes de chegar libera a reserva e a rotina do vendedor',()=>{
 const t=cena();t.ate(()=>t.c.estadoCliente==='acompanhando_produto');
 t.c.rotina.paciencia=0;t.c.rotina.congelada=false;t.passo();
 assert.equal(t.c.estadoCliente,'ultima_tentativa');assert.equal(t.c.rotina.vendedorId,undefined);
 assert.equal(t.v.atendimento,undefined);assert.equal(t.r.resultados().length,0);
});
test('rota tornada impossível libera a dupla sem atravessar a parede',()=>{
 const t=cena();t.ate(()=>t.c.estadoCliente==='acompanhando_produto');
 for(let y=0;y<18;y++)t.paredes.add('terreo:7,'+y);
 t.passo();
 assert.equal(t.c.rotina.vendedorId,undefined);assert.equal(t.v.atendimento,undefined);
 assert.equal(t.c.rotina.congelada,false);assert.equal(t.r.resultados().length,0);
 for(let i=0;i<40;i++)t.passo();
 assert.ok(t.c.tile.x<7 && t.v.tile.x<7);
});
