# Simulação de balanceamento — Etapa 3.3 (valores de TESTE)

Motor real do jogo (Chromium, 412×860), expediente de 210 s, 3 vendedores, 5 equipes × 4 tamanhos × 2 sementes por conjunto. Raridades reais: simples, comum, épica, lendária (não existem Incomum/Rara separadas). Atendimentos totais com estamina ligada ≈ sem estamina (8: 7 / 12: 11 / 20: 13–16,5 / 25: 16–17 vs 7/11/17/13,5 sem estamina; diferença dentro da variação entre sementes).

### Parâmetros A (proposta: 2/3/5/6 s)
| Clientes | Raridade | Func. | Visitas/func. | Fora (s) | Consumo | Atend./func. | Terminaram em 0 |
|---|---|---|---|---|---|---|---|
| 8 | comum | 8 | 1.38 | 16.4 | 86 | 2.5 | 0 |
| 8 | epica | 4 | 0.25 | 3.7 | 56 | 2.2 | 0 |
| 8 | lendaria | 2 | 0.00 | 0.0 | 48 | 2.0 | 0 |
| 8 | simples | 16 | 1.38 | 17.2 | 120 | 2.2 | 0 |
| 12 | comum | 8 | 1.25 | 16.9 | 92 | 3.4 | 0 |
| 12 | epica | 4 | 1.25 | 15.5 | 70 | 4.8 | 0 |
| 12 | lendaria | 2 | 0.00 | 0.0 | 55 | 3.5 | 0 |
| 12 | simples | 16 | 1.62 | 21.8 | 120 | 3.6 | 0 |
| 20 | comum | 8 | 1.38 | 15.5 | 100 | 5.1 | 3 |
| 20 | epica | 4 | 1.00 | 14.9 | 73 | 5.2 | 0 |
| 20 | lendaria | 2 | 0.50 | 8.7 | 61 | 4.5 | 0 |
| 20 | simples | 16 | 1.50 | 16.3 | 103 | 5.0 | 4 |
| 25 | comum | 8 | 1.50 | 14.9 | 102 | 5.6 | 3 |
| 25 | epica | 4 | 1.00 | 16.1 | 76 | 5.8 | 0 |
| 25 | lendaria | 2 | 1.00 | 18.2 | 64 | 5.0 | 0 |
| 25 | simples | 16 | 1.62 | 14.3 | 101 | 5.3 | 9 |

### Parâmetros B (4/5/7/9 s) — adotada como TESTE
| Clientes | Raridade | Func. | Visitas/func. | Fora (s) | Consumo | Atend./func. | Terminaram em 0 |
|---|---|---|---|---|---|---|---|
| 8 | comum | 8 | 0.12 | 0.3 | 58 | 2.4 | 0 |
| 8 | epica | 4 | 0.25 | 2.0 | 45 | 2.5 | 0 |
| 8 | lendaria | 2 | 0.00 | 0.0 | 32 | 1.5 | 0 |
| 8 | simples | 16 | 0.94 | 10.4 | 68 | 2.4 | 0 |
| 12 | comum | 8 | 0.50 | 8.6 | 64 | 3.8 | 0 |
| 12 | epica | 4 | 0.00 | 0.0 | 53 | 4.0 | 0 |
| 12 | lendaria | 2 | 0.00 | 0.0 | 43 | 3.5 | 0 |
| 12 | simples | 16 | 1.06 | 15.6 | 74 | 3.4 | 0 |
| 20 | comum | 8 | 0.88 | 12.2 | 72 | 4.9 | 0 |
| 20 | epica | 4 | 0.50 | 5.2 | 58 | 5.0 | 0 |
| 20 | lendaria | 2 | 0.50 | 9.3 | 59 | 6.0 | 0 |
| 20 | simples | 16 | 1.38 | 13.2 | 82 | 4.8 | 0 |
| 25 | comum | 8 | 1.00 | 14.3 | 78 | 5.8 | 0 |
| 25 | epica | 4 | 0.50 | 7.9 | 62 | 5.8 | 0 |
| 25 | lendaria | 2 | 0.50 | 8.9 | 59 | 6.0 | 0 |
| 25 | simples | 16 | 1.19 | 14.1 | 86 | 5.1 | 0 |

### Parâmetros C (3/4/6/8 s)
| Clientes | Raridade | Func. | Visitas/func. | Fora (s) | Consumo | Atend./func. | Terminaram em 0 |
|---|---|---|---|---|---|---|---|
| 8 | comum | 8 | 1.12 | 15.7 | 70 | 2.6 | 0 |
| 8 | epica | 4 | 0.00 | 0.0 | 48 | 2.0 | 0 |
| 8 | lendaria | 2 | 0.00 | 0.0 | 38 | 2.0 | 0 |
| 8 | simples | 16 | 1.00 | 14.8 | 86 | 2.3 | 0 |
| 12 | comum | 8 | 1.00 | 15.9 | 75 | 3.6 | 0 |
| 12 | epica | 4 | 0.50 | 5.8 | 59 | 4.2 | 0 |
| 12 | lendaria | 2 | 0.00 | 0.0 | 44 | 3.0 | 0 |
| 12 | simples | 16 | 1.25 | 17.7 | 92 | 3.6 | 0 |
| 20 | comum | 8 | 1.25 | 13.3 | 84 | 5.1 | 0 |
| 20 | epica | 4 | 0.75 | 9.8 | 64 | 5.0 | 0 |
| 20 | lendaria | 2 | 0.00 | 0.0 | 52 | 4.5 | 0 |
| 20 | simples | 16 | 1.50 | 18.0 | 102 | 5.2 | 2 |
| 25 | comum | 8 | 1.38 | 18.2 | 90 | 6.0 | 0 |
| 25 | epica | 4 | 1.00 | 10.6 | 67 | 5.5 | 0 |
| 25 | lendaria | 2 | 0.50 | 3.9 | 58 | 5.5 | 0 |
| 25 | simples | 16 | 1.31 | 15.0 | 102 | 5.4 | 5 |
