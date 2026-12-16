// D-516/D-517: relógio isolado de TESTE, velocidade única; não é calendário oficial.
export const JANELA_EXPEDIENTE=Object.freeze({
 duracao:210,inicioChegadas:0,fimChegadas:210,
});
// Micro-ondas PROVISÓRIAS de TESTE. Não alteram o orçamento diário recebido.
export const ONDAS_CLIENTES_TESTE=Object.freeze({
 pesos:Object.freeze([2,3,4,6,5,3,2]), jitterIntervalo:.2,
});
// Limites técnicos/controles do laboratório; não são orçamento D-443 ou lotação.
// 3.7: 12 é só a referência de TESTE para três vendedores simples; 16/20/25 seguem como cenários de comparação. A quantidade real
// continua dependendo das regras do GDD (reputação, variedade, estágio, eventos, variação diária) e não é um limite por vendedores.
export const LABORATORIO_FLUXO_TESTE=Object.freeze({
 totalInicial:12,cenariosEarlyGame:Object.freeze([12,16,20,25]),maxEventos:1000,intervaloTentativaSeg:.75,sementeInicial:1,
});
