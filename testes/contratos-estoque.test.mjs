import test from 'node:test';
import assert from 'node:assert/strict';
import {criarContratos,chaveOferta} from '../amostra2/js3d/contratos.js';
import {criarEstoque,CAPACIDADES_EXPOSICAO} from '../amostra2/js3d/estoque.js';
import {MARCAS_TESTE,CATALOGO_MARCAS_OFICIAL} from '../amostra2/dados/contratos-teste.js';
import {criarEconomia} from '../amostra2/js3d/economia.js';

const id=(marca='panaflash',raridade='simples',produto='televisor')=>chaveOferta(marca,produto,raridade);
const marcas=['panaflash','tgl','filcons'];
function loja({saldo=2000000,planos=marcas.map(marcaId=>({marcaId,raridade:'simples'})),rep=2,catalogo=MARCAS_TESTE,marcos=()=>false}={}) {
  const caixa=criarEconomia({saldoInicial:saldo});
  const contratos=criarContratos({marcas:catalogo,cobrar:caixa.registrar,temMarco:marcos,entregaNovaNoDiaSeguinte:false});
  for(const o of contratos.ofertas()) contratos.desbloquear(o.id,rep);
  assert.equal(contratos.confirmarMes({mes:1,escolhas:planos,reputacao:rep}).ok,true);
  const estoque=criarEstoque({contratos});
  return {contratos,estoque,caixa,rep};
}
const abrir=(l,dia=1,reputacao=l.rep)=>{const r=l.estoque.iniciarDia({dia,reputacao});assert.equal(r.ok,true,JSON.stringify(r));return r;};
const fechar=l=>assert.equal(l.estoque.fecharDia().ok,true);
const montar=(l,expositorId='a',raridade='simples')=>assert.equal(l.estoque.registrarExpositor({id:expositorId,produtoId:'televisor',raridade}).ok,true);
function reporTudo(l) {
  let total=0,t;
  while((t=l.estoque.proximaReposicao())) {
    assert.equal(l.estoque.repor(t).ok,true);
    if(++total>500) throw Error('Loop de reposição');
  }
  return total;
}
function reservar(l,reservaId='r',clienteId='c',ofertaId=id(),expositorId='a'){
  return l.estoque.reservar({id:reservaId,clienteId,ofertaId,expositorId});
}
function pagar(l,ids=['r'],pagamentoId='p',clienteId='c'){
  return l.estoque.confirmarPagamento({id:pagamentoId,clienteId,reservaIds:ids,concluido:true});
}
test('sem catálogo oficial inventado; ausência de parâmetros bloqueia operação',()=>{
  assert.deepEqual(CATALOGO_MARCAS_OFICIAL,[]);
  const c=criarContratos({marcas:[]});
  assert.equal(c.confirmarMes({mes:1,escolhas:[],reputacao:0}).ok,true);
  assert.equal(c.desbloquear('não existe',0).ok,false);
});
test('um contrato por fabricante; premium inclui inferiores e cobra só uma mensalidade',()=>{
  const l=loja({planos:[{marcaId:'panaflash',raridade:'premium'}]});
  assert.equal(l.caixa.estado().livro.length,1);
  assert.equal(l.caixa.estado().livro[0].centavos,30000);
  for(const r of ['simples','comum','premium']) assert.equal(l.contratos.acesso(id('panaflash',r),{mes:1,reputacao:2}).ok,true);
  assert.equal(l.contratos.acesso(id('tgl'),{mes:1,reputacao:2}).ok,false);
  const again=l.contratos.confirmarMes({mes:1,escolhas:[{marcaId:'panaflash',raridade:'premium'}],reputacao:2});
  assert.equal(again.duplicada,true);
  assert.equal(l.caixa.estado().livro.length,1);
});
test('escolhas duplicadas são recusadas antes de cobrança',()=>{
  const caixa=criarEconomia(),c=criarContratos({marcas:MARCAS_TESTE,cobrar:caixa.registrar});
  const r=c.confirmarMes({mes:1,escolhas:[{marcaId:'panaflash',raridade:'simples'},{marcaId:'panaflash',raridade:'premium'}],reputacao:2});
  assert.equal(r.ok,false);assert.equal(caixa.estado().livro.length,0);
});
test('saldo insuficiente suspende a marca; cobrança de outras respeita ordem confirmada',()=>{
  const l=loja({saldo:10000});
  assert.equal(l.caixa.saldo(),0);
  assert.equal(l.contratos.contrato('panaflash').estado,'ativo');
  assert.equal(l.contratos.contrato('tgl').estado,'suspenso');
  abrir(l);assert.equal(l.estoque.resumoOferta(id('tgl')).total,0);
});
test('requisitos desconhecidos, reputação e marcos impedem liberação; conquista é permanente',()=>{
  const ms=structuredClone(MARCAS_TESTE);
  const o=ms[0].ofertas[0];o.requisitos={reputacaoMinima:1.5,marcos:['m1'],pagamentoCentavos:1234};
  let tem=false;
  const e=criarEconomia(),c=criarContratos({marcas:ms,cobrar:e.registrar,temMarco:()=>tem});
  assert.equal(c.desbloquear(id(),1).motivo,'reputacao_insuficiente');
  assert.equal(c.desbloquear(id(),1.5).motivo,'marcos_pendentes');
  tem=true;assert.equal(c.desbloquear(id(),1.5).ok,true);
  assert.equal(c.desbloquear(id(),0).duplicado,true);
  assert.equal(e.estado().livro.length,1);
  assert.equal(c.acesso(id(),{mes:1,reputacao:5}).ok,false);
});
test('plano ou requisitos nulos não viram preço ou reputação zero por inferência',()=>{
  const ms=structuredClone(MARCAS_TESTE);ms[0].planos.simples.mensalidadeCentavos=null;ms[0].ofertas[0].requisitos=null;
  const e=criarEconomia(),c=criarContratos({marcas:ms,cobrar:e.registrar});
  assert.equal(c.desbloquear(id(),0).motivo,'requisitos_a_definir');
  const r=c.confirmarMes({mes:1,escolhas:[{marcaId:'panaflash',raridade:'simples'}],reputacao:0});
  assert.equal(r.contratos[0].estado,'suspenso');assert.equal(e.estado().livro.length,0);
});
test('renovação requer fechamento anterior; cancelamento sem cobrança e desbloqueio preservado',()=>{
  const l=loja();assert.equal(l.contratos.confirmarMes({mes:2,escolhas:[],reputacao:2}).ok,false);
  for(let d=1;d<=10;d++){abrir(l,d);fechar(l);}
  assert.equal(l.contratos.fecharMes(1).ok,true);
  const p=l.contratos.propostaRenovacao(2,2);
  assert.equal(p.find(x=>x.marcaId==='panaflash').preSelecionada,'simples');
  l.contratos.confirmarMes({mes:2,escolhas:[],reputacao:2});
  abrir(l,11);assert.equal(l.contratos.estado().desbloqueios.includes(id()),true);
  assert.equal(l.contratos.contrato('panaflash').estado,'sem_contrato');
  assert.equal(l.caixa.estado().livro.length,3);
});
test('entrega completa saldo total até cota, não duplica exposição ou entrega do mesmo dia',()=>{
  const l=loja();montar(l);abrir(l);
  assert.equal(l.estoque.resumoOferta(id()).geral,10);
  assert.equal(l.estoque.repor({expositorId:'a',ofertaId:id(),quantidade:7}).ok,true);
  assert.equal(l.estoque.resumoOferta(id()).total,10);
  const dup=l.estoque.iniciarDia({dia:1,reputacao:2});assert.equal(dup.duplicado,true);
  assert.equal(l.estoque.resumoOferta(id()).geral,3);
  fechar(l);const dia2=abrir(l,2);assert.equal(dia2.itens.find(x=>x.ofertaId===id()).entregue,0);
});
test('capacidades oficiais TVs e produto desconhecido não recebe capacidade inferida',()=>{
  assert.deepEqual(CAPACIDADES_EXPOSICAO.televisor,{simples:15,comum:25,premium:35});
  const l=loja();for(const [r,n] of Object.entries(CAPACIDADES_EXPOSICAO.televisor)){
    assert.equal(l.estoque.registrarExpositor({id:r,produtoId:'televisor',raridade:r}).capacidade,n);
  }
  assert.equal(l.estoque.registrarExpositor({id:'sofa',produtoId:'sofa',raridade:'simples'}).motivo,'capacidade_a_definir');
});
// D-653 (regra mudou de propósito: compatibilidade exata -> progressiva). Expositor Premium aceita as 3 raridades
// das 3 marcas (9 ofertas): 35 vagas = 8 ofertas com 4 e 1 com 3. Expositor Simples recusa oferta Comum.
test('divisão equitativa em expositor Premium (compatibilidade progressiva D-653); Simples não aceita raridade maior',()=>{
  const l=loja({planos:marcas.map(marcaId=>({marcaId,raridade:'premium'}))});
  montar(l,'a','premium');abrir(l);reporTudo(l);montar(l,'s','simples');
  const p=l.estoque.painelExpositor('a');
  assert.equal(p.expostas,35);assert.equal(p.marcas.length,9);
  assert.deepEqual(p.marcas.map(m=>m.parcelaInicial).sort((a,b)=>a-b),[3,4,4,4,4,4,4,4,4]);
  assert.equal(l.estoque.repor({expositorId:'s',ofertaId:id('panaflash','comum'),quantidade:1}).motivo,'incompativel');
  assert.equal(l.estoque.repor({expositorId:'a',ofertaId:id('panaflash','simples'),quantidade:1}).motivo,'estoque_ou_vaga_insuficiente');
});
test('expositores compatíveis dividem sem duplicar; espaço não ocupado por marca é remanejado',()=>{
  const l=loja();montar(l,'a');montar(l,'b');abrir(l);assert.equal(reporTudo(l),22);
  const a=l.estoque.painelExpositor('a'),b=l.estoque.painelExpositor('b');
  assert.equal(a.expostas+b.expostas,22);assert.ok(Math.abs(a.expostas-b.expostas)<=1);
  for(const m of marcas) assert.equal(l.estoque.resumoOferta(id(m)).geral,0);
});
test('venda libera vaga e reposição pode ultrapassar limite simultâneo no mesmo dia',()=>{
  const l=loja();montar(l);abrir(l);assert.equal(reporTudo(l),15);
  let i=0;
  while(true) {
    const p=l.estoque.painelExpositor('a'),m=p.marcas.find(x=>x.livres>0);
    if(!m) break;
    const r='res-'+i;assert.equal(reservar(l,r,'c',m.ofertaId).ok,true);
    assert.equal(pagar(l,[r],'pag-'+i).ok,true);reporTudo(l);i++;
  }
  assert.equal(i,22);assert.equal(l.estoque.relatorioDia().quantidadeVendida,22);
  assert.ok(marcas.every(m=>l.estoque.resumoOferta(id(m)).total===0));
  fechar(l);abrir(l,2);assert.equal(l.estoque.resumoOferta(id()).total,10);
});
test('última unidade fica reservada, segunda negociação recusada, liberação não altera saldo',()=>{
  const l=loja();montar(l);abrir(l);
  l.estoque.repor({expositorId:'a',ofertaId:id(),quantidade:1});
  assert.equal(reservar(l).ok,true);assert.equal(reservar(l,'r2','c2').motivo,'sem_unidade_livre');
  assert.equal(l.estoque.resumoOferta(id()).total,10);
  assert.equal(l.estoque.relatorioDia().quantidadeVendida,0);
  assert.equal(l.estoque.liberar('r').ok,true);assert.equal(l.estoque.liberar('r').duplicada,true);
  assert.equal(reservar(l,'r2','c2').ok,true);
});
test('pagamento é atômico, confirmado, único, com receita e CMV separados',()=>{
  const l=loja();montar(l);abrir(l);
  l.estoque.repor({expositorId:'a',ofertaId:id(),quantidade:2});
  reservar(l,'r1');reservar(l,'r2');
  assert.equal(pagar(l,['r1','r1']).ok,false);
  assert.equal(pagar(l,['r1','ausente']).ok,false);
  assert.equal(l.estoque.confirmarPagamento({id:'falso',clienteId:'c',reservaIds:['r1'],concluido:false}).ok,false);
  assert.equal(l.estoque.resumoOferta(id()).total,10);
  assert.equal(pagar(l,['r1','r2']).ok,true);
  assert.equal(pagar(l,['r2','r1']).duplicado,true);
  assert.equal(pagar(l,['r1'],'p').ok,false);
  assert.equal(l.estoque.resumoOferta(id()).total,8);
  const rel=l.estoque.relatorioDia();
  assert.deepEqual([rel.quantidadeVendida,rel.faturamentoCentavos,rel.cmvCentavos,rel.lucroBrutoCentavos],[2,200000,140000,60000]);
  // O estoque não inventa receita no módulo financeiro legado.
  assert.equal(l.caixa.estado().livro.length,3);
});
test('premium recebe +15% sobre preço base e custo não é alterado',()=>{
  const l=loja({planos:[{marcaId:'panaflash',raridade:'premium'}]});montar(l,'a','premium');abrir(l);
  l.estoque.repor({expositorId:'a',ofertaId:id('panaflash','premium'),quantidade:1});
  reservar(l,'r','c',id('panaflash','premium'));const p=pagar(l);
  assert.deepEqual([p.recibo.faturamentoCentavos,p.recibo.cmvCentavos],[230000,130000]);
});
test('queda de reputação congela stock e entrega; recuperar requisito devolve direito sem pagar desbloqueio',()=>{
  const l=loja({planos:[{marcaId:'panaflash',raridade:'premium'}]});montar(l,'a','premium');abrir(l);
  const premium=id('panaflash','premium');
  l.estoque.repor({expositorId:'a',ofertaId:premium,quantidade:3});
  reservar(l,'r','c',premium);pagar(l);fechar(l);abrir(l,2,1.5);
  const s=l.estoque.resumoOferta(premium);
  assert.deepEqual([s.total,s.geral,s.expostas,s.livres],[14,14,0,0]);
  assert.equal(s.motivos.some(m=>m.codigo==='reputacao_insuficiente'),true);
  fechar(l);abrir(l,3,2);assert.equal(l.estoque.resumoOferta(premium).total,15);
  assert.equal(l.estoque.repor({expositorId:'a',ofertaId:premium}).ok,true);
});
test('carência de reposição não impede venda remanescente e abatimento persiste até retorno elegível',()=>{
  const l=loja({planos:[{marcaId:'panaflash',raridade:'premium'}]});montar(l,'a','premium');abrir(l);
  const premium=id('panaflash','premium');
  l.estoque.repor({expositorId:'a',ofertaId:premium,quantidade:2});
  assert.equal(l.estoque.suspenderReposicao(premium,4).ok,true);
  reservar(l,'r','c',premium);pagar(l);
  fechar(l);abrir(l,2);assert.equal(l.estoque.resumoOferta(premium).total,14);
  fechar(l);abrir(l,3);fechar(l);abrir(l,4);
  const d=l.estoque.descartar({id:'avaria-1',ofertaId:premium});
  assert.equal(d.descarte.quantidade,14);assert.equal(d.descarte.custoCentavos,14*130000);
  assert.equal(l.estoque.descartar({id:'avaria-1',ofertaId:premium}).duplicado,true);
  assert.equal(l.estoque.relatorioDia().quantidadeVendida,0);assert.equal(l.estoque.relatorioDia().descarteCentavos,14*130000);
  fechar(l);abrir(l,5,1);assert.equal(l.estoque.resumoOferta(premium).abatimentoPendente,14);
  fechar(l);abrir(l,6,2);assert.equal(l.estoque.resumoOferta(premium).total,1);
  fechar(l);abrir(l,7,2);assert.equal(l.estoque.resumoOferta(premium).total,15);
});
test('remoção de expositor devolve unidades, não permite remover em meio a reserva; fechamento aguarda',()=>{
  const l=loja();montar(l);abrir(l);l.estoque.repor({expositorId:'a',ofertaId:id(),quantidade:2});reservar(l);
  assert.equal(l.estoque.removerExpositor('a').motivo,'reservas_pendentes');
  assert.equal(l.estoque.fecharDia().motivo,'reservas_pendentes');
  l.estoque.liberar('r');assert.equal(l.estoque.removerExpositor('a').ok,true);
  assert.equal(l.estoque.resumoOferta(id()).total,10);assert.equal(l.estoque.resumoOferta(id()).geral,10);
  fechar(l);assert.equal(l.estoque.fecharDia().duplicado,true);
});
test('suspensão de categoria se estende às superiores, não às inferiores',()=>{
  const l=loja({planos:[{marcaId:'panaflash',raridade:'premium'}]});
  l.contratos.bloquear({marcaId:'panaflash',raridade:'comum',ateMes:2});
  assert.equal(l.contratos.acesso(id('panaflash','simples'),{mes:1,reputacao:2}).ok,true);
  assert.equal(l.contratos.acesso(id('panaflash','comum'),{mes:1,reputacao:2}).ok,false);
  assert.equal(l.contratos.acesso(id('panaflash','premium'),{mes:1,reputacao:2}).ok,false);
});
test('segunda confirmação diferente do mesmo mês não altera contrato nem saldo',()=>{
  const l=loja();
  assert.equal(l.contratos.confirmarMes({mes:1,escolhas:[],reputacao:2}).motivo,'mes_ja_confirmado');
  assert.equal(l.contratos.contrato('panaflash').estado,'ativo');
  assert.equal(l.caixa.estado().livro.length,3);
});
test('quando marca volta a ser elegível, reequilibra gradualmente sem retirar mercadoria exposta',()=>{
  const ms=structuredClone(MARCAS_TESTE);
  ms[1].ofertas[0].reputacaoVendaMinima=2;
  ms[0].ofertas[0].cotaDiaria=15;
  ms[2].ofertas[0].cotaDiaria=15;
  const l=loja({rep:1,catalogo:ms});montar(l);abrir(l);reporTudo(l);
  const inicial=l.estoque.painelExpositor('a');
  assert.equal(inicial.expostas,15);assert.equal(inicial.marcas.some(x=>x.marcaId==='tgl'),false);
  fechar(l);abrir(l,2,2);
  const depois=l.estoque.painelExpositor('a');
  assert.equal(depois.expostas,15);assert.equal(depois.marcas.find(x=>x.marcaId==='tgl').expostas,0);
  assert.equal(l.estoque.proximaReposicao(),null);
  const m=depois.marcas.find(x=>x.marcaId==='panaflash');
  reservar(l,'r','c',m.ofertaId);pagar(l);
  assert.equal(l.estoque.proximaReposicao().ofertaId,id('tgl'));
  reporTudo(l);
  assert.equal(l.estoque.painelExpositor('a').marcas.find(x=>x.marcaId==='tgl').expostas,1);
});
test('conservação de unidades e exclusividade em dez dias de operações determinísticas',()=>{
  const l=loja();montar(l,'a');montar(l,'b');
  let seed=99,seq=0;
  const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n;};
  for(let dia=1;dia<=10;dia++){
    abrir(l,dia);
    for(let passo=0;passo<100;passo++){
      if(rand(3)===0){
        const t=l.estoque.proximaReposicao();if(t) assert.equal(l.estoque.repor(t).ok,true);
      } else {
        const e=rand(2)?'a':'b',p=l.estoque.painelExpositor(e);
        const ms=p.marcas.filter(m=>m.livres>0);
        if(ms.length){
          const m=ms[rand(ms.length)],r='r'+(++seq);
          assert.equal(reservar(l,r,'c',m.ofertaId,e).ok,true);
          if(rand(3)===0) assert.equal(l.estoque.liberar(r).ok,true);
          else assert.equal(pagar(l,[r],'p'+seq).ok,true);
        }
      }
      const estado=l.estoque.estado();
      for(const m of marcas){
        const o=id(m),s=l.estoque.resumoOferta(o);
        const entradas=estado.entradas.filter(x=>x.ofertaId===o).reduce((a,b)=>a+b.quantidade,0);
        const vendas=estado.vendas.flatMap(x=>x.itens).filter(x=>x.ofertaId===o).length;
        assert.equal(s.total,entradas-vendas);assert.ok(s.geral>=0&&s.reservadas<=s.expostas);
      }
      for(const p of estado.expositores) assert.ok(p.expostas<=p.capacidade);
    }
    fechar(l);
  }
});
