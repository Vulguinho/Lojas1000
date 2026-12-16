# Etapa 3.8 — estamina máxima pelo Humor da carta


- Capacidade individual (`dados/estamina-teste.js` → `maximoPorHumor`): Humor da carta 1–3 → 80; 4–7 → 90; 8–10 → 100. Deriva só do atributo da carta (nem humor momentâneo nem buffs). Calculada em `estamina.js` (`maximoDe`/`garantir`); `estaminaMax` é recalculado a cada uso, então não há campo novo a persistir e nunca há estamina acima da capacidade.
- Início do expediente e refeitório (`restaurar`) levam à capacidade individual (Humor 2 → 80/80, 6 → 90/90, 9 → 100/100). Recuperação parcial de humor (20+5×H), prioridades de descanso e demais regras de 3.6/3.7 inalteradas (limites 40/20/0 em pontos absolutos).
- Interface (Modo Funcionários): removido o texto numérico; só a barra, em % da capacidade individual (80/80 → 100%, 40/80 → 50%, 45/90 → 50%, 50/100 → 50%), com role=progressbar, aria-valuenow (%) e aria-valuetext. Emoji e Humor da carta mantidos.
- Fechamento (verificação, sem alteração): o código usa `duração = 20 − Fechamento efetivo`, que é a fórmula de teste vigente da D-492 (GDD), a qual substitui expressamente o +2% de velocidade por ponto da D-270 enquanto incompatível. Sem divergência de código; a decisão definitiva entre D-270 e D-492 fica para etapa futura. Sistema de negociação não alterado.
- Humor aleatório das cartas existentes não foi alterado. GDD intocado.
