import test from 'node:test';
import assert from 'node:assert/strict';
import {criarPosicoesInteracao,reservasInteracao} from '../amostra2/js3d/posicoes-interacao.js';
import {criarFuncionariosLoja} from '../amostra2/js3d/funcionarios-loja.js';
import {criarMovimentoLoja} from '../amostra2/js3d/movimento-loja.js';
import {criarRotinas} from '../amostra2/js3d/rotinas-funcionarios.js';
import {criarRotinaClientes} from '../amostra2/js3d/rotina-clientes.js';
test('posição reservada por outra dupla e conversa através de parede são rejeitadas',()=>{
 const c={pavimento:'terreo',tile:{x:2,y:2},rotina:{}},v={pavimento:'terreo',tile:{x:3,y:2}};
 const outro={pavimento:'terreo',tile:{x:8,y:8},rotina:{tileVendedor:{x:3,y:2,pav:'terreo'}}};
 const cs=[c,outro];let parede=false;
 const p=criarPosicoesInteracao({clientes:()=>cs,vendedores:()=>[v],loja:{andavelEstatico:()=>true},
  movimento:{planejarRota:()=>parede?[{},{},{}]:[{}]}});
 assert.equal(p.conversar(c,v),false);
 cs.pop();assert.equal(p.conversar(c,v),true);
 parede=true;assert.equal(p.conversar(c,v),false);
 assert.equal(reservasInteracao(cs,c).size,0);
});
test('dois vendedores negociam simultaneamente na mesma cama, sem sobrepor quatro posições',()=>{
 const piso={piso:{x:0,y:0,w:20,h:20},objetos:[{grade:{x:9,y:6,w:2,h:3}}],areasProibidas:[]};
 const loja=criarFuncionariosLoja({pisos:{terreo:piso}});
 const vs=[8,11].map((x,i)=>({contratadoId:i+1,funcao:'vendedor',especialidade:'geral',atributos:{},
  pavimento:'terreo',tile:{x,y:5},posicao:{x:x+.5,y:5.5},caminho:[],estado:'parado'}));
 loja.ocupantesRef().push(...vs);
 const cs=[9,10].map((x,i)=>({contratadoId:'c'+i,clienteId:'c'+i,pavimento:'terreo',tile:{x,y:5},
  estadoCliente:'aguardando_atendimento',rotina:{desejo:'cama',postoId:'cama',pav:'terreo',tile:{x,y:5},paciencia:60,bloqueios:new Map(),circular:100}}));
 const postos={lista:()=>[{postoId:'cama',produtoId:'cama',categoria:'geral',pavimento:'terreo',acessos:[{x:9,y:5},{x:10,y:5}]}],
 obter:()=>({postoId:'cama',produtoId:'cama',categoria:'geral',pavimento:'terreo',acessos:[{x:9,y:5},{x:10,y:5}]})};
 const mv=criarMovimentoLoja({loja}),u=criarRotinas({loja,movimento:mv,postos});
 const r=criarRotinaClientes({base:loja,clientes:{loja,ocupantesRef:()=>cs},postos,movimento:{parar(){}},movVendedores:mv,vendedores:loja.ocupantesRef,distancia:u.distancia,sortearVenda:()=>0});
 r.tick(.05);
 assert.ok(cs.every(c=>c.estadoCliente==='sendo_atendido'));
 assert.equal(new Set(cs.map(c=>c.rotina.vendedorId)).size,2);
 const pontos=cs.flatMap(c=>[c.rotina.tile,c.rotina.tileVendedor]).map(t=>t.x+','+t.y);
 assert.equal(new Set(pontos).size,4);
 r.tick(20);assert.equal(r.resultados().length,2);assert.ok(vs.every(v=>!v.atendimento));
 assert.ok(cs.every(c=>!c.rotina.tileVendedor && c.rotina.vendedorId==null));
});
