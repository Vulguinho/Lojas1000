# Simulação — Etapa 3.6: desgaste 1/s e prioridade real de descanso (valores de TESTE)

Motor real, Chromium, 210 s. 2, 3 e 10 vendedores simples (Humor 1–10 variado) e equipe mista; 8/12/20/25 clientes; 6 sementes → 168 expedientes, 600 vendedores. Referência = Etapa 3.5 (commit `4ede0f5`) com o mesmo script (`testes/simulacao-3-6.{js,py}`, `analise-3-6.py`).

## Regras implementadas
- Desgaste natural: 1/s em expediente (🥰/☺️ 1/s; 🫩 +1 a cada 4 s; 😤 +1 a cada 2 s; 😡 2/s), contadores em ms, inteiros. Sem desgaste fora do expediente, na atividade do refeitório, na viagem de descanso nem esperando vaga. Os intervalos por raridade foram removidos.
- Estamina >40 trabalho normal; <40 procura descanso (agora igual com ou sem cliente esperando; era 50 sem cliente); ≤20 urgente: não recebe NOVO cliente, interrompe ronda/rotinas espontâneas e ignora cliente crítico; 0: não inicia negociação (a abordagem em curso é desfeita). Negociação iniciada nunca é abandonada. Quem está em descanso (viagem ou atividade) não recebe cliente novo, então nenhum chamado cancela a viagem.
- Correção: a condição de "cliente crítico" comparava o objeto do indicador com 0,5 (nunca era verdadeira); agora usa `fracao`.
- Modificadores de venda e recuperação do refeitório (20+5×H) inalterados.

## Resultado (por vendedor/expediente, médias)
| | 3.5 | 3.6 |
|---|---|---|
| Precisam descansar (<40) | 91% | 100% |
| Foram ao refeitório | 99% | 100% |
| Viagens iniciadas / concluídas | 1,52 / 0,95 | 2,19 / 1,95 |
| Negociações iniciadas com estamina 0 | 403 | 0 |
| Segundos trabalhando com estamina 0 | 21,3 | 1,9 (só terminando negociação em curso) |
| Terminam com estamina 0 | 16% | 1% |
| Fora dos departamentos | 19,1 s | 33,6 s (16%) |
| Atendimentos por expediente | 11,3 | 9,7 |
| Clientes sem atendimento (16,2 por expediente) | 5,0 | 6,5 |
| Vendas concluídas | 8,0 | 7,6 |
| Falhas com modificador de humor negativo | 1,6 | 0,3 |
| Terminam 😤/😡 | 21% | 3% |
| Espera por vaga (s/func.) | 0 | 12,6 (42% esperam) |

Por equipe (3.6): 2 vendedores: 2,08 concluídas, 35,7 s fora, atendimentos 9,8→8,0, vendas 6,8→6,0, espera 0; 3 vendedores: 2,04, 35,5 s, atendimentos 12,0→10,3, vendas 8,7→8,2, espera 0,9 s; 10 vendedores: 1,79 concluídas (antes 1,17), 30,7 s fora, espera por vaga 30,8 s (95% esperam), atendimentos 13,4→13,2, vendas 9,8→10,8.

Expedientes movimentados (25 clientes): viagens concluídas 0,81 → 1,92; clientes sem atendimento 10,7 → 13,3; estamina 0 ao fim 27% → 3%.

Humor da carta: H1–3 falha 23% e 6% terminam irritados; H8–10 falha 18% e 0%.

Modificadores verificados no motor real: a chance da 1ª tentativa menos o modificador é constante por tipo de negociação (76 / 79 / 88 conforme tipo e especialidade) para todos os modificadores; nenhum valor fora da tabela (+5/0/−10/−20/−30); logo não há aplicação duplicada. Como os vendedores descansam mais e fazem menos negociações, o humor momentâneo fica mais alto e o modificador negativo aparece em ~11% das negociações (0,3 falhas/expediente).

## Congestionamento com 10 vendedores (capacidade 2, sem aumentar)
Espera média 30,8 s por vendedor (≈15% do expediente). Variantes testadas (3 sementes): urgência em 30 → espera 32,0 s; limite de procura 50 → 36,3 s. Nenhuma resolve. Alternativas (não implementadas): expansão futura do refeitório, atividade mais curta, tempo de descanso proporcional à necessidade, escalonar a procura por Humor/raridade.
