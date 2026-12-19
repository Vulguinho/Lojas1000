// Lojas 1000 — Migração Three.js, M3.3: produtos de cada categoria do catálogo (M3.3 nomes; M3.5 detalhes).
// Fonte: apenas o que já está definido no GDD (D-453, D-460, D-114, D-161, D-226, D-356). Nada de
// preço, raridade, tamanho final, marca, desbloqueio ou regra — isso não existe nesta etapa.
// Categorias sem lista fechada no GDD mostram só os produtos que o GDD nomeia (ver "obs").
// M3.5 — detalhes de cada produto (campos opcionais; ausente/null = "A definir"):
//   descricao: texto curto só com fatos já escritos no GDD (tamanho, forma de colocar, categoria);
//   precoVenda: { valor, nota } — SÓ valores aprovados. Hoje só TV e refrigerador, nível simples (D-253);
//   custoAquisicao: não existe valor vigente em lugar nenhum: D-452 removeu a compra de estoque por
//     unidade (o "custo 700/1.200 por unidade" de D-253 era o preço de compra do estoque, superado), e
//     D-458 proíbe reaproveitar a "reposição" de D-189. Fica "A definir" com a nota abaixo.
//   custoMensal: D-450 — produto genérico tem custo mensal fixo por unidade exposta, SEM valor ainda;
//     D-451 (marca: proporcional às vendas) não se aplica enquanto não houver skins de marca (D-459/D-460).
// Os preços de venda das demais peças só existem como proposta (P-25, 💡 "NÃO é decisão"): não usados.
// M3.5b — versões de cada produto (D-161: modelos "simples, comum e premium"). Provisório: nesta etapa só
// o Simples está disponível; Comum e Premium aparecem bloqueados (sem regra de desbloqueio — não existe).
export const VERSOES = [
  { id: 'simples', nome: 'Simples', bloqueada: false },
  { id: 'comum', nome: 'Comum', bloqueada: true },
  { id: 'premium', nome: 'Premium', bloqueada: true },
];
// M3.7 — Raridades das skins especiais. A ordem de exibição vem SEMPRE do campo `ordem` (nunca da
// posição de cadastro). Nova raridade = nova linha aqui; a lógica de ordenação não muda.
export const RARIDADES = {
  rara:     { ordem: 1, nome: 'Rara',     fundo: '#7b3fa8' }, // roxo
  epica:    { ordem: 2, nome: 'Épica',    fundo: '#c0392b' }, // vermelho
  lendaria: { ordem: 3, nome: 'Lendária', fundo: '#e58a1f' }, // laranja
};
// Skins especiais por produto. Vazio de propósito: nomes, quantidade e atributos não estão definidos.
// Formato: SKINS_ESPECIAIS_POR_PRODUTO[idProduto] = [{ id, raridade: 'rara'|'epica'|'lendaria',
//   nome, desbloqueada, marca?, descricao?, custoAquisicao?, precoVenda?, custoMensal?, bonus?: [texto], condicao? }].
// Tudo que faltar aparece como "A definir". Nome e demais dados só são exibidos se desbloqueada === true (M3.8).
export const NOTA_MENSAL_MARCA = 'Proporcional às vendas da marca';
export const SKINS_ESPECIAIS_POR_PRODUTO = {};

// Skins de um produto ordenadas por raridade; mesma raridade mantém a ordem de cadastro (índice).
export function skinsOrdenadas(idProduto) {
  return (SKINS_ESPECIAIS_POR_PRODUTO[idProduto] || [])
    .map((k, i) => ({ k, i }))
    .filter(x => RARIDADES[x.k.raridade])
    .sort((a, b) => RARIDADES[a.k.raridade].ordem - RARIDADES[b.k.raridade].ordem || a.i - b.i)
    .map(x => x.k);
}
// Lista completa de versões na ordem obrigatória: Simples, Comum, Premium, Raras, Épicas, Lendárias.
export function versoesDoProduto(idProduto) {
  return VERSOES.concat(skinsOrdenadas(idProduto).map(k => {
    const aberta = !!k.desbloqueada;
    // Dados individuais SÓ saem daqui se a skin estiver desbloqueada: bloqueada nunca expõe
    // nome, marca, descrição, valores ou bônus (permanecem misteriosos). Condição de desbloqueio é informação pública.
    return {
      id: k.id, nome: aberta ? (k.nome || '') : '???', bloqueada: !aberta,
      skin: true, raridade: k.raridade, condicao: k.condicao || null,
      dados: aberta ? {
        marca: k.marca || null, descricao: k.descricao || null,
        custoAquisicao: k.custoAquisicao ?? null, precoVenda: k.precoVenda ?? null, custoMensal: k.custoMensal ?? null,
        bonus: Array.isArray(k.bonus) ? k.bonus : [],
      } : null,
    };
  }));
}

// M3.6 — `niveis` guarda, por produto, o que o GDD já diz sobre a aparência/forma dos níveis Comum e
// Premium (D-161, D-173/D-175, D-226, D-315). Ausente/null = "A definir". Preço, custo e condição de
// desbloqueio de Comum/Premium NÃO têm valor aprovado (D-253 só fecha o nível simples; as propostas da
// P-25 não são decisão) e ficam sempre "A definir".
export const NOTA_AQUISICAO = 'Sem compra de estoque';
export const NOTA_MENSAL = 'Fixo por unidade exposta';
export const NOTA_VENDA_SIMPLES = 'Nível simples · valor inicial';

export const PRODUTOS_POR_CATEGORIA = {
  // [3.11c, D-651] Expositores pertencem à loja; os produtos vêm das fabricantes. Custo, capacidade e produtos aceitos vêm de
  // dados/balanceamento-teste.js (EXPOSITORES). `estruturaId` liga a entrada à estrutura construída.
  expositores: [
    { id: 'expositor-tv', nome: 'Prateleira de TVs', expositor: true, estruturaId: 'setor_tv', descricao: 'Expõe televisores. Ocupa 1×2.' },
    { id: 'expositor-portateis', nome: 'Prateleira de portáteis', expositor: true, estruturaId: 'prateleira_portateis', descricao: 'Expõe portáteis variados: cafeteiras, aspiradores, celulares e chapinhas. Ocupa 1×2; você escolhe quais produtos ficam nela.' },
    { id: 'expositor-celulares', nome: 'Expositor de celulares', expositor: true, estruturaId: 'expositor_celulares', descricao: 'Expõe celulares. Ocupa 1×1.' },
    { id: 'expositor-chapinhas', nome: 'Expositor de chapinhas', expositor: true, estruturaId: 'expositor_chapinhas', descricao: 'Expõe chapinhas. Ocupa 1×1. Modelo 3D provisório.' }, // [3.14] D-674
    { id: 'expositor-notebooks', nome: 'Expositor de notebooks', expositor: true, estruturaId: 'expositor_notebooks', descricao: 'Expõe notebooks. Ocupa 1×2. Só nas versões Comum e Premium. Modelo 3D provisório.' },
    { id: 'expositor-caixas-som', nome: 'Expositor de caixas de som premium', expositor: true, estruturaId: 'expositor_caixas_som', descricao: 'Expõe caixas de som premium (VIBRAX). Ocupa 1×1. Só na versão Premium. Modelo 3D provisório.' },
    { id: 'expositor-ar', nome: 'Expositor de ar-condicionado', expositor: true, estruturaId: 'expositor_ar', descricao: 'Expõe aparelhos de ar-condicionado. Ocupa 1×2.' },
  ],
  camas: [
    { id: 'cama', nome: 'Cama', descricao: 'Peça única de 2×3, colocada manualmente pelo jogador.', niveis: { comum: 'Camas de casal.', premium: 'Camas king, com cabeceiras luxuosas.' } },                                  // D-114/D-356: cama (peça única)
    // obs: "colchões" aparece só no nome da categoria; o GDD não define um produto colchão
  ],
  guarda: [
    { id: 'guarda-solteiro', nome: 'Guarda-roupa solteiro', descricao: 'Guarda-roupa modelo de solteiro.' },      // D-460
    { id: 'guarda-casal', nome: 'Guarda-roupa casal', descricao: 'Guarda-roupa modelo de casal.' },            // D-460
  ],
  cozinha: [
    { id: 'armario-cozinha', nome: 'Armário de cozinha', descricao: 'Armário da categoria Cozinhas.' },         // D-460
    { id: 'balcao', nome: 'Balcão', descricao: 'Balcão da categoria Cozinhas.' },                              // D-460
    { id: 'cozinha-completa', nome: 'Cozinha completa', descricao: 'Cozinha completa, da categoria Cozinhas.' },          // D-460
  ],
  salas: [
    { id: 'sofa', nome: 'Sofá', descricao: 'Peça única, ocupa sempre 2×3 (3 de largura e 2 de profundidade), colocada pelo jogador.', niveis: { comum: 'Sofá de 3 lugares.', premium: 'Sofá de 3 lugares, com 1 lugar retrátil à frente (formato em L).' } },                                  // D-114/D-226
    { id: 'poltrona', nome: 'Poltrona', descricao: 'Faz parte do departamento de sofás e poltronas.' },                          // D-114 ("sofás e poltronas")
  ],
  mesas: [
    { id: 'mesa-pequena', nome: 'Mesa pequena', descricao: 'Mesa de tamanho pequeno.' },                  // D-460
    { id: 'mesa-media', nome: 'Mesa média', descricao: 'Mesa de tamanho médio.' },                      // D-460
    { id: 'mesa-grande', nome: 'Mesa grande', descricao: 'Mesa de tamanho grande.' },                    // D-460
    { id: 'conjunto-jantar', nome: 'Conjunto de jantar', descricao: 'Conjunto de jantar: mesa com cadeiras.' },         // D-460
  ],
  branca: [
    { id: 'refrigerador', nome: 'Refrigerador', descricao: 'Fica no chão e ocupa sempre 2 grids.', precoVenda: { valor: 1800, nota: NOTA_VENDA_SIMPLES }, niveis: { comum: 'Modelos cinzas Frost Free.', premium: 'Modelos pretos e cinzas de 2 portas.' } },                  // D-453
    { id: 'lavadora', nome: 'Lavadora', descricao: 'Peça única de 2×2, sem setor, colocada pelo jogador.', niveis: { comum: 'Máquinas robustas e cinza.', premium: 'Lava e seca pretas.' } },                          // D-453
    { id: 'fogao', nome: 'Fogão', descricao: 'Eletrodoméstico da Linha Branca.' },                                // D-453
    { id: 'ar-condicionado', nome: 'Ar-condicionado', descricao: 'Entra inicialmente na Linha Branca.' },            // D-453 (inicialmente)
  ],
  tvs: [
    { id: 'televisor', nome: 'Televisor', descricao: 'Exposta em prateleiras de 1×2 (6 TVs por prateleira no nível simples).', precoVenda: { valor: 900, nota: NOTA_VENDA_SIMPLES }, niveis: { comum: 'TVs maiores e mais slim, em prateleira de 2 andares (4 TVs).', premium: 'Uma TV grande sobre mesinha de exposição (1×2).' } },                        // D-114 (televisores)
    // obs: "Áudio" aparece só no nome da categoria; o GDD não define um produto de áudio
  ],
  portateis: [
    { id: 'celular', nome: 'Celular', descricao: 'Produto portátil, exposto em prateleira de 1×2.', niveis: { comum: 'Celulares smart.', premium: 'Celulares smart.' } },                            // D-161 (portáteis)
    { id: 'cafeteira', nome: 'Cafeteira', descricao: 'Produto portátil, exposto em prateleira de 1×2.', niveis: { comum: null, premium: 'Cafeteiras de sachê.' } },                        // D-161
    { id: 'aspirador', nome: 'Aspirador', descricao: 'Produto portátil, exposto em prateleira de 1×2.', niveis: { comum: 'Aspiradores.', premium: 'Robôs que limpam a casa.' } },
    { id: 'chapinha', nome: 'Chapinha', descricao: 'Produto portátil, exposto em prateleira de portáteis ou no expositor de chapinhas.', niveis: { comum: null, premium: null } }, // [3.14] D-674
    { id: 'notebook', nome: 'Notebook', descricao: 'Produto portátil, exposto no expositor de notebooks (Comum e Premium).', niveis: { comum: null, premium: null } },
    { id: 'caixa-som', nome: 'Caixa de som premium', descricao: 'Produto portátil premium da marca VIBRAX, exposto no expositor de caixas de som.', niveis: { comum: null, premium: null } },                        // D-161
  ],
};
