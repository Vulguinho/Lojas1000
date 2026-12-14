# Lojas 1000 — Atendimento dinâmico: abordagens e deslocamento em dupla

**Status:** ideia aprovada como **direção futura de gameplay** em 14/12/2026. Não implementar automaticamente no PR atual de economia/recrutamento.  
**Prioridade:** após estabilizar a etapa em curso; implementar em uma tarefa isolada de IA/rotina dos clientes e vendedores, com testes e aprovação no celular.  
**Referência oficial:** `gdd/GDD_v1.1.md`, decisão D-514. Preservar regras anteriores D-481 a D-486 e o fluxo de vendas/caixa aprovado.

## Visão e dinâmica desejada
A loja precisa parecer viva: vendedores livres **circulam nos setores** (não ficam permanentemente parados em frente aos produtos), enquanto clientes podem buscar atendimento por caminhos diferentes. Nem todo cliente deve se dirigir sozinho a uma exposição.

### Três caminhos possíveis, sem probabilidades definidas
1. **Cliente vai ao produto:** comportamento atual permanece. Cliente chega à exposição, solicita atendimento e vendedor se aproxima.
2. **Cliente aguarda perto da entrada ou circula pela loja:** cliente chega procurando um produto mas sem escolher ir diretamente à exposição. Um vendedor disponível aproxima-se, aborda e ajuda o cliente.
3. **Cliente procura um vendedor:** cliente anda até um vendedor livre/elegível, inicia a conversa e recebe orientação.

### Conversa e deslocamento
- Durante a abordagem inicial, mostrar **balões breves** entre cliente e vendedor, reutilizando o sistema de emojis existente. Um balão mostra a **categoria/ícone do produto desejado** (ex.: sofá, telefone/celular, cama). O desejo vem dos produtos realmente procurados e disponíveis; não inventar um item comercial caso inexista no catálogo.
- Após breve identificação do que procura, **vendedor e cliente caminham até a exposição correta** (rota física válida) como acompanhamento em dupla.
- O atendimento/negociação habitual começa ou continua **junto ao produto**, respeitando o requisito atual de 1 tile adjacente acessível para atendimento real. O contato inicial de orientação não deve antecipar o sorteio da venda nem congelar paciência fora das regras aprovadas.
- Depois, preservar o fluxo já aprovado: negociação → comprou, vai ao caixa e paga → saída; não comprou, sai fisicamente.
- Não usar teletransporte, atravessar móveis/escadas ou ignorar reservações; cliente e vendedor devem coordenar o destino, retomar rotas se bloqueadas e liberar reservas ao desistir.

## Compatibilidade com o GDD atual
- D-481: atendimento automático e prioridade por especialidade/paciência; a iniciativa de conversa não deve furar prioridades.
- D-483: critério de priorização de clientes em espera.
- D-484: paciência congela ao chegar a até 2 tiles no mesmo piso; **atendimento comercial** somente a 1 tile ortogonal adjacente; a aproximação para orientar o cliente não quebra isso.
- D-485: não interromper negociação em andamento.
- D-486: vendedor livre circula e pode repor produtos; prioridade de atendimento preservada.
- D-191 e D-405: cliente busca um produto real; compra e negociação seguem próximas à exposição.
- D-447 e sistemas posteriores: preservar fila única, pagamento exclusivo, saída, economia e balões dos caixas.
- Fila externa de lotação (D-444) não é a mesma coisa que **espera por abordagem próxima à entrada**: não impedir entrada nem desrespeitar limite de clientes.

## Pendências de design (não inventar)
- Probabilidades ou pesos dos três comportamentos.
- Tempo de conversa prévia, limite de espera no acesso e quando um cliente decide procurar outro vendedor.
- Como lidar com nenhum produto correspondente exposto e com desistência enquanto a dupla caminha.
- Ícones exatos para cada categoria, sem necessidade de arte final nesta fase.
- Regras finas de velocidade/movimento para a dupla; cuidado com clientes VIP, escada e pisos.

## Ordem proposta de implementação
1. **IA de destino e estado do cliente**: escolher entre ir ao produto, aguardar/circular ou procurar vendedor; suportar categorias de busca sem perder a intenção.
2. **Abordagem e balão do produto**: iniciar troca curta de símbolos e sinalizar o item procurado sem confirmar negociação antes da hora.
3. **Caminhada em dupla até exposição e atendimento habitual**: preservar A*, prioridades, paciência, reservas e colisões; testar resultados e fluxo até o caixa.
4. Testes em sete resoluções e **prévia HTTPS para celular**, aprovação do responsável antes de integrar.

> **Lembrete de retomada:** quando voltarmos à inteligência dos personagens, reler este arquivo e D-514, relembrar estes três caminhos ao criador e revisar os parâmetros ainda não definidos. Não perder esta ideia durante a fase econômica.
