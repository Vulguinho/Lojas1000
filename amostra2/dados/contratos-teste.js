import {MARCA_INAUGURAL} from './balanceamento-teste.js';
// Exclusivamente TESTE do núcleo comercial. Não utilizar estes valores como catálogo oficial.
// As marcas são os exemplos de D-579; preços, custos, mensalidades, cotas e requisitos
// abaixo foram escolhidos somente para exercitar invariantes do laboratório.
export const CATALOGO_MARCAS_OFICIAL = Object.freeze([]); // D-539: a definir.
const planos = () => ({
  simples:{mensalidadeCentavos:10000,reputacaoMinima:0},
  comum:{mensalidadeCentavos:18000,reputacaoMinima:1},
  premium:{mensalidadeCentavos:30000,reputacaoMinima:2},
});
const tv = (raridade,cota,preco,custo,reputacao) => ({
  produtoId:'televisor',raridade,cotaDiaria:cota,precoCentavos:preco,custoCentavos:custo,
  requisitos:{reputacaoMinima:reputacao,marcos:[],pagamentoCentavos:0},
  reputacaoVendaMinima:reputacao,
});
export const MARCAS_TESTE = ['panaflash','tgl','filcons'].map((id,i)=>({
  id,nome:['Panaflash','TGL','Filcons'][i],teste:true,planos:planos(),
  ofertas:[tv('simples',[10,7,5][i],100000,70000,0),
    tv('comum',10,140000,90000,1),tv('premium',15,200000,130000,2)],
}));
// ---- 3.11d: fabricantes do GDD (D-170/D-411/D-457/D-579) para o jogo. TUDO TESTE (D-539: nada disto é decisão do GDD). ----
// MARCAS_TESTE (acima) NÃO muda: o modo legado e os testes antigos dependem dela. O jogo usa MARCAS_JOGO_TESTE.
// Margem das fabricantes pagas ~16-19% (inaugural ~8-9%, D-649). Valores em centavos.
const ARRED = 100; // preços e custos em reais inteiros
const MARGENS = {simples: 0.16, comum: 0.17, premium: 0.18};
const RAR = ['simples', 'comum', 'premium'];
// linha de produto: preços [S,C,P], cotas diárias [S,C,P]; custo = preço × (1 − margem); pagamento de liberação da linha = % do preço (TESTE).
function linha(produtoId, precos, cotas, {repVenda = [0, 1, 2], pagSimples = null} = {}) {
  return RAR.map((raridade, i) => {
    const preco = precos[i], custo = Math.round(preco * (1 - MARGENS[raridade]) / ARRED) * ARRED;
    const pag = i === 0 && pagSimples != null ? pagSimples : Math.round(preco * [0.2, 0.35, 0.5][i] / 1000) * 1000;
    return {produtoId, raridade, cotaDiaria: cotas[i], precoCentavos: preco, custoCentavos: custo,
      requisitos: {reputacaoMinima: repVenda[i], marcos: [], pagamentoCentavos: pag}, reputacaoVendaMinima: repVenda[i]};
  });
}
const R$ = reais => reais * 100;
// Mensalidades [S,C,P] por fabricante (centavos) e requisitos de contrato por plano (`requisitosContrato`, D-3.11d).
// Reputação TESTE do jogo é fixa em 2 corações (COMERCIO_TESTE.reputacaoTeste): por isso nenhum requisito de reputação passa de 2.
const plano = (mensalidade, requisitosContrato) => ({mensalidadeCentavos: mensalidade, reputacaoMinima: 0, ...(requisitosContrato ? {requisitosContrato} : {})});
const fab = (id, nome, mensalidades, reqs, ofertas) => ({
  id, nome, teste: true,
  planos: Object.fromEntries(RAR.map((r, i) => [r, plano(mensalidades[i], reqs[i])])), ofertas: ofertas.flat(),
});
const MARCAS_PAGAS_TESTE = [
  // Panaflash: plano de ENTRADA do jogo (Simples sem requisitos além do pagamento e da linha, D-650); Comum/Premium escalonados.
  fab('panaflash', 'Panaflash', [10000, 18000, 30000], [
    undefined,
    {reputacaoMinima: 1, vendasMinimas: 150, planoAnterior: true},
    {reputacaoMinima: 2, vendasMinimas: 800, faturamentoMinimoCentavos: R$(600000), marcos: ['primeiro_mes_concluido'], planoAnterior: true},
  ], [linha('televisor', [100000, 150000, 220000], [10, 10, 15], {pagSimples: 0})]),
  fab('tgl', 'TGL', [10000, 18000, 30000], [
    {vendasMinimas: 10, vendasPorProduto: {televisor: 8}},
    {reputacaoMinima: 1, vendasMinimas: 200, faturamentoMinimoCentavos: R$(150000), planoAnterior: true},
    {reputacaoMinima: 2, vendasMinimas: 880, vendasPorProduto: {televisor: 400}, marcos: ['dias_operados_20'], planoAnterior: true},
  ], [linha('televisor', [95000, 145000, 210000], [7, 10, 15])]),
  fab('filcons', 'Filcons', [10000, 18000, 30000], [
    {vendasMinimas: 20, faturamentoMinimoCentavos: R$(15000)},
    {reputacaoMinima: 1, vendasMinimas: 250, faturamentoMinimoCentavos: R$(200000), marcos: ['dias_operados_10'], planoAnterior: true},
    {reputacaoMinima: 2, vendasMinimas: 960, faturamentoMinimoCentavos: R$(720000), marcos: ['meses_concluidos_2'], planoAnterior: true},
  ], [linha('televisor', [105000, 155000, 230000], [5, 10, 15])]),
  // KING: sofás e camas (móveis de exposição direta).
  fab('king', 'KING', [12000, 22000, 36000], [
    {vendasMinimas: 25, vendasPorProduto: {sofa: 5}},
    {reputacaoMinima: 1, vendasMinimas: 250, vendasPorProduto: {sofa: 50}, faturamentoMinimoCentavos: R$(175000), planoAnterior: true},
    {reputacaoMinima: 2, vendasMinimas: 1040, vendasPorProduto: {sofa: 200}, faturamentoMinimoCentavos: R$(800000), marcos: ['meses_concluidos_2'], planoAnterior: true},
  ], [linha('sofa', [70000, 100000, 160000], [3, 3, 4]), linha('cama', [80000, 120000, 190000], [2, 2, 3])]),
  // Samzurb: celulares e refrigeradores.
  fab('samzurb', 'Samzurb', [14000, 26000, 42000], [
    {reputacaoMinima: 1, vendasMinimas: 40, marcos: ['dias_operados_5']},
    {reputacaoMinima: 1.5, vendasMinimas: 300, faturamentoMinimoCentavos: R$(250000), marcos: ['primeiro_mes_concluido'], planoAnterior: true},
    {reputacaoMinima: 2, vendasMinimas: 1120, faturamentoMinimoCentavos: R$(1000000), marcos: ['meses_concluidos_3'], planoAnterior: true},
  ], [linha('celular', [120000, 180000, 280000], [5, 6, 8]), linha('refrigerador', [160000, 240000, 360000], [2, 3, 3])]),
  // Mimdia: ar-condicionado.
  fab('mimdia', 'Mimdia', [11000, 20000, 34000], [
    {vendasMinimas: 50, faturamentoMinimoCentavos: R$(40000), marcos: ['primeiro_mes_concluido']},
    {reputacaoMinima: 1.5, vendasMinimas: 325, faturamentoMinimoCentavos: R$(275000), planoAnterior: true},
    {reputacaoMinima: 2, vendasMinimas: 1200, faturamentoMinimoCentavos: R$(1040000), marcos: ['meses_concluidos_3'], planoAnterior: true},
  ], [linha('ar-condicionado', [140000, 210000, 320000], [2, 2, 3])]),
  // LV: lavadoras.
  fab('lv', 'LV', [12000, 22000, 36000], [
    {reputacaoMinima: 1.5, vendasMinimas: 60, vendasPorProduto: {sofa: 10}},
    {reputacaoMinima: 1.5, vendasMinimas: 350, faturamentoMinimoCentavos: R$(300000), marcos: ['meses_concluidos_2'], planoAnterior: true},
    {reputacaoMinima: 2, vendasMinimas: 1280, faturamentoMinimoCentavos: R$(1120000), marcos: ['meses_concluidos_3'], planoAnterior: true},
  ], [linha('lavadora', [130000, 190000, 290000], [2, 3, 3])]),
  // Pamponic: portáteis (cafeteira e aspirador) — a evolução natural da linha inaugural de portáteis.
  fab('pamponic', 'Pamponic', [8000, 15000, 25000], [
    {vendasMinimas: 15, vendasPorProduto: {cafeteira: 6, aspirador: 4}},
    {reputacaoMinima: 1, vendasMinimas: 175, vendasPorProduto: {cafeteira: 50, aspirador: 40}, planoAnterior: true},
    {reputacaoMinima: 2, vendasMinimas: 720, vendasPorProduto: {cafeteira: 200, aspirador: 160}, faturamentoMinimoCentavos: R$(480000), planoAnterior: true},
  ], [linha('cafeteira', [18000, 28000, 42000], [6, 6, 8]), linha('aspirador', [28000, 42000, 65000], [4, 5, 6]),
    // [3.14] D-674 (TESTE): chapinhas em todas as raridades; notebooks só Comum e Premium (progressão aprovada dos expositores)
    linha('chapinha', [13000, 19000, 28000], [6, 6, 8]), linha('notebook', [0, 250000, 400000], [0, 3, 4]).filter(o => o.raridade !== 'simples')]),
  // [3.14] D-674: VIBRAX — marca fictícia inicial das caixas de som premium (só a linha Premium existe; sem planos Simples/Comum).
  {id: 'vibrax', nome: 'VIBRAX', teste: true,
    planos: {premium: plano(40000, {reputacaoMinima: 2, vendasMinimas: 300, faturamentoMinimoCentavos: R$(400000), marcos: ['primeiro_mes_concluido']})},
    ofertas: linha('caixa-som', [0, 0, 180000], [0, 0, 4]).filter(o => o.raridade === 'premium')},
];
// 3.11c/3.11d (D-649): conjunto usado pelo jogo = marca inaugural (primeiro item, garantida, sem requisitos) + fabricantes do GDD.
export const MARCAS_JOGO_TESTE = [structuredClone(MARCA_INAUGURAL), ...MARCAS_PAGAS_TESTE.map(m => structuredClone(m))];
