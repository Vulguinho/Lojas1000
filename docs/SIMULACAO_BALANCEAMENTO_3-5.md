# Simulação — Etapa 3.5: novo balanceamento de estamina e humor (valores de TESTE)

Motor real do jogo (Chromium, expediente de 210 s, `testes/simulacao-3-5.{js,py}`). Equipes de 2, 3 e 10 vendedores simples (com Humor 1–10 variado) e uma equipe mista simples+comum+épica; 8/12/20/25 clientes; 6 sementes → 168 expedientes e 600 vendedores por configuração. "Antes" = valores da 3.4 (desgaste 4/5/7/9 s, custo 4/5/7/10/12, sem modificador de venda, humor 100 ao descansar); "Depois" = valores da 3.5.

## Valores de TESTE usados (Depois)
Desgaste natural: simples 1/2 s, comum 1/2,5 s, épica 1/3,5 s, lendária 1/4,5 s (a lendária não foi especificada; mantive a proporção ×0,5 da 3.4). Custo por atendimento (estado do início): 🥰 4, ☺️ 6, 🫩 10, 😤 15, 😡 20, uma vez por negociação. Modificador da chance de venda (pontos percentuais, somado à chance uma vez): +5 / 0 / −10 / −20 / −30. Fracasso: 45 − H (substitui 15 − H). Refeitório: estamina 100; humor base + 20 + 5 × H (teto 100). Mantidos: limite 40/50, capacidade 2, 5–7 s, +20% na ida, prioridade das vagas.

## Resultado (por vendedor, média)
| | Antes | Depois |
|---|---|---|
| Precisam descansar | 89% | 99% |
| Visitas iniciadas | 1,07 | 1,53 |
| Visitas concluídas | 0,64 | 0,95 |
| Tempo fora do departamento | 13,9 s | 19,0 s (9%) |
| Atendimentos/expediente (equipe) | 11,4 | 11,3 |
| Vendas fracassadas/expediente | 2,6 (23%) | 3,2 (29%) |
| Vendas concluídas/expediente | 8,8 | 8,1 (−8%) |
| Terminam 😤/😡 | 10% | 22% |
| Terminam com estamina 0 | 4% | 16% |

Por equipe (Depois): 2 vendedores 1,48 visitas/0,81 concluídas, 40% terminam irritados; 3 vendedores 1,69/0,81, 31%; 10 simples 1,42/1,17 (antes 0,87/0,55), 1% irritados. Equipe de 10: 100% precisam descansar; espera por vaga média 15 s/func. (7% do expediente).

Humor da carta (simples, Depois): H1–3 terminam 😤/😡 em 37%, H4–7 em 6%, H8–10 em 8%. Raridade (visitas): simples 1,53, comum 1,67, épica 1,33.

Pavimentos: 658 visitas partiram do térreo e 261 do superior. Capacidade 2: sem fila com 2 vendedores (0 s), 2 s com 3, 15 s com 10.

## Ciclo de humor baixo
Após um descanso o humor volta em média a 86; apenas 3% voltam com <30 e a taxa de fracasso após o descanso é 24% (média geral 29%): a recuperação parcial não cria ciclo dentro do expediente. O humor reinicia em 100 a cada expediente. O ponto fraco é outro: 19% dos vendedores passam ≥60 s com humor <30 sem descansar (estamina ainda alta). Alternativas testadas (DESLIGADAS por padrão, não adotadas):
- Piso 40 ao sair do refeitório: nenhum volta <40, mas não reduz quem fica baixo sem descansar (19%).
- Regeneração +1 humor a cada 6 s: reduz o tempo com humor <30 de 23,6 s para 13,9 s e os terminam irritados de 22% para 15%.
- Descanso também por humor <30: sem efeito mensurável.
