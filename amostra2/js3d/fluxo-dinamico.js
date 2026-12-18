// Lojas 1000 — 3.14 bloco 4: FLUXO DINÂMICO de clientes (lógica pura). Planeja o dia: total (média por evolução + variação diária) e perfil de ondas
// (picos de horário variável, períodos calmos e pausas reais sem entradas). Sem acessar a loja: recebe os números já medidos.
import { FLUXO_DINAMICO as CFG } from '../dados/fluxo-dinamico-teste.js';
import { JANELA_EXPEDIENTE as J } from '../dados/ondas-clientes-teste.js';

const clamp01 = v => Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0));
// bônus D-443 de variedade (mesma fórmula do fluxo-diario-teste, sem evento): é o ÚNICO ponto onde os móveis entram (sem dupla contagem)
export const bonusVariedade = ({ diferentes = 0, comuns = 0, premium = 0 }) => Math.min(CFG.bonusMoveisMaximo, 10 * Math.floor(diferentes / 5) + 15 * Math.floor(comuns / 3) + 20 * premium);

export function fatoresEvolucao({ reputacao = CFG.reputacaoBase, diferentes = 0, comuns = 0, premium = 0, equipe = CFG.equipeMinima }, cfg = CFG) {
  return {
    loja: clamp01((reputacao - cfg.reputacaoBase) / (cfg.reputacaoMaxima - cfg.reputacaoBase)),
    moveis: clamp01(bonusVariedade({ diferentes, comuns, premium }) / cfg.bonusMoveisMaximo),
    equipe: clamp01((equipe - cfg.equipeMinima) / (cfg.equipeMaxima - cfg.equipeMinima)),
  };
}
export const mediaClientes = (f, cfg = CFG) => cfg.mediaInicial + cfg.pesoLoja * f.loja + cfg.pesoMoveis * f.moveis + cfg.pesoEquipe * f.equipe;
export const progressoGeral = f => (f.loja + f.moveis + f.equipe) / 3;
export const variacaoDiaria = (f, cfg = CFG) => Math.round(cfg.variacaoInicial + (cfg.variacaoFinal - cfg.variacaoInicial) * progressoGeral(f));
export function limitesSimultaneos(f, cfg = CFG) {
  const maxSimultaneos = Math.round(cfg.simultaneosInicial + (cfg.simultaneosFinal - cfg.simultaneosInicial) * progressoGeral(f));
  return { maxSimultaneos, maxPersonagens: maxSimultaneos * cfg.personagensPorSimultaneo };
}

// Perfil de ondas: pesos por faixa da janela de chegadas. Picos em horários sorteados, base calma irregular, pausas reais (peso 0).
export function perfilOndas(rng, cfg = CFG, janela = J) {
  const n = cfg.faixas, dur = (janela.fimChegadas - janela.inicioChegadas) / n, ri = (a, b) => a + Math.floor(rng() * (b - a + 1)), rf = (a, b) => a + rng() * (b - a);
  const w = Array.from({ length: n }, () => rf(cfg.calmoMin, cfg.calmoMax));
  const picos = [], np = ri(cfg.picosMin, cfg.picosMax);
  for (let k = 0; k < np; k++) {
    const c = ri(1, n - 2), amp = rf(cfg.picoAmpMin, cfg.picoAmpMax), s = rf(cfg.picoLarguraMin, cfg.picoLarguraMax);
    for (let i = 0; i < n; i++) w[i] += amp * Math.exp(-((i - c) ** 2) / (2 * s * s));
    picos.push({ faixa: c, inicioSeg: janela.inicioChegadas + (c - 0.5) * dur, fimSeg: janela.inicioChegadas + (c + 1.5) * dur });
  }
  const pausas = [], tentarPausa = chance => {
    if (rng() >= chance) return;
    for (let t = 0; t < 8; t++) {
      const i = ri(2, n - 1 - cfg.pausaFaixas); if (i + cfg.pausaFaixas > n - 1) continue;
      const livre = picos.every(p => Math.abs(p.faixa - i) > 2 && Math.abs(p.faixa - (i + cfg.pausaFaixas - 1)) > 2) && pausas.every(q => Math.abs(q.faixa - i) > cfg.pausaFaixas + 1);
      if (!livre) continue;
      for (let j = 0; j < cfg.pausaFaixas; j++) w[i + j] = 0;
      pausas.push({ faixa: i, inicioSeg: janela.inicioChegadas + i * dur, fimSeg: janela.inicioChegadas + (i + cfg.pausaFaixas) * dur }); return;
    }
  };
  tentarPausa(cfg.pausaChance); tentarPausa(cfg.segundaPausaChance);
  return { pesos: w.map(x => Math.round(x * 10)), picos, pausas, duracaoFaixaSeg: dur };
}

// Plano completo do dia. `rng` = gerador determinístico do dia.
export function planejarDia(entradas, rng, cfg = CFG, janela = J) {
  const fatores = fatoresEvolucao(entradas, cfg), media = mediaClientes(fatores, cfg), v = variacaoDiaria(fatores, cfg);
  const delta = Math.floor(rng() * (2 * v + 1)) - v;
  const total = Math.max(1, Math.round(media) + delta);
  return { total, media, variacao: v, delta, fatores, ...limitesSimultaneos(fatores, cfg), perfil: perfilOndas(rng, cfg, janela) };
}
