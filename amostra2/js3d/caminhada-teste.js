import {CAMINHADA_TESTE as C} from '../dados/caminhada-teste.js';
export function criarCaminhadaTeste(){
 let modo=C.modoInicial;
 function definir(valor){
  if(!['normal','dinamico','dinamico13225','dinamico145475'].includes(valor))throw Error('Modo de caminhada TESTE inválido');
  modo=valor;
 }
 // Calculado por passo, nunca gravado em fatorVelocidade: não acumula com trocas/convocações.
 const multiplicador=o=>(o?.clienteId!=null||o?.funcao==='vendedor')?C[modo]:1;
 return {definir,multiplicador,estado:()=>({modo,multiplicador:C[modo],teste:true})};
}
