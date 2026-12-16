# Simulação — Etapa 3.7: desgaste 1 a cada 1,5 s e referência de 12 clientes (TESTE)

Comparação 3.6 (`46d1078`, desgaste 1/s) × 3.7 (1 ponto a cada 1,5 s; acréscimos de humor ×1,5: 🫩 +1/6 s, 😤 +1/3 s, 😡 +1/1,5 s). Motor real, 210 s, fluxo de ondas existente (sem pausa), vendedores simples com atributos sorteados por semente (negociação/fechamento/objeções 1–3, Humor 1–10), 16 sementes por célula. Script: `testes/analise-cenarios-early.{js,py}` + `analise-3-7.py`. 12/16/20/25 clientes são referências do laboratório de testes, não limites do jogo.

## Equipe de 3 simples
| Clientes | Versão | Atend. | Vendas | Desist. | Sem atend. no fim | Descansos/vend. | Fora (s) | Estam. final | Humor final | Sem vend. disponível (s) | Espontâneas (vend.-s) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 12 | 3.6 / 3.7 | 10,0 / 10,4 | 8,1 / 8,0 | 0,2 / 0,4 | 1,8 / 1,1 | 2,15 / 1,73 | 35,7 / 29,0 | 58 / 70 | 91 / 85 | 98,7 / 82,6 | 14,8 / 16,6 |
| 16 | 3.6 / 3.7 | 11,1 / 12,2 | 8,6 / 9,2 | 1,5 / 1,1 | 3,3 / 2,7 | 2,15 / 1,69 | 35,4 / 30,0 | 60 / 71 | 86 / 81 | 131,6 / 120,4 | 14,7 / 18,9 |
| 20 | 3.6 / 3.7 | 11,8 / 12,9 | 8,9 / 9,8 | 1,9 / 1,8 | 5,1 / 4,4 | 2,08 / 1,73 | 35,0 / 30,8 | 59 / 74 | 89 / 80 | 140,8 / 130,5 | 9,5 / 10,6 |
| 25 | 3.6 / 3.7 | 12,5 / 13,1 | 9,9 / 8,6 | 2,1 / 2,5 | 5,0 / 4,8 | 2,12 / 1,65 | 34,7 / 30,1 | 64 / 65 | 89 / 71 | 147,2 / 142,7 | 9,3 / 11,8 |
| Média | 3.6 / 3.7 | 11,3 / 12,2 | 8,9 / 8,9 | 1,4 / 1,5 | 3,8 / 3,2 | 2,12 / 1,70 | 35,2 / 30,0 | 60 / 70 | 89 / 79 | 129,6 / 119,0 | 12,1 / 14,5 |

- Com 12 clientes entram os 12; com 25 oferecidos entram ~20 (limite de entrada do motor atual, inalterado).
- Atendimentos +0,9 em média (cada vendedor passa menos tempo fora: 35 s → 30 s, 16,8% → 14,3% do expediente). Vendas iguais na média (8,9); diferenças por célula (−1,4 a +0,9) estão dentro do ruído de 16 sementes.
- Descansos 2,12 → 1,70 por vendedor; estamina final 60 → 70; humor final 89 → 79 (menos descansos recuperam menos humor). Vendedores de Humor 1–3: humor final 76 → 61, descansos 2,13 → 1,87; Humor 8–10: 96 → 95.
- Prioridades: 0 negociações iniciadas com estamina 0 em todos os cenários; segundos trabalhando com estamina 0: 2,0 → 1,0; terminam com estamina 0: 0% → 1%.
- Rotinas espontâneas: ~12 → ~15 vendedor-s por expediente (2–3% do tempo de 630 s): continuam raras; aumentam um pouco porque há mais tempo livre.
- 12 clientes com 3 vendedores: 10,4 atendidos de 12, 8,0 vendas, só 0,4 desistências e 1,1 sem atendimento no fim; vendedor-s sem ninguém disponível 82,6 s (era 98,7 s no mesmo cenário da 3.6) — o início fica mais administrável que com 20/25 (130–140 s).

## Outras equipes (média 12–25 clientes, 3.6 / 3.7)
- 2 vendedores: atendidos 8,5 / 9,4; vendas 6,6 / 7,3; desistências 4,2 / 3,6; descansos 1,99 / 1,63; fora 33,8 / 30,5 s.
- 5 vendedores: atendidos 14,0 / 14,7; vendas 10,4 / 11,3; desistências 0,2 / 0,1; descansos 2,12 / 1,65; fora 36,0 / 28,3 s; espontâneas 38 / 44 vendedor-s.

## Fluxo de chegadas
A distribuição em ondas existente já produz para 12 clientes a média 1 → 2 → 2 → 3 → 2 → 1 → 1 por faixa de 30 s (verificado em 30 sementes no teste automatizado; instantes individuais variam e nada é fixo por dia). Não houve alteração no gerador nem pausa artificial.

## Aplicado nesta etapa (somente)
`dados/estamina-teste.js` (desgaste 1,5 s e acréscimos 6/3/1,5 s) e `dados/ondas-clientes-teste.js` (`totalInicial` 12, cenários 12/16/20/25 no laboratório isolado). Nenhuma outra regra foi alterada.
