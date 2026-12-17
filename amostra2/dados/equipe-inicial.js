// Lojas 1000 — Complementação 3.11 (D-648): DADOS da equipe inicial gratuita. Valores TESTE onde não houver decisão registrada.
// Toda partida nova começa com 3 vendedores Simples (status 2-1-1-1, D-251) e 1 operadora (a do 1º caixa, D-503).
// Contratação gratuita (sem taxa); salário normal de R$ 300/mês (D-661 restaura D-382/D-385/D-504). Concedida uma única vez por partida.
export const EQUIPE_INICIAL_CONFIG = {
  vendedores: 3,
  raridade: 'simples',
  status: '2-1-1-1',      // um dos quatro status (sorteado) recebe 2; os outros ficam com 1
  taxa: 0,
  salario: 300,           // R$/mês (D-382), mesma unidade da folha
  operadoraSalario: 300,  // operadora do 1º caixa: R$ 300/mês como os demais postos (D-385/D-504; cobrado pela folha dos caixas)
};
// Apresentação (somente exibição) da operadora do 1º caixa como 4ª carta. Não vira contratada: o posto é fixo (D-503).
export const OPERADORA_INICIAL_APRESENTACAO = {
  contratadoId: 'operadora-fixa-1', postoId: 'caixa-1', funcao: 'operadora_caixa',
  nome: 'Operadora do caixa 1', rotulo: 'Operadora de caixa', raridadeRotulo: 'Simples',
  retrato: { pele: '#e8b98f', cabelo: '#4a2f1b', roupa: '#6b7b8c' },
  descricao: 'Recebe o pagamento dos clientes no primeiro caixa.',
};
