# Lojas 1000 — Patrulha inteligente dos vendedores

**Aprovado como direção de design:** 14/12/2026.  
**Decisão de GDD:** D-515.  
**Estado de código:** planejamento futuro, não implementado por este registro.  
**Sequência desejada:** depois da seleção automática dos três comportamentos de clientes (Etapa 2.6); implementar circulação inteligente como **Etapa 2.7**, seguida de fluxo em ondas (2.8), rotinas espontâneas (2.9) e futuramente personalidades associadas a humor/estamina.

## 1. Filosofia aprovada
Vendedores precisam parecer pessoas com rotinas, **não estátuas ao lado de um produto nem robôs caminhando ininterruptamente**. A especialidade define a região prioritária de trabalho, **não uma fronteira rígida**. O vendedor do setor Geral costuma rondar exposições do Geral, mas pode passar pelos corredores e áreas vizinhas; o de Portáteis também pode visitar ocasionalmente outros pontos da loja sem abandonar sistematicamente sua especialidade.

## 2. Patrulha e destinos variados
- Vendedor livre escolhe **pontos válidos e variados**, não sempre a mesma exposição ou o mesmo tile. Pode ir de uma cama na frente a outra no fundo, passar por corredor, sofá e outras exposições acessíveis.
- **Alternar deslocamento e pausas curtas naturais**, com observação do ambiente. Não exigir que visite todas as exposições em ordem nem que repita trajeto previsível.
- As escolhas consideram **região prioritária**, caminhos transitáveis, tarefas ativas, clientes elegíveis, alcance no mapa e movimentação anterior. Evitar ficar preso à primeira cama/TV.
- Permitir incursões ocasionais por corredores e departamentos adjacentes; voltar à especialidade naturalmente. Não patrulhar indiscriminadamente o mapa todo o tempo.
- Se existir exposição no fundo e outra na frente, a rotina deve permitir cobrir ambas com o tempo, desde que acessíveis; não é obrigação por ciclo nem teletransporte.
- **Sugestão de teste:** raio normal de passeio de aproximadamente **8–12 tiles**, ajustável à geometria e tamanho real do departamento; **não é valor final do GDD**, não deve cortar setor grande ou impedir destinos acessíveis. Evitar range rígido que prenda personagem em uma única prateleira.

## 3. Atendimento e velocidade
- **Raio de patrulha NÃO limita atendimento.** Vendedor elegível pode atravessar a loja para atender cliente conforme D-481, D-483 e D-484. A prioridade por especialidade/paciência permanece.
- Vendedor disponível detecta solicitação pelo sistema de atribuição existente; não substituir por raio curto de visão que cause perda de vendas.
- Durante **deslocamento ao atendimento**, caminhar discretamente mais rápido, sem corrida ou aceleração brusca. **Sugestão de teste: 115% da velocidade normal (+15%)**; valor provisório, sujeito a testes e sem alterar parâmetros definitivos sem aprovação.
- Durante caminhada em dupla cliente-vendedor até o produto, manter velocidade compatível com o cliente (sugestão base: 100%), sem desencontro. Transporte e reposição conservam penalidades existentes (incluindo D-281 e regras posteriores).

## 4. Estados e interrupções
1. **Trabalhando:** atender/negociar, acompanhar cliente, transportar, organizar e repor visualmente; regras existentes prevalecem.
2. **Disponível/patrulhando:** circula predominantemente na especialidade com trajetos variados.
3. **Breve pausa:** para observar móvel ou ao redor e retoma deslocamento; sem animações complexas nesta etapa.
4. **Interações espontâneas elaboradas (futuras):** dançar em frente à TV, sentar em sofá/cama, observar máquinas, conversar com colega, refeitório. Consultar `docs/PROPOSTA_RITMO_ECONOMIA_ROTINAS_2026-12-14.md`.

Atendimento prioritário interrompe rotina livre quando aplicável; **não interromper negociação em curso** (D-485). Preservar reposição e prioridade de atendimento do D-486. Ocasionalmente parar não deve impedir o vendedor de notar clientes. Humor/estamina podem afetar futuramente estilos de comportamento e recuperação, mas **sem bônus, chances ou velocidades ligados a atributos aprovados agora**.

## 5. Compatibilidade e testes de aceitação futuros
- Preservar A* e escadas, andar correto, colisões, portas, objetos, reservas, câmeras/Modo Funcionários, fila, caixa, economia e negociações.
- Testar **duas camas afastadas** (entrada/fundo) com vendedor do Geral e ver se alcança distintas posições ao longo do expediente. Também testar Portáteis restritos à frente, verificando incursões ocasionais no restante da loja.
- Vendedor não fica imóvel permanentemente sobre a mesma exposição, mas também não anda o tempo todo. Caminhos não devem invadir móveis.
- Atendimento elegível em outro extremo da loja funciona e movimentação acelerada de teste não quebra paciência nem prioridade.
- Testar 1 e múltiplos vendedores, múltiplos clientes, setores pequenos/grandes e exposições removidas.
- Validar em sete resoluções e prévia HTTPS no celular; aprovação separada antes de integrar a etapa seguinte.

## 6. Decisões não congeladas
Raio 8–12 tiles e +15% no atendimento são **parâmetros de teste sugeridos**, não números aprovados para balanceamento definitivo. Também pendentes: duração e frequência das pausas, chance de incursão em outras regiões, regras finas de seleção de destino, efeitos de humor/estamina, animações finais. Não inventar estes valores como decisões finais.

**Princípio final:** liberdade controlada com especialidade prioritária; movimento + pausas naturais + resposta rápida a clientes = loja viva sem virar frenética.
