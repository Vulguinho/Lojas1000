// Lojas 1000 — M4.8: DADOS EDITÁVEIS das estruturas construíveis a partir do catálogo.
// Separa a ESTRUTURA FÍSICA (o que ocupa a grade) do PRODUTO do catálogo (o que ela pode expor).
// Só entra aqui o que tem tamanho definido no GDD; o resto simplesmente não existe aqui e aparece como "A definir".
// Altura e cor são PROVISÓRIAS (só para a prévia/cena de teste), não são decisão de arte.
// `w` = largura (eixo x) e `h` = profundidade (eixo y da grade), em tiles, sem rotação.
//   tipo 'peca_unica': o produto É a peça (o registro guarda o `produtoId`).
//   tipo 'expositor': estrutura que depois poderá receber produtos; nasce sem produto (`produtoId: null`);
//                     `aceitaProdutos` é só a lista de produtos do catálogo que ela poderá expor no futuro.
export const ESTRUTURAS = {
  cama:                  { nome: 'Cama',                   tipo: 'peca_unica', w: 2, h: 3, alt: 0.6, cor: 0xb89b7a, fonte: 'D-112 (peça única 2×3)' },
  sofa:                  { nome: 'Sofá',                   tipo: 'peca_unica', w: 3, h: 2, alt: 0.9, cor: 0xd8c7a1, fonte: 'D-226 (3 de largura × 2 de profundidade)' },
  lavadora:              { nome: 'Lavadora',               tipo: 'peca_unica', w: 2, h: 2, alt: 1.0, cor: 0xd9dde0, fonte: 'D-356 (2×2, peça única)' },
  setor_refrigerador:    { nome: 'Setor de refrigeradores', tipo: 'expositor', w: 1, h: 2, alt: 1.8, cor: 0xc7ccd1, fonte: 'D-225 (setor mínimo 1×2)', aceitaProdutos: ['refrigerador'] },
  setor_tv:              { nome: 'Prateleira de TVs',      tipo: 'expositor', w: 1, h: 2, alt: 1.8, cor: 0x4d5a6a, fonte: 'D-314 (exposição 1×2)', aceitaProdutos: ['televisor'] },
  expositor_celulares:   { nome: 'Expositor de celulares', tipo: 'expositor', w: 1, h: 1, alt: 1.2, cor: 0x6f5aa8, fonte: 'D-651 (tamanho TESTE 1×1)', aceitaProdutos: ['celular'] },
  expositor_ar:          { nome: 'Expositor de ar-condicionado', tipo: 'expositor', w: 1, h: 2, alt: 1.8, cor: 0x8fb4c9, fonte: 'D-651 (tamanho TESTE 1×2)', aceitaProdutos: ['ar-condicionado'] },
  prateleira_portateis:  { nome: 'Prateleira de portáteis', tipo: 'expositor', w: 1, h: 2, alt: 1.8, cor: 0x3f9d8f, fonte: 'D-356 (prateleira de portáteis 1×2)', aceitaProdutos: ['celular', 'cafeteira', 'aspirador', 'chapinha'] },
  // [3.14] D-674: expositores específicos do departamento de portáteis. Tamanhos/alturas TESTE; modelo 3D PROVISÓRIO (volume simples identificado).
  expositor_chapinhas:   { nome: 'Expositor de chapinhas', tipo: 'expositor', w: 1, h: 1, alt: 1.2, cor: 0xb5527a, fonte: 'D-674 (tamanho TESTE 1×1)', aceitaProdutos: ['chapinha'], provisorio: true },
  expositor_notebooks:   { nome: 'Expositor de notebooks', tipo: 'expositor', w: 1, h: 2, alt: 1.2, cor: 0x4a6fa5, fonte: 'D-674 (tamanho TESTE 1×2)', aceitaProdutos: ['notebook'], provisorio: true },
  expositor_caixas_som:  { nome: 'Expositor de caixas de som premium', tipo: 'expositor', w: 1, h: 1, alt: 1.5, cor: 0x23262f, fonte: 'D-674 (tamanho TESTE 1×1)', aceitaProdutos: ['caixa-som'], provisorio: true },
};

// Produto do catálogo → estrutura que ele constrói. Produto ausente = tamanho indefinido ("A definir"): não constrói.
// Celular, cafeteira e aspirador usam a MESMA estrutura física (decisão do projeto).
export const PRODUTO_PARA_ESTRUTURA = {
  cama: 'cama', sofa: 'sofa', lavadora: 'lavadora',
  refrigerador: 'setor_refrigerador', televisor: 'setor_tv',
  celular: 'prateleira_portateis', cafeteira: 'prateleira_portateis', aspirador: 'prateleira_portateis', chapinha: 'prateleira_portateis',
};

// [3.11c, D-651] Entradas da categoria "Expositores" do catálogo → estrutura. Os produtos acima continuam construindo o que construíam
// (compatibilidade); o catálogo mostra "Precisa de expositor" para os produtos de EXPOSITOR_DO_PRODUTO.
Object.assign(PRODUTO_PARA_ESTRUTURA, {
  'expositor-tv': 'setor_tv', 'expositor-portateis': 'prateleira_portateis', 'expositor-celulares': 'expositor_celulares', 'expositor-ar': 'expositor_ar',
  'expositor-chapinhas': 'expositor_chapinhas', 'expositor-notebooks': 'expositor_notebooks', 'expositor-caixas-som': 'expositor_caixas_som', // [3.14]
});
// produto que NÃO se expõe sozinho → entrada do catálogo do expositor que o recebe (atalho "Precisa de expositor")
export const EXPOSITOR_DO_PRODUTO = {
  televisor: 'expositor-tv', celular: 'expositor-celulares', cafeteira: 'expositor-portateis', aspirador: 'expositor-portateis', 'ar-condicionado': 'expositor-ar',
  chapinha: 'expositor-chapinhas', notebook: 'expositor-notebooks', 'caixa-som': 'expositor-caixas-som', // [3.14]
};
