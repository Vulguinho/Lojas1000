# Lojas 1000 — Plano da Amostra jogável 2

*08/12/2026 · base: GDD v1.1 (seção 17 e Notas da versão 1.1), Amostra jogável 1 (cópia consolidada do protótipo). Só planejamento: nada foi implementado nem alterado.*

A P-48 foi usada só como referência (é 💡, não decisão). As únicas propostas tratadas como aprovadas são a P-30 (D-403) e a conciliação reputação × negociação (D-441).

---

## 1. O que já está definido o bastante para implementar

| Sistema | Decisões que bastam | Observação |
|---|---|---|
| Tempo | Dia de 5 min, relógio contínuo 0:00–5:00, entrada de clientes 0:30–4:30, pico 2:30–3:00 (D-203, D-204, D-205, D-206, D-107); mês de 10 dias, ano de 4 meses (D-211, D-210) | Pronto |
| Fim do expediente | Fila e quem olha produto saem sem penalidade; quem está em atendimento sai triste (D-287) | Pronto |
| Dinheiro inicial | R$ 15.000, 0 produtos (D-327); moeda única, arredondar para baixo (D-400, D-335) | Pronto |
| Equipe inicial | 3 vendedores fracos 2-1-1-1, R$ 300/mês (D-251, D-382); 1 operadora grátis, R$ 300/mês, bônus bem baixo (D-385); 3 postos de caixa, 1 operadora no início (D-325, D-372) | Agilidade da operadora inicial: leitura "1", a confirmar |
| Construção | Setor por categoria e tamanho 1×2, 1×4, 1×6 (D-112, D-113); rotação 90°, prévia, bloqueio de sobreposição (D-118, D-119); tile vermelho em tempo real e proteção de acesso (D-258, D-357); layout livre, só a reposição é automática (D-243) | Pronto |
| Produtos simples | TV: custo 700, venda 900; geladeira: custo 1.200, venda 1.800 (D-253); TV simples = prateleira de 3 andares, 6 TVs por 1×2 (D-173, D-175) | Custo da exposição tem ambiguidade (ver seção 2) |
| Estoque | Compra completa até 10 por produto (D-396); no 1º mês (tutorial) cada construção dá 5 unidades e há compra no fim do 3º dia (D-354); depois, compra só no fechamento do mês (D-232) | Pronto |
| Reposição | Prioridade: clientes, depois exposições zeradas, depois abaixo de 30% (D-281, D-328); lentidão de 25% ao expor (D-281); sai embalado e é desembalado na exposição (D-398) | Pronto |
| Cliente simples | Dinheiro R$ 700–2.000 (D-277); espera 10 s pelo vendedor e 1,5x no caixa (D-280); precisa de 2 de 4 confirmações (D-278); etapas entrar → procurar → ser atendido → caixa → sair (D-275) | Como cada confirmação é decidida: ver seção 2 |
| Negociação e reputação | Linha de sucesso 55% para todos; as 4 etapas movem a barra; o fim da barra define faixa e balão (D-441). Corações 0–5 em pontos, valores de cada balão e de cada saída (D-403); VIP 1,5x (D-403) | Pronto, exceto o quanto cada etapa move a barra |
| Status do vendedor | 4 status 0–10, funções de cada um (D-185, D-270, D-373, D-374); fechamento +2% de velocidade por ponto (D-270); desconto até 10% com negociação > 6 (D-375) | Pronto |
| Caixa e fila | Balcão com operadoras atrás, fila sem limite, caixa atende 3 por vez (D-360, D-362) | Tempo no caixa sem fórmula (P-5) |
| Salvamento | Automático a cada dia (D-428) | Fechar no meio do dia: a confirmar |

## 2. Pendências e contradições que podem travar

**Travam a 1ª etapa (preciso de resposta ou de "pode usar valor de teste"):**

1. **Como a venda é decidida.** D-405 diz que cada etapa é um duelo de status cliente × vendedor (ganha o maior), mas não há status dos clientes simples nem quanto cada etapa move a barra de D-441. Cálculo só existe em 💡 P-32/P-6/P-9.
2. **Ritmo de chegada de clientes.** Dado 1d6 e bônus existem (D-201, D-273), mas o número de clientes por faixa não (💡 P-3).
3. **Tempo no caixa.** Depende de tipo e quantidade (D-372), sem fórmula (💡 P-5).
4. **Layout de dois andares.** Térreo 15×24, andar de cima 14×14, escada à esquerda, 1 pilar central, caixa e estoque em cima (D-317, D-348, D-353). Em aberto: posição da entrada, **balcão 1×5 × "de ponta a ponta"** (contradição 1), 3 tiles livres em volta do caixa (D-261), e **como mostrar os dois andares** na tela do celular.
5. **Custo das exposições.** "Prateleira de 300 para colocar 1" × 1×2 com 6 TVs; setor de geladeira de 400 sem tamanho (D-253). Custo de 1×4 e 1×6 não existe.

**Não travam a 1ª etapa, mas travam as seguintes:**

- Status e raridade dos clientes (contradição 4, épico × premium/VIP).
- Tipo de indicador da meta mensal (D-221) e coração inteiro × meio (contradição 13).
- Valores de comum/premium dos produtos (proposta da seção 9 não aprovada; P-8).
- Prateleira de portáteis 3 andares × 2 prateleiras (contradição 2).
- Carnêzinho, metas individuais e demissão (💡 P-28, P-15); treinamento (contradição 14); buff do assistente (contradição 15).
- Contratos, eventos, trilha e skins (contradições 3, 5–11).

## 3. Plano em etapas

### Etapa 1 — Um mês jogável com o ciclo principal

*Marco: jogar os 10 dias do 1º mês sem travar, num celular e num tablet.* Feita em três passos pequenos, cada um entregue e testado antes do próximo.

| Passo | Escopo | Depende de |
|---|---|---|
| **1A. Loja nova** | Térreo 15×24 com 1 pilar, entrada e tapete fixo, escada; andar de cima com balcão, porta "Estoque" e entorno do caixa; troca de andar na tela; construção de TV e geladeira em 1×2/1×4/1×6 com rotação, prévia e tile vermelho | Pendências 4 e 5 |
| **1B. Venda e reputação** | Cliente simples com dinheiro e paciência; vendedor vai até ele; 4 etapas + barra (D-441) com balões; cliente sobe a escada, fila, 1 operadora, paga e sai; corações em pontos (D-403); fim do expediente (D-287); R$ 15.000 | Pendências 1, 2 e 3 |
| **1C. Mês tutorial** | 5 unidades por construção, compra no fim do 3º dia, reposição com prioridade e lentidão, salários de R$ 300 no fechamento, relatório do Sr. Lima por dia e por mês, salvamento por dia | Nada novo |

**Riscos:** dois andares em visão isométrica no celular (desempenho e toque) é a parte mais cara; o duelo sem números pode deixar a venda sem graça ou impossível; valores de teste podem ser confundidos com decisões (vou marcá-los no código e na tela).

### Etapa 2 — Núcleo da gestão (depois da aprovação da etapa 1)

Cartas de contratação na ordem do início (D-352) e no fechamento (D-144, D-381), limite de 5 vendedores (D-394), 3 operadoras com agilidade, fluxo com 1d6, bônus e estágios (D-201, D-273, D-406, D-408), compra de estoque no fechamento (D-232), liquidação progressiva ao remover setor (D-240), falência (D-338).

**Depende de:** status de clientes, meta mensal, carnêzinho e demissão (seção 2). **Risco:** o ano fechar a conta depende de valores ainda não aprovados.

### Etapa 3 — Conteúdo (fora desta amostra)

Clientes comum/premium/VIP, portáteis, níveis comum e premium, evolução, marcas e contratos, eventos, trilha e conquistas. Só começa com as contradições correspondentes resolvidas.

## 4. Protótipo e Amostra 1: o que fica e o que muda

A Amostra jogável 1 já é a versão enxuta do protótipo, então a nova amostra partiria de uma **cópia dela** (o protótipo e a Amostra 1 ficam intactos).

| Preservar | Reconstruir |
|---|---|
| Projeção isométrica, câmera, zoom e toque | Layout: de 1 andar 28×24 com 2 pilares e área de eventos para 2 andares com 1 pilar (D-317, D-348) |
| Camada de texto nítido | Caixas: de 3 áreas 3×3 no térreo para balcão no andar de cima (D-360) |
| Caminho por grade (BFS) e regra de acesso pelos lados | Estoque: de porta no canto e capacidade 12/8 para completar até 10 e 5 por construção (D-396, D-354) |
| Modo construção: prévia, rotação, tile vermelho, mover, remover | Venda: de "tempo fixo + sai se não tem dinheiro" para 4 etapas + barra (D-441) |
| Máquinas de estado de cliente e vendedor, tarefas de reposição | Reputação: de ±0,15 por cliente para pontos e balões de D-403 |
| HUD, relógio, velocidade 1x/2x, relatório do Sr. Lima | Dinheiro inicial (10.000 → 15.000), salários, fim do expediente (D-287), salvamento por dia |
| Desenho das prateleiras de TV e geladeira | Operadora: de agilidade aleatória 1–5 para a operadora inicial (D-385) |

## 5. O que preciso de você para começar

Aprovar o plano e, para as pendências 1 a 5 da seção 2, responder ou autorizar **valores de teste** marcados como provisórios (como na Amostra 1). Com a autorização, começo pelo passo 1A.

Não mexi no protótipo.
