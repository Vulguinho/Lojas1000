import {gerarAgendaOndas} from './agendamento-ondas.js';
import {JANELA_EXPEDIENTE as JPADRAO,LABORATORIO_FLUXO_TESTE as C} from '../dados/ondas-clientes-teste.js';
export const rngDiaTeste=semente=>()=>{semente=(Math.imul(1664525,semente)+1013904223)>>>0;return semente/4294967296;};
// D-517: relógio TESTE; eventos adiados NÃO representam fila externa D-444.
export function criarCenarioFluxoTeste({emitir,autoLegado,definirAutoLegado,config=C,
 iniciarOperacao=()=>{},encerrarOperacao=()=>{},clientesRestantes=()=>0,
 consolidar=()=>({}),aoVoltar=()=>{},aoAbrirLoja=()=>{},janela=JPADRAO,forcarSaidas=()=>0,gracaFinalSeg=6}){
 const J=janela;
 let estado='inativo',tempo=0,agenda=[],indice=0,pendentes=[],registros=[];
 let ultimaConfig=null,anterior=null,proximaTentativa=0,admissoesEncerradas=false,seq=0;
 let dadosInicio=null,fechamento=null,vel=1,anunciou=false,plano=null,monitor=null,esperaFinal=0;
 const novoMonitor=()=>({saidasForcadas:0,bloqueios:{entrada:0,lotacao:0,circulacao:0},atrasoTotal:0,atrasoMax:0,picoAdiados:0,picoSimultaneos:0,porMotivo:{}});
 const classificar=m=>/entrada/i.test(m??'')?'entrada':/limite|lota/i.test(m??'')?'lotacao':'circulacao'; // [3.14] entrada ocupada · loja cheia · demais (circulação/rota)
 const podeIniciar=()=>estado==='inativo'||estado==='organizando';
 const podeVoltar=()=>estado==='organizando';
 function despachar(){
  while(indice<agenda.length&&agenda[indice].segundo<=tempo)pendentes.push({...agenda[indice++],tentativas:0});
  if(!pendentes.length||tempo<proximaTentativa)return;
  const e=pendentes[0],res=emitir({cenarioId:seq,eventoId:e.id,agendadoEm:e.segundo,segundo:tempo});
  e.tentativas++;proximaTentativa=tempo+config.intervaloTentativaSeg;
  if(res?.ok){pendentes.shift();const atraso=tempo-e.segundo;monitor.atrasoTotal+=atraso;monitor.atrasoMax=Math.max(monitor.atrasoMax,atraso);registros.push({...e,estado:'entrou',clienteId:res.clienteId,registradoEm:tempo,atrasoSeg:atraso});}
  else{e.motivo=res?.motivo??'Entrada indisponível';const c=classificar(e.motivo);monitor.bloqueios[c]++;monitor.porMotivo[e.motivo]=(monitor.porMotivo[e.motivo]??0)+1;}
  monitor.picoAdiados=Math.max(monitor.picoAdiados,pendentes.length);monitor.picoSimultaneos=Math.max(monitor.picoSimultaneos,clientesRestantes());
 }
 function iniciar({total,modo='ondas',semente=1,velocidade=1,pesos=null,plano:p=null}={}){
  if(!podeIniciar())throw Error('Finalize o turno atual após a saída dos clientes');
  if(!Number.isSafeInteger(total)||total<0||total>config.maxEventos)throw Error('Informe um total inteiro entre 0 e '+config.maxEventos+' (TESTE)');
  if(!['regular','ondas'].includes(modo)||velocidade!==1||!Number.isSafeInteger(semente)||semente<1)throw Error('Configuração TESTE inválida');
  const nova=modo==='ondas'?gerarAgendaOndas(total,{rng:rngDiaTeste(semente),janela:J,...(pesos?{config:{pesos,jitterIntervalo:.2}}:{})}):
   Array.from({length:total},(_,i)=>Object.freeze({id:i+1,segundo:i*(J.fimChegadas-J.inicioChegadas)/total}));
  if(anterior===null)anterior=autoLegado();
  definirAutoLegado(false);agenda=nova;indice=0;pendentes=[];registros=[];
  tempo=0;vel=1;anunciou=false;estado='executando';proximaTentativa=0;admissoesEncerradas=false;seq++;
  ultimaConfig={total,modo,semente,velocidade:1};fechamento=null;plano=p?structuredClone(p):null;monitor=novoMonitor();
  dadosInicio=iniciarOperacao();despachar(); // primeira tentativa no próprio toque, sem janela de preparo.
 }
 function encerrarAdmissoes(){
  if(admissoesEncerradas)return;
  admissoesEncerradas=true;
  for(const e of pendentes)registros.push({...e,estado:'nao_entrou',motivo:e.motivo??'Fim das chegadas TESTE',registradoEm:tempo});
  for(const e of agenda.slice(indice))registros.push({...e,estado:'nao_entrou',motivo:'Fim das chegadas TESTE',registradoEm:tempo});
  pendentes=[];indice=agenda.length;
 }
 function verificarSaidas(){
  if(estado==='encerrando'&&tempo>=J.duracao-1e-7&&clientesRestantes()===0)estado='pronto_finalizar';
 }
 // [correção 18/12] rede de segurança: zerado o relógio, a loja DEVE estar vazia. Se algum cliente ainda não saiu depois de `gracaFinalSeg`, é retirado
 // (conta em monitor.saidasForcadas para a causa ser investigada; não é o caminho normal: a saída física segue sendo a regra).
 function garantirLojaVazia(dt){
  if(estado!=='encerrando'||tempo<J.duracao-1e-7||clientesRestantes()===0){esperaFinal=0;return;}
  if((esperaFinal+=dt)<gracaFinalSeg)return;
  esperaFinal=0;const n=forcarSaidas();if(monitor)monitor.saidasForcadas+=n||0;verificarSaidas();
 }
 function avancar(dtReal){
  if(!Number.isFinite(dtReal)||dtReal<0)throw Error('Delta de tempo inválido');
  if(estado==='pausado')return 0;
  if(estado==='encerrando'){ // [3.13] o relógio segue até 270 s; o turno só fecha com a loja vazia
   tempo=Math.min(J.duracao,tempo+dtReal*vel);if(J.duracao-tempo<1e-7)tempo=J.duracao;
   verificarSaidas();garantirLojaVazia(dtReal*vel);return dtReal*vel; // a simulação segue mesmo com o relógio em 270 s (clientes ainda saindo)
  }
  if(estado!=='executando')return dtReal;
  const dtSim=Math.min(dtReal*vel,J.duracao-tempo);
  tempo=Math.min(J.duracao,tempo+dtSim);if(J.duracao-tempo<1e-7)tempo=J.duracao;
  if(!anunciou&&tempo>=J.preparacao-1e-7){anunciou=true;aoAbrirLoja();}
  if(tempo>=J.fimChegadas-1e-7){
   encerrarAdmissoes();estado='encerrando';encerrarOperacao();verificarSaidas();
  }else despachar();
  return dtSim;
 }
 function finalizar(){
  verificarSaidas();
  if(estado!=='pronto_finalizar')throw Error('Aguarde os 270 segundos e a saída física de todos os clientes');
  const resultados=consolidar(dadosInicio);
  fechamento={cenarioId:seq,tempo,config:{...ultimaConfig},entraram:registros.filter(e=>e.estado==='entrou').length,
   naoEntraram:registros.filter(e=>e.estado==='nao_entrou').length,resultados:structuredClone(resultados)};
  estado='organizando';vel=1;return structuredClone(fechamento);
 }
 function voltarAoLegado(){
  if(estado==='inativo')return;
  if(!podeVoltar())throw Error('Finalize o turno antes de voltar ao fluxo legado');
  aoVoltar();estado='inativo';definirAutoLegado(anterior??false);anterior=null;
 }
 const faseTurno=()=>tempo<J.preparacao?'preparacao':tempo<J.fimChegadas?'aberta':'encerramento',
 resumo=()=>({estado,tempo,velocidade:vel,faseTurno:faseTurno(),duracao:J.duracao,config:ultimaConfig&&{...ultimaConfig},
  previstos:agenda.length,futuros:agenda.length-indice,adiados:pendentes.length,
  entraram:registros.filter(r=>r.estado==='entrou').length,
  naoEntraram:registros.filter(r=>r.estado==='nao_entrou').length,cancelados:0,
  clientesRestantes:clientesRestantes(),fechamento:fechamento&&structuredClone(fechamento),
  plano:plano&&structuredClone(plano),monitor:monitor&&{...structuredClone(monitor),atrasoMedio:registros.filter(r=>r.estado==='entrou').length?monitor.atrasoTotal/registros.filter(r=>r.estado==='entrou').length:0}, // [3.14] agendados · admitidos · não admitidos + bloqueios
 });
 function alternarPausa(){if(estado==='executando')estado='pausado';else if(estado==='pausado')estado='executando';}
 function alternarVelocidade(){if(estado==='executando'||estado==='pausado'||estado==='encerrando')vel=vel===1?2:1;return vel;}
 return {tempoAtual:()=>estado==='inativo'||estado==='organizando'?null:{tempo,duracao:J.duracao},alternarVelocidade,velocidade:()=>vel,iniciar,avancar,finalizar,verificarSaidas,podeIniciar,podeVoltar,alternarPausa,
  pausado:()=>estado==='pausado',voltarAoLegado,resumo,selecionado:()=>estado!=='inativo',
  agenda:()=>agenda.map(e=>({...e})),registros:()=>registros.map(e=>({...e}))};
}
