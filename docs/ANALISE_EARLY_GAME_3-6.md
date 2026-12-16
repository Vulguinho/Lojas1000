# Análise de balanceamento do early game (sobre a Etapa 3.6, commit 46d1078)
Somente medição: nenhum parâmetro do jogo foi alterado. Scripts isolados em `testes/analise-cenarios-early.{js,py}`, `gerar-cenarios-early.py`, `analise-early-*.py`. Motor real, 210 s, vendedores simples com atributos sorteados por semente (negociação/fechamento/objeções 1–3, Humor 1–10), 8 sementes por célula; 12/16/20/25 clientes são referências de TESTE. Fluxo "atual" = agenda de ondas existente; "pausa 9 s" = mesma curva comprimida em 201 s, sem chegadas por 9 s logo após o pico (≈115–124 s), mantendo os 210 s.

## Medido — equipe de 3 simples (média de 12/16/20/25 clientes)
| Desgaste | Fluxo | Atendidos | Vendas | Fracassos | Desistiram | Sem atend. no fim | Descansos/vend. | Fora (s) | Estamina final | Humor final |
|---|---|---|---|---|---|---|---|---|---|---|
| A 1,0 s | atual | 11,3 | 8,6 | 2,7 | 1,4 | 4,0 | 2,08 | 33,9 (16%) | 56 | 90 |
| A 1,0 s | pausa 9 | 11,2 | 8,5 | 2,8 | 1,5 | 3,9 | 2,07 | 34,9 | 60 | 91 |
| B 1,5 s | atual | 12,5 | 9,2 | 3,3 | 1,2 | 3,0 | 1,74 | 30,6 (15%) | 73 | 85 |
| B 1,5 s | pausa 9 | 12,3 | 9,2 | 3,1 | 1,3 | 3,3 | 1,61 | 29,1 | 66 | 84 |
| C 2,0 s | atual | 12,1 | 8,9 | 3,2 | 1,2 | 3,5 | 1,19 | 20,6 (10%) | 61 | 78 |
| C 2,0 s | pausa 9 | 12,6 | 9,3 | 3,3 | 1,0 | 3,2 | 1,24 | 21,4 | 61 | 76 |

Em B e C o acréscimo de desgaste por humor foi escalado proporcionalmente (×1,5 e ×2). Erro-padrão das vendas ≈ 0,4–0,8: diferenças menores que ~1 venda entre células são ruído.

## Medido — por equipe (fluxo atual, média de clientes)
| Equipe | Desgaste | Descansos/vend. | Fora (s, %) | Vendas | Humor final | Estamina final |
|---|---|---|---|---|---|---|
| 2 | A / B / C | 1,98 / 1,64 / 1,09 | 33,8 (16%) / 30,0 (14%) / 19,3 (9%) | 7,1 / 6,7 / 7,0 | 92 / 78 / 69 | 64 / 69 / 53 |
| 3 | A / B / C | 2,08 / 1,74 / 1,19 | 33,9 (16%) / 30,6 (15%) / 20,6 (10%) | 8,6 / 9,2 / 8,9 | 90 / 85 / 78 | 56 / 73 / 61 |
| 5 | A / B / C | 2,09 / 1,62 / 1,11 | 35,3 (17%) / 28,1 (13%) / 19,8 (9%) | 10,1 / 10,9 / 10,9 | 92 / 90 / 81 | 61 / 68 / 57 |

Nenhuma negociação foi iniciada com estamina 0 e ≤2% terminaram com estamina 0 em todos os cenários.

## Medido — quantidade de clientes (equipe de 3, fluxo atual, desgaste B)
| Clientes oferecidos | Entraram | Atendidos | Vendas | Desistiram | Sem atend. no fim |
|---|---|---|---|---|---|
| 12 | 12,0 | 10,2 | 7,4 | 0,8 | 1,0 |
| 16 | 15,9 | 12,5 | 9,6 | 1,1 | 2,2 |
| 20 | 19,0 | 12,6 | 9,2 | 1,6 | 4,8 |
| 25 | 19,8 | 14,5 | 10,4 | 1,1 | 4,1 |

- Com 25 oferecidos só ~20 entram (a entrada recusa o excedente do motor atual); os atendimentos por vendedor saturam em ~12–14 (3 vendedores), então além de ~16–20 aumenta a fila e quem fica sem atendimento (2 → 5), sem vendas proporcionais. Equipe de 2: satura em ~9 atendimentos (12 clientes já bastam); equipe de 5: ainda absorve 20–25 (atendidos até ~17).
- Loja sem vendedor disponível com cliente esperando: 104–117 s de 210 com 3 vendedores (nos 4 níveis), com 5 vendedores de 5 s (12 clientes) a 60 s (25 clientes).

## Medido — pausa após o pico
- Pareado em todas as equipes/desgastes/quantidades: atendimentos +0,13 ± 0,11, vendas +0,14 ± 0,15, desistências −0,03 ± 0,10: sem efeito mensurável.
- Em 120–140 s os 3 vendedores continuam ~46–59 s de 60 atendendo ou reservados; clientes presentes ≈ 7,2 (7,3 sem pausa). Pausa de 9 s: atividades espontâneas 0,0–0,2 vendedor-s e descanso adicional de +0,5 a +3,7 vendedor-s na janela. Explorado também com 20 s e 30 s (equipe 3): clientes presentes 6,8–6,9 e 6,5–6,8; espontâneas ≤0,3 vendedor-s; livres na janela só 3,8–6,1 vendedor-s.
- Atividade espontânea no expediente inteiro: 12–20 vendedor-s de 630 (2–3%) em todas as configurações, inclusive com 12 clientes.
- Motivo: há ~7 clientes dentro da loja no pico e cada atendimento leva ≥25 s; a fila não esvazia em 9–30 s, então a pausa não cria calmaria perceptível nem abre vagas.

## Recomendações (não medidas diretamente; decisão sua)
1. Desgaste: B (1 a cada 1,5 s) parece o mais equilibrado: ~1,7 descansos por vendedor, ~15% fora, humor final 85–90, estamina final 68–73, vendas iguais ou maiores. A mantém 2 idas e 16–17% fora; C deixa só ~1 descanso, 9–10% fora, mas o humor final cai para 69–81 (menos recuperação de humor).
2. Clientes: ~16 como referência TESTE para 3 vendedores (vendas já no platô, desistência baixa); 12 para 2 vendedores; ≥20 só com 5. Continua variável por reputação/estágio.
3. Pausa: com a fila atual, 9–10 s não oferece oportunidade real. Para dar "tranquilidade" seria preciso reduzir a carga no pico (menos clientes) ou uma pausa mais longa que não aumente a fila (não testado de forma isolada: 20–30 s também não esvaziou). Sugestão: tentar menos clientes no pico (ex.: pesos [2,3,4,5,3,2,2]) antes de pausas fixas. Sugestão não simulada.
4. Rotinas espontâneas: 2–3% do tempo; para o jogador observá-las é preciso mais tempo ocioso, o que só acontece com menos clientes por vendedor.
