import test from 'node:test';
import assert from 'node:assert/strict';
import {criarEconomia} from '../amostra2/js3d/economia.js';
import {criarRecrutamento,novoEstado} from '../amostra2/js3d/recrutamento.js';
import {CONFIG_OFICIAL} from '../amostra2/dados/campanhas-recrutamento.js';
import {CONTRATACAO_OFICIAL} from '../amostra2/dados/contratacao.js';
import {configComValoresTeste} from '../amostra2/dados/campanhas-testes.js';
import {contratacaoComValoresTeste} from '../amostra2/dados/contratacao-testes.js';
import {PESOS_TESTE} from '../amostra2/dados/geracao-cartas-teste.js';
import {CARTAS_EXEMPLO} from '../amostra2/dados/cartas-funcionarios.js';
// Valores concretos somente em fixtures isoladas. Não são novos dados de produção.
const cfg=()=>{const c=configComValoresTeste();c.teste=false;return c;};
const contrato=()=>{const c=contratacaoComValoresTeste();c.teste=false;return c;};
function comOferta(economia,contratacao=contrato()){
 const estado=novoEstado(),carta=CARTAS_EXEMPLO.find(c=>c.raridade==='simples');
 estado.candidatos.push({candidatoId:'oferta',carta,expiraEmDia:99,modalidade:'panfletagem'});
 return criarRecrutamento({estado,economia,contratacao,config:cfg(),pesos:PESOS_TESTE});
}
test('taxa da fixture é descontada uma vez, candidato e atributos preservados',()=>{
 const e=criarEconomia(),r=comOferta(e),cand=r.estado().candidatos[0].carta;
 const h=r.contratar('oferta');
 assert.equal(e.saldo(),1500000-80000);assert.deepEqual(h.carta,cand);
 assert.throws(()=>r.contratar('oferta'));
 assert.equal(e.estado().livro.filter(l=>l.origem==='contratacao-vendedor').length,1);
 assert.equal(r.estado().contratados.length,1);
});
test('falta de saldo ou taxa oficial indefinida não remove oferta nem contrata',()=>{
 const e=criarEconomia({saldoInicial:79999}),r=comOferta(e);
 assert.throws(()=>r.contratar('oferta'),/Saldo insuficiente/);
 assert.equal(e.saldo(),79999);assert.equal(r.estado().candidatos.length,1);
 const oficial=comOferta(e,CONTRATACAO_OFICIAL);
 assert.throws(()=>oficial.contratar('oferta'),/A definir/);assert.equal(e.saldo(),79999);
});
test('panfletagem e jornal: cobrança imediata com valores isolados da fixture',()=>{
 for(const modalidade of ['panfletagem','jornal']){
  const e=criarEconomia(),config=cfg(),r=criarRecrutamento({economia:e,config,pesos:PESOS_TESTE});
  r.iniciarCampanha(modalidade);
  assert.equal(e.saldo(),1500000-config.modalidades[modalidade].custo*100);
  assert.throws(()=>r.iniciarCampanha(modalidade));assert.equal(e.estado().livro.length,1);
 }
});
test('televisão: obrigação visível, cobrada somente ao fechar o mês, sem repetição',()=>{
 const e=criarEconomia(),r=criarRecrutamento({economia:e,config:cfg(),pesos:PESOS_TESTE});
 r.iniciarCampanha('televisao');assert.equal(e.saldo(),1500000);
 assert.equal(e.estado().obrigacoes[0].estado,'programada');
 r.avancarMes();assert.equal(e.saldo(),1400000);assert.equal(r.estado().programadas[0].paga,true);
 e.cobrarObrigacoes(1);assert.equal(e.saldo(),1400000);
});
test('televisão sem saldo no fechamento: pendente, sem falso pagamento',()=>{
 const e=criarEconomia({saldoInicial:0}),r=criarRecrutamento({economia:e,config:cfg(),pesos:PESOS_TESTE});
 r.iniciarCampanha('televisao');r.avancarMes();
 assert.equal(e.estado().obrigacoes[0].estado,'pendente_saldo');
 assert.equal(r.estado().programadas[0].paga,false);assert.equal(e.saldo(),0);
});
test('salário cadastrado conhecido cobra mensalmente, sem duplicar ao restaurar calendário',()=>{
 const e=criarEconomia(),r=comOferta(e);r.contratar('oferta');
 const antes=r.serializar();r.avancarMes();assert.equal(e.saldo(),1340000);
 r.restaurar(antes);r.avancarMes();assert.equal(e.saldo(),1340000);
 r.avancarMes();assert.equal(e.saldo(),1260000);
 assert.equal(e.estado().livro.filter(l=>l.origem==='salario-vendedor').length,2);
});
test('simulações existentes não descontam taxas/campanhas fictícias; salário oficial continua real',()=>{
 const e=criarEconomia(),r=comOferta(e,contratacaoComValoresTeste());
 r.contratar('oferta');assert.equal(e.saldo(),1500000);
 const simulacao=criarRecrutamento({economia:e,config:configComValoresTeste(),pesos:PESOS_TESTE});
 simulacao.iniciarCampanha('televisao');simulacao.avancarMes();assert.equal(e.saldo(),1500000);
 r.avancarMes();assert.equal(e.saldo(),1420000);
});
test('custos oficiais de campanha indefinidos recusam sem débito; IDs de novos cadastros não colidem',()=>{
 const e=criarEconomia();
 const r=criarRecrutamento({economia:e,config:CONFIG_OFICIAL});
 for(const m of ['panfletagem','jornal','televisao'])assert.throws(()=>r.iniciarCampanha(m),/A definir/);
 const a=comOferta(e),b=comOferta(e);a.contratar('oferta');b.contratar('oferta');
 assert.equal(e.saldo(),1340000);assert.equal(e.estado().livro.length,2);
});
test('campanha TESTE em andamento preserva probabilidades e validade ao trocar configuração',()=>{
 const e=criarEconomia(),r=criarRecrutamento({economia:e,config:configComValoresTeste(),pesos:PESOS_TESTE});
 r.iniciarCampanha('televisao');
 const oficial=criarRecrutamento({economia:e,estado:r.estado(),config:CONFIG_OFICIAL});
 oficial.avancarDias(2);
 assert.equal(oficial.estado().candidatos.length,3);
 assert.ok(oficial.estado().candidatos.every(c=>c.expiraEmDia===5));
 assert.equal(e.saldo(),1500000);
});
test('salário sem saldo gera pendência sem remover o vendedor; valores sem definição não viram despesa',()=>{
 const e=criarEconomia({saldoInicial:0}),estado=novoEstado();
 const carta=CARTAS_EXEMPLO.find(c=>c.raridade==='simples');
 estado.contratados=[{contratadoId:'existente',carta,raridade:'simples',salario:800},
   {contratadoId:'sem-regra',carta:{...carta,cartaId:'lendaria-teste'},raridade:'lendaria',salario:4000}];
 const r=criarRecrutamento({economia:e,estado});
 r.avancarMes();
 assert.equal(r.estado().contratados.length,2);assert.equal(e.saldo(),0);
 assert.equal(e.estado().obrigacoes.length,1);
 assert.equal(e.estado().obrigacoes[0].estado,'pendente_saldo');
 assert.equal(e.estado().obrigacoes[0].centavos,80000);
});
