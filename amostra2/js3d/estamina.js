// Etapas 3.2/3.3 — estamina individual (inteira) e humor momentâneo dos vendedores. Sem consequências de exaustão.
// Mantém separados: atributo Humor da carta (o.atributos.humor, fixo), humor momentâneo base (o.humorBase),
// buffs temporários (o.humorBuffs) e humor efetivo = base + buffs.
import { ESTAMINA_TESTE } from '../dados/estamina-teste.js';

export function criarEstamina({ aoRestaurar = () => {}, fatorSetorista = () => 1, vendedores, expedienteAtivo = () => false, config: configBase = ESTAMINA_TESTE, pausado = () => false, aoEstado = () => {}, emojiOcupado = () => false, ocultarEmoji = () => {} }) {
  const config = { ...configBase, maximoPorHumor: configBase.maximoPorHumor.map(x => ({ ...x })), desgaste: { ...configBase.desgaste, extraPorEstadoSeg: { ...configBase.desgaste.extraPorEstadoSeg } }, custoPorEstado: { ...configBase.custoPorEstado }, modificadorVenda: { ...configBase.modificadorVenda }, recuperacaoHumor: { ...configBase.recuperacaoHumor } }; // cópia ajustável (simulações de TESTE)
  let ativa = config.ativa;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // 3.8: capacidade individual pelo atributo Humor da carta (1–3 → 80, 4–7 → 90, 8–10 → 100); recalculada a cada uso, sem depender de buffs
  const maximoDe = o => { const h = clamp(Math.round(Number(o.atributos?.humor) || 1), 1, 10); const f = config.maximoPorHumor.find(x => h <= x.ate) ?? config.maximoPorHumor.at(-1); return Math.min(config.maximo, f.maximo); };
  const garantir = o => {
    const max = maximoDe(o); o.estaminaMax = max;
    if (!Number.isInteger(o.estamina)) o.estamina = clamp(Math.round(Number.isFinite(o.estamina) ? o.estamina : max), 0, max);
    else if (o.estamina > max) o.estamina = max; // nunca acima da capacidade individual
    if (!Number.isFinite(o.humorBase)) o.humorBase = config.humorInicial;
    if (!Array.isArray(o.humorBuffs)) o.humorBuffs = [];
    if (!Number.isFinite(o._contDesgaste)) o._contDesgaste = 0;
    if (!Number.isFinite(o._contExtra)) o._contExtra = 0;
  };
  const porId = id => vendedores().find(o => o.contratadoId === id);
  const efetivo = o => { garantir(o); return Math.max(0, o.humorBase + o.humorBuffs.reduce((s, b) => s + b.valor, 0)); };
  const faixa = o => { const h = efetivo(o); return config.faixas.find(f => h >= f.minimo) ?? config.faixas[config.faixas.length - 1]; };
  const humorCarta = o => clamp(Math.round(Number(o.atributos?.humor) || 1), 1, 10);
  function notar(o) { // muda de estado → emoji breve acima do personagem (sem cobrir balões em uso)
    const f = faixa(o); o.humorEmoji = f.emoji;
    if (o._estadoHumor !== f.id) {
      const primeira = o._estadoHumor === undefined; o._estadoHumor = f.id;
      if (!primeira && ativa) { o._emojiResta = config.duracaoEmojiSeg; o._emoji = f.emoji; aoEstado(o, f); }
    }
  }
  return {
    iniciarExpediente() { for (const o of vendedores()) { garantir(o); o.estamina = o.estaminaMax; o.humorBase = config.humorInicial; o._contDesgaste = 0; o._contExtra = 0; delete o._estadoAtend; o._contHumor = 0; notar(o); } },
    tick(dt) {
      for (const o of vendedores()) {
        garantir(o);
        if (ativa && expedienteAtivo() && !o.recuperando && !pausado(o)) { // desgaste natural por contadores de tempo, em pontos inteiros
          const ms = Math.round(dt * 1000); // milissegundos inteiros (sem erro de ponto flutuante acumulado)
          o._contDesgaste += ms;
          const n = Math.round(config.desgaste.intervaloBaseSeg * 1000 / (fatorSetorista(o, 'consumoEstamina') || 1)); // [3.14] setorista no próprio setor (neutro = 1)
          while (o._contDesgaste >= n) { o._contDesgaste -= n; o.estamina = Math.max(0, o.estamina - 1); }
          const ex = config.desgaste.extraPorEstadoSeg[faixa(o).id] || 0; // acréscimo conforme o estado emocional atual (recalculado a cada passo)
          if (ex > 0) { o._contExtra += ms; const m = Math.round(ex * 1000); while (o._contExtra >= m) { o._contExtra -= m; o.estamina = Math.max(0, o.estamina - 1); } } else o._contExtra = 0;
        }
        if (ativa && config.regeneracaoHumorSeg > 0 && expedienteAtivo() && !o.recuperando && efetivo(o) < config.humorInicial) { // alternativa (desligada por padrão)
          o._contHumor = (o._contHumor || 0) + Math.round(dt * 1000);
          const m = config.regeneracaoHumorSeg * 1000;
          while (o._contHumor >= m) { o._contHumor -= m; o.humorBase = Math.min(config.humorInicial, o.humorBase + 1); }
        }
        notar(o);
        if (o._emojiResta > 0 && (o._emojiResta -= dt) <= 0) { o._emojiResta = 0; if (emojiOcupado(o.contratadoId) === o._emoji) ocultarEmoji(o.contratadoId); }
      }
    },
    // custo e perda de humor por atendimento: o estado usado é o do INÍCIO do atendimento concluído
    iniciarAtendimento(id) { const o = porId(id); if (o && ativa) { garantir(o); o._estadoAtend = faixa(o).id; } },
    registrarAtendimento(id, sucesso = true, acompanhado = false) {
      const o = porId(id); if (!o || !ativa) return; garantir(o);
      const est = o._estadoAtend ?? faixa(o).id; delete o._estadoAtend;
      // 3.8: grupo acompanhado = +15% (aritmética inteira, arredonda para cima; uma vez por atendimento resolvido)
      const grupo = v => acompanhado ? Math.ceil(v * (100 + config.acrescimoGrupoPct) / 100) : v;
      o.estamina = Math.max(0, o.estamina - Math.ceil(grupo(config.custoPorEstado[est] ?? config.custoPorEstado.feliz) * fatorSetorista(o, 'consumoEstamina')));
      // ordem: (1) custo pelo estado do início, (2) perda de humor do resultado (fracasso substitui a normal), (3) emoji
      o.humorBase = Math.max(0, o.humorBase - Math.ceil(grupo(Math.max(0, (sucesso ? config.perdaHumorBase : config.perdaHumorFracasso) - humorCarta(o))) * fatorSetorista(o, 'perdaHumor')));
      notar(o);
    },
    registrarReposicao(id) { const o = porId(id); if (o && ativa) { garantir(o); o.estamina = Math.max(0, o.estamina - config.porReposicao); } }, // gancho: reposição futura
    // 3.5: estamina volta a 100; o humor base recebe 20 + 5 × Humor da carta (teto 100). Buffs ativos permanecem (separados).
    restaurar(o) {
      if (!ativa) return; garantir(o); o.estamina = o.estaminaMax;
      const r = config.recuperacaoHumor;
      o.humorBase = r.parcial ? Math.min(config.humorInicial, o.humorBase + r.base + r.porPonto * humorCarta(o)) : config.humorInicial;
      if (config.pisoPosDescanso > 0) o.humorBase = Math.max(o.humorBase, Math.min(config.humorInicial, config.pisoPosDescanso));
      notar(o); aoRestaurar(o); // [3.14] efeito visual de recuperação
    },
    // modificador de venda (pontos percentuais) pelo estado emocional no INÍCIO do atendimento; também fixa o estado usado no custo
    modificadorVenda(id) { const o = porId(id); if (!o || !ativa) return 0; garantir(o); o._estadoAtend = faixa(o).id; return config.modificadorVendaAtivo ? (config.modificadorVenda[o._estadoAtend] ?? 0) : 0; },
    // limite depende da loja: com cliente esperando no andar vale limiteDescanso; sem ninguém esperando, limiteDescansoLivre
    urgente(o) { if (!ativa) return false; garantir(o); return o.estamina <= config.limiteUrgente; },
    // 3.6: pode ser designado para NOVO atendimento? (estamina > 20) / pode iniciar a negociação? (estamina > 0)
    aptoAtender(o) { if (!ativa) return true; garantir(o); return o.estamina > config.limiteUrgente; },
    podeNegociar(o) { if (!ativa) return true; garantir(o); return o.estamina > 0; },
    precisaDescansar(o, esperando = true) { if (!ativa) return false; garantir(o); return o.estamina < (esperando ? config.limiteDescanso : config.limiteDescansoLivre) || (config.limiteHumorDescanso > 0 && !esperando && o.humorBase < config.limiteHumorDescanso); },
    // buffs temporários (estrutura para eventos futuros; nenhum evento é implementado)
    aplicarBuff(id, buffId, valor) { const o = porId(id); if (!o) return false; garantir(o); const b = o.humorBuffs.find(x => x.id === buffId); if (b) b.valor = valor; else o.humorBuffs.push({ id: buffId, valor }); notar(o); return true; },
    removerBuff(id, buffId) { const o = porId(id); if (!o) return false; garantir(o); o.humorBuffs = o.humorBuffs.filter(x => x.id !== buffId); notar(o); return true; },
    maximo: o => maximoDe(o),
    humorEfetivo: o => efetivo(o), estado: o => faixa(o), emoji: o => faixa(o).emoji,
    ajustar(patch) { Object.assign(config, patch); },
    definirAtiva(v) { ativa = !!v; }, estaAtiva: () => ativa,
    valor: id => porId(id)?.estamina ?? null,
    config,
  };
}
