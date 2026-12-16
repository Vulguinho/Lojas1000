// Etapa 3.2 — estamina individual dos vendedores (visual/operacional; sem consequências de exaustão).
import { ESTAMINA_TESTE } from '../dados/estamina-teste.js';

export function criarEstamina({ vendedores, expedienteAtivo = () => false, config = ESTAMINA_TESTE }) {
  let ativa = config.ativa;
  const clamp = v => Math.max(0, Math.min(config.maximo, v));
  const garantir = o => {
    if (!Number.isFinite(o.estaminaMax) || o.estaminaMax !== config.maximo) o.estaminaMax = config.maximo;
    if (!Number.isFinite(o.estamina)) o.estamina = config.inicial;
  };
  const porId = id => vendedores().find(o => o.contratadoId === id);
  return {
    iniciarExpediente() { for (const o of vendedores()) { o.estaminaMax = config.maximo; o.estamina = config.inicial; } },
    // passivo: só no expediente
    tick(dt) {
      for (const o of vendedores()) {
        garantir(o);
        if (ativa && expedienteAtivo()) o.estamina = clamp(o.estamina - config.passivoPorSeg * dt);
      }
    },
    registrarAtendimento(id) { const o = porId(id); if (o && ativa) { garantir(o); o.estamina = clamp(o.estamina - config.porAtendimento); } },
    registrarReposicao(id) { const o = porId(id); if (o && ativa) { garantir(o); o.estamina = clamp(o.estamina - config.porReposicao); } },
    restaurar(o) { if (!ativa) return; garantir(o); o.estamina = config.maximo; },
    precisaDescansar(o) { if (!ativa) return false; garantir(o); return o.estamina < config.limiteDescanso; },
    definirAtiva(v) { ativa = !!v; },
    estaAtiva: () => ativa,
    valor: id => porId(id)?.estamina ?? null,
    config,
  };
}
