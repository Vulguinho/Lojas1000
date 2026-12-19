// BALANCEAMENTO TESTE da complementação da Etapa 3.11c. Dono: economia-comercial.
// TODOS os valores abaixo são TESTE (proposta aguardando aprovação do responsável); nenhum é decisão do GDD,
// exceto onde a decisão está citada. Valores em CENTAVOS inteiros. Nenhum outro módulo deve duplicar estes números.

// D-327: dinheiro inicial R$ 15.000 (aberto para rebalanceamento, D-525/D-649).
export const SALDO_INICIAL_CENTAVOS = 600000; // [19/12] D-694: R$ 6.000 (antes R$ 15.000)

// D-648 (revisto em 3.11d): equipe inicial (3 vendedores Simples 2-1-1-1 + operadora do 1º caixa) é gratuita na contratação (taxa 0),
// mas paga o salário normal de R$ 300/mês (D-382/D-385/D-504).
export const EQUIPE_INICIAL = Object.freeze({vendedores: 3, status: '2-1-1-1', raridade: 'simples', salario: 30000, taxa: 0, operadoraSalario: 30000});

// Nomes de exibição por produto (pt-BR, plural) e grupo de agrupamento na UI.
export const NOMES_PRODUTOS = Object.freeze({
  televisor: 'Televisores', sofa: 'Sofás', cafeteira: 'Cafeteiras', aspirador: 'Aspiradores', celular: 'Celulares',
  'ar-condicionado': 'Ar-condicionado', cama: 'Camas', lavadora: 'Lavadoras', refrigerador: 'Refrigeradores',
  liquidificador: 'Liquidificadores', microondas: 'Micro-ondas',
  chapinha: 'Chapinhas', notebook: 'Notebooks', 'caixa-som': 'Caixas de som premium', // [3.14] D-674
});

// ---- Marca inaugural (D-649). Formato de MARCAS_TESTE (dados/contratos-teste.js). ----
// Margem = (preço - custo) / preço. Simples ~8-10%; Comum ~15% (D-649: "um pouco maior").
const req = (reputacaoMinima, pagamentoCentavos) => ({reputacaoMinima, marcos: [], pagamentoCentavos});
const oferta = (produtoId, raridade, cota, preco, custo, reputacao, pagamento) => ({
  produtoId, raridade, cotaDiaria: cota, precoCentavos: preco, custoCentavos: custo,
  requisitos: req(reputacao, pagamento), reputacaoVendaMinima: reputacao,
});
export const MARCA_INAUGURAL = Object.freeze({
  id: 'inaugural', nome: 'Casa Básica', teste: true, inaugural: true, // nome provisório
  planos: {
    // D-649/D-650: mensalidade do mês 1 = 0; demais meses TESTE.
    simples: {mensalidadeCentavos: 10000, mensalidadeMes1Centavos: 0, reputacaoMinima: 0},
    comum: {mensalidadeCentavos: 18000, reputacaoMinima: 1},
  },
  ofertas: [
    // Simples: liberadas desde o início (pagamento 0, reputação 0). Margens: TV 8,9%, sofá 8,3%, cafeteira 8,0%, aspirador 8,0%.
    oferta('televisor', 'simples', 8, 90000, 82000, 0, 0),
    oferta('sofa', 'simples', 4, 60000, 55000, 0, 0),
    oferta('cafeteira', 'simples', 8, 15000, 13800, 0, 0),
    oferta('aspirador', 'simples', 6, 25000, 23000, 0, 0),
    oferta('chapinha', 'simples', 6, 12000, 11000, 0, 0), // [3.14] TESTE
    // Comum: liberáveis por requisitos (reputação + pagamento). Margens ~15%.
    oferta('televisor', 'comum', 6, 120000, 102000, 1, 60000),
    oferta('sofa', 'comum', 3, 80000, 68000, 1, 40000),
    oferta('cafeteira', 'comum', 6, 20000, 17000, 1, 15000),
    oferta('aspirador', 'comum', 4, 33000, 28000, 1, 20000),
    oferta('chapinha', 'comum', 4, 17000, 14500, 1, 12000), // [3.14] TESTE
  ],
});

// Lote gratuito do dia 1 (unidades Simples; custo 0 na venda; uma única vez por partida).
export const LOTE_INAUGURAL = Object.freeze({televisor: 6, sofa: 3, cafeteira: 6, aspirador: 4, chapinha: 6}); // [3.14] chapinha: TESTE

// D-698: taxa única sobre o faturamento efetivo das unidades GRATUITAS do lote inaugural vendidas no mês 1, cobrada no fechamento do mês 1 (20%, valor de teste aprovado).
export const TAXA_LOTE_INAUGURAL_PERCENTUAL = 20;

// ---- Expositores e áreas de exposição direta (D-651). ----
// w,h = tamanhos atuais da grade (não mudar). Capacidades: TV = D-581 (15/25/35); demais TESTE.
// Exposição direta tem custo de implantação MAIOR (D-651). Evolução cobra o custo de construção da raridade de destino (custoEvolucao, 3.11d).
const cap = (simples, comum, premium) => Object.freeze({simples, comum, premium});
export const EXPOSITORES = Object.freeze({
  setor_tv: Object.freeze({nome: 'Prateleira de TVs', categoria: 'televisor', produtos: ['televisor'], exposicaoDireta: false, w: 1, h: 2,
    capacidade: cap(15, 25, 35), custoCentavos: cap(100000, 230000, 400000)}),
  prateleira_portateis: Object.freeze({nome: 'Prateleira de portáteis', categoria: 'portateis', produtos: ['cafeteira', 'aspirador', 'celular', 'chapinha'] /* [3.14] vários tipos compatíveis ao mesmo tempo, dentro da capacidade; liquidificador e micro-ondas entram quando existirem */,
    exposicaoDireta: false, w: 1, h: 2, capacidade: cap(12, 18, 24), custoCentavos: cap(65000, 150000, 260000)}), // D-356 (1×2); capacidade TESTE
  expositor_celulares: Object.freeze({nome: 'Expositor de celulares', categoria: 'celular', produtos: ['celular'], exposicaoDireta: false, w: 1, h: 1,
    capacidade: cap(6, 10, 14), custoCentavos: cap(55000, 120000, 220000)}), // tamanho TESTE 1×1; D-695
  // [3.14] D-674: expositores específicos dos portáteis. `raridadesDisponiveis` = progressão aprovada (Notebooks: Comum e Premium; Caixas premium: só Premium).
  // Capacidades e custos TESTE (sem valor aprovado); os valores das raridades indisponíveis existem só porque o estoque exige as três capacidades (nunca são usados). A VIBRAX é a marca fictícia inicial das caixas de som premium.
  expositor_chapinhas: Object.freeze({nome: 'Expositor de chapinhas', categoria: 'chapinha', produtos: ['chapinha'], exposicaoDireta: false, w: 1, h: 1,
    capacidade: cap(6, 10, 14), custoCentavos: cap(30000, 60000, 100000), raridadesDisponiveis: Object.freeze(['simples', 'comum', 'premium'])}),
  expositor_notebooks: Object.freeze({nome: 'Expositor de notebooks', categoria: 'notebook', produtos: ['notebook'], exposicaoDireta: false, w: 1, h: 2,
    capacidade: cap(4, 6, 10), custoCentavos: cap(60000, 90000, 150000), raridadesDisponiveis: Object.freeze(['comum', 'premium'])}),
  expositor_caixas_som: Object.freeze({nome: 'Expositor de caixas de som premium', categoria: 'caixa-som', produtos: ['caixa-som'], exposicaoDireta: false, w: 1, h: 1,
    capacidade: cap(2, 4, 6), custoCentavos: cap(80000, 110000, 140000), raridadesDisponiveis: Object.freeze(['premium'])}),
  expositor_ar: Object.freeze({nome: 'Expositor de ar-condicionado', categoria: 'ar-condicionado', produtos: ['ar-condicionado'], exposicaoDireta: false, w: 1, h: 2,
    capacidade: cap(2, 3, 4), custoCentavos: cap(50000, 100000, 160000)}), // tamanho TESTE 1×2
  // Exposição direta (sem prateleira), área reservada.
  sofa: Object.freeze({nome: 'Área de sofás', categoria: 'sofa', produtos: ['sofa'], exposicaoDireta: true, w: 3, h: 2,
    capacidade: cap(3, 4, 6), custoCentavos: cap(150000, 300000, 500000)}), // D-226; D-695 (2×3)
  cama: Object.freeze({nome: 'Área de camas', categoria: 'cama', produtos: ['cama'], exposicaoDireta: true, w: 2, h: 3,
    capacidade: cap(2, 3, 4), custoCentavos: cap(150000, 300000, 500000)}), // D-695
  lavadora: Object.freeze({nome: 'Área de lavadoras', categoria: 'lavadora', produtos: ['lavadora'], exposicaoDireta: true, w: 2, h: 2,
    capacidade: cap(2, 3, 4), custoCentavos: cap(135000, 280000, 480000)}), // D-695
  setor_refrigerador: Object.freeze({nome: 'Área de refrigeradores', categoria: 'refrigerador', produtos: ['refrigerador'], exposicaoDireta: true, w: 1, h: 2,
    capacidade: cap(3, 4, 5), custoCentavos: cap(170000, 340000, 580000)}), // D-225; D-695 (1×2)
});

// D-650 (TESTE, aguardando aprovação): contrato assinado no meio do mês custa mensalidade × dias com entrega / 10,
// arredondado ao centavo (meio para cima); recusado se não houver dia com entrega no mês (ver contratos.valorAvulso).
export const CONTRATO_AVULSO = Object.freeze({
  regra: 'mensalidade × dias com entrega no mês / 10 (arredondado ao centavo)',
  diasPorMes: 10, // D-211
  recusaSemDiaComEntrega: true,
});
