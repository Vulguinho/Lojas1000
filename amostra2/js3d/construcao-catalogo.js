// Lojas 1000 — M4.8: adaptador entre o catálogo (produto + versão) e a construção por grade.
// Devolve a definição no formato que construcao.iniciar() já aceita ({ w, h, alt, cor, ... }), com campos extras.
import { ESTRUTURAS, PRODUTO_PARA_ESTRUTURA } from '../dados/moveis-construiveis.js';
import { PRODUTOS_POR_CATEGORIA, VERSOES } from './catalogo-produtos.js';

const produtoExiste = id => Object.values(PRODUTOS_POR_CATEGORIA).some(l => l.some(p => p.id === id));

// { ok:true, def } ou { ok:false, motivo }. Só a versão Simples (as outras estão bloqueadas) e só com tamanho definido.
export function definicaoParaProduto(produtoId, versaoId = 'simples', estruturas = ESTRUTURAS, mapa = PRODUTO_PARA_ESTRUTURA) {
  if (!produtoExiste(produtoId)) return { ok: false, motivo: 'Produto desconhecido' };
  const v = VERSOES.find(x => x.id === versaoId);
  if (!v) return { ok: false, motivo: 'Esta versão não pode ser construída' }; // skins especiais: sem regra de construção
  if (v.bloqueada) return { ok: false, motivo: 'Versão bloqueada' };
  const estruturaId = mapa[produtoId], e = estruturaId && estruturas[estruturaId];
  if (!e || e.w == null || e.h == null) return { ok: false, motivo: 'Tamanho: A definir' };
  return { ok: true, def: {
    tipo: estruturaId, estruturaId, nome: e.nome, w: e.w, h: e.h, alt: e.alt, cor: e.cor,
    tipoEstrutura: e.tipo, produtoId: e.tipo === 'peca_unica' ? produtoId : null, // expositor nasce sem produto
    origemCatalogo: produtoId, versao: versaoId, aceitaProdutos: e.aceitaProdutos ? [...e.aceitaProdutos] : [],
  } };
}
