import test from 'node:test';
import assert from 'node:assert/strict';
import {criarOperadorasFixas} from '../amostra2/js3d/operadoras-fixas.js';
import {criarCaixas} from '../amostra2/js3d/caixas.js';
test('faixas não se acumulam, bloqueio e melhorias sobrevivem à desativação',()=>{
 const g=criarOperadorasFixas();
 assert.throws(()=>g.definirAtivo('caixa-2',true));
 assert.throws(()=>g.desbloquearTeste('caixa-4'));
 g.melhorias.restaurar({versao:1,adquiridas:['marcador-teste']}); // Estado isolado de TESTE, não compra.
 for(let i=1;i<=4;i++){
   if(i>1){g.desbloquearTeste('caixa-'+i);g.definirAtivo('caixa-'+i,true);}
   assert.deepEqual(g.bonus(),{ativos:i,agilidade:(i-1)*.04,organizacao:(i-1)*.03});
 }
 g.definirAtivo('caixa-4',false);
 assert.equal(g.bonus().agilidade,.08);
 g.definirAtivo('caixa-3',false);g.definirAtivo('caixa-2',false);
 assert.equal(g.bonus().agilidade,0);
 g.definirAtivo('caixa-1',false);assert.equal(g.bonus().ativos,0);
 assert.deepEqual(g.melhoriasAdquiridas,['marcador-teste']);
 g.definirAtivo('caixa-4',true);assert.equal(g.bonus().ativos,1);
});
function cena(intervaloBaseSeg=0){
 const g=criarOperadorasFixas();
 const p=g.postos[0], acesso={x:1,y:14},percurso=[{x:10,y:5}];
 const cs=[1,2].map(clienteId=>({clienteId,contratadoId:clienteId,pavimento:'superior',
  tile:{...acesso},estadoCliente:'indo_ao_caixa',rotina:{resultado:{sucesso:true},compra:{unidades:1}},tipo:'simples'}));
 const c={ocupantesRef:()=>cs,acesso,percurso};
 const movimento={ordenar(id,t){const o=cs.find(c=>c.contratadoId===id);o.tile={x:t.x,y:t.y};return {ok:true};}};
 const caixa=criarCaixas({clientes:c,equipe:g.ocupantes,movimento,iniciarSaida:c=>c.estadoCliente='saindo',
   postos:[g.postos[0]],bonus:g.bonus,intervaloBaseSeg});
 return {g,cs,caixa};
}
test('desativar durante processamento retira bônus e preserva pagamento único',()=>{
 const {g,cs,caixa}=cena();
 for(let i=2;i<=4;i++){g.desbloquearTeste('caixa-'+i);g.definirAtivo('caixa-'+i,true);}
 caixa.tick(0);cs[0].tile={x:10,y:5};caixa.tick(0);
 caixa.tick(2.2); // 50% de 4,4 s com quatro ativos
 g.definirAtivo('caixa-1',false);g.definirAtivo('caixa-2',false);g.definirAtivo('caixa-3',false);
 assert.equal(g.bonus().agilidade,0);
 assert.ok(g.ocupantes().some(v=>v.postoId==='caixa-1')); // conclui vínculo pendente
 caixa.tick(2.49);assert.equal(caixa.pagamentos().length,0);
 caixa.tick(.01);assert.equal(caixa.pagamentos().length,1);
 caixa.tick(20);assert.equal(caixa.pagamentos().length,1);
 assert.equal(g.ocupantes().length,1);
 assert.equal(cs[0].estadoCliente,'saindo');
});
test('Organização reduz uma única vez o intervalo-base fornecido',()=>{
 const {g,cs,caixa}=cena(10); // valor somente do cenário de teste, não regra do jogo
 for(let i=2;i<=4;i++){g.desbloquearTeste('caixa-'+i);g.definirAtivo('caixa-'+i,true);}
 caixa.tick(0);cs[0].tile={x:10,y:5};caixa.tick(0);caixa.tick(4.4);
 cs[0].tile={x:3,y:10};cs[1].tile={x:10,y:5};
 caixa.tick(9.09);assert.notEqual(cs[1].estadoCliente,'indo_ao_posto_caixa');
 caixa.tick(.01);assert.equal(cs[1].estadoCliente,'indo_ao_posto_caixa');
});
test('quatro faixas aplicam Agilidade e os intervalos aprovados de 2 segundos',()=>{
 for(let ativos=1;ativos<=4;ativos++){
  const {g,cs,caixa}=cena(2);
  for(let i=2;i<=ativos;i++){g.desbloquearTeste('caixa-'+i);g.definirAtivo('caixa-'+i,true);}
  caixa.tick(0);cs[0].tile={x:10,y:5};caixa.tick(0);
  const tempo=5*(1-(ativos-1)*.04), intervalo=2*(1-(ativos-1)*.03);
  caixa.tick(tempo-.01);assert.equal(caixa.pagamentos().length,0);
  caixa.tick(.01);assert.equal(caixa.pagamentos().length,1);
  cs[0].tile={x:3,y:10};cs[1].tile={x:10,y:5};
  caixa.tick(intervalo-.01);assert.notEqual(cs[1].estadoCliente,'indo_ao_posto_caixa');
  caixa.tick(.01);assert.equal(cs[1].estadoCliente,'indo_ao_posto_caixa');
  caixa.tick(tempo-.01);assert.equal(caixa.pagamentos().length,1);
  caixa.tick(.01);assert.equal(caixa.pagamentos().length,2);
 }
});
