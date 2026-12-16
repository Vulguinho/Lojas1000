# Simulação — Etapa 3.4 (valores de TESTE)

Motor real do jogo, Chromium, expediente de 210 s. 8 equipes (2 e 3 vendedores comuns; raridades mistas; cartas repetidas com Humor 1/3/5/8/10) × 8/12/20/25 clientes × 3 sementes = 96 expedientes por configuração. Regras ativas em todas: fracasso 45−H, custo por estado emocional, desgaste natural 4/5/7/9 s, recuperação completa em uma atividade.

| Configuração | Descansos concluídos/func. | Idem, expedientes movimentados (20–25) | Idas iniciadas/func. | Fora (s) | Terminam <40 | Bloqueios/verificações |
|---|---|---|---|---|---|---|
| Limite 40, sem prioridade (referência) | 0.53 | 0.61 | 0.83 | 11.0 | 52/252 | 27/233 |
| Limite 50, sem prioridade | 0.59 | 0.55 | 1.08 | 13.4 | 53/252 | 33/203 |
| Limite 40 + prioridade | 0.53 | 0.61 | 0.83 | 11.0 | 52/252 | 27/233 |
| Limite 50 + prioridade (adotado) | 0.61 | 0.56 | 1.05 | 13.5 | 52/252 | 35/199 |

Achados:
- Limite 50 aumenta as idas (0,83 → 1,05/func.) e os descansos concluídos (0,53 → 0,61), mas não muda quantos terminam cansados.
- Prioridade de vagas não alterou os resultados: todos os bloqueios por lotação observados vieram de outros descansos por estamina (35/35), não de visitas espontâneas; ela fica como salvaguarda.
- Das idas ao refeitório: 58% concluídas, 23% ainda em curso quando o expediente acabou, 19% canceladas por atendimento prioritário.
- Humor da carta 1 → consumo médio 82, 0,83 descanso/func.; Humor 10 → consumo 60, 0,44 descanso/func.
- Vendas: atendimentos por expediente com estamina 11,4 vs 11,4 sem estamina (sem perda mensurável).
