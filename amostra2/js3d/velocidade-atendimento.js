import {PATRULHA_TESTE} from '../dados/patrulha-teste.js';
export function velocidadeAtendimento(v,ativo){
 const protegido=v.transportando || v.carga || /repon|transport|negoci/i.test(v.estado??'');
 if(ativo&&!protegido){
  if(!v.velocidadeAbordagem){
   const anterior=v.fatorVelocidade;
   v.velocidadeAbordagem={anterior,valor:(anterior??1)*PATRULHA_TESTE.velocidadeAtendimento};
   v.fatorVelocidade=v.velocidadeAbordagem.valor;
  }
 }else if(v.velocidadeAbordagem){
  const {anterior,valor}=v.velocidadeAbordagem;
  if(v.fatorVelocidade===valor){
   if(anterior===undefined)delete v.fatorVelocidade;else v.fatorVelocidade=anterior;
  }
  delete v.velocidadeAbordagem;
 }
}
