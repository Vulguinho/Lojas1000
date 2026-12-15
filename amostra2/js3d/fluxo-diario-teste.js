// D-443/D-408. Entradas explícitas de laboratório, sem modificar a loja.
export function fluxoDiarioTeste({coracoes,diferentes,comuns,premium,estagio,evento},rng=Math.random){
 if(![coracoes,diferentes,comuns,premium].every(n=>Number.isSafeInteger(n)&&n>=0)
    ||comuns+premium>diferentes||![1,2,3].includes(estagio)||typeof evento!=='boolean')
  throw Error('Confira os dados D-443. Informe contagens inteiras e tipos distintos dentro do total.');
 const bonus=Math.min(evento?70:55,10*Math.floor(diferentes/5)+15*Math.floor(comuns/3)+20*premium);
 const dados=Array.from({length:evento?2:1},()=>{
  const r=rng();
  if(!(r>=0&&r<1))throw Error('Sorteio inválido');
  const dado=1+Math.floor(r*6);
  return coracoes>=3&&dado===1?2:dado;
 });
 const soma=dados.reduce((a,b)=>a+b);
 const fator=evento?(soma<=3?110:soma<=6?125:soma<=9?140:soma<=11?155:170):[70,85,100,110,120,130][soma-1];
 // Arredondamento final ao inteiro mais próximo é provisório de TESTE.
 const total=Math.round((12+4*coracoes)*(100+bonus)*[100,115,130][estagio-1]*fator/1e6);
 return {total,bonus,dados,fator:fator/100};
}

// Mistura os bits do dia antes do gerador linear (finalizador MurmurHash3).
// Evita séries de faces iguais em dias consecutivos sem consumir sorteios da IA.
export function sementeDadoTeste(dia){
 let x=Math.imul(dia^(dia>>>16),0x85ebca6b);
 x=Math.imul(x^(x>>>13),0xc2b2ae35);
 return (x^(x>>>16))>>>0;
}
