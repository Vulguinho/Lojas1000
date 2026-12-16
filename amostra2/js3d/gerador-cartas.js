// Lojas 1000 — M4.2: geração aleatória de candidatos (funções puras; sem campanha, contratação, dinheiro).
// Faixas vêm de RARIDADES_CARTA; pesos de MODALIDADES_CAMPANHA (ou de um objeto passado, p.ex. os de teste).
// Erros são lançados com `.problemas`; nada é corrigido em silêncio.
import { RARIDADES_CARTA, ATRIBUTOS_CARTA, PERSONAGENS_EXEMPLO } from '../dados/cartas-funcionarios.js';
import { MODALIDADES_CAMPANHA, CANDIDATOS_POR_CAMPANHA } from '../dados/geracao-cartas.js';
import { validarCarta } from './cartas-funcionarios.js';

export function rngComSemente(semente) { // mulberry32, para testes reproduzíveis
  let a = semente >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const erro = (msg, problemas = [msg]) => Object.assign(new Error(msg), { problemas });
const inteiro = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));

export function criarGeradorCartas({ rng = Math.random, personagens = PERSONAGENS_EXEMPLO, modalidades = MODALIDADES_CAMPANHA, pesos = null, prefixoId = 'gen', humorAleatorio = false } = {}) {
  let contador = 0;

  function pesosDe(modalidade) {
    const m = modalidades[modalidade];
    if (!m) throw erro('modalidade desconhecida: ' + modalidade);
    const p = (pesos && pesos[modalidade]) || m.pesos, ent = Object.entries(p);
    const indef = ent.filter(([, v]) => v == null).map(([k]) => k);
    if (indef.length) throw erro(`${m.rotulo}: probabilidade A definir para ${indef.join(', ')}`);
    if (ent.some(([k, v]) => !RARIDADES_CARTA[k] || typeof v !== 'number' || v < 0)) throw erro(`${m.rotulo}: pesos inválidos`);
    const soma = ent.reduce((t, [, v]) => t + v, 0);
    if (Math.abs(soma - 1) > 1e-9) throw erro(`${m.rotulo}: pesos somam ${soma}, esperado 1`);
    return ent.filter(([, v]) => v > 0);
  }
  function sortearRaridade(modalidade) {
    const p = pesosDe(modalidade); let x = rng(), acc = 0;
    for (const [k, v] of p) { acc += v; if (x < acc) return k; }
    return p[p.length - 1][0];
  }
  const elegivel = (pe, rar) => pe.raridades.includes(rar) && (rar !== 'lendaria' || pe.raridades.includes('epica')); // D-466
  function sortearPersonagem(raridade) {
    const lista = personagens.filter(pe => elegivel(pe, raridade));
    if (!lista.length) throw erro('nenhum personagem elegível para ' + raridade);
    return lista[Math.floor(rng() * lista.length)];
  }
  function sortearAtributos(raridade) {
    const r = RARIDADES_CARTA[raridade], todos = ATRIBUTOS_CARTA.map(a => a.id), out = {};
    // Etapa 3.4 (TESTE, opt-in): o Humor é sorteado de 1 a 10 por carta, independente da raridade; os demais atributos seguem as regras atuais.
    const ids = humorAleatorio ? todos.filter(id => id !== 'humor') : todos;
    if (r.distribuicao) {
      const d = r.distribuicao, maior = ids[Math.floor(rng() * ids.length)]; // 25% cada (ou 33% entre os três com Humor sorteado)
      for (const id of ids) out[id] = id === maior ? d.valorMaior : d.valorDemais;
    } else {
      if (r.atributoMin == null || r.atributoMax == null) throw erro(`${r.rotulo}: faixa A definir`);
      for (const id of ids) out[id] = inteiro(rng, r.atributoMin, r.atributoMax); // uniforme e independente
    }
    if (humorAleatorio) out.humor = inteiro(rng, 1, 10);
    return out;
  }
  function gerarCandidato(modalidade) {
    const raridade = sortearRaridade(modalidade), pe = sortearPersonagem(raridade);
    const carta = { cartaId: `${prefixoId}-${String(++contador).padStart(4, '0')}`, personagemId: pe.personagemId, raridade,
      especialidade: pe.especialidade, atributos: sortearAtributos(raridade), origem: 'gerada', modalidade };
    if (humorAleatorio) carta.humorAleatorio = true; // marca a instância: o Humor desta carta é individual e fixo
    if (pe.exemploDeTeste) carta.exemploDeTeste = true;
    const probs = validarCarta(carta, personagens);
    if (probs.length) throw erro('carta gerada inválida: ' + probs.join('; '), probs);
    return carta;
  }
  const gerarLote = (modalidade, n = CANDIDATOS_POR_CAMPANHA) => Array.from({ length: n }, () => gerarCandidato(modalidade));
  return { gerarCandidato, gerarLote, validarModalidade: pesosDe }; // validarModalidade: lança erro se algum peso for null/inválido
}
