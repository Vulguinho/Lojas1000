# Lojas 1000 — Proposta de ritmo, economia, fluxo de clientes e rotinas espontâneas

**Data:** 14/12/2026  
**Status:** ideias apreciadas pelo criador, **ainda não convertidas em decisões numéricas finais do GDD**. Registro para discussão, prototipação e testes futuros.  
**Implementação:** nenhuma autorizada por este documento. A Etapa 2.5 (PR #25) continua independente.

## 1. Identidade de jogo almejada

Um **tycoon de loja de departamentos brasileira gostoso de administrar e de observar**: funcionamento automático, vendas, lucro e evolução, mas também momentos tranquilos, funcionários que parecem pessoas, interações ocasionais, reposição visual e pequenas situações engraçadas. Evitar um jogo frenético de clientes em sequência e evitar que o jogador fique apenas aguardando sem nada interessante acontecendo.

Dois estilos coexistem: **observador** (organiza e acompanha) e **administrador** (planeja investimentos e acompanha indicadores). Não exigir microgerenciamento constante ou cliques repetitivos para os vendedores trabalharem. Diferenciar **observar por prazer** de **esperar por falta de atividades**.

## 2. Economia e recompensa — metas ilustrativas, NÃO aprovadas

Alvo de equilíbrio: compras e melhorias interessantes com certa frequência, com escolhas reais para investimentos grandes e despesas que exigem planejamento; não tornar evolução trivial nem excessivamente lenta.

| Etapa | Faturamento mensal sugerido | Despesas mensais sugeridas | Lucro mensal sugerido |
|---|---:|---:|---:|
| Early game | R$ 12.000 | R$ 8.000 | R$ 4.000 |
| Mid game | R$ 40.000 | R$ 28.000 | R$ 12.000 |
| Late game | R$ 120.000 | R$ 90.000 | R$ 30.000 |

**Atenção:** são apenas **alvos hipotéticos para testes de balanceamento**, não valores a inserir na economia ou no catálogo. Lucro projetado antes de expansões e investimento discricionário; avaliar receita, margem, despesas, custos de marca, salários, preço dos produtos, reputação e frequência de vendas em simulação. O jogo já inicia com R$ 15.000 pela D-327 e tem 10 dias por mês pela D-211. Não atribuir dinheiro fictício a pagamentos; evitar que lucro dependa de filas gigantes. Produtos mais valiosos, qualidade da equipe e composição de exposições podem aumentar faturamento sem elevar proporcionalmente a quantidade de clientes.

## 3. Fluxo de clientes em ondas suaves

Preservar **quantidade total diária** regida pela D-443, incluindo reputação, variedade, estágio, dado e eventos. Preservar **curva macro** D-205: primeiras entradas a partir de 0:30, pico de 2:30–3:00 e desaceleração até 4:30. D-443 já admite ±20% de variação nos horários sem alterar o total.

Introduzir **micro-ondas** dentro da curva: momentos de entrada leve/moderada, pico e breves respiros, com intervalos em que poucos clientes chegam e às vezes nenhum por alguns segundos. Não congelar artificialmente a loja. Nunca gerar todos em sequência apertada nem forçar frequência mecânica.

**Exemplo exploratório de sensação em um expediente 1x de 5 min (não constitui cronograma final):**
- 0:00–0:30: preparação, sem entradas;
- 0:30–1:15: primeiras visitas, ritmo leve;
- 1:15–1:45: respiro relativo para rotina livre;
- 1:45–3:00: principal movimento, crescendo até o pico previsto no GDD;
- 3:00–3:30: oscilação/moderação dentro do declínio;
- 3:30–4:30: últimas entradas, desaceleração;
- 4:30–5:00: fechamento.

Os intervalos podem variar em cada dia. **Não alterar o total de clientes nem a regra de horários do GDD sem validação específica.** Dias de evento continuam mais movimentados. Early game mais calmo, mid com alternância, late com pico intenso, mas intervalos para observação. Lucratividade não deve ser sinônimo de multidão constante.

## 4. Rotinas espontâneas e personalidades

Funcionários livres não devem ficar imóveis eternamente diante de produtos. Diferenciar:
1. **Trabalhando:** negociação, transporte e reposição visual, tarefas de prioridade.
2. **Disponível:** circulando em sua área, detectando pedidos de atendimento.
3. **Ocioso/espontâneo:** pequenas animações e interações sem urgência.

**Ideias de cenas:**
- Vendedor de TVs para diante de uma televisão e dança discretamente; colega observa (🎵 / 👀), ele volta ao trabalho.
- Vendedor de móveis senta momentaneamente em um sofá.
- Funcionário observa a máquina de lavar.
- Vendedor de colchões testa brevemente a cama ou colchão.
- Dois colegas conversam com balões curtos.
- Funcionário cansado vai ao refeitório, toma água, come ou descansa conforme sistema existente.
- Vendedor reorganiza exposições/transporta caixas visualmente, sem estoque quantitativo.

**Regras de compatibilidade:** interromper ações espontâneas para atendimento prioritário de acordo com D-481/D-483/D-485/D-486; preservar stamina, colisões, reservas, deslocamento, filas e negociação. Não permitir que todos executem a mesma animação simultaneamente. A ação não pode bloquear caminho. O refeitório deve continuar funcional, não apenas decorativo.

**Pergunta ainda em aberto:** rotinas espontâneas devem ser apenas visuais ou algumas podem ter bônus modestos de humor/estamina? Não aprovar efeitos, valores ou taxas sem decisão explícita. Desencorajar obrigação de otimizar cada interação; se houver bônus, eles devem ser pequenos e não exigir intervenção manual.

**Estoque:** D-452 retirou quantidades e falta de mercadorias. Reposição pode ser **visível e cenográfica/operacional**, mas não reintroduzir contagem de inventário.

## 5. Tempo de jogo: manter 5 minutos como base de teste

O GDD fixa 5 minutos reais em 1x (D-104) e 2,5 minutos em 2x (D-285), 10 dias por mês (D-211) => ~50 min ou ~25 min de expediente por mês. **Recomendação:** não dobrar tempo para 10 minutos sem evidência de que o ritmo atual impede a experiência. Cinco minutos podem ser suficientes com variedade de eventos observáveis, e muito longos se o jogador só assiste a personagens imóveis.

Avaliar ritmo pelo **conteúdo por minuto** e pelo desejo de iniciar o próximo turno, não pela duração isolada.

### Estrutura de participação sugerida
- **Antes do turno — planejar:** organizar setores, exposições, equipe e melhorias; D-513 já aprova preparação sem limite, com relógio parado entre turnos.
- **Durante — observar e administrar:** jogo automatizado, acompanhar funcionários, consultar dados e receber alertas opcionais de Senhor Lima; sem tarefas obrigatórias repetitivas e sem microgerenciamento forçado.
- **Depois — entender e comemorar:** relatório com faturamento, custos, lucro, vendedor destaque, melhor setor e possíveis momentos curiosos; informação útil para decidir o próximo investimento.

Diferenciar proposta de destaque narrativo/relatório da funcionalidade já implementada: **não afirmar que esses indicadores e histórias já existem**.

### Como validar antes de mudar o relógio
1. Rodar 10 dias de protótipo em 1x com estágios/equipes distintos, medir tempo ocioso, eventos por minuto, filas, taxa de atendimento, abandono, receita e lucro.
2. Observar se jogadores frequentemente aceleram para 2x por tédio, ou se interrompem o acompanhamento para gerenciar.
3. Testar micro-ondas preservando a quantidade total e a macrocurva.
4. Só então decidir entre manter 5 min, ajustar densidade de eventos ou testar outra duração; deixar 2x como alternativa confortável.

## 6. Ordem proposta (não altera PRs existentes)
1. Concluir e aprovar Etapa 2.5 D-514 (abordagens e caminhada em dupla), sem mexer na economia por este documento.
2. Protótipo isolado de **fluxo em ondas** preservando D-443 e D-205, testes no celular.
3. **Rotinas espontâneas** visualmente simples, inicialmente sem bônus numéricos.
4. Relatório e alertas opcionais para aumentar participação.
5. Balancear economia com vendas comerciais e preços reais quando especificados; usar metas acima apenas como referência exploratória.
6. Rever tempo de expediente só após testes.

## 7. Itens que precisam de aprovação específica antes de codificar
- Os valores de receita/despesa/lucro por estágio.
- Intensidade, tamanho e duração das micro-ondas de chegada.
- Tipos e chances de animações, condições para evitar excesso e se proporcionam efeitos de atributos.
- Interface de alertas e conteúdo do relatório.
- Alteração eventual da duração do dia ou velocidade.
- Preços de produtos/custos definitivos.

**Princípio de design:** jogo de gestão que também é agradável de observar; animações e relações sociais dão vida à loja, mas as decisões de gestão devem continuar relevantes. Priorizar mecânicas antes de polimento artístico.
