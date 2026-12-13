import test from 'node:test';
import assert from 'node:assert/strict';
import { criarClientesLoja } from '../amostra2/js3d/clientes-loja.js';
import { criarFuncionariosLoja } from '../amostra2/js3d/funcionarios-loja.js';
import { criarMovimentoLoja } from '../amostra2/js3d/movimento-loja.js';
import { criarRotinaClientes } from '../amostra2/js3d/rotina-clientes.js';
import { iniciarNegociacao } from '../amostra2/js3d/negociacao.js';

function cena(sucesso) {
  const piso = {piso:{x:0,y:0,w:15,h:24},objetos:[],areasProibidas:[]};
  const base = criarFuncionariosLoja({pisos:{terreo:piso,superior:{...piso,objetos:[]}}});
  const clientes = criarClientesLoja({base,fila:[{x:1,y:7,h:7},{x:2,y:7,w:9},{x:10,y:5,h:2}],entrada:{x:7,y:23,w:1,h:1}});
  clientes.criar();
  const [c] = clientes.ocupantesRef();
  const v = {contratadoId:1,funcao:'vendedor',pavimento:'terreo',tile:{x:6,y:10},atendimento:'atendendo'};
  base.ocupantesRef().push(v);
  const n = iniciarNegociacao('simples',{objecoes:10},false);
  Object.assign(c,{tile:{x:7,y:10},posicao:{x:7.5,y:10.5},estadoCliente:'sendo_atendido'});
  Object.assign(c.rotina,{vendedorId:1,negociacao:n});
  let lotado = false;
  const movimento = criarMovimentoLoja({loja:clientes.loja,
    ligacoes:[{terreo:{x:0,y:6},superior:{x:0,y:14},degraus:6}],
    lotacao:{podeSubir:()=>!lotado,podeDesembarcar:()=>!lotado}});
  const sorteios = [.99,0,sucesso?0:.99];
  const r = criarRotinaClientes({clientes,base,movimento,
    vendedores:base.ocupantesRef, movVendedores:{parar(){}},sortearVenda:()=>sorteios.shift()});
  r.tick(20);
  assert.equal(c.estadoCliente,'sendo_atendido');
  assert.equal(v.atendimento,'atendendo');
  assert.equal(c.ordem,null);
  r.tick(20);
  assert.equal(v.atendimento,undefined);
  assert.equal(c.rotina.resultado.tentativas,2);
  assert.equal(c.rotina.resultado.sucesso,sucesso);
  const avancar = segundos => {
    for(let i=0;i<segundos*20;i++) { r.tick(.05); movimento.tick(.05); }
    assert.equal(r.resultados().length,1);
  };
  return {c,r,clientes,piso,avancar,lotar:valor=>{lotado=valor;}};
}

test('fracasso definitivo aguarda a reabertura da saída mesmo após 30 s',()=>{
  const {c,r,clientes,piso,avancar}=cena(false);
  piso.objetos.push({grade:{x:0,y:17,w:15,h:1}});
  avancar(45);
  assert.equal(c.estadoCliente,'saindo');
  assert.equal(clientes.ocupantesRef()[0],c);
  assert.equal(r.saidas(),0);
  piso.objetos.pop();
  avancar(25);
  assert.ok(clientes.naEntrada(c.tile.x,c.tile.y));
  assert.equal(r.saidas(),1);
  assert.equal(clientes.ocupantesRef().length,0);
});

test('compra na segunda chance aguarda vaga, sobe e permanece sem pagamento',()=>{
  const {c,r,clientes,avancar,lotar}=cena(true);
  lotar(true);
  avancar(40);
  assert.equal(c.pavimento,'terreo');
  assert.equal(c.estadoCliente,'indo_ao_caixa');
  assert.equal(c.ordem,null);
  lotar(false);
  avancar(90);
  assert.equal(c.pavimento,'superior');
  assert.equal(c.estadoCliente,'aguardando_caixa');
  assert.deepEqual(c.tile,{x:10,y:5});
  assert.equal(c.rotina.resultado.sucesso,true);
  assert.equal(r.indicador(c),null);
  assert.equal(clientes.ocupantesRef()[0],c);
  assert.equal(r.saidas(),0);
});

test('revalidar obra sobre o cliente não elimina uma compra já registrada',()=>{
  const {c,clientes,piso}=cena(true);
  piso.objetos.push({grade:{x:3,y:6,w:9,h:9}});
  clientes.revalidar();
  assert.equal(clientes.ocupantesRef()[0],c);
  assert.ok(clientes.loja.andavelEstatico('terreo',c.tile.x,c.tile.y));
  assert.equal(c.rotina.resultado.sucesso,true);
});
