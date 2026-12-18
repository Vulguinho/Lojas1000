// Lojas 1000 — M4.1: DADOS EDITÁVEIS das cartas de funcionários (sem lógica de jogo).
// Para balancear, edite só este arquivo. Tudo que o GDD não define é `null` e aparece como "A definir".
// Fontes: D-282 (faixas e salários-base), D-381 (raridades), D-187 (especialidades), D-464 (atributos),
// D-466 (Lendária). Nenhum valor abaixo é novo: o que não está no GDD é null.

// ── Raridades ────────────────────────────────────────────────────────────────────────────
// ordem: posição de exibição. atributoMin/atributoMax: faixa de cada atributo (null = a definir).
// salarioBase: R$/mês (D-282); null = a definir. `cor`: cores PROVISÓRIAS da moldura (só a laranja da
// Lendária é aprovada, D-466; as demais são provisórias).
export const RARIDADES_CARTA = {
  simples:  { ordem: 1, rotulo: 'Simples',  cor: '#8d949c', atributoMin: 1, atributoMax: 3,    salarioBase: 800 },
  comum:    { ordem: 2, rotulo: 'Comum',    cor: '#3f7fd1', atributoMin: 2, atributoMax: 5,    salarioBase: 1200 },
  epica:    { ordem: 3, rotulo: 'Épica',    cor: '#8a4bc9', atributoMin: 5, atributoMax: 9,    salarioBase: 2200 }, // teto 9 (D-472)
  lendaria: { ordem: 4, rotulo: 'Lendária', cor: '#e58a1f', atributoMin: null, atributoMax: null, salarioBase: null, // salário a definir
    // D-466: exatamente UM atributo em 10 e os outros três em 9.
    distribuicao: { valorMaior: 10, quantidadeMaior: 1, valorDemais: 9 },
    // Regra FUTURA (não implementada na M4.1): qual atributo recebe o 10 será sorteado entre os quatro,
    // 25% cada. Aqui é só registro; nenhum código lê `sorteioDoMaior`.
    sorteioDoMaior: { chancePorAtributo: 0.25, implementado: false } },
};

// ── Atributos (D-464: Negociação→chance de venda; Fechamento→duração; Objeções→falhas; Humor→satisfação) ──
export const ATRIBUTOS_CARTA = [
  { id: 'negociacao', nome: 'Negociação', frase: 'Influencia a chance de venda' },
  { id: 'fechamento', nome: 'Fechamento', frase: 'Reduz a duração do atendimento' },
  { id: 'objecoes',   nome: 'Objeções',   frase: 'Protege contra falhas e negociações difíceis' },
  { id: 'humor',      nome: 'Humor',      frase: 'Influencia satisfação e reputação' },
];

// ── Especialidades (D-187) ───────────────────────────────────────────────────────────────
export const ESPECIALIDADES_CARTA = {
  geral:   { rotulo: 'Geral' },
  portatil: { rotulo: 'Portátil' },
};

// ── EXEMPLOS DE TESTE (nada abaixo é conteúdo oficial) ───────────────────────────────────
// Personagem (identidade) e carta (instância) têm identificadores SEPARADOS: a mesma personagem pode
// ter várias cartas (D-466: a Lendária é variante de uma identidade que poderia ser Épica).
// `especialidade` é FIXA por personagem. `raridades`: formas em que a identidade pode aparecer; a Lendária
// só existe para quem também tem forma Épica (D-466). Todos os 8 são DADOS DE TESTE, não o elenco oficial
// nem um limite de personagens. Nomes, especialidades e raridades são editáveis aqui.
// Kit 15 / cartas aprovadas: campo OPCIONAL `cartaOriginal` (slug do arquivo em assets-ui/cartas/individuais/, ex.: 'thaiti') liga um personagem à sua carta ORIGINAL.
// Hoje NENHUM personagem tem esse campo: o manifesto (assets/cartas/manifesto.json) só traz nomes de arquivo (slugs do texto impresso nas cartas), sem vínculo
// com personagemId, arquétipo, raridade ou especialidade, e o README_recuperacao proíbe inventar o vínculo. Quando a direção artística/GDD definir o cadastro,
// basta preencher `cartaOriginal` aqui; sem o campo (ou se a imagem falhar) vale o desenho atual por código.
export const PERSONAGENS_EXEMPLO = [
  { personagemId: 'ex-pers-001', nome: 'Exemplo Alfa',    especialidade: 'geral',    raridades: ['simples', 'comum', 'epica'],             exemploDeTeste: true, retrato: { pele: '#e8b98f', cabelo: '#4a2f1b', roupa: '#6b7b8c' } },
  { personagemId: 'ex-pers-002', nome: 'Exemplo Beta',    especialidade: 'portatil', raridades: ['simples', 'comum', 'epica'],             exemploDeTeste: true, retrato: { pele: '#c68a5b', cabelo: '#1c1c1c', roupa: '#3f7fd1' } },
  { personagemId: 'ex-pers-003', nome: 'Exemplo Gama',    especialidade: 'geral',    raridades: ['simples', 'comum', 'epica', 'lendaria'], exemploDeTeste: true, retrato: { pele: '#f1c9a5', cabelo: '#b5651d', roupa: '#8a4bc9' } },
  { personagemId: 'ex-pers-004', nome: 'Exemplo Delta',   especialidade: 'portatil', raridades: ['simples', 'comum', 'epica', 'lendaria'], exemploDeTeste: true, retrato: { pele: '#8d5a3b', cabelo: '#2b1b12', roupa: '#d1783f' } },
  { personagemId: 'ex-pers-005', nome: 'Exemplo Épsilon', especialidade: 'geral',    raridades: ['simples', 'comum', 'epica'],             exemploDeTeste: true, retrato: { pele: '#e0ac84', cabelo: '#7a7a7a', roupa: '#3f9d6b' } },
  { personagemId: 'ex-pers-006', nome: 'Exemplo Zeta',    especialidade: 'portatil', raridades: ['simples', 'comum', 'epica'],             exemploDeTeste: true, retrato: { pele: '#f1c9a5', cabelo: '#d4a017', roupa: '#c0392b' } },
  { personagemId: 'ex-pers-007', nome: 'Exemplo Eta',     especialidade: 'geral',    raridades: ['simples', 'comum', 'epica', 'lendaria'], exemploDeTeste: true, retrato: { pele: '#b9794f', cabelo: '#0f0f0f', roupa: '#5a5a8c' } },
  { personagemId: 'ex-pers-008', nome: 'Exemplo Teta',    especialidade: 'portatil', raridades: ['simples', 'comum', 'epica', 'lendaria'], exemploDeTeste: true, retrato: { pele: '#e8b98f', cabelo: '#6b2d5c', roupa: '#2c8fa0' } },
];
export const CARTAS_EXEMPLO = [
  { cartaId: 'ex-carta-001', personagemId: 'ex-pers-001', raridade: 'simples',  especialidade: 'geral',
    atributos: { negociacao: 3, fechamento: 1, objecoes: 2, humor: 2 }, exemploDeTeste: true },
  { cartaId: 'ex-carta-002', personagemId: 'ex-pers-002', raridade: 'comum',    especialidade: 'portatil',
    atributos: { negociacao: 4, fechamento: 3, objecoes: 5, humor: 2 }, exemploDeTeste: true },
  { cartaId: 'ex-carta-003', personagemId: 'ex-pers-003', raridade: 'epica',    especialidade: 'geral',
    atributos: { negociacao: 6, fechamento: 5, objecoes: 7, humor: 5 }, exemploDeTeste: true },
  // Mesma personagem da Épica (ex-pers-003), carta diferente. O atributo 10 aqui é só ilustrativo.
  { cartaId: 'ex-carta-004', personagemId: 'ex-pers-003', raridade: 'lendaria', especialidade: 'geral',
    atributos: { negociacao: 10, fechamento: 9, objecoes: 9, humor: 9 }, exemploDeTeste: true },
];
