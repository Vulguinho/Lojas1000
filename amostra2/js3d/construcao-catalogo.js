// Lojas 1000 — M4.8: adaptador entre o catálogo (produto + versão) e a construção por grade.
// Devolve a definição no formato que construcao.iniciar() já aceita ({ w, h, alt, cor, ... }), com campos extras.
// [3.11c] D-651/D-653: expositores e áreas de exposição direta têm custo, capacidade e raridade (dados/balanceamento-teste.js).
// A raridade Comum/Premium só constrói quando o coordenador autoriza (`podeRaridade`); o padrão é só Simples.
import { ESTRUTURAS, PRODUTO_PARA_ESTRUTURA } from '../dados/moveis-construiveis.js';
import { EXPOSITORES } from '../dados/balanceamento-teste.js';
import { PRODUTOS_POR_CATEGORIA, VERSOES } from './catalogo-produtos.js';

const produtoExiste = id => Object.values(PRODUTOS_POR_CATEGORIA).some(l => l.some(p => p.id === id));
export const RARIDADES_ORDEM = ['simples', 'comum', 'premium'];
export const NOME_RARIDADE = { simples: 'Simples', comum: 'Comum', premium: 'Premium' };
const soSimples = (_estruturaId, raridade) => raridade === 'simples';

// formata centavos em reais (pt-BR), sem casas decimais quando exato
export const brlCentavos = c => c == null ? 'A definir' : 'R$ ' + (c / 100).toLocaleString('pt-BR', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 });

// dados de um expositor/área (ou null se a estrutura não é expositor/área)
export const infoExpositor = (estruturaId, dados = EXPOSITORES) => dados[estruturaId] || null;
export const custoExpositor = (estruturaId, raridade, dados = EXPOSITORES) => dados[estruturaId]?.custoCentavos?.[raridade] ?? null;
export const capacidadeExpositor = (estruturaId, raridade, dados = EXPOSITORES) => dados[estruturaId]?.capacidade?.[raridade] ?? null;
// próxima raridade (simples → comum → premium) ou null
export const proximaRaridade = r => RARIDADES_ORDEM[RARIDADES_ORDEM.indexOf(r) + 1] ?? null;
// custo da evolução = custo de construção da raridade de destino (D-658; D-654: sem liquidação, sem desconto)
export function custoEvolucao(estruturaId, de, para, dados = EXPOSITORES) {
  const a = custoExpositor(estruturaId, de, dados), b = custoExpositor(estruturaId, para, dados);
  return a == null || b == null || RARIDADES_ORDEM.indexOf(para) <= RARIDADES_ORDEM.indexOf(de) ? null : b; // D-658: custa o mesmo que construir na raridade de destino
}

// { ok:true, def } ou { ok:false, motivo }. Só constrói a raridade autorizada (padrão: Simples) e com tamanho definido.
export function definicaoParaProduto(produtoId, versaoId = 'simples', estruturas = ESTRUTURAS, mapa = PRODUTO_PARA_ESTRUTURA, podeRaridade = soSimples, dados = EXPOSITORES) {
  if (!produtoExiste(produtoId)) return { ok: false, motivo: 'Produto desconhecido' };
  const v = VERSOES.find(x => x.id === versaoId);
  if (!v) return { ok: false, motivo: 'Esta versão não pode ser construída' }; // skins especiais: sem regra de construção
  const estruturaId = mapa[produtoId], e = estruturaId && estruturas[estruturaId];
  if (!e || e.w == null || e.h == null) return { ok: false, motivo: 'Tamanho: A definir' };
  if (!podeRaridade(estruturaId, versaoId)) return { ok: false, motivo: 'Versão bloqueada' };
  const info = infoExpositor(estruturaId, dados);
  if (info?.raridadesDisponiveis && !info.raridadesDisponiveis.includes(versaoId)) return { ok: false, motivo: 'Indisponível nesta raridade' }; // [3.14] D-674: progressão aprovada por expositor
  return { ok: true, def: {
    tipo: estruturaId, estruturaId, nome: e.nome, w: e.w, h: e.h, alt: e.alt, cor: e.cor,
    tipoEstrutura: e.tipo, produtoId: e.tipo === 'peca_unica' ? produtoId : null, // expositor nasce sem produto
    origemCatalogo: produtoId, versao: versaoId, aceitaProdutos: e.aceitaProdutos ? [...e.aceitaProdutos] : [],
    // [3.11c] custo desta raridade e capacidade (só leitura; quem cobra é o gancho aoComprar)
    custoCentavos: info ? custoExpositor(estruturaId, versaoId, dados) : null,
    capacidade: info ? capacidadeExpositor(estruturaId, versaoId, dados) : null,
    exposicaoDireta: !!info?.exposicaoDireta,
  } };
}
