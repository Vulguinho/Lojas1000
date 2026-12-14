import {ESCOLHA_EXPOSICOES_TESTE as CONFIG} from '../dados/escolha-exposicoes-teste.js';
export function criarEscolhaExposicoes({postos,clientes,candidato,rng=Math.random,config=CONFIG}){
 return function escolher(c,excluir=null,estrito=false){
  let opcoes=[];
  for(const p of postos.lista()){
   if(p.postoId===excluir || (c.rotina.bloqueios?.get(p.postoId)??0)>0)continue;
   if(c.rotina.desejo && p.produtoId!==c.rotina.desejo)continue;
   if(estrito&&!p.produtoId)continue;
   const m=candidato(c,p,estrito);if(!m)continue;
   opcoes.push({p,m});
  }
  if(!opcoes.length)return null;
  // Sem desejo prévio, preserva a escolha inicial dentre produtos reais disponíveis.
  // Depois disso, só troca de exposição equivalente, nunca de produto por conveniência.
  if(!c.rotina.desejo){
   const p=opcoes[Math.floor(rng()*opcoes.length)].p;
   if(p.produtoId)c.rotina.desejo=p.produtoId;
   opcoes=opcoes.filter(o=>o.p.produtoId===p.produtoId);
  }
  for(const o of opcoes){
   const perto=clientes().filter(x=>x!==c&&(x.rotina.postoId===o.p.postoId ||
    (x.pavimento===o.p.pavimento && o.p.acessos.some(a=>Math.abs(a.x-x.tile.x)+Math.abs(a.y-x.tile.y)<=config.raioClientesProximos)))).length;
   o.peso=1/(1+o.m.passos/config.escalaDistancia)/(1+perto*config.penalidadeConcentracao);
  }
  let n=rng()*opcoes.reduce((s,o)=>s+o.peso,0),escolhida=opcoes.at(-1);
  for(const o of opcoes){n-=o.peso;if(n<=0){escolhida=o;break;}}
  return {...escolhida.m,postoId:escolhida.p.postoId,pav:escolhida.p.pavimento};
 };
}
