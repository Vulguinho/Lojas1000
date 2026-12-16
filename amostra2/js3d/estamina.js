// Etapas 3.2/3.3 — estamina individual (inteira) e humor momentâneo dos vendedores. Sem consequências de exaustão.
// Mantém separados: atributo Humor da carta (o.atributos.humor, fixo), humor momentâneo base (o.humorBase),
// buffs temporários (o.humorBuffs) e humor efetivo = base + buffs.
import { ESTAMINA_TESTE } from '../dados/estamina-teste.js';

export function criarEstamina({ vendedores, expedienteAtivo = () => false, config: configBase = ESTAMINA_TESTE, aoEstado = () => {}, emojiOcupado = () => false, ocultarEmoji = () => {} }) {
  const config = { ...configBase, intervaloSeg: { ...configBase.intervaloSeg }, custoPorEstado: { ...configBase.custoPorEstado }, modificadorVenda: { ...configBase.modificadorVenda }, recuperacaoHumor: { ...configBase.recuperacaoHumor } }; // cópia ajustável (simulações de TESTE)
  let ativa = config.ativa;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const garantir = o => {
    o.estaminaMax = config.maximo;
    if (!Number.isInteger(o.estamina)) o.estamina = clamp(Math.round(Number.isFinite(o.estamina) ? o.estamina : config.inicial), 0, config.maximo);
    if (!Number.isFinite(o.humorBase)) o.humorBase = config.humorInicial;
    if (!Array.isArray(o.humorBuffs)) o.humorBuffs = [];
    if (!Number.isFinite(o._contDesgaste)) o._contDesgaste = 0;
  };
  const porId = id => vendedores().find(o => o.contratadoId === id);
  const efetivo = o => { garantir(o); return Math.max(0, o.humorBase + o.humorBuffs.reduce((s, b) => s + b.valor, 0)); };
  const faixa = o => { const h = efetivo(o); return config.faixas.find(f => h >= f.minimo) ?? config.faixas[config.faixas.length - 1]; };
  const humorCarta = o => clamp(Math.round(Number(o.atributos?.humor) || 1), 1, 10);
  const intervalo = o => config.intervaloSeg[o.raridade] ?? config.intervaloSeg.comum;
  function notar(o) { // muda de estado → emoji breve acima do personagem (sem cobrir balões em uso)
    const f = faixa(o); o.humorEmoji = f.emoji;
    if (o._estadoHumor !== f.id) {
      const primeira = o._estadoHumor === undefined; o._estadoHumor = f.id;
      if (!primeira && ativa) { o._emojiResta = config.duracaoEmojiSeg; o._emoji = f.emoji; aoEstado(o, f); }
    }
  }
  return {
    iniciarExpediente() { for (const o of vendedores()) { garantir(o); o.estamina = config.inicial; o.humorBase = config.humorInicial; o._contDesgaste = 0; delete o._estadoAtend; o._contHumor = 0; notar(o); } },
    tick(dt) {
      for (const o of vendedores()) {
        garantir(o);
        if (ativa && expedienteAtivo() && !o.recuperando) { // desgaste natural por contador de tempo, em pontos inteiros
          o._contDesgaste += Math.round(dt * 1000); // contador em milissegundos inteiros (sem erro de ponto flutuante acumulado)
          const n = intervalo(o) * 1000;
          while (o._contDesgaste >= n) { o._contDesgaste -= n; o.estamina = Math.max(0, o.estamina - 1); }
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
    registrarAtendimento(id, sucesso = true) {
      const o = porId(id); if (!o || !ativa) return; garantir(o);
      const est = o._estadoAtend ?? faixa(o).id; delete o._estadoAtend;
      o.estamina = Math.max(0, o.estamina - (config.custoPorEstado[est] ?? config.custoPorEstado.feliz));
      // ordem: (1) custo pelo estado do início, (2) perda de humor do resultado (fracasso substitui a normal), (3) emoji
      o.humorBase = Math.max(0, o.humorBase - Math.max(0, (sucesso ? config.perdaHumorBase : config.perdaHumorFracasso) - humorCarta(o)));
      notar(o);
    },
    registrarReposicao(id) { const o = porId(id); if (o && ativa) { garantir(o); o.estamina = Math.max(0, o.estamina - config.porReposicao); } }, // gancho: reposição futura
    // 3.5: estamina volta a 100; o humor base recebe 20 + 5 × Humor da carta (teto 100). Buffs ativos permanecem (separados).
    restaurar(o) {
      if (!ativa) return; garantir(o); o.estamina = config.maximo;
      const r = config.recuperacaoHumor;
      o.humorBase = r.parcial ? Math.min(config.humorInicial, o.humorBase + r.base + r.porPonto * humorCarta(o)) : config.humorInicial;
      if (config.pisoPosDescanso > 0) o.humorBase = Math.max(o.humorBase, Math.min(config.humorInicial, config.pisoPosDescanso));
      notar(o);
    },
    // modificador de venda (pontos percentuais) pelo estado emocional no INÍCIO do atendimento; também fixa o estado usado no custo
    modificadorVenda(id) { const o = porId(id); if (!o || !ativa) return 0; garantir(o); o._estadoAtend = faixa(o).id; return config.modificadorVendaAtivo ? (config.modificadorVenda[o._estadoAtend] ?? 0) : 0; },
    // limite depende da loja: com cliente esperando no andar vale limiteDescanso; sem ninguém esperando, limiteDescansoLivre
    precisaDescansar(o, esperando = true) { if (!ativa) return false; garantir(o); return o.estamina < (esperando ? config.limiteDescanso : config.limiteDescansoLivre) || (config.limiteHumorDescanso > 0 && !esperando && o.humorBase < config.limiteHumorDescanso); },
    // buffs temporários (estrutura para eventos futuros; nenhum evento é implementado)
    aplicarBuff(id, buffId, valor) { const o = porId(id); if (!o) return false; garantir(o); const b = o.humorBuffs.find(x => x.id === buffId); if (b) b.valor = valor; else o.humorBuffs.push({ id: buffId, valor }); notar(o); return true; },
    removerBuff(id, buffId) { const o = porId(id); if (!o) return false; garantir(o); o.humorBuffs = o.humorBuffs.filter(x => x.id !== buffId); notar(o); return true; },
    humorEfetivo: o => efetivo(o), estado: o => faixa(o), emoji: o => faixa(o).emoji,
    ajustar(patch) { Object.assign(config, patch); },
    definirAtiva(v) { ativa = !!v; }, estaAtiva: () => ativa,
    valor: id => porId(id)?.estamina ?? null,
    config,
  };
}
