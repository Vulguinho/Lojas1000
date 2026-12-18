// Lojas 1000 — M4.1: validação básica e montagem dos dados de exibição das cartas.
// SEM números de jogo aqui: faixas, salários e textos vêm de ../dados/cartas-funcionarios.js.
import { RARIDADES_CARTA, ATRIBUTOS_CARTA, ESPECIALIDADES_CARTA, PERSONAGENS_EXEMPLO, CARTAS_EXEMPLO } from '../dados/cartas-funcionarios.js';

const brl = v => 'R$ ' + v.toLocaleString('pt-BR');

// Devolve a lista de problemas (vazia = carta válida). Não corrige nada.
export function validarCarta(carta, personagens = PERSONAGENS_EXEMPLO) {
  const p = [], r = RARIDADES_CARTA[carta.raridade];
  if (!carta.cartaId) p.push('sem cartaId');
  if (!carta.personagemId) p.push('sem personagemId');
  else if (!personagens.some(x => x.personagemId === carta.personagemId)) p.push('personagemId inexistente: ' + carta.personagemId);
  if (carta.cartaId && carta.cartaId === carta.personagemId) p.push('cartaId e personagemId devem ser diferentes');
  if (!r) { p.push('raridade desconhecida: ' + carta.raridade); return p; }
  if (!ESPECIALIDADES_CARTA[carta.especialidade]) p.push('especialidade desconhecida: ' + carta.especialidade);
  const pe = personagens.find(x => x.personagemId === carta.personagemId);
  if (pe) {
    if (pe.especialidade && pe.especialidade !== carta.especialidade) p.push(`especialidade difere do personagem (${pe.especialidade})`);
    if (pe.raridades && !pe.raridades.includes(carta.raridade)) p.push('personagem sem forma ' + carta.raridade);
    if (carta.raridade === 'lendaria' && pe.raridades && !pe.raridades.includes('epica')) p.push('Lendária exige personagem com forma Épica (D-466)');
  }
  const vals = [];
  for (const a of ATRIBUTOS_CARTA) {
    const v = (carta.atributos || {})[a.id];
    if (!Number.isInteger(v)) { p.push('atributo inválido: ' + a.id); continue; }
    if (a.id === 'humor' && carta.humorAleatorio) { if (v < 1 || v > 10) p.push(`humor=${v} fora de 1 a 10`); continue; } // 3.4: Humor individual, fora da faixa da raridade
    vals.push(v);
    if (r.atributoMin != null && v < r.atributoMin) p.push(`${a.id}=${v} abaixo do mínimo ${r.atributoMin}`);
    if (r.atributoMax != null && v > r.atributoMax) p.push(`${a.id}=${v} acima do máximo ${r.atributoMax}`);
  }
  if (r.distribuicao && vals.length === ATRIBUTOS_CARTA.length - (carta.humorAleatorio ? 1 : 0)) {
    const d = r.distribuicao;
    const maiores = vals.filter(v => v === d.valorMaior).length, demais = vals.filter(v => v === d.valorDemais).length;
    if (maiores !== d.quantidadeMaior || demais !== vals.length - d.quantidadeMaior) p.push(`${r.rotulo} exige ${d.quantidadeMaior}×${d.valorMaior} e os demais ${d.valorDemais}`);
  }
  return p;
}

export function validarCartas(cartas = CARTAS_EXEMPLO, personagens = PERSONAGENS_EXEMPLO) {
  const out = [], vistos = new Set();
  for (const c of cartas) {
    const probs = validarCarta(c, personagens);
    if (vistos.has(c.cartaId)) probs.push('cartaId duplicado');
    vistos.add(c.cartaId);
    if (probs.length) out.push({ cartaId: c.cartaId, problemas: probs });
  }
  return out;
}

// Objeto pronto para a interface. Valor sem definição vira o texto "A definir".
export function montarExibicao(carta, personagens = PERSONAGENS_EXEMPLO) {
  const r = RARIDADES_CARTA[carta.raridade], pers = personagens.find(x => x.personagemId === carta.personagemId);
  const faixa = r.distribuicao ? `um ${r.distribuicao.valorMaior} e três ${r.distribuicao.valorDemais}`
    : `${r.atributoMin ?? 'A definir'} a ${r.atributoMax ?? 'A definir'}`;
  return {
    cartaId: carta.cartaId, personagemId: carta.personagemId,
    nome: pers ? pers.nome : 'A definir', retrato: pers ? pers.retrato : null, cartaOriginal: pers?.cartaOriginal ?? null,
    raridade: carta.raridade, raridadeRotulo: r.rotulo, cor: r.cor,
    especialidade: (ESPECIALIDADES_CARTA[carta.especialidade] || {}).rotulo || 'A definir',
    atributos: ATRIBUTOS_CARTA.map(a => ({ ...a, valor: carta.atributos[a.id] })),
    salario: r.salarioBase == null ? null : brl(r.salarioBase),
    faixa, exemplo: !!carta.exemploDeTeste,
  };
}

export const cartasExemplo = () => CARTAS_EXEMPLO;
export const personagensExemplo = () => PERSONAGENS_EXEMPLO;
