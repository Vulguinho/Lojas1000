import {PATRULHA_TESTE} from '../dados/patrulha-teste.js';
import {kp} from './tiles-andar.js';
export function criarPatrulha({loja,movimento,postos,tilesExtras,rng=Math.random,config=PATRULHA_TESTE,espontaneas=null,refeitorio=null,reposicao=null,setores=null}){
 const estados=new Map();let ativa=true;
 const refs=()=>loja.ocupantesRef();
 const mesmoDestino=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y&&a.pav===b.pav;
 const pausa=()=>config.pausaSeg[0]+rng()*(config.pausaSeg[1]-config.pausaSeg[0]);
 const reservado=()=>new Set([...tilesExtras(),...refs().filter(o=>o.funcao==='vendedor'&&!o.atendimento)
  .flatMap(o=>{const t=estados.get(o.contratadoId)?.destino;return t?[kp(t.pav,t.x,t.y)]:[];})]);
 function escolher(o,s){
  const candidatos=[],vistos=new Set(),res=reservado();
  const raio=config.raioMin+rng()*(config.raioMax-config.raioMin);
  const incursao=!s.voltar && rng()<config.chanceIncursao;
  for(const p of postos.lista())for(const a of p.acessos){
   for(const [dx,dy]of [[0,0],[1,0],[-1,0],[0,1],[0,-1]]){
    const t={x:a.x+dx,y:a.y+dy,pav:p.pavimento},k=kp(t.pav,t.x,t.y);
    if(vistos.has(k)||res.has(k)||s.ultimos.includes(k))continue;vistos.add(k);
    if(o.pavimento===t.pav&&o.tile.x===t.x&&o.tile.y===t.y)continue;
    if(!loja.andavelEstatico(t.pav,t.x,t.y)||loja.emAreaProibida(t.pav,t.x,t.y))continue;
    const c=movimento.planejarRota(o.pavimento,o.tile,t.pav,t,o);if(!c?.length)continue;
    if(o.pavimento==='terreo'&&t.pav==='superior'&&!movimento.podeSubir(o))continue;
    const comp=o.especialidade===p.categoria;
    const peso=Math.min(1,raio/c.length)/(1+c.length/raio);
    candidatos.push({t,k,comp,peso,postoId:p.postoId});
   }
  }
  // [3.14] setorista: ocioso volta de preferência ao próprio setor (sem excluir os demais; incursões e atendimento fora seguem livres)
  const meu=setores?.setorDe(o.contratadoId);
  const noMeu=meu?candidatos.filter(c=>c.t.pav===meu.pavimento&&c.t.x>=meu.area.x-1&&c.t.y>=meu.area.y-1&&c.t.x<meu.area.x+meu.area.w+1&&c.t.y<meu.area.y+meu.area.h+1):[];
  const preferidos=noMeu.length&&!incursao?noMeu:candidatos.filter(c=>incursao?!c.comp:c.comp);
  const base=preferidos.length?preferidos:candidatos;
  const variados=base.filter(c=>!s.ultimosPostos.includes(c.postoId));
  const lista=variados.length?variados:base;
  if(!lista.length)return null;
  let n=rng()*lista.reduce((s,c)=>s+c.peso,0);
  for(const c of lista){n-=c.peso;if(n<=0)return c;}
  return lista.at(-1);
 }
 function tick(o,dt){
  if(!ativa)return;
  let s=estados.get(o.contratadoId);
  if(!s){s={pausa:pausa(),ultimos:[],ultimosPostos:[],destino:null,postoId:null,voltar:false};estados.set(o.contratadoId,s);}
  if(o.atendimento){
   espontaneas?.cancelar(o);refeitorio?.cancelar(o);reposicao?.cancelar(o);o.aguardandoVaga=false;
   s.destino=null;s.postoId=null;s.ocupado=true;return;
  }
  const urg=!!refeitorio?.urgente(o)&&!refeitorio.descansando(o.contratadoId);
  if(urg&&espontaneas?.ativo(o))espontaneas.cancelar(o); // 3.6: descanso urgente interrompe rotinas espontâneas
  if(urg&&refeitorio.ativo(o))refeitorio.cancelar(o);    // ... e visita espontânea ao refeitório (vai descansar de fato)
  if(urg&&reposicao?.ativo(o))reposicao.cancelar(o);      // 3.10: descanso urgente tem precedência sobre reposição
  if(espontaneas&&espontaneas.tick(o,dt)){o.fixo=true;return;}
  if(refeitorio&&refeitorio.tick(o,dt)){o.fixo=true;return;}
  if(reposicao&&reposicao.tick(o,dt)){o.fixo=true;return;}
  if(s.ocupado){s.ocupado=false;s.destino=null;s.postoId=null;s.pausa=pausa();}
  if(!ativa)return;
  if(/repon|transport|organiz|descans/i.test(o.estado??'')||o.carga||o.transportando){
   s.destino=null;s.postoId=null;return;
  }
  if(s.destino&&o.ordem&&!mesmoDestino(s.destino,o.ordem.destino)){s.destino=null;s.postoId=null;}
  if(urg&&!o.aguardandoVaga&&s.destino&&o.ordem&&!o.transito&&!o.atendimento){movimento.parar(o.contratadoId);s.destino=null;s.postoId=null;} // 3.6: abandona a ronda para descansar
  o.fixo=true; // impede o passeio legado; só a patrulha emite ordens ociosas.
  if(o.ordem||o.proximo||o.transito)return;
  if(s.destino){s.destino=null;s.postoId=null;s.pausa=pausa();}
  if(!urg&&(s.pausa-=dt)>0)return;
  if(refeitorio&&refeitorio.tentarDescanso(o)){s.pausa=pausa();return;}
  if(!urg&&!o.aguardandoVaga&&reposicao&&reposicao.tentar(o)){s.pausa=pausa();return;} // 3.10: reposição física antes das visitas casuais
  if(!urg&&espontaneas&&espontaneas.tentar(o)){s.pausa=pausa();return;} // 3.6: urgente sem vaga só faz ronda
  if(!urg&&refeitorio&&refeitorio.tentar(o)){s.pausa=pausa();return;} // 3.0: sorteio à parte, só quando a 2.9 não iniciou
  const c=escolher(o,s);
  if(!c){s.pausa=pausa();return;}
  if(movimento.ordenar(o.contratadoId,c.t).ok){
   s.destino={...c.t,postoId:c.postoId};s.postoId=c.postoId;s.voltar=!c.comp;
   s.ultimosPostos.push(c.postoId);if(s.ultimosPostos.length>config.memoriaExposicoes)s.ultimosPostos.shift();
   s.ultimos.push(c.k);if(s.ultimos.length>config.memoriaDestinos)s.ultimos.shift();
  }else s.pausa=pausa();
 }
 function reavaliar(){
  const vivos=new Set(refs().map(o=>o.contratadoId));
  for(const id of estados.keys())if(!vivos.has(id))estados.delete(id);
  for(const o of refs()){
   const s=estados.get(o.contratadoId);
   if(s?.destino&&o.ordem&&!mesmoDestino(s.destino,o.ordem.destino)){s.destino=null;s.postoId=null;}
   const t=s?.destino;
   if(t&&!o.atendimento&&(!postos.obter(s.postoId)||!loja.andavelEstatico(t.pav,t.x,t.y))){
    movimento.parar(o.contratadoId);s.destino=null;s.postoId=null;s.pausa=pausa();
   }
  }
 }
 return {tick,reavaliar,tilesReservados:()=>new Set(refs().filter(o=>!o.atendimento).flatMap(o=>{
  const t=estados.get(o.contratadoId)?.destino;return t?[kp(t.pav,t.x,t.y)]:[];
 })), 
  estado:o=>{if(!ativa)return 'ocioso';if(reposicao?.ativo(o))return reposicao.estado(o.contratadoId);if(refeitorio?.ativo(o)&&refeitorio.fase(o.contratadoId)==='indo')return 'indo_refeitorio';if(refeitorio?.ativo(o))return {beber:'bebendo_agua',micro:'usando_micro',mesa:'pausa_refeitorio'}[refeitorio.tipo(o.contratadoId)];if(espontaneas?.ativo(o))return {observar:'observando_produto',pausa:'pausa_natural',conversa:'conversando_colega'}[espontaneas.tipo(o.contratadoId)];const s=estados.get(o.contratadoId);return s?.destino?'patrulhando':s?'pausa_patrulha':'ocioso';},
  destino:id=>estados.get(id)?.destino??null,
  definirAtiva:v=>{ativa=!!v;if(!ativa)for(const o of refs()){reposicao?.cancelar(o);const s=estados.get(o.contratadoId);if(s?.destino&&!o.atendimento)movimento.parar(o.contratadoId);estados.delete(o.contratadoId);}},
 };
}
