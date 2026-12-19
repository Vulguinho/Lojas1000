// [19/12] D-697: o departamento 'portateis' (id mantido) chama-se 'Eletrônicos e Portáteis' e inclui a prateleira de TVs (setor_tv).
// Lojas 1000 — 3.14 bloco 3: DADOS EDITÁVEIS do sistema de setores (departamentos). Valores numéricos NÃO definidos:
// onde o GDD não fixou o número fica `null` (efeito neutro) — nada aqui é regra econômica definitiva.
export const AGRUPAMENTO_MINIMO = 3;           // móveis comerciais compatíveis que disparam a sugestão automática
export const FOLGA_AGRUPAMENTO = 2;            // distância máxima (tiles) entre móveis do mesmo agrupamento
export const NIVEIS_SETOR = ['simples', 'comum', 'premium']; // preparado para evolução; só 'simples' existe por ora

// Identidade visual por departamento. `plataforma`: 'cinza-comercial' (sofás), 'retangular-elevada' (refrigeradores),
// 'estrutura-balcao' (portáteis: balcão em U + expositores próprios). Altura da plataforma = ligeiramente elevada.
export const DEPARTAMENTOS = {
  sofas:          { nome: 'Sofás', estruturas: ['sofa'], plataforma: 'cinza-comercial', cor: 0xc4c9ce, placa: 0x4c6fa8 },
  refrigeradores: { nome: 'Refrigeradores', estruturas: ['setor_refrigerador'], plataforma: 'retangular-elevada', cor: 0xd3d8dc, placa: 0x3f8fb5 },
  portateis:      { nome: 'Eletrônicos e Portáteis', estruturas: ['setor_tv', 'prateleira_portateis', 'expositor_celulares', 'expositor_chapinhas', 'expositor_notebooks', 'expositor_caixas_som', 'balcao_portateis'], plataforma: 'estrutura-balcao', cor: 0xc9ced2, placa: 0x3f9d8f },
};
export const ALTURA_PLATAFORMA = 0.06;          // "levemente elevado" (unidades da cena; 1 tile = 1)
export const ALTURA_PLACA = 2.3;                // placa suspensa

// [19/12] D-704..D-706: bônus do setorista POR RARIDADE do setor (s.nivel). Multiplicadores relativos aplicados sobre as fórmulas existentes:
// negociacao ×(1+x) sobre o atributo (limite 10 preservado); consumoEstamina e perdaHumor ×(1−x) sobre o desgaste/perda; eficienciaReposicao ×(1+x) na velocidade.
// Valores sujeitos a balanceamento posterior (TESTE). O setor só tem a raridade que já possui: custos/requisitos de evolução NÃO estão definidos.
export const PARAMETROS_SETORISTA_POR_RARIDADE = Object.freeze({
  simples: Object.freeze({ negociacao: 1.10, consumoEstamina: 0.85, perdaHumor: 0.90, eficienciaReposicao: 1.10 }),
  comum:   Object.freeze({ negociacao: 1.15, consumoEstamina: 0.80, perdaHumor: 0.85, eficienciaReposicao: 1.15 }),
  premium: Object.freeze({ negociacao: 1.20, consumoEstamina: 0.75, perdaHumor: 0.80, eficienciaReposicao: 1.20 }),
});
export const PARAMETROS_SETORISTA = PARAMETROS_SETORISTA_POR_RARIDADE;
// Identidade visual por raridade: cor do contorno luminoso (prata / azul / dourado) e rótulo.
export const VISUAL_RARIDADE = Object.freeze({
  simples: Object.freeze({ rotulo: 'Simples', cor: 0xdfe6ee, css: '#dfe6ee' }),
  comum:   Object.freeze({ rotulo: 'Comum',   cor: 0x4aa3ff, css: '#4aa3ff' }),
  premium: Object.freeze({ rotulo: 'Premium', cor: 0xffc83d, css: '#ffc83d' }),
});
// Bônus de organização do setor (produtos DENTRO do setor). null = não definido.
export const PARAMETROS_ORGANIZACAO = Object.freeze({ valor: null });
