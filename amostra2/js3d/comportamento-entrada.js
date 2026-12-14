import {PESOS_COMPORTAMENTOS_CLIENTES_TESTE} from '../dados/comportamentos-clientes-teste.js';
export const MODOS_ENTRADA_TESTE=['automatico','produto','aguardar','vendedor'];
export function sortearComportamento(rng=()=>Math.random(),pesos=PESOS_COMPORTAMENTOS_CLIENTES_TESTE){
  const entradas=['produto','aguardar','vendedor'].map(m=>[m,pesos[m]]);
  if(entradas.some(([,p])=>!Number.isFinite(p)||p<0) ||
      entradas.reduce((s,[,p])=>s+p,0)!==100)throw Error('Pesos de comportamento TESTE inválidos');
  const valor=rng();
  if(!Number.isFinite(valor)||valor<0||valor>=1)throw Error('Sorteio de comportamento inválido');
  const sorteio=valor*100;
  let soma=0;
  for(const [modo,peso]of entradas){soma+=peso;if(sorteio<soma)return modo;}
}
export function definirComportamentoEntrada(c,modo='automatico',rng=()=>Math.random()){
  const r=c.rotina;
  if(r.comportamentoDefinido)return r.comportamentoTeste;
  if(!MODOS_ENTRADA_TESTE.includes(modo))throw Error('Comportamento TESTE inválido');
  const escolhido=modo==='automatico'?sortearComportamento(rng):modo;
  r.comportamentoTeste=escolhido;r.origemComportamento=modo;r.comportamentoDefinido=true;
  return escolhido;
}
