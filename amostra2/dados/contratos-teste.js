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
// 3.11c (D-649): conjunto usado pelo jogo = marca inaugural (primeiro item) + fabricantes TESTE de televisores.
export const MARCAS_JOGO_TESTE = [structuredClone(MARCA_INAUGURAL), ...MARCAS_TESTE];
