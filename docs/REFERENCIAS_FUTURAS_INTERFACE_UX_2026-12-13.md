# Lojas 1000 — Referências futuras de interface, UX, apresentação e eventos

**Origem:** cinco fotografias de rascunhos desenhados pelo criador, apresentadas e discutidas em 13/12/2026.  
**Classificação:** **REFERÊNCIA FUTURA / DESIGN EM RESERVA**, não tarefa imediata nem autorização para alterar o protótipo.  
**Prioridade:** manter mecânicas atuais e testes; usar este documento quando chegar a etapa de interface, arte, animações, gestão, contratação e eventos.  
**Fonte da verdade para regras aprovadas:** seção 17 de `gdd/GDD_v1.1.md`. Este arquivo complementa, não substitui, decisões anteriores.

> **Lembrete obrigatório para próximas etapas:** ao planejar qualquer uma das interfaces/mecânicas abaixo, reler este documento e resumir ao criador o que já foi desenhado e o que falta decidir **antes** de propor um novo layout ou implementação. Não reconstruir ideias já registradas nem presumir valores indefinidos. As fotografias originais foram enviadas na conversa de 13/12/2026; a transcrição abaixo serve de preservação textual mesmo sem os originais dentro do repositório.

## 1. Painel contextual dos caixas / gestão
- **Entrada:** toque no caixa físico da loja, em consonância com D-506; não substituir o HUD por tela permanente.
- **Rascunho:** painel com marca **Lojas 1000** e abas/atalhos manuscritos **Gestão**, **Op. Caixa** e **Equip** (equipamentos). Organização e rótulos definitivos: ajustar durante etapa de UX.
- **Gestão:** exibir **gasto mensal**, **reputação da loja**, **dias de loja / dias e ano em funcionamento**, **bônus da operação de caixas e da loja**. Podem existir dados administrativos adicionais à medida que forem implementados; não mostrar números inventados.
- **Operação de caixa:** interface associada a contratar/desbloquear postos e operadores fixos, ativar/desativar postos, custo único e salário mensal, conforme D-503–D-506. O termo manuscrito “Op. Caixa” não reintroduz cartas de operadoras.
- **Equipamentos:** representar a árvore sequencial de melhorias com dependências, conforme D-507 e D-508. Mais tarde ilustrar equipamentos comprados.
- **Sr. Lima animado:** uma animação curta dele sentado **escrevendo à caneta e movimentando os olhos**; outra **juntando, alinhando e batendo folhas sobre a mesa**. Servem como vida visual do painel, sem interromper a gestão. Rascunho fala em “GIF”; formato de animação final a escolher na etapa gráfica.

## 2. Câmera / modo funcionários
- Evolução visual do Modo Funcionários existente (D-498–D-502), sem alterar o acompanhamento de câmera aprovado durante o trabalho atual.
- Painel de detalhes com **retrato/fotinha ou card**, **nome**, **raridade**, **setor ou função**, **indicadores em barras verticais**, especialmente **estamina**, **atividade/operação no momento**, e **bônus/debuffs** temporários que afetem o funcionário.
- Mostrar **buffs e debuffs temporários do vendedor em detalhes** nesta câmera. O painel de gestão geral pode mostrar efeitos agregados, não substitui os indicadores individuais.
- Desenhos são referência de composição; ícones, cores, barras, tamanhos e animações ficam para refinamento posterior. Raridade continua pertinente às cartas de **vendedores**, não às operadoras fixas de caixa (D-503).

## 3. Relógio de jogo e turnos
- **Relógio circular** com progresso visual do dia de vendas.
- Botão **Iniciar** / **Iniciar turno** inicia o dia de vendas e faz correr o relógio.
- Botão **Finalizar** / **Finalizar turno** encerra o dia; desenho sugere relógio **vermelho** como indicação de encerramento/estado final.
- Exemplos do relógio nas imagens mostram preenchimentos progressivos.
- A definição exata de duração, avanço do tempo, interrupções, efeitos econômicos e confirmação do término deve seguir as decisões de calendário já aprovadas no GDD; não criar novos valores a partir do desenho.

### Fundo externo sincronizado com o relógio (direção visual futura)
- **Somente o fundo vazio ao redor da loja**, onde não há pisos/tiles nem pavimentos construídos, muda de cor com o horário do relógio do jogo.
- Transição visual contínua ilustrativa: **amarelo suave → alaranjado → azul-escuro → preto/noturno** conforme o expediente progride.
- Os pisos, móveis e objetos da loja não devem ser repintados por esse efeito; o céu/fundo não interfere na grade, câmera, circulação ou eventos.
- Horários de transição, tons precisos, eventual iluminação da cena e estado do fundo durante a pausa ainda serão ajustados na etapa de arte. **Usar o relógio real do jogo como fonte do progresso**, sem timer visual independente.

### Intervalo livre entre turnos — finalidade da interação
- O jogador pode **iniciar o turno** quando terminar de preparar a loja. Isso dá início ao avanço do relógio e à rotina diária de clientes (respeitando a janela de entrada já definida).
- Ao **finalizar o dia/turno**, a operação encerra e a loja fica **sem novos clientes**, com relógio parado e visual de encerramento (relógio vermelho no rascunho).
- **Antes de iniciar o próximo turno**, o jogador mantém um período **sem contagem regressiva**, destinado a **mover móveis, reorganizar setores, posicionar expositores e preparar a loja para o dia seguinte**, inclusive antecipando eventos de marca anunciados. Essa é a finalidade central do botão de começar o próximo dia.
- O período entre turnos é de **preparação livre**, não um segundo expediente: não gera clientes, negociações ou pagamentos, e não avança o calendário até a confirmação do próximo dia.
- Respeitar as restrições de construção, colisões, escada, portas e áreas bloqueadas já existentes; não permitir sobreposição ilegal para ganhar tempo.
- **Compatibilidade com o GDD:** D-107, D-109 e D-206 já tratam do fim automático do expediente às 05:00 e da confirmação para o próximo dia; D-207 trata do preparo dentro do expediente (00:00–00:30). A **preparação livre entre dias** aqui descrita é adicional e não substitui aquela fase de preparo cronometrada. O botão “Finalizar turno” deverá refletir o encerramento automático (não uma permissão irrestrita para pular dia, salvo regra futura).
- Questões de UX a decidir na implementação: quando o botão encerrar aparece, confirmação de mudanças durante o intervalo, relação com relatório diário; **não alterar as regras existentes sem nova revisão**.

## 4. Painel de contratação de vendedores — melhoria futura
- Painel atual é **beta/funcional para testes**, sem exigir acabamento imediato.
- **Contratar**: opções de publicidade/recrutamento visualizadas com ícones de **Panfleto**, **Jornal** e **Televisão**, acompanhadas de indicação de **dias** / duração da campanha.
- Depois, candidatos aparecem em **cartões** com **retrato**, **valor** e **atributos/status** em barras. Os rascunhos mostram 3 candidatos.
- Conservar regras de campanha existentes (especialmente D-467, D-469), inclusive as diferenças entre meios, custos e candidatos, sem inventar prazos ou preços.
- **Somente vendedores e cargos que continuem usando cartas**; operadoras de caixa passam a ser fixas por posto conforme D-503.

## 5. Sr. Lima como comunicador animado
- **GIF/animação do Sr. Lima com balão de fala** ao anunciar **eventos**, **tutoriais** e **avisos relevantes**.
- Sua presença deve reforçar o papel de gerente-guia já previsto no GDD, sem bloquear a circulação ou forçar pausa não decidida.
- Desenho mostra busto/torso, gesto de mão e balão. Textos, variações da animação e gatilhos finos ficam para etapa correspondente.

## 6. Visitas especiais de gestão — proposta futura do rascunho
- Possíveis visitantes: **Supervisor**, **Treinador** e **Dono**.
- Efeitos **propostos no desenho**, ainda sujeitos a checagem de compatibilidade/balanceamento:
  - **Treinador:** **+20% negociação**.
  - **Supervisor:** **+20% humor**.
  - **Dono:** **aumento do fluxo de clientes** (percentual não especificado).
- **Contrapartida desenhada:** os eventos **diminuem/esgotam estamina mais rapidamente**; intensidade e duração a definir.
- **Janela proposta pelo criador:** **20% de chance no dia 3 de cada mês**, **somente a partir do segundo mês**, pois o primeiro mês funciona como tutorial. Não supor que todos os três eventos ocorram juntos; regras de seleção, frequência, duração e acúmulo em aberto.
- Sr. Lima apresenta aviso **um dia antes** quando uma visita estiver programada; compatibilizar anúncio prévio com o sorteio do dia 3 durante o design do evento.
- **Importante:** o evento Treinador já é citado em D-379 e outros eventos/regras preexistem. Revisar conflitos e formalizar quaisquer percentuais/regras novos em decisão própria antes de implementar. Os números deste item são **referência do rascunho**, não programação automática imediata.

## 7. Clientes VIP — direção de arte futura
- Silhueta facilmente reconhecível, com **roupas muito coloridas/extravagantes** e **óculos escuros/óculos de sol** como marca visual constante.
- Esboço inclui mais de um modelo de pessoa; preservar variedade de aparências, sem reduzir VIP a um personagem único.
- Visual estilizado e legível na câmera do jogo. Sem alterar probabilidades, economia ou privilégios definidos no GDD só por causa do figurino.

## 8. Diretrizes de implantação e consulta
1. **Agora:** guardar este material como referência futura; não redesenhar personagens, painéis ou arquitetura durante as etapas mecânicas em andamento.
2. **Ao iniciar qualquer tela pertinente:** citar este arquivo, recuperar o conteúdo correspondente e **relembrar ao criador** o desenho original, as regras já aprovadas e as questões que seguem abertas.
3. **Antes de implementar regras novas de eventos/turnos/financeiro:** cruzar com o registro de decisões do GDD e pedir aprovação explícita dos detalhes ainda indefinidos.
4. **Nunca confundir proposta gráfica com mecânica já codificada**, nem misturar alterações de UI com PRs mecânicos sem necessidade.
5. As **cinco fotos originais** existem no histórico da conversa de 13/12/2026. **Este repositório registra sua descrição textual**, não cópias binárias dos arquivos de imagem; guardar cópias no diretório de referências futuramente, com permissão e ferramenta apropriadas.

## Índice rápido para retomada
| Quando formos mexer em... | Relembrar... |
| --- | --- |
| Caixa, gestão, árvores ou equipamento | §§ 1, 6; D-503–D-509 |
| Modo Funcionários / HUD | § 2; D-498–D-502 |
| Rotina diária / relógio, fundo e preparação entre turnos | § 3 |
| Recrutamento / cartas de vendedores | § 4; D-467 e D-469 |
| Animação do Sr. Lima / tutorial | §§ 1 e 5 |
| Visitas e eventos especiais | §§ 5 e 6 |
| Arte dos clientes VIP | § 7 |
