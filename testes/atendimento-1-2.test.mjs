import {CLIENTES as limitesCliente} from '../amostra2/dados/clientes.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { criarFuncionariosLoja } from '../amostra2/js3d/funcionarios-loja.js';
import { criarMovimentoLoja } from '../amostra2/js3d/movimento-loja.js';
import { criarRotinas } from '../amostra2/js3d/rotinas-funcionarios.js';
import { criarRotinaClientes } from '../amostra2/js3d/rotina-clientes.js';
import { distanciaGrade } from '../amostra2/js3d/aproximacao.js';

function cena(origem = 'terreo', destino = 'terreo') {
  const clientes = [], paredes = new Set();
  const piso = { piso: { x:0, y:0, w:14, h:18 }, objetos:[], areasProibidas:[] };
  const loja = criarFuncionariosLoja({
    pisos: { terreo:piso, superior:piso },
    livreBase: (p,x,y) => !paredes.has(p+x+','+y),
  });
  const equipe = loja.ocupantesRef();
  const posto = { categoria: 'geral', pavimento: destino, postoId: 'sofa', acessos: [{x:11,y:5}] };
  const postos = { lista: () => [posto], obter: () => posto };
  const mov = criarMovimentoLoja({ loja, ligacoes: [{ terreo:{x:1,y:6}, superior:{x:1,y:14}, degraus:6 }] });
  const u = criarRotinas({ loja, movimento:mov, postos });
  const r = criarRotinaClientes({ base:loja, clientes:{ocupantesRef:()=>clientes, loja}, postos,
    movimento:{parar(){}}, vendedores:loja.ocupantesRef, distancia:u.distancia, movVendedores:mov });
  function vendedor(x,y=6) {
    const v = { contratadoId:equipe.length+1, funcao:'vendedor', especialidade:'geral',
      pavimento:origem, tile:{x,y}, estado:'parado', caminho:[], progresso:0 };
    equipe.push(v);
    return v;
  }
  function cliente(x,y=6) {
    const tile={x,y}, id='cli-'+clientes.length;
    const c={ clienteId:id, contratadoId:id, pavimento:destino, tile, estadoCliente:'aguardando_atendimento',
      rotina:{ tile, postoId:'sofa', pav:destino, paciencia:limitesCliente.pacienciaSeg, circular:100, bloqueios:new Map() } };
    clientes.push(c);
    return c;
  }
  const v=vendedor(2), c=cliente(9);
  function passo() {
    u.tick(.05); r.tick(.05);
    const antes=v.tile, piso=v.pavimento;
    mov.tick(.05); r.aproximar();
    if(piso===v.pavimento) assert.ok(Math.abs(antes.x-v.tile.x)+Math.abs(antes.y-v.tile.y)<=1);
    assert.ok(loja.andavelEstatico(v.pavimento,v.tile.x,v.tile.y));
  }
  function ate(condicao) {
    for(let i=0;i<800 && !condicao();i++) passo();
    assert.ok(condicao(),'limite de quadros');
  }
  function obra(x,y) {
    paredes.add('terreo'+x+','+y);
    loja.revalidar(); u.reavaliar(); r.reavaliar(); mov.replanejarTodos();
  }
  return {v,c,r,u,mov,passo,ate,obra,vendedor,cliente,equipe,clientes,paredes};
}

for(const [a,b] of [['terreo','terreo'],['terreo','superior'],['superior','terreo']]) {
  test(a+' → '+b+' congela a dois e atende a um',()=>{
    const {v,c,r,u,passo,ate}=cena(a,b);
    if(a!==b) v.tile={...c.tile};
    passo();
    assert.equal(c.rotina.congelada,false);
    assert.equal(r.marcarAtendimento(c.clienteId,1),false);
    let escada=false;
    ate(()=>{escada ||= !!v.transito; return distanciaGrade(v,c)===2});
    assert.equal(escada,a!==b);
    const p=c.rotina.paciencia;
    assert.ok(p<59);
    assert.ok(c.rotina.congelada);
    assert.equal(c.estadoCliente,'aguardando_atendimento');
    assert.equal(r.marcarAtendimento(c.clienteId,1),false);
    ate(()=>c.estadoCliente==='sendo_atendido');
    for(let i=0;i<60;i++) passo();
    assert.equal(c.rotina.paciencia,p);
    assert.equal(distanciaGrade(v,c),1);
    assert.equal(u.estadoDe(v),'atendendo');
    assert.equal(v.ordem,null);
  });
}

test('troca de ordem no meio de um passo e desvio de obstáculo',()=>{
  const {v,c,mov,passo,ate,obra}=cena();
  mov.ordenar(1,{x:2,y:9}); mov.tick(.15);
  passo(); obra(5,6);
  ate(()=>c.estadoCliente==='sendo_atendido');
  assert.equal(distanciaGrade(v,c),1);
});

test('bloqueio do destino final força escolha de outra face',()=>{
  const {v,c,ate,obra}=cena();
  ate(()=>c.rotina.congelada);
  obra(8,6);
  ate(()=>c.estadoCliente==='sendo_atendido');
  assert.notEqual(v.tile.y,6);
  assert.equal(c.rotina.vendedorId,1);
});

test('rota impossível descongela e libera para outro vendedor',()=>{
  const {v,c,ate,passo,obra,paredes,vendedor}=cena();
  ate(()=>c.rotina.congelada);
  const p=c.rotina.paciencia;
  for(let y=0;y<18;y++) paredes.add('terreo8,'+y);
  obra(8,6); passo();
  assert.ok(c.rotina.paciencia<p);
  assert.equal(c.rotina.vendedorId,undefined);
  assert.equal(v.atendimento,undefined);
  vendedor(12); passo();
  assert.equal(c.rotina.vendedorId,2);
  ate(()=>c.estadoCliente==='sendo_atendido');
});

test('desistência cancela a ordem, sem interromper o próximo par',()=>{
  const {v,c,cliente,passo,ate}=cena();
  passo();
  const b=cliente(5);
  passo();
  assert.equal(b.rotina.vendedorId,undefined);
  c.rotina.paciencia=.01; passo();
  assert.equal(c.estadoCliente,'ultima_tentativa');
  assert.equal(c.rotina.vendedorId,undefined);
  assert.equal(b.rotina.vendedorId,1);
  ate(()=>b.estadoCliente==='sendo_atendido');
  assert.equal(distanciaGrade(v,b),1);
});

test('remoção do cliente devolve o vendedor à patrulha livre',()=>{
  const {v,c,u,clientes,passo,ate}=cena();
  u.reavaliar();
  ate(()=>c.estadoCliente==='sendo_atendido');
  clientes.pop(); passo();
  ate(()=>['patrulhando','pausa_patrulha'].includes(u.estadoDe(v)));
  assert.equal(u.postoDe(v.contratadoId),null);
});

test('especialista novo não toma a reserva durante o deslocamento',()=>{
  const {v,c,vendedor,passo,ate}=cena();
  c.rotina.paciencia=limitesCliente.pacienciaSeg/2-1;
  v.especialidade='portatil';
  passo();
  vendedor(8);
  ate(()=>c.estadoCliente==='sendo_atendido');
  assert.equal(c.rotina.vendedorId,1);
});

test('saída do vendedor durante a aproximação libera o cliente',()=>{
  const {c,equipe,passo,ate}=cena();
  ate(()=>c.rotina.congelada);
  equipe.pop();
  passo();
  assert.equal(c.rotina.congelada,false);
  assert.equal(c.rotina.vendedorId,undefined);
  const p=c.rotina.paciencia;
  passo();
  assert.ok(c.rotina.paciencia<p);
});

test('mesma célula não inicia atendimento e vendedor se afasta um tile',()=>{
  const {v,c,passo,ate}=cena();
  v.tile={...c.tile};
  passo();
  assert.equal(c.estadoCliente,'aguardando_atendimento');
  ate(()=>c.estadoCliente==='sendo_atendido');
  assert.equal(distanciaGrade(v,c),1);
});

test('duas reservas simultâneas são exclusivas e estáveis',()=>{
  const {c,cliente,vendedor,passo,ate}=cena();
  const b=cliente(10,10);
  vendedor(3,10);
  passo();
  const ids=[c.rotina.vendedorId,b.rotina.vendedorId];
  assert.equal(new Set(ids).size,2);
  ate(()=>[c,b].every(x=>x.estadoCliente==='sendo_atendido'));
  assert.deepEqual([c.rotina.vendedorId,b.rotina.vendedorId],ids);
});
