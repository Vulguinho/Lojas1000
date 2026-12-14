import {kp} from './tiles-andar.js';
export function reservasInteracao(clientes,ignorar=null){
 return new Set(clientes.filter(c=>c!==ignorar).flatMap(c=>{
  const r=c.rotina;
  return [r.tile&&r.pav?kp(r.pav,r.tile.x,r.tile.y):null,
   r.guiaTile?kp(r.guiaTile.pav,r.guiaTile.x,r.guiaTile.y):null,
   r.tileVendedor?kp(r.tileVendedor.pav,r.tileVendedor.x,r.tileVendedor.y):null].filter(Boolean);
 }));
}
export function criarPosicoesInteracao({clientes,vendedores,loja,movimento}){
 function livre(c,v,t,pav,parados=true){
  if(!loja.andavelEstatico(pav,t.x,t.y))return false;
  if(reservasInteracao(clientes(),c).has(kp(pav,t.x,t.y)))return false;
  return ![...clientes(),...vendedores()].some(o=>o!==c&&o!==v&&o.pavimento===pav&&
   o.tile.x===t.x&&o.tile.y===t.y&&(!parados || (!o.ordem&&!o.proximo&&!o.transito)));
 }
 function par(c,v,tv,tc={...c.tile,pav:c.pavimento}){
  const pav=tv.pav??c.pavimento;
  if((tc.pav??c.pavimento)!==pav || Math.abs(tv.x-tc.x)+Math.abs(tv.y-tc.y)!==1)return false;
  if(!livre(c,v,tv,pav)||!livre(c,v,tc,pav))return false;
  const rota=movimento.planejarRota(pav,tc,pav,tv,v);
  return rota?.length===1;
 }
 return {livre,par,conversar:(c,v)=>par(c,v,{...v.tile,pav:v.pavimento})};
}
