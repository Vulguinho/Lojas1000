# HANDOFF.md — Transferência de contexto técnico

## Etapa 2.7 — Tarefa C e validação final (14/12/2026)

Causas corrigidas: vínculo permanente de vendedor em rotinas-funcionarios.js; primeira ocorrência de produto em abordagens.js; ausência de reserva explícita da posição do vendedor. As três tarefas estão separadas: A em bf7d942, B em 2333f08, C neste commit. Base PR #27 / 794116b preservada, sem merge.

posicoes-interacao.js centraliza reservas dos pontos de cliente e vendedor e do ponto de chegada da dupla. Exposições não têm proprietário; apenas posições finais ficam exclusivas durante um vínculo. A* precisa comprovar uma aresta física entre os interlocutores, com ambos fora dos obstáculos e sem posição final de outra dupla. O vendedor procura outras faces e a seleção considera outra exposição equivalente antes de esperar. Reservas são liberadas ao terminar, desistir, perder equipe ou falhar rota. Circulação híbrida continua permitida durante deslocamentos; não se criou colisão física adicional entre personagens.

Tarefa A final: memória das últimas três posições e duas exposições, com alternativas, para não apenas trocar de tile ao redor da mesma cama. Preferência pela especialidade, incursão ocasional e retorno, pausas naturais e raio suave 8–12. Não limita atendimento. Velocidade 115% somente na aproximação; restaura na conversa/negociação/dupla. Não multiplica transporte ou reposição. Patrulha não emite ordens em tarefas protegidas nem cancela uma ordem externa usando destino antigo. Sorteios de pausa não são feitos a cada quadro de negociação. Pausas 2–5 s e incursão 20% são parâmetros TESTE centralizados, não regras finais. Não implementou novas rotinas espontâneas ou reposição física.

Tarefa B final: A/B/C usam a mesma escolha ponderada por produto real, acessibilidade, distância e concentração. Produto desejado fica estável; cama não vira sofá para conseguir caminho menor. Todas as exposições compatíveis são consideradas, inclusive distantes. Postos vazios não ganham produto fictício. Heurística provisória documentada na Tarefa B; permanece para balanceamento do responsável.

Validação lógica: 131 testes Node aprovados. Inclui patrulha/pausas/Portáteis, memória de exposições, tarefas externas preservadas, fator de velocidade e restauração, exposição distante selecionável, concentração, caminhos inválidos, duas negociações simultâneas na mesma cama com quatro posições distintas, parede entre interlocutores e liberação final.

Cenário obrigatório no Chromium, sete resoluções: três camas e três sofás reais construídos no térreo, dois vendedores Geral e um Portáteis para a verificação adicional de incursão. Patrulha por 150 s simulados, com 18/18/17 destinos distintos na sequência final. Clientes com intenções reais alternadas de cama/sofá, mantendo os comportamentos A/B/C. Foram atendidas as três camas e os três sofás; todos os seis objetos foram usados pelos dois vendedores Geral em momentos diferentes. Houve atendimentos simultâneos, posições finais distintas, nenhuma travessia de móveis ou reserva duplicada, 24 clientes com saída física e 20 pagamentos concluídos. Portáteis fez incursão e retornou à sua área. Sem preços, receitas ou produtos inventados.

Regressão nas sete telas: A/B/C, chegada automática 50/25/25, negociação/segunda chance, pós-negociação, fila/caixas/pagamentos, balões, economia/recrutamento, gestão/ativação/melhorias, câmera/gestos/Modo Funcionários, seleção ampliada, construção/edição, circulação e escadas. Na regressão de 20 entradas automáticas: 13 A / 6 B / 1 C, 19 pagamentos e 20 saídas. Colisões: 2.310 poses por piso, folga mínima aproximadamente 0,25. Fixtures específicas de pose/câmera desativam apenas a patrulha para controlar suas posições; o cenário novo a testa ativa. Expectativas legadas de posto fixo e de todos os oito clientes ficarem esperando foram substituídas por ausência de território e circulação/reservas válidas, sem obrigar espera artificial.

Prévia: /amostra2/previa-27-mobile.html na porta 3000, portal HTTPS autenticado do proprietário, resposta 200. Arquivo portátil gerado fora do Git e capturado em 412×860; cenário completo validou as seis exposições, compartilhamento, simultaneidade, incursão e 24 saídas, com 18 pagamentos nessa sequência distinta de RNG. Cópia baixável em /workspace/shared/downloads/Lojas1000-patrulha-exposicoes-27.html. Navegação file:// foi bloqueada por política administrativa do Chromium gerenciado; não declarar abertura local/offline ou Android físico como testados. Versão HTTPS foi carregada e executada.

GDD, Amostra 1, layout, modelos, câmera e fórmulas econômicas preservados. Backups e prévias anteriores mantidos. Pendentes: validação do responsável no celular, balanceamento dos parâmetros provisórios e limitações econômicas/persistência já documentadas. Não avançar para ondas, rotinas espontâneas ou merge sem autorização.


## Etapa 2.7 — Tarefa B: exposições equivalentes (14/12/2026)

Seleção central em escolha-exposicoes.js para A/B/C. Com intenção definida, só aceita produtoId correspondente; não troca cama por sofá para obter rota menor. Sem intenção prévia, preserva a escolha inicial dentre opções disponíveis e fixa o produto. Descarta exposições sem acesso/rota e compara todas as restantes por sorteio ponderado, sem privilegiar sempre a primeira. Heurística TESTE: peso = 1/(1+passos/10)/(1+clientes próximos), raio de proximidade 3 tiles, centralizada em dados/escolha-exposicoes-teste.js. Uma exposição distante ou ocupada continua com peso positivo se houver posição válida. Não são preferências ou probabilidades comerciais definitivas.

B/C passam pela mesma seleção no encontro e na escolha do destino após a conversa, podendo usar outra exposição equivalente. Procura pontos válidos sem recalcular desnecessariamente todas as rotas de uma exposição. Testes lógicos: 127 aprovados, incluindo exposição distante selecionável, concentração, opções inacessíveis e desejo preservado. Tarefa C e regressão visual completa ainda pendentes neste commit. GDD e main intactos.


## Etapa 2.7 — Tarefa A: patrulha (14/12/2026)

Base PR #27, commit 794116b, conferida como aberta. O responsável identificou problemas na Etapa 2.6; este registro não presume aprovação sem ressalvas. D-481–D-486, D-514, D-515 e o plano de patrulha da main foram consultados pelo conector GitHub, sem sobrescrever GDD ou documentação posterior.

Vendedores livres deixam de receber postos fixos de exposição. Patrulha usa A*, destinos temporários próximos de exposições e corredores, memória de pontos recentes, pausas e preferência pela especialidade com incursões e retorno. Raio 8–12 é referência suave, não limite para atender ou alcançar setor grande. Parâmetros em dados/patrulha-teste.js: pausas 2–5 s e incursões 20% são heurísticas TESTE, não decisões definitivas. Negociação, acompanhamento, transporte, reposição e descanso não recebem ordens ociosas novas. Nenhuma rotina espontânea elaborada foi criada.

Aproximação para atendimento usa fator provisório 1,15 uma única vez, restaurado na conversa, negociação, dupla ou liberação. Fatores de transporte/reposição são preservados. Testes lógicos: 124 aprovados, incluindo destinos variados, pausas, Portáteis com incursão/retorno, interrupção e velocidade. As Tarefas B/C e regressão visual completa ainda estão pendentes neste commit. GDD, Amostra 1 e main intactos.


## Etapa 2.6 — seleção automática de comportamentos (14/12/2026)

Etapa 2.5 / PR #25 APROVADA funcionalmente pelo responsável. Base preservada: 3e92a74, branch feat/atendimento-dinamico-2-5, PR aberto. Trabalho atual em feat/comportamentos-automaticos-2-6. D-481 a D-486 e D-514 consultadas no GDD da main pelo conector GitHub. Os pesos abaixo foram autorizados pelo responsável exclusivamente como TESTE; o GDD não foi alterado.

dados/comportamentos-clientes-teste.js centraliza A/produto 50%, B/aguardar 25%, C/vendedor 25%, explicitamente provisórios. comportamento-entrada.js faz um único sorteio independente por cliente, registra a origem automática/forçada e não utiliza cotas nem repete a escolha em atualizações, câmera, retentativas ou negociação. O RNG de comportamento pode ser injetado nos testes, separado dos sorteios de venda. O seletor não modifica produto desejado, tipo, paciência ou dinheiro. O início de B/C agora também conserva um desejo prévio em vez de substituí-lo pela primeira peça disponível.

rotina-clientes.js usa esse caminho tanto em chamar() sem argumento quanto na chegada automática existente; entrada recusada não sorteia. Clientes criados diretamente pela fábrica são classificados no primeiro processamento do estado chegando. Forçar A/B/C continua disponível sem consumir sorteio. Painel Campanhas → Clientes inicia com Comportamento: Automático (TESTE); a seleção manual vale para o próximo Chamar cliente, sem mudar clientes já presentes. As chegadas normais usam os pesos provisórios. O botão Chegada automática continua independente: seu estado inicial, intervalo existente de 8 s, limite de 8 clientes e demais regras não foram alterados. Não há ondas, novo calendário nem rotinas espontâneas de vendedor.

Fluxos A/B/C, reservas, especialidades, paciência e recuperação da Etapa 2.5 permanecem. Falta de produto/vendedor/rota usa os estados e a recuperação anteriores, sem novo sorteio ou teletransporte. Contratações, salários, caixa, pagamentos, negociação/segunda chance, câmera, construção e geometria não foram alterados. Fixtures antigas de câmera/construção que verificam especificamente o fluxo A passaram a forçá-lo explicitamente; os novos testes cobrem o padrão automático.

Validação real: 120 testes Node aprovados, incluindo fronteiras 0,5/0,75, sequência determinística 10/5/5, sequência que pode gerar 20 A (sem quota), escolha única, entradas recusadas, intervalo e preservação do desejo. Chromium nas sete resoluções: 20 chegadas automáticas por cenário, com semente reproduzível; distribuição observada 12 A / 2 B / 6 C, 18 pagamentos concluídos e 20 saídas físicas. Foram vistos espera, busca de vendedor, conversa, dupla, negociação, caixa e saída, sem reserva duplicada nem mudança de comportamento durante a câmera. Os percentuais não exigem 10/5/5 em uma amostra real.

Regressão nas sete telas de A/B/C forçados, Modo Funcionários/gestos/carrossel/troca por toque, seleção/registradora, fila, pagamentos, balões, pós-negociação, economia/recrutamento, gestão/ativação/melhorias, construção/edição, circulação e escadas. Colisões: 2.324 poses por piso, folga mínima aproximadamente 0,25. Houve falha intermitente da suíte nativa de câmera no toque de carrossel após gestos durante execução concorrente; instrumentação e repetição limpa isolada passaram nas sete telas. O teste aguarda a seleção efetiva; nenhum código de câmera foi modificado.

Prévia portátil própria em /amostra2/previa-26-mobile.html, porta 3000, portal HTTPS autenticado do proprietário. Teste do arquivo portátil em 412×860 observou 11 A / 4 B / 5 C, 12 pagamentos e 20 saídas; seletor automático e quatro opções conferidos por toque, screenshot salvo fora do Git. Não interpretar essa outra sequência de consumo do RNG como quotas ou probabilidade definitiva. Prévia, snapshots anteriores e backups preservados, sem versionar arquivos gerados. Android físico desta etapa ainda pendente. Aguarde avaliação antes de novos balanceamentos; sem merge na main, GDD e Amostra 1 intactos.


## Etapa 2.5 — atendimento dinâmico (14/12/2026)

PR #23 APROVADO funcionalmente pelo responsável no celular: integração financeira e troca de funcionário preservadas. Base desta etapa: 4f6710b, branch feat/troca-funcionarios-e-recrutamento-financeiro, PR ainda aberto. Implementação isolada em feat/atendimento-dinamico-2-5. D-514 e docs/PLANO_FUTURO_ABORDAGENS_CLIENTES_2026-12-14.md lidos na main pelo conector GitHub: são posteriores à cópia Git da base e não foram sobrescritos. O pedido explícito desta etapa autoriza a implementação antes reservada como direção futura.

Fluxo normal/automático permanece A (procurar produto), sem pesos nem probabilidades novos. Em Campanhas → Clientes, o seletor Abordagem · TESTE permite chamar A, B (aguardar perto da entrada, liberando o acesso) ou C (procurar vendedor). B utiliza a opção de espera; não foi criada outra rotina de passeio. Permanecem as rotinas de trabalho/ociosidade e reposição anteriores.

abordagens.js usa a MESMA reserva e seleção de rotina-clientes.js, preservando especialidades, limiar de 50%, tolerância de 10 pontos e tempo de espera. O produto desejado vem de produtoId real no registro da exposição/peça; postos-trabalho.js apenas repassa essa identidade. Sofá e cama construídos pelo catálogo permitem testar. Estrutura vazia com produtoId=null, inclusive prateleira de portáteis ainda sem produto instalado, não gera desejo ou celular fictício. Se faltar a exposição correspondente, o cliente aguarda sob a paciência existente; remoção/mudança da exposição libera a dupla e revalida, sem vender no ponto antigo.

A aproximação congela a paciência somente pela regra de até 2 tiles no mesmo pavimento. A orientação reutiliza a interpolação existente. Conversa inicial de 3,6 segundos é parâmetro TESTE, não decisão definitiva: cliente mostra o símbolo do desejo, pausa, vendedor responde ..., pausa. Usa o mesmo sprite/texturas/tamanhos do sistema de negociação; não cria animação ou arte nova. O indicador de espera é ocultado nessa conversa para não cobrir a fala, sem alterar a paciência. Ainda não existe cálculo/sorteio comercial.

Em seguida a dupla percorre etapas físicas coordenadas: cliente segue o A* existente até um acesso válido da exposição e vendedor acompanha o trajeto anterior, aguardando os passos de ambos, inclusive a escada normal. Não há outro A*, teletransporte ou velocidades novas. Os pontos finais de cliente/vendedor entram nas reservas; circulação híbrida continua permitida. A negociação só começa após chegada real à exposição, com os dois parados e ortogonalmente adjacentes a 1 tile. Usa marcarAtendimento/iniciarNegociacao existentes; segunda chance, resultado, fila, pagamento, saída e economia não mudam.

Sem rota, produto ou vendedor, libera vínculo/falas/pontos e retoma paciência; usa retentativas/cooldowns existentes. A última tentativa/desistência continua no fluxo anterior. Um caso de reserva duplicada de vendedor enquanto C caminhava foi detectado pelo navegador e corrigido na seleção compartilhada; há regressão lógica por quadro. No teste de três clientes com dois vendedores, um cliente podia desistir legitimamente; não foi aumentada sua paciência. O cenário de chegada dos três usa três vendedores para testar separadamente a conclusão dos três caminhos.

Resultados: 111 testes Node aprovados. Chromium nas sete resoluções: A/B/C, conversa sem negociação antecipada, símbolo real e sprite, orientação frente a frente, dupla, escada, chegada, atendimento simultâneo e reservas exclusivas; regressão de Modo Funcionários/gestos/troca por toque, seleção/registradora, negociação/segunda chance, fila/pagamentos/saída, recrutamento/economia, gestão, melhorias, ativação, construção/edição, rotinas, circulação e visibilidade. Colisões: 2.324 poses por pavimento, folga mínima aproximadamente 0,25. Remoção/movimentação de exposição, obstáculos, desistência, vendedor removido, especialidade e produto ausente também cobertos nos testes lógicos com o movimento existente.

Prévia portátil em /amostra2/previa-25-mobile.html, porta 3000 pelo portal HTTPS autenticado do proprietário. Renderização em 412×860 capturada com cliente indicando sofá e painel Orientando cliente. Arquivos portáteis/capturas não versionados. Android físico ainda depende da validação do responsável. GDD, Amostra 1, layout, modelos, câmera e fórmulas econômicas intactos; sem merge na main. Pesos dos comportamentos, duração definitiva da conversa, produtos em estruturas vazias e regras futuras adicionais permanecem pendentes; não avançar sem aprovação.


## Tarefa B — integração financeira do recrutamento (14/12/2026)

Implementada após o commit separado da Tarefa A (bc2a950), sobre a base aprovada do PR #22. A aprovação do PR #22 NÃO aprova antecipadamente esta entrega.

economia.js mantém o livro central e agora registra obrigações programadas, pagas ou pendentes por saldo. recrutamento.js valida oferta, vaga, duplicatas e valores antes de qualquer débito oficial; usa IDs de contexto/candidato/campanha/mês para impedir cobranças repetidas. Panfletagem/jornal debitam imediatamente e TV programa obrigação para o fechamento existente. Sem saldo no vencimento, a obrigação fica pendente, sem falso pagamento nem saldo negativo; não há multas, juros ou nova política de quitação. Nenhum segundo saldo foi criado.

Pendências oficiais conferidas no GDD da main (D-467 a D-469/D-474/D-475): custos das três campanhas e taxas de contratação de todas as raridades seguem A definir. Portanto nenhuma dessas compras financeiras definitivas está habilitada em produção. A estrutura foi validada com valores concretos SOMENTE em fixtures isoladas, sem modificar dados oficiais. Custos, taxa e salário aparecem no painel, e compras com preço aprovado exigirão confirmação e saldo suficiente. As simulações já existentes continuam disponíveis, explicitamente marcadas TESTE sem desconto de taxas/campanhas fictícias no saldo.

Salários cadastrados iguais aos valores oficiais existentes (Simples R$ 800, Comum R$ 1.200, Épica R$ 2.200) entram no fechamento de 10 dias, por contratado, sem duplicação. Nenhuma fórmula salarial nova foi introduzida. O salário fictício de Lendária das fixtures não é cobrado: valor oficial ainda indefinido. Vendedores contratados em simulações com salário oficial também geram essa despesa real, conforme aviso. Salários das operadoras e desbloqueios pagos dos caixas permanecem integrados. Receitas dos pagamentos continuam sem valor inventado.

Interface preservada: saldo real, lançamentos reais recentes, taxa, salário e obrigações mensais. Livro legado identificado como registros que incluem simulações, separado da informação de saldo real. Alternar TESTE/oficial conserva contratados, equipe, campanhas e contexto financeiro; campanhas iniciadas guardam seus pesos/validade para não mudar probabilidades ou perder ofertas ao alternar dados. Reiniciar explicitamente o cadastro de TESTE não apaga obrigações do livro central. Não foi criado salvamento global: a sessão ainda reinicia ao recarregar, limitação herdada do PR #22.

Validação final: 95 testes Node aprovados. Chromium nas sete resoluções para nova troca por toque, zoom/rotação/carrossel, escada e negociação; recrutamento com confirmação/insuficiência/preservação do cadastro; gestão e compras de caixas; economia; melhorias; ativação; pagamentos/saída e balões. Regressão de construção/edição, rotinas, clientes, paciência, circulação simultânea, escadas, câmera e visibilidade executada. Colisões: 2.324 poses por pavimento, folga mínima aproximadamente 0,25. Um teste de carrossel falhou por tocar antes da estabilidade do elemento após gesto nativo; o helper passou a usar locator.tap(), que aguarda estabilidade, e a suíte passou nas sete telas. Não foi adicionado atraso ao jogo.

Prévia portátil em /amostra2/previa-23-mobile.html, HTTP 200 na porta 3000, pelo portal HTTPS autenticado da mesma conta ChatGPT. Carregamento por toque em 412×860 validou campanha TESTE sem débito fictício, cadastro preservado, salário real de vendedor + operadora, painel e câmera. Arquivo gerado não versionado. Avaliação Android pelo responsável pendente; aguardar validação das Tarefas A/B. Sem alterações no GDD, Amostra 1, layout, navegação, fórmulas de negociação ou pagamentos; sem merge na main.


## Tarefa A — troca por toque no acompanhamento (14/12/2026)

PR #22 APROVADO funcionalmente pelo responsável no celular; permanece aberto, head ecef23f. Base preservada nesta branch de desenvolvimento. A troca usa a mesma seleção ampliada e selecionar() do carrossel. Pequenos movimentos dentro da tolerância de 9 pixels não cancelam mais o toque ao girar; arrastes maiores, pinça, cancelamento e toque longo não selecionam. Conferência de deslocamento também no pointerup. Zoom relativo e azimute continuam preservados ao trocar. Painel/categoria/cartas se atualizam e a rotina dos personagens não recebe ordens novas.

Testes Chromium nas sete resoluções: troca de vendedores, toque com pequeno movimento, arraste sem selecionar, personagem caminhando sem cancelar sua ordem, troca entre vendedor e operadora, painel/carrossel, zoom e azimute preservados, pavimento automático e X. Suíte completa do Modo Funcionários aprovada nas sete telas, incluindo caminhada/escada/negociação/segunda chance. A Tarefa B ainda não foi implementada neste commit e não está aprovada antecipadamente. GDD, Amostra 1 e mecânicas preservados.


## Câmera do Modo Funcionários e economia básica (14/12/2026)

Usabilidade anterior APROVADA pelo responsável. Base preservada: 37b4524, branch feat/usabilidade-registradora-selecao (PR #21 aberto). Trabalho atual em feat/camera-funcionarios-economia-basica, sem merge. A referência main foi consultada por Git e o GDD oficial foi consultado também pelo conector GitHub: blob 1528d9f1af45c971053262236ff1a5227fc376e9, incluindo D-503 a D-513. A referência Git local de main continua em 29cabb2 e não contém essas decisões posteriores; NÃO usá-la para sobrescrever o GDD. Nenhuma cópia do GDD foi alterada.

Câmera: pinça ajusta entre 65% e 160% do enquadramento automático aprovado, limites técnicos de acompanhamento. Arraste de um dedo gira suavemente pelo menor arco angular; o alvo acompanha o funcionário e conserva o enquadramento de conversa existente. A pinça não muda o andar: a troca acompanha o personagem na escada. Trocar de carta conserva os ajustes durante a sessão do modo. X restaura zoom e azimute normais. Seleção ampliada, painel, bônus e carrossel preservados. Sem botões novos.

Economia: economia.js centraliza saldo em centavos, livro com origem/ID e lançamentos idempotentes. Capital inicial R$ 15.000 conforme D-327. Gestão pela registradora mostra saldo, confirmação, custos e projeção mensal. Caixas 2, 3 e 4 podem ser comprados sequencialmente por R$ 1.000, R$ 2.500 e R$ 5.000; desconta uma vez e ativa o posto. Falta de saldo impede compra; confirmação antiga não compra o nível seguinte. Reativação não cobra desbloqueio novamente. Os controles de liberação gratuita TESTE ficam restritos a ?debug, sem aparecer no jogo normal.

Pagamentos: o callback ocorre somente após concluir o processamento real. A compra atual ainda usa unidade TESTE e não carrega itens/versões/quantidades comerciais reais; por isso cada pagamento é registrado como sem_valor_definido, sem crédito fictício. O adaptador aceita receita futura somente a partir de itens e preços consultados em uma fonte oficial; essa fonte permanece sem ligação enquanto faltar a identificação real da compra. Pagamentos, fila e saída continuam funcionando.

Salários: R$ 300 por operadora ativa no fechamento do calendário existente de 10 dias (D-211/D-504). Integração ao avanço de dias/mês do painel de campanhas, ainda de TESTE; não foi criado relógio paralelo nem implementado o fluxo de turnos D-511 a D-513. Um mês cobra uma única vez e postos inativos não entram na folha. Sem saldo, registra obrigação pendente, sem tornar o saldo negativo; recuperação de inadimplência e eventual quitação futura aguardam regra própria. Reiniciar apenas o painel de campanhas não reinicia o livro financeiro nem permite cobrar novamente um mesmo mês.

Limitações: saldo/desbloqueios são da sessão e reiniciam ao recarregar, conforme aviso no painel; ainda falta um salvamento conjunto de toda a simulação. Campanhas/contratações e construção continuam nos sistemas anteriores, sem integração financeira nesta entrega. Melhorias permanecem indisponíveis por falta de níveis/preços/efeitos aprovados. Não há receita creditada a partir dos pagamentos atuais, estoque comercial real, dívidas automáticas ou novos valores inventados.

Validação real: 85 testes Node aprovados. Chromium nas sete resoluções do AGENTS.md para câmera (pinça nativa, limites, giro nos dois sentidos, troca de carta, caminhada, negociação, escada e X), seleção/registradora, gestão, compras, calendário/folha, ativação, pagamentos, balões e melhorias. Regressão de construção/edição, rotinas, clientes, paciência, circulação simultânea e transições executada. Colisões: 2.324 poses por pavimento, folga mínima aproximadamente 0,25. O teste de carrossel passou após aguardar 180 ms pelo encerramento do gesto nativo do Chromium; nenhum atraso foi adicionado ao jogo. Correção do identificador do botão de confirmação validada por compras reais na interface. Versão portátil carregada em 412×860, com screenshot, seleção de operadora, zoom, giro e saída sem erros. Android físico e validação do responsável ainda pendentes.

Prévia: servidor em 0.0.0.0:3000, /amostra2/previa-23-mobile.html. Arquivo portátil gerado para avaliação, não versionar. Portal HTTPS autenticado do proprietário; requisição externa sem sessão retorna 401 (esperado), servidor local responde 200. Usar a mesma conta ChatGPT no celular. Próximo trabalho depende da avaliação do responsável; não avançar automaticamente.


## Usabilidade — registradora administrativa e seleção dos funcionários (14/12/2026)

Base no commit e4ed2a7 do PR #20, com a Tarefa 6 concluída. A registradora branca ocupa o quinto espaço visual, em x=12, sobre o balcão do superior. É maior que os terminais comuns e tem grupo próprio registradora-administrativa. Apenas quatro postos continuam existindo na operação; o objeto administrativo não gera pessoa, fila, transação ou colisão de navegação.

O toque na registradora e em sua margem abre a gestão existente. A área administrativa tem margem de 10 pixels CSS e alvo mínimo de 48 pixels. Um clique de compatibilidade gerado pelo toque de abertura não aciona os botões do painel. Arraste, pinça, construção e Modo Funcionários preservam suas prioridades. O clique legado no balcão permanece disponível quando não disputa a seleção ampliada de um funcionário.

selecao-tela.js projeta a geometria do corpo, cabeça e pés. Funcionários usam margem de 12 pixels CSS e alvo mínimo de 44 pixels, independentemente da densidade de pixels do aparelho. Sprites e balões não aumentam essa área. A seleção acompanha a posição no momento do toque e ignora grupos ocultos. Quando áreas se sobrepõem, prioriza proximidade à representação projetada, depois ao seu centro e, no empate, profundidade. Modelos e colisões não aumentam.

Referência visual futura aprovada pelo criador: a árvore de melhorias deverá lembrar uma árvore de habilidades de RPG, com quadradinhos conectados e desbloqueios sequenciais. A estrutura funcional atual está aprovada. Essa representação gráfica NÃO foi implementada neste ajuste; manter os pré-requisitos existentes quando chegar a etapa visual.

Validação com 78 testes Node aprovados. Chromium nas sete resoluções para cabeça, corpo, pés e margem, vendedores em três níveis de zoom, operadoras em dois, personagens caminhando, áreas sobrepostas, registradora e margem, abertura/fechamento, arraste e construção. Regressões de gestão, melhorias/persistência, Modo Funcionários, balões positivos, pagamentos, ativação, saída, câmera, circulação, escadas e visibilidade executadas. Colisões em 2.324 poses por piso. Prévia portátil testada por toque em 412×860, com quatro operadoras e objeto administrativo separado. Avaliação deste ajuste em Android físico pendente. GDD e backups preservados.


## Tarefa 6 — balões de interação nos caixas (14/12/2026)

Tarefa 5 APROVADA explicitamente pelo responsável após solicitação de confirmação. Base desta tarefa no commit 6a0aef1, PR #19. GDD, backups e funcionalidades anteriores preservados.

interacao-caixa.js mantém somente estado visual, com variação própria por dupla e relógio de apresentação. Apenas clientes em no_caixa, sem passo/escada e com vínculo ativo, podem produzir fala. São usados exclusivamente ..., $, ❤️, 😍 e 😊. Cada dupla alterna os interlocutores e evita os dois símbolos anteriores, com balões breves e pausas. Os tempos de apresentação são provisórios e independentes do tempo financeiro.

clientes-3d.js reutiliza as texturas, sprites, posição acima da cabeça e tamanhos aprovados dos balões de negociação. O mesmo sprite alterna de parent entre cliente e operadora e herda a transformação e a visibilidade do pavimento. Balões são removidos no pagamento, saída, perda de vínculo ou remoção do personagem. A sequência da negociação continua intacta.

A operadora também usa a interpolação angular existente para olhar o cliente do vínculo durante o processamento. Não muda posições nem trajetos. A desativação com cliente reservado continua concluindo o atendimento e conserva os balões até o fim real. Não há balão de pagamento na fila e não se apresenta confirmação de transação antes do registro. Nenhuma fórmula, pagamento ou bônus foi alterado.

Validação em 14/12/2026 com 76 testes Node aprovados. Chromium nas sete resoluções para símbolos, alternância, pausas, caixas simultâneos, fila sem fala de pagamento, quatro ângulos, pavimentos, Modo Funcionários, tamanhos, desativação e saída com oito pagamentos únicos. Regressões de pagamentos, ativação, gestão, melhorias/persistência, pós-negociação, construção, câmera, circulação, escadas e visibilidade concluídas. Colisões em 2.324 poses por piso. Um timeout de carregamento durante as suítes concorrentes foi resolvido repetindo a suíte de pagamentos, que passou nas sete telas. Captura renderizada da versão portátil em 412×860. Avaliação em Android físico da Tarefa 6 pendente.


## Tarefa 5 — estrutura das melhorias dos caixas (14/12/2026)

Tarefa 4 APROVADA pelo responsável após teste no celular. Base desta tarefa no commit 71e41f2 do PR #18, confirmado como aberto. Implementação, backups e GDD preservados.

melhorias-caixas.js separa Agilidade e Organização, com um catálogo sequencial por caminho e estado versionado de IDs adquiridos. A posição no catálogo define o pré-requisito anterior. Estados possíveis são bloqueada, disponível e adquirida. A consulta de disponibilidade não realiza aquisição e todas as compras permanecem indisponíveis nesta etapa.

D-507 ainda não define quantidade de níveis, preços ou efeitos. Portanto o catálogo de produção está vazio, e o painel Melhorias mostra cada caminho bloqueado por falta de definições, explica os três estados e indica zero aquisições. Não há níveis ou valores inventados. Catálogos com níveis concretos são utilizados somente em fixtures isoladas dos testes para validar a sequência e a apresentação.

O estado tem versão 1 e lista de IDs. serializar/restaurar validam versão, duplicatas e pré-requisitos dos níveis conhecidos, sem substituir o estado atual em caso de erro. IDs de catálogo futuro são preservados, mas não concedem efeitos. O adaptador persistenciaMelhorias carrega localStorage pela chave lojas1000.melhorias-caixas.v1. Está preparado para salvar após uma futura transação aprovada, sem gravar aquisições ou sobrescrever dados ao iniciar a sessão. Falha ou ausência de armazenamento não interrompe o jogo. A persistência é local ao navegador/origem, sem sincronização de conta.

operadoras-fixas.js usa uma única fonte para o estado das melhorias. A consulta melhoriasAdquiridas continua disponível em modo de leitura. Desativar caixas não apaga o estado, e bonus() continua calculando somente as faixas coletivas por postos ativos, sem somar efeitos futuros de equipamentos.

Validação com 74 testes Node. Painel, estados e persistência testados nas sete resoluções do AGENTS.md. Fixtures de estado adquirido ficaram restritas aos testes. Regressões de gestão, ativação, pagamentos, Modo Funcionários, pós-negociação, construção, câmera, circulação, escadas e visibilidade executadas. Colisões em 2.324 poses por piso. Versão portátil aberta por toque em 393×820 sem erros, mostrando dois caminhos bloqueados, zero aquisições e compras indisponíveis. Avaliação em Android físico desta tarefa pendente.


## Tarefa 4 — gestão pelo caixa físico (14/12/2026)

Aprovação da Tarefa 3 e de sua base funcional registrada conforme orientação do responsável. Base desta tarefa no commit 2d5565b, PR #17. Backups e prévia anterior preservados.

Um toque curto no balcão ou terminal do piso superior abre Administração dos caixas. Arraste, pinça, toque longo, construção, outros modais e Modo Funcionários não abrem o painel. O raycast usa as malhas reais, sem modificar geometria. O painel fecha pelo X, pela área externa ou Escape; a simulação continua normalmente.

Contratar caixas mostra desbloqueados (1–4), ativos, próximo nível, custo único, despesa mensal projetada atual e após a próxima contratação. Custos D-504 exibidos em R$ 1.000/2.500/5.000 e R$ 300 mensais por posto ativo. A pesquisa no código identificou apenas livro de lançamentos de TESTE em contratacao.js, sem saldo real. Portanto a compra permanece desabilitada, com aviso explícito. Não se cria saldo nem débito fictício. Ativar/desativar postos já desbloqueados funciona e atualiza os bônus e a projeção mensal.

Melhorias abre uma estrutura provisória de Agilidade e Organização e informa a dependência da melhoria anterior. Preços, efeitos e níveis indefinidos não são inventados. Equipamentos e balões do caixa não são implementados nesta tarefa. A interface provisória respeita a referência de gestão D-511, sem antecipar a apresentação gráfica futura.

Os controles recolhíveis de TESTE da Tarefa 3 foram preservados separadamente para validar mais postos. Uma liberação de TESTE não representa compra financeira. O painel administrativo não utiliza esse caminho para desbloquear caixas.

Validação com 70 testes Node. Gestão por toque, caixas, ativação, Modo Funcionários e pós-negociação verificados no Chromium nas sete resoluções do AGENTS.md. Regressão de construção, edição, câmera, circulação, escadas e visibilidade executada. Colisões em 2.324 poses por piso. A versão portátil foi aberta com toque em 393×820 sem erros JavaScript, exibindo o botão de compra desabilitado e as projeções corretas. Avaliação da Tarefa 4 em Android físico pendente.


## Ajustes após aprovação funcional da Tarefa 3 — 14/12/2026

Tarefa 3 APROVADA funcionalmente pelo responsável após teste no celular. Fila, pagamentos e pausa de Organização aprovados. Este ajuste preserva a base aa9e9ac do PR #17.

O comprador em estado no_caixa usa o vínculo real de caixas.atendimentos() para girar suavemente em direção à operadora reservada. A orientação só afeta o modelo, sem modificar posição, grade, rota ou reserva. Ao sair do atendimento, a movimentação volta a orientar o personagem.

A ficha de uma operadora fixa mostra “Bônus coletivos ativos”, consultando operadorasFixas.bonus(). Os percentuais são atualizados na rotina existente do painel, inclusive durante ativação/desativação. Não são atributos individuais, cartas ou dados de raridade.

Validação com 69 testes Node. Chromium nas sete resoluções para orientação durante pagamento, ficha com as quatro faixas, ativação/desativação, Modo Funcionários e pós-negociação. Colisões verificadas em 2.324 poses por piso. Captura da prévia em 412×860. A validação em Android físico destes dois ajustes permanece pendente. Os balões positivos D-509 não foram implementados nesta tarefa.


## Etapa 2.4 — Tarefa 3 em avaliação (14/12/2026)

Tarefa 2 APROVADA pelo responsável após teste no celular, conforme autorização recebida em 14/12/2026. Base desta etapa em b3bfae4, PR #14. Backups anteriores preservados. A fonte oficial consultada foi a main com decisões até D-513, incluindo D-503 a D-505 e as referências de UX futuras.

Cada um dos quatro postos distingue bloqueado, desbloqueado/inativo e ativo. O painel recolhível “Caixas · TESTE” permite liberação sequencial de teste e ativação/desativação. Não há compra, salário, saldo, menu de contratação ou árvore de melhorias. O padrão continua um ativo. Estados são de sessão, sem persistência após recarregar.

Agilidade por 1/2/3/4 ativos vale 0/4/8/12%; Organização vale 0/3/6/9%, sem somar as faixas. Zero ativos retorna ambos a zero. Agilidade reduz o tempo-base uma vez. O processamento guarda progresso normalizado, conservando o trabalho já realizado ao mudar de faixa. Não há atributo individual.

Intervalo-base de 2 segundos, TESTE aprovado pelo responsável em 14/12/2026 e sujeito a balanceamento futuro. Organização resulta em 2,00/1,94/1,88/1,82 segundos. A pausa é por posto, começa na conclusão do pagamento e controla a próxima chamada. Não acrescenta espera na chegada física do próximo cliente. A constante única está em caixas.js. A pausa também preserva o progresso ao mudar a faixa.

Desativar retira imediatamente o posto da contagem de bônus e impede novas chamadas. Uma operadora com cliente reservado permanece até concluir o vínculo. Depois é removida visualmente. A fila e os pagamentos são mantidos, inclusive ao desativar todos os postos. Reativação não apaga o registro reservado para melhorias adquiridas, cuja compra ainda não foi implementada.

Validação executada com 68 testes Node aprovados. Ativação, caixas, pós-negociação e Modo Funcionários testados no Chromium em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Cenário com oito clientes, desativação durante processamento, zero ativos, reativação e oito pagamentos únicos seguidos de saída física. Testados os quatro tempos e intervalos, preservação do progresso e dos dados de melhorias. Regressão de construção, edição, câmera, visibilidade, circulação e escada concluída. Colisões em 2.324 poses por piso. Controles por toque verificados em 393×820 na versão portátil. A avaliação desta Tarefa 3 em Android físico permanece pendente.


## Tarefa 2 — operadoras fixas (D-503/D-510)

O PR #13 foi confirmado como integrado à main no commit 36d8f4c. Esta implementação parte da Etapa 2.4 em 171f829, preservada na branch de backup backup/caixas-2-4-171f829 e na cópia /workspace/backups/Lojas1000-antes-operadoras-fixas.html. O GDD é consultado na main, sem alterações nesta branch.

O novo módulo js3d/operadoras-fixas.js mantém quatro descritores de postos e uma operadora ativa no primeiro. Postos adicionais permanecem inativos e bloqueados, sem menu ou desbloqueio nesta tarefa. A planta e os modelos continuam iguais. A operadora inicial usa a mesma posição e cores anteriores, sem carta, raridade, XP ou Agilidade individual.

funcionarios-loja.js preserva as identidades fixas ao sincronizar vendedores e impede sua geração por contratos antigos. recrutamento.js remove operadoras do cadastro ao restaurar um estado legado. A seleção e o acompanhamento usam o ocupante do posto. Reiniciar campanhas não recria nem dispensa a operadora. Nenhuma cobrança ou economia foi implementada.

O tempo-base permanece (3 + 2 × unidades) × tipo de cliente. O multiplicador de Agilidade individual foi retirado conforme D-503/D-505. Assim, uma unidade simples leva 5 s, antes dos futuros bônus coletivos. Os bônus não foram implementados nesta tarefa. A fila, reservas, chegada física, registro único e saída reutilizam caixas.js e a navegação anterior.

Validação em 13/12/2026 com 64 testes Node, caixas, pós-negociação e Modo Funcionários nas sete resoluções de AGENTS.md. Testes cobrem independência do recrutamento, migração de contratos antigos, estrutura de quatro postos e impedimento de deslocar a operadora. Colisões verificadas em 2.324 poses por piso. Android físico pendente.

Permanecem pendentes bônus coletivos, menus, cobrança, árvore de melhorias e balões do caixa. A quantidade de uma unidade continua marcada como teste quando não existe quantidade real da compra. Nenhuma receita é inventada. Registros anteriores abaixo descrevem etapas históricas.


## Etapa 2.4 — operadoras e pagamentos em avaliação

D-383/D-385 criam uma operadora gratuita no estado real de recrutamento ao iniciar a sessão. Usa a representação e o personagem de teste existentes, salário cadastrado de R$ 300 e Agilidade 1 marcada como TESTE, pois a Agilidade inicial ainda não está confirmada. Operadoras escaladas ocupam os postos já desenhados em x=8 a 12, y=2, atrás do balcão superior. Só vendedores recebem postos comerciais.

A fila registra a chegada física em (1,14), avança célula a célula entre as fitas e preserva reservas exclusivas. Não há limite de seis. O percurso suporta 18 posições, com espera no acesso se estiver cheio. O limite geral da sessão continua em oito clientes. Clientes chamados caminham até y=4, diante do posto da operadora. Só então começa o tempo D-446. Se uma operadora sair, o comprador mantém a reserva, aguarda substituição e não volta atravessando a fila.

O registro de unidades da compra ainda não existe. O módulo usa provisoriamente uma unidade com `teste:true`, origem `teste-2.4`, somente se não houver quantidade real. O tempo preserva os decimais e usa o tipo real do cliente e Agilidade da operadora. Pagamentos concluídos aparecem em `__rotinaCliRef.caixas.pagamentos()`. Não há preços nem receita calculada. Depois do pagamento, a saída física e a escada reutilizam a etapa 2.3.

O Modo Funcionários exibe Agilidade e atividade de caixa reais. Economia completa, impaciência na fila e inventário da compra permanecem pendentes. Alterações locais aprovadas de câmera, balões e fila central foram preservadas como pré-requisito em commit próprio.


Para outro agente continuar o desenvolvimento **sem acessar as conversas**. Leia `AGENTS.md` (regras) e `STATUS.md` (estado) antes deste arquivo.

## 1. Arquitetura em uma frase

Página estática `amostra2/3d.html` (Three.js, local) que monta a planta real de dois andares a partir de `js/mundo.js` e `dados/`, e liga: câmera e zoom, construção por grade, catálogo, funcionários (contratação, equipe, postos e rotinas) e clientes (chegada, procura de expositor, espera, saída), todos sobre o mesmo A* por andar com ligação pela escada.

## 2. Sistemas e responsabilidades

| Sistema | Arquivos | Responsabilidade |
|---|---|---|
| Dados da planta | `js/config.js`, `js/mundo.js` (clássicos), `js3d/dados-loja-3d.js` | Medidas, escada, entrada, vãos, paredes. `ALTURA_PAV = 4`. `dados.terreo.escada` (com `topoY`, `baseY`) e `dados.superior.chegada`. |
| Cena 3D | `js3d/cena-loja-3d.js` | Cria `grupoTerreo` e `grupoSuperior`, piso, paredes, pilar, degraus, laje com vão, obstáculos fixos (`objetosTerreo`). |
| Câmera e zoom | `3d.html`, `js3d/camera-3d.js`, `zoom-magnetico.js`, `gestos2.js` | Pinça e roda alternam os pavimentos. O selo indica o andar. Ver §7. |
| Visibilidade de andares | `3d.html` (`grupoTerreo.visible`, `grupoSuperior.visible`) | Térreo some com o superior em foco; superior some quando o mix passa de 0.995. Móveis, funcionários e clientes herdam pelo grupo. |
| Construção | `js3d/construcao.js`, `construcao-catalogo.js`, `loja-construida.js` | Prévia, mover, girar, confirmar, cancelar; edição de objeto já construído (toque longo de 1800 ms, `editar`, `confirmarEdicao`, `removerEditando`); registro `lojaConstruida` (`registrar/atualizar/remover/obter/lista`). Validade por grade (sobreposição e áreas proibidas). |
| Catálogo | `js3d/catalogo-ui.js`, `catalogo-produtos.js` | Janela de produtos; ao construir, gera a estrutura física. |
| Navegação (máscara) | `js3d/navegacao.js` | Máscara andável por andar (`criarGrafoNavegacao`): paredes, pilar, móveis construídos (`marcarConstruido`/`desmarcarConstruido`), vão. `livre(pav,x,y)` é o critério de andabilidade. |
| Ocupantes da loja | `js3d/funcionarios-loja.js` | `andavelEstatico`, `tileLivre`, `sincronizar`, `revalidar`, `poses`. Usado pelo movimento. Quando um ocupante está subindo/descendo, `revalidar` o ignora. |
| Movimento (A*) | `js3d/movimento-loja.js` | `planejar` (A* 4 direções, um andar), `planejarRota` (andar A ↔ B pela escada, custo mínimo), `ordenar`, `tick`, `replanejarTodos`, `parar`, passeio. Config em `dados/movimento-loja.js`. |
| Utilitários de andar | `js3d/tiles-andar.js` | `kp` (chave por andar), `reservasDe` (posição física para criação e realocação), `visualAndar` (andar e altura visuais), `ligacaoEscada`. |
| Postos de trabalho | `js3d/postos-trabalho.js` | Posto = objeto construído com categoria (`geral`/`portatil`) e `acessos` (tiles andáveis adjacentes, frente primeiro). |
| Rotinas dos funcionários | `js3d/rotinas-funcionarios.js`, `dados/rotinas-trabalho.js` | Atribui postos (compatíveis primeiro), mantém quem está no posto, bloqueio temporário de posto inalcançável ou falho. `distancia` usa `planejarRota` (escada incluída). |
| Funcionários (contratação e equipe) | `recrutamento.js`, `recrutamento-ui.js`, `equipe-ativa.js`, `contratacao.js`, `cartas-funcionarios.js`, `carta-ui.js`, `gerador-cartas.js` | Campanhas e candidatos de teste, contratação, equipe ativa. Painel de teste da página (`recrutamento-ui.js`). |
| Bonecos dos funcionários | `js3d/funcionarios-3d.js` | Um subgrupo por andar; `posar` troca de grupo no meio da subida. |
| Clientes (dados) | `dados/clientes.js` | `TIPOS_CLIENTE` (só `simples` ativo; `chance: null`), `ESTADOS_CLIENTE`, `CLIENTES` (valores TESTE). |
| Clientes (lógica) | `js3d/clientes-loja.js` | Ocupantes-clientes; `criar` (sempre na entrada, térreo); `revalidar`; `reservados` (funcionários + clientes). |
| Clientes (rotina) | `js3d/rotina-clientes.js` | Máquina de estados (ver seção 6). `indicador(c)` dá a fração de paciência. `tilesEsperando` alimenta o `tilesExtras` dos funcionários. |
| Clientes (visual) | `js3d/clientes-3d.js` | Boneco de caixas, balão "?" com anel de paciência (verde/amarelo/vermelho; vermelho piscando no fim). Na última tentativa só o "?" treme. |

## 3. Funcionamento da construção por grade

- Um móvel é uma grade `{x, y, w, h}` + rotação (0/90/180/270; `pegadaEfetiva` troca w/h). Tiles da grade são verdes (válido) ou vermelhos (inválido).
- Ao confirmar: o móvel entra em `pisos[nome].objetos` e é **anexado ao grupo do andar** (`anexar` → `add`, escala local 1 e centro da grade local). Depois chamam-se `funcLoja.revalidar()`, `reavaliarRotinas()`, `movLoja.replanejarTodos()`, `movCli.replanejarTodos()`.
- Edição (`editar`): a prévia vai para o mundo (`scene.attach`). Durante a edição, a posição original continua ocupada para a navegação. Ao confirmar, as células antigas são liberadas e as novas bloqueadas (`aoEditar`); ao cancelar, o móvel volta ao grupo original com a posição de repouso guardada.
- Remoção (`removerEditando`): remove da lista, do grupo e da cena, e libera as células (`aoRemover`).
- O raio toca o plano na altura visual `pisos[nome].y`. Converter o ponto com `worldToLocal` antes de arredondar. A grade local é a única fonte para registro, validação e obstáculos. Na prévia, `gradeMundo` aplica a escala uniforme e a translação do piso para a malha, os tiles, os botões e as medidas de inspeção. Não gravar essa projeção na grade. Ao testar toques, projetar os pontos locais por `grupo.localToWorld` antes de usar coordenadas de tela.
- Regressão dos volumes em `python3 testes/colisoes-1-3.py /tmp/lojas-capturas` com Playwright e Chromium. A pasta de imagens é opcional. O teste usa o navegador real com relógio controlado, verifica as caixas 3D em coordenadas de mundo, exclui os sprites de paciência e mede a folga em tiles. A garantia depende dos modelos atuais centralizados e menores que uma célula e da interpolação ortogonal. Repetir ao mudar modelos ou escala.

## 4. Pavimentos e escada

- Piso superior 3D de 14 × 18 com extensão do refeitório (x −8 a −1, y 0 a 7). Vendedores passam por (0,4) ↔ (−1,4). A máscara de navegação aceita x negativo e exclui o vazio abaixo da extensão.
- Construção superior em x 2–13, y 8–17. A fila visual reserva (1,13) → (1,7) → (10,7) → (10,5). Manter (10,4) livre para cruzamento diante do balcão, x=0 para circulação e (1,3) para acesso à porta do estoque. Sem atendimento de caixa.

- Na Amostra 2 3D, o corpo ocupa x 0–1, y 0–5 no térreo. O vão ocupa x 0–1, y 15–17 no superior. Ambos bloqueiam construção e caminhada comum.
- A ligação por coluna conecta (x, 6) no térreo a (x, 14) no superior. Os dois patamares permitem circulação e proíbem construção.
- **Subida/descida**: `planejarRota` monta o caminho `pé → (troca) → chegada → destino`. O passo de troca tem `pav` do outro andar. `avancar` inicia `o.transito = {para, destino, progresso}`; `avancarEscada` anda em plano (interpolado) e a altura visual sobe/desce em `escadaSegundos` (TESTE, 3 s). Ao final, `o.pavimento` muda.
- O trânsito na escada é livre nos dois sentidos. Cada subida de cliente ou vendedor reserva uma vaga no superior. Obras recalculam o limite pela área comum alcançável. O desembarque verifica obstáculos e lotação.
- Visual (`visualAndar`): o boneco troca de grupo de andar na metade da subida; a altura é linear (0 → `ALTURA_PAV`).
- Decisão de design: o corpo é obstáculo e o trânsito é por trecho cronometrado. Se a escada vier a ser andável no futuro, revisar `ligacaoEscada` e `obstaculos`.

## 5. Navegação A*

- `planejar(pav, ini, fim, ocupante)`: A* 4 direções dentro de um andar. Usa `loja.andavelEstatico` (paredes, pilar, móveis construídos, escada) e `config.bloquearAreasProibidas` (funcionários não passam pela entrada). Só vendedores entram no refeitório.
- `planejarRota(pavO, ini, pavD, fim, ocupante)`: se os andares são iguais, usa `planejar`; senão testa cada ligação e escolhe a de menor `c1 + c2 + CUSTO_ESCADA` (4).
- `ordenar(id, {x, y, pav?})`: recusa destino não andável ou subida sem vaga; se o ocupante está subindo, a rota parte da chegada e marca `transito.replanejado` (o passo da escada não é consumido).
- `avancar` verifica obstáculos físicos. Cruzar outro personagem não causa espera nem replanejamento. As rotinas reservam postos e pontos de espera por andar. A chamada `marcarAtendimento(clienteId, vendedorId)` exige um par exclusivo e adjacente. `posicoesFila` apenas projeta a ordem e o espaçamento de registros fornecidos.

## 6. Rotinas dos funcionários e clientes

### Etapa 2.3, parte 1 — destino físico (D-447)

A decisão vem de `rotina.resultado.sucesso` após o último sorteio. O vendedor é liberado e o histórico é atualizado uma vez. A inspeção dura 4 s. O cliente sem compra usa `saindo` até a entrada do térreo. Só a chegada incrementa `saidas()`. Não há limite de tempo para remoção.

O comprador passa por `indo_ao_caixa` até `aguardando_caixa`. O comprador chega à abertura (1,14) e reserva a posição livre mais próxima do balcão, começando por (10,5). O A* segue o centro dos três trechos de `dados.superior.fila`, sem cruzar as fitas. Apenas compradores entram nessa faixa reservada. Não existe ordem de atendimento nem avanço da fila nesta parte.

A* e lotação permanecem em `movimento-loja.js`. Uma ordem ativa não é reemitida. Sem rota ou vaga, a rotina aguarda o intervalo de retentativa. As compras ficam em memória no cliente, sem pagamento ou receita. Para inspecionar, compare `__rotinaCliRef.resumo()` com `__rotinaCliRef.resultados()`.

Execute `node testes/pos-negociacao.test.mjs` e `python3 testes/pos-negociacao.py`. O segundo usa Chromium e Playwright com quatro desfechos simultâneos controlados e movimento real na planta. O obstáculo de teste entra pelo registro de ocupação. A edição via interface é coberta pela regressão separada.

### Negociação 2.2 — D-464 e D-490 a D-497

- Ao entrar em `sendo_atendido`, `rotina-clientes.js` passa o perfil, os atributos da carta ativa e a comparação entre especialidade e categoria do posto para `negociacao.js`. Fora da especialidade, cada atributo utilizado vale 80% do original, arredondado para baixo. A carta fica intacta.
- Os segundos são os da simulação. Fechamento determina a duração de 10 a 20 s. Ao fim da primeira tentativa, um sorteio usa a base 70/55/40/25% (simples/comum/premium/VIP) mais 3 p.p. por ponto de Negociação até 5 e 1,5 p.p. por ponto restante. Os balões de `clientes-3d.js` acompanham o personagem que fala. A perda do vínculo ou da adjacência interrompe a conversa sem sortear.
- Se a primeira venda falhar, um sorteio separado usa `(2 × Objeções + Humor) / 100` com atributos efetivos. Se aceito, `avancarNegociacao` reinicia o tempo, preserva o próximo interlocutor e não devolve resultado até o fim da segunda tentativa. A chance passa a `max(5, chance original − 20)` em pontos percentuais. A duração por tentativa continua em 20 − Fechamento segundos.
- `rotina.chanceSegunda` guarda a probabilidade da segunda venda no próprio cliente. Se a dupla for desfeita por obra ou mudança de equipe, uma nova aproximação reinicia a conversa com essa probabilidade e sem nova oportunidade. A primeira sequência tem cinco falas com pausas ajustadas à duração. Uma eventual retomada acrescenta duas falas. A reação final do cliente completa seis ou oito balões. Teste com `node testes/baloes-zoom.test.mjs`.
- `__rotinaCliRef.resultados()` devolve cópias dos últimos 50 desfechos da sessão, com IDs, piso, perfil, atributos efetivos, duração por tentativa, chance percentual da tentativa decisiva, número de tentativas, sucesso e emoji. A reserva é liberada no desfecho definitivo.
- Execute `node testes/negociacao-2-1.test.mjs` e `node testes/negociacao-2-2.test.mjs`. Para inspeção visual, construa um sofá, ative um vendedor geral, chame um cliente e aguarde a aproximação e a conversa. Confira o último balão com `__rotinaCliRef.resultados().at(-1)`.

### Aproximação 1.2 — D-484

- A página passa o movimento dos vendedores para a rotina de clientes. `js3d/aproximacao.js` lê o vínculo da 1.1 após a seleção e após o movimento para reconhecer a chegada no próprio quadro. O campo `atendimento` no vendedor guarda apenas a fase. O posto fica suspenso e o passeio desativado. A saída do cliente libera a rotina normal.
- O cliente conclui o passo de circulação já encomendado e aguarda sem solicitar novo passeio durante a reserva. O A* existente compara as quatro células vizinhas. Uma ordem dada no meio do passo preserva esse passo no início do caminho para que a próxima célula não seja pulada.
- Distância de Manhattan entre células ocupadas, infinita durante a escada ou em pisos distintos. A paciência congela até duas células inclusive enquanto há aproximação válida. Na mesma célula, o vendedor procura um vizinho. Exatamente a uma célula, parados, o par entra em atendimento.
- Obras revalidam posições e rotas. O movimento tenta novo trajeto, depois a aproximação examina as demais faces. Sem alternativa, desfaz o vínculo, descongela a paciência e a seleção existente pode chamar outro. Pares cuja ordem de aproximação falhou ficam excluídos até revalidação ou nova espera. O relógio de desistência continua valendo.
- Testes em Node 24 na raiz com `node testes/atendimento-1-1.test.mjs` e `node testes/atendimento-1-2.test.mjs`.

### Reserva automática 1.1 — D-481 a D-485

Ao final de cada ciclo de clientes, `rotina-clientes.js` consulta a equipe ativa de `funcLoja.ocupantesRef` ligada em `3d.html`. Só vendedores participam. O vínculo exclusivo fica em `c.rotina.vendedorId`. O conjunto de livres é temporário e exclui os vínculos existentes, inclusive no gancho de atendimento. A reserva não emite ordem, não toma o posto de outro funcionário e não pausa a paciência.

- Compare a especialidade da carta com a categoria do posto em `dados/rotinas-trabalho.js`. Acima de 50% só especialistas são elegíveis. Em 50% ou menos mantemos preferência pelo especialista alcançável, depois pelo vendedor mais próximo.
- Entre clientes com candidato alcançável, forme uma faixa da menor paciência até mais 10 pontos percentuais inclusive. Dentro dela vence quem espera há mais tempo, depois a menor distância ao melhor candidato. Em empate total vale a ordem atual de clientes e equipe. Retire o par e recalcule a faixa. A espera acumula apenas em `aguardando_atendimento`, inclusive ao circular.
- A distância reutiliza `rotinas.distancia` com A* e escada até a célula atual do cliente. Obras e trocas de equipe revalidam os vínculos. Perda do ponto, rota impossível na revalidação, saída do vendedor e desistência liberam o par. Um especialista recém-disponível não toma uma reserva válida.
- A consulta `__rotinaCliRef.resumo()` expõe o ID. A 1.2 utiliza o mesmo par para iniciar o atendimento.
- Teste reproduzível na raiz com Node 24 e `node testes/atendimento-1-1.test.mjs`. Os scripts históricos de navegador continuam externos.

**Funcionários** (`rotinas-funcionarios.js`): `asg` (contratadoId → `{postoId, tile, pav, tentativas}`). `reavaliar()` valida atribuições, distribui (compatíveis → troca de especialidade → qualquer alcançável). `tick` reenvia ordem a quem parou longe do posto (até `maxTentativasPorPosto`, depois bloqueia o posto por `bloqueioPostoSeg`). `o.fixo` impede o passeio de quem tem posto.

**Clientes** (`rotina-clientes.js`), estados:
- `chegando` → `procurando` (escolhe expositor de **qualquer andar**, sorteado, e um tile livre na região, até `raioCirculacao` dos acessos; fora da zona da entrada, fora do tile do vendedor e de outros pontos de espera).
- `indo_ao_setor` → `aguardando_atendimento` ao chegar no ponto (balão "?" + anel).
- `aguardando_atendimento`: circula devagar (`fatorVelocidadeCirculacao`, pausas `circulacaoIntervaloSeg`) na região do produto; a paciência cai (`pacienciaSeg`).
- Paciência zerada → `ultima_tentativa` (tenta outro expositor sem reiniciar a paciência; período `ultimaTentativaSeg`).
- Acabou o período → `saindo` (vai à entrada, desce a escada se estiver em cima; só é removido ao alcançar a entrada).
- `sendo_atendido` é acionado por `marcarAtendimento` e evolui para `resultado` na Etapa 2.1.
- Sem expositor nenhum → sai. Sem lugar agora → `afastarDaEntrada` (não fica parado na entrada).

## 7. Câmera e Modo Funcionários — PR #10

- `3d.html` usa o módulo `zoom-magnetico.js`. Valores de teste da câmera normal de 1× a 1,85× no superior, transição até 2,10× e térreo até 2,60×. Ao afastar a partir do térreo, a troca começa em 1,25× e termina em 1,00×. `fundo-terreo.js` renderiza o térreo desfocado a um quarto da resolução por eixo, separado do piso interativo. Para automatizar, use `__definirZoom(1)` ou `__definirZoom(2.35)` e espere o mix suavizado estabilizar. A altura do alvo coincide com o piso que está visível.
- `js3d/modo-funcionarios.js` identifica o toque com o raycast de `funcionarios-3d.js`. Arraste, segundo dedo e toque longo cancelam a seleção. A ficha reutiliza a carta do contratado ativo e os resultados disponíveis entre as 50 últimas negociações. O acompanhamento usa o grupo visual real na escada e centraliza a dupla na área livre do painel. Zoom travado em 2,3125× no superior ou 2,5625× no térreo. O X restaura a pose normal. Sem mudanças de atributo ou de escala de trabalho.
- Execute `python3 testes/modo-funcionarios.py` com Chromium e Playwright. Um diretório opcional recebe as capturas. A suíte verifica a seleção, o foco, a atividade, a segunda tentativa com sorteios controlados e os gestos antes e depois do X. O cargo operacional é testado com uma instância isolada. Execute também `python3 testes/colisoes-1-3.py` e `for t in testes/*.test.mjs; do node "$t"; done`.

## 8. Procedimentos de execução e validação

- Iniciar servidor (raiz do repo): `python3 -m http.server 8781 --bind 127.0.0.1`; abrir `/amostra2/3d.html`.
- Testes lógicos Node: módulos ES importados direto de `js3d/` e `dados/` (`movimento-loja`, `rotinas-funcionarios`, `postos-trabalho`, `clientes-loja`, `rotina-clientes`, `tiles-andar`). **Os scripts de teste usados estão fora do repositório** (ver `STATUS.md`, "Limitações").
- Testes de navegador: Playwright (Python) com dispositivo móvel e toques. Padrões de teste: `construir` (catálogo → confirmar), `sel` (toque longo), `mover_para` (prévia → `__ndcDeMundo`), `CHK` (consistência de funcionários).
- Sete tamanhos de tela: 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768, 820×1180.

## 9. Ganchos de teste (`window`)

`__amostra2_3d` = `{scene, cam, dados, renderer, cenaLoja, funcLoja, func3d, movLoja, lojaConstruida}`; `__construcaoRef` (`gradeAtual`, `valido`, `rotacaoGraus`, `editando`, `pisoAtivoNome`, `mover`, `girar`, `confirmar`, `cancelar`, `removerEditando`); `__grafoRef` (`livre`, `marcarConstruido`); `__pisosRef`; `__postosRef` (`lista`, `obter`, `sincronizar`); `__rotinasRef` (`resumo`, `tileDoPosto`, `reavaliar`); `__clientesRef` (`ocupantesRef`, `naEntrada`, `criar`, `remover`, `revalidar`); `__rotinaCliRef` (`resumo`, `chamar`, `indicador`, `automatico`, `definirAutomatico`, `saidas`); `__movCliRef`; `__clientes3dRef` (`info`, `balaoVisivel`); `__ndcDeMundo(x,y,z)`; `__definirZoom(z)`; `__camEstado`; `__panCamera`; `__zoomMag`; `__pinca`; `__inspecao`; `__CATALOGO_LOJA`.

## 10. Portabilidade (executar sem o Claude)

- Dependências: somente `js3d/vendor/three.module.min.js` (local) e os arquivos do repositório. Não há URL externa no código da página nem nos módulos.
- O Artifact não repassa query string: `?debug` (paleta experimental) só funciona com servidor próprio.
- Em celular na mesma rede: `python3 -m http.server 8781 --bind 0.0.0.0` e abrir `http://<IP-da-máquina>:8781/amostra2/3d.html`. Testar toque, pinça e rotação.
- `<meta name="claude:search">` em `3d.html` é inofensivo fora do Claude.

## 11. Decisões técnicas não registradas no GDD (provisórias)

- Todos os números de teste estão em `dados/clientes.js`, `dados/movimento-loja.js` e `dados/rotinas-trabalho.js`, marcados `TESTE`: paciência 60 s, última tentativa 10 s, chegada automática desligada por padrão (intervalo 8 s), velocidade 1.5 tiles/s, duração da escada 3 s, raio de circulação 2, pausas 3–6 s, bloqueio de posto 15 s, saída máxima 30 s.
- Clientes: só o tipo `simples` é gerado; `comum`, `premium`, `vip` existem como dado, inativos, com `chance: null`.
- Penalidade de funcionário fora da especialidade: 0.2 como dado (D-237/D-247), sem efeito em jogo.
- Escada: planta mantida; ligação por coluna pé ↔ chegada; corpo da escada é obstáculo (não andável).
- Balão "?" e anel: representação provisória, não é a interface final.
