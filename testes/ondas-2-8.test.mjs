const JANELA_210=Object.freeze({preparacao:0,aberta:210,encerramento:0,duracao:210,inicioChegadas:0,fimChegadas:210}); // [3.13] janela legada do teste (o jogo usa 270 s)
import test from 'node:test';
import assert from 'node:assert/strict';
import {gerarAgendaOndas as gerarAgendaOndasBase} from '../amostra2/js3d/agendamento-ondas.js';
const gerarAgendaOndas=(t,o={})=>gerarAgendaOndasBase(t,{janela:{inicioChegadas:0,fimChegadas:210},...o}); // [3.13] janela legada de 210 s nestes testes
const rng=seed=>()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
test('múltiplos dias conservam exatamente o total fornecido e a janela proporcional de TESTE',()=>{
 for(let dia=1;dia<=30;dia++)for(const total of [0,1,8,10,12,20,25,60]){
  const a=gerarAgendaOndas(total,{rng:rng(dia)});
  assert.equal(a.length,total);
  assert.ok(a.every((e,i)=>e.segundo>=0&&e.segundo<210&&(!i||e.segundo>a[i-1].segundo)));
 }
});
test('ondas e curva recebem o mesmo orçamento; dias variam e intervalos não são constantes',()=>{
 const a=gerarAgendaOndas(40,{rng:rng(1)}),b=gerarAgendaOndas(40,{rng:rng(2)});
 assert.notDeepEqual(a,b);assert.deepEqual(a,gerarAgendaOndas(40,{rng:rng(1)}));
 assert.equal(a.length,gerarAgendaOndas(40,{rng:rng(1),modo:'curva'}).length);
 const gaps=a.slice(1).map((e,i)=>+(e.segundo-a[i].segundo).toFixed(2));
 assert.ok(new Set(gaps).size>20);
});
test('macrocurva concentra o movimento no pico central em múltiplos expedientes',()=>{
 let pico=0,inicio=0,fim=0;
 for(let dia=1;dia<=100;dia++)for(const e of gerarAgendaOndas(120,{rng:rng(dia)})){
  if(e.segundo>=105&&e.segundo<126)pico++;
  if(e.segundo<42)inicio++;
  if(e.segundo>=168)fim++;
 }
 assert.ok(pico/21>inicio/42*1.5&&pico/21>fim/42*1.5);
});
import {criarCenarioFluxoTeste} from '../amostra2/js3d/cenario-fluxo-teste.js';
function laboratorio(emitir=()=>({ok:true,clienteId:'fixture'})){
 let auto=true,chamadas=0;
 const l=criarCenarioFluxoTeste({janela:JANELA_210,emitir:e=>{chamadas++;return emitir(e);},
  autoLegado:()=>auto,definirAutoLegado:v=>auto=v});
 return {l,auto:()=>auto,chamadas:()=>chamadas};
}
test('relógio isolado preserva orçamento e encerra em 210 segundos reais ativos, velocidade única',()=>{
 for(const total of [8,10,12,20,25])for(const modo of ['regular','ondas']){
  const t=laboratorio();t.l.iniciar({total,modo,semente:7});
  for(let i=0;i<4200;i++)t.l.avancar(.05);
  const r=t.l.resumo();
  assert.equal(r.tempo,210);assert.equal(r.estado,'pronto_finalizar');assert.equal(r.entraram,total);
  assert.equal(r.futuros+r.adiados+r.naoEntraram,0);
  assert.ok(t.l.registros().every(e=>e.registradoEm>=0&&e.registradoEm<210));
  assert.equal(t.auto(),false);t.l.finalizar();t.l.voltarAoLegado();assert.equal(t.auto(),true);
 }
});
test('lotação/entrada indisponível adia eventos sem ultrapassar a capacidade e contabiliza os não admitidos',()=>{
 const t=laboratorio(()=>({ok:false,motivo:'loja cheia'}));t.l.iniciar({total:48,semente:4});
 for(let i=0;i<4200;i++){
  t.l.avancar(.05);
  const r=t.l.resumo();assert.equal(r.previstos,r.futuros+r.adiados+r.entraram+r.naoEntraram+r.cancelados);
 }
 assert.equal(t.l.resumo().naoEntraram,48);assert.equal(t.l.resumo().entraram,0);
 assert.ok(t.chamadas()<400);
 const antes=t.chamadas();t.l.avancar(100);assert.equal(t.chamadas(),antes);
});
test('retentativa técnica admite quando há vaga e não cria rajada simultânea',()=>{
 const tempos=[],t=laboratorio(e=>{if(e.segundo<126)return {ok:false,motivo:'limite'};
  tempos.push(e.segundo);return {ok:true,clienteId:'c'+tempos.length};});
 t.l.iniciar({total:24,semente:12});for(let i=0;i<4200;i++)t.l.avancar(.05);
 assert.equal(t.l.resumo().entraram,24);
 assert.ok(tempos.slice(1).every((e,i)=>e-tempos[i]>=.75-1e-7));
});
test('não permite pular expediente por reinício, Finalizar ou fluxo legado',()=>{
 const t=laboratorio();assert.throws(()=>t.l.iniciar({total:null}));
 t.l.iniciar({total:12});assert.equal(t.chamadas(),1);assert.equal(t.l.registros()[0].registradoEm,0);
 assert.throws(()=>t.l.finalizar(),/Aguarde/);assert.throws(()=>t.l.voltarAoLegado(),/Finalize/);
 assert.throws(()=>t.l.iniciar({total:8}),/Finalize/);
 for(let i=0;i<4200;i++)t.l.avancar(.05);
 t.l.finalizar();const fechado=t.l.resumo();
 t.l.avancar(1000);assert.equal(t.l.resumo().tempo,fechado.tempo);
 t.l.iniciar({total:8});assert.equal(t.l.resumo().tempo,0);
});
test('horários variam entre dias com os mesmos totais, sem consumir RNG de venda',()=>{
 const t=laboratorio();t.l.iniciar({total:24,semente:1});const a=t.l.agenda();
 for(let i=0;i<4200;i++)t.l.avancar(.05);t.l.finalizar();t.l.iniciar({total:24,semente:2});const b=t.l.agenda();
 assert.equal(a.length,b.length);assert.notDeepEqual(a,b);
});

test('pausa congela relógio, agenda e tentativas; retomada completa os 210 s ativos',()=>{
 const t=laboratorio();t.l.iniciar({total:10});
 for(let i=0;i<1000;i++)t.l.avancar(.05);
 t.l.alternarPausa();const antes=t.l.resumo(),chamadas=t.chamadas();
 for(let i=0;i<500;i++)assert.equal(t.l.avancar(.1),0);
 assert.deepEqual(t.l.resumo(),antes);assert.equal(t.chamadas(),chamadas);
 assert.throws(()=>t.l.iniciar({total:8}),/Finalize/);
 t.l.alternarPausa();for(let i=0;i<3200;i++)t.l.avancar(.05);
 assert.equal(t.l.resumo().tempo,210);assert.equal(t.l.resumo().entraram,10);
});
test('2x é rejeitado e pausa não permite contornar o encerramento',()=>{
 const t=laboratorio();assert.throws(()=>t.l.iniciar({total:8,velocidade:2}),/inválida/);
 t.l.iniciar({total:8});t.l.alternarPausa();assert.throws(()=>t.l.voltarAoLegado(),/Finalize/);
 assert.throws(()=>t.l.finalizar(),/Aguarde/);assert.equal(t.auto(),false);
});
test('relógio de TESTE usa o tempo real recebido inclusive em quadros lentos',()=>{
 const t=laboratorio();t.l.iniciar({total:8});
 for(let i=0;i<1050;i++)t.l.avancar(.2);
 assert.equal(t.l.resumo().tempo,210);assert.equal(t.l.resumo().estado,'pronto_finalizar');
});

test('encerramento dispara uma vez e consolida somente após todos saírem',()=>{
 let restantes=2,fechamentos=0,consolidados=0;
 const l=criarCenarioFluxoTeste({janela:JANELA_210,emitir:()=>({ok:true}),autoLegado:()=>false,definirAutoLegado:()=>{},
  clientesRestantes:()=>restantes,encerrarOperacao:()=>fechamentos++,consolidar:()=>({seq:++consolidados})});
 l.iniciar({total:8});for(let i=0;i<4200;i++)l.avancar(.05);
 assert.equal(l.resumo().estado,'encerrando');assert.equal(fechamentos,1);
 assert.throws(()=>l.finalizar(),/Aguarde/);assert.equal(consolidados,0);
 l.avancar(60);assert.equal(fechamentos,1);assert.equal(l.resumo().tempo,210);
 restantes=0;l.verificarSaidas();assert.equal(l.resumo().estado,'pronto_finalizar');
 assert.equal(l.finalizar().resultados.seq,1);assert.throws(()=>l.finalizar(),/Aguarde/);
 assert.equal(consolidados,1);assert.equal(l.resumo().estado,'organizando');
});
test('a primeira entrada é imediata em ambos os modos, sem rajada inicial',()=>{
 for(const modo of ['regular','ondas'])for(const total of [8,10,12,20,25]){
  const t=laboratorio();t.l.iniciar({modo,total});
  assert.equal(t.chamadas(),1);assert.equal(t.l.agenda()[0].segundo,0);
  assert.equal(t.l.resumo().tempo,0);assert.equal(t.l.resumo().entraram,1);
  t.l.avancar(.01);assert.equal(t.chamadas(),1);
 }
});

test('Early Game não recria janela de preparação após a primeira chegada',()=>{
 for(let dia=1;dia<=100;dia++)for(const n of [8,10,12]){
  const a=gerarAgendaOndas(n,{rng:rng(dia)});
  const gaps=a.slice(1).map((e,i)=>e.segundo-a[i].segundo);
  assert.equal(a[0].segundo,0);
  assert.ok(Math.max(...gaps)<210/n*2,'intervalo excessivo no cenário de TESTE');
 }
});

test('20 e 25 eventos preservam a janela integral e não têm intervalos artificiais longos',()=>{
 for(let dia=1;dia<=100;dia++)for(const n of [20,25]){
  const a=gerarAgendaOndas(n,{rng:rng(dia)});assert.equal(a.length,n);assert.equal(a[0].segundo,0);
  // Tolerância de QA para estes cenários, não limite ou regra nova do agendador.
  assert.ok(Math.max(...a.slice(1).map((e,i)=>e.segundo-a[i].segundo))<30);
  assert.ok(a.every(e=>e.segundo<210));
 }
});
