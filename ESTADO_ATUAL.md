# Lojas 1000 — estado da Amostra 2 3D em 13/12/2026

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


## Etapa 2.3 — parte 1 em avaliação

Depois do último emoji, observe o cliente por mais de quatro segundos. Sem compra, ele caminha até a entrada principal no térreo. Com compra, entra entre as fitas no superior e espera na posição disponível mais próxima do balcão. A escada liga os dois destinos. O vendedor fica livre desde o resultado.

Pagamento, avanço da fila, processamento de caixa e faturamento continuam pendentes. Os compradores ficam na loja e contam no limite atual de oito clientes. Recarregar a página reinicia a sessão de teste. Se o caminho ficar totalmente obstruído, libere a passagem para a rotina tentar outra vez.

## Etapa extra 2.2.1 — PR #10 em avaliação

Abra `amostra2/3d.html` por HTTP. Para mudar de pavimento na câmera normal, abra a pinça para chegar ao térreo e feche para retornar ao superior. A roda também funciona. O selo indica o piso. As faixas provisórias dependem do sentido. Ao aproximar, a transição vai de 1,85× a 2,10×. Ao afastar, vai de 1,25× a 1,00×. No superior, o térreo aparece desfocado ao fundo.

Para testar em uma sessão vazia, abra Campanhas com os dados de teste. Escolha Televisão, avance dois dias, contrate e escale um vendedor. No térreo, arraste o piso para a direita até ver a área da entrada à esquerda. Toque no vendedor. Durante o acompanhamento, o zoom fica bloqueado e a câmera acompanha o funcionário nas escadas. Use a barra para selecionar outra pessoa e o X para sair.

A ficha usa os dados da carta e da atividade. Estamina não está implementada. A categoria Operacional fica vazia enquanto não houver funcionários desse grupo na equipe. O histórico informa apenas os resultados de negociação disponíveis na sessão.

A branch também reúne as correções de colisão e os sistemas de negociação e segunda chance das branches anteriores. A conversa normal tem cinco falas e a reação definitiva do cliente. Se houver retomada, o par troca mais duas falas.

## Etapa 2.2 — segunda chance e balões

Depois da primeira falha, o cliente pode aceitar continuar com probabilidade de 2 pontos percentuais por ponto de Objeções e 1 por ponto de Humor. A penalidade por especialidade se aplica antes do cálculo. Se aceitar, a dupla permanece reservada por mais uma tentativa, com chance de venda 20 pontos percentuais menor e mínimo de 5%. O cliente só reage com 😊 ou 😠 após o resultado definitivo. O intervalo entre balões aumentou e os símbolos foram preservados.

A etapa 2.3 substituiu a remoção após o emoji por caminhada. O histórico `__rotinaCliRef.resultados()` indica `tentativas` (1 ou 2). Consulte [HANDOFF §6](HANDOFF.md) para reprodução. Os registros abaixo são históricos.

## Etapa 2.1 — negociação básica

A conversa começa na chegada adjacente do vendedor reservado. A dupla alterna símbolos e emojis com pausas, sem medidor. A duração depende de Fechamento. Ao final, o perfil e a Negociação determinam a chance de sucesso. Ambos os atributos sofrem a penalidade de especialidade quando aplicável. O vendedor fica livre no desfecho. O cliente mostra 😊 ou 😠 por quatro segundos de teste e depois sai da simulação sem caminhar. O histórico em memória pode ser consultado em `__rotinaCliRef.resultados()`.

A geração natural permanece restrita ao perfil simples. Os outros perfis são cobertos por testes controlados. Segunda oportunidade, deslocamento após a conversa e pagamento continuam pendentes. Consulte [HANDOFF §6](HANDOFF.md) para reproduzir. As etapas abaixo são registros históricos.

## Etapa 1.3 — colisões com móveis construídos

Base `main` em `9f38f96`, com o PR #4 integrado. A posição, rotação e escala dos móveis confirmados usam o mesmo referencial local dos personagens e das células bloqueadas. O toque é convertido antes do encaixe. A prévia e os controles de construção recebem as dimensões projetadas no mundo. Permanecem permitidos móveis contíguos e corredores de uma célula.

O atendimento continua até a adjacência descrita abaixo. Nenhuma mudança na seleção, paciência ou navegação. Uma prateleira alta pode ocultar alguém atrás dela na projeção da câmera. Confira a vista oposta e o teste de volumes em [HANDOFF §3](HANDOFF.md).

## Etapa 1.2 — deslocamento e início do atendimento

Base `main` em `4ac2f00`, com a Etapa 1.1 integrada pelo PR #3. A versão atual vai até o início do atendimento. Os registros abaixo da seção atual descrevem etapas anteriores.

Para testar, abra `amostra2/3d.html` via HTTP, construa um expositor, ative um vendedor da especialidade e chame um cliente. O vendedor deixa o posto e se aproxima pela grade, inclusive pela escada. A paciência continua caindo até a distância de dois tiles no mesmo piso. A conversa começa apenas em célula adjacente ortogonal. O par permanece parado para inspeção. Não há negociação, pagamento, reposição ou resultado de venda.

No console, consulte `__rotinaCliRef.resumo()` para ver `vendedorId`, `congelada` e `estado`. Consulte `__rotinasRef.resumo()` para distinguir `aproximando` e `atendendo`. Consulte [HANDOFF §6](HANDOFF.md) para testes e recuperação de rotas.

## Histórico da Etapa 1.1 — seleção automática e reserva

A integração de 12/12 entrou na main pelo PR #2. Esta etapa parte de `4d4bc8e`, com D-481 a D-489 no GDD. O jogo associa vendedores ativos aos clientes em espera, sem mudar o movimento, a interface ou o relógio de paciência. A reserva termina se o cliente desistir. Aproximação, congelamento da paciência, atendimento efetivo e reposição continuam pendentes.

Para verificar, construa um expositor, ative um vendedor e chame um cliente. Consulte `__rotinaCliRef.resumo()` no console. O campo `vendedorId` identifica a reserva ou vale `null`. Veja [HANDOFF §6](HANDOFF.md) e execute `node testes/atendimento-1-1.test.mjs` com Node 24. O registro abaixo é a fotografia histórica da etapa anterior.

## Base de 12/12/2026

**Entrada jogável:** [amostra2/3d.html](amostra2/3d.html). A loja inicia vazia de produtos. Esta versão permite construir, organizar equipe e observar os clientes até a espera e a desistência. A venda ainda não acontece.

## Fotografia técnica

- Código e capturas em [05cecbb18122c153705b4b77ff230963c2d862bd](https://github.com/Vulguinho/Lojas1000/commit/05cecbb18122c153705b4b77ff230963c2d862bd), branch `handoff/codex-migracao`. O relatório foi registrado depois do código. Para identificar a revisão do próprio relatório use `git log -1 --format=%H -- ESTADO_ATUAL.md`.
- A cópia local partiu de `cd483cb`. A atualização até `bd169db` incorporou os documentos remotos, inclusive D-476 a D-479. Os 16 arquivos locais alterados foram preservados e duas capturas foram acrescentadas.
- Referência oficial para comparação: [GDD da main em 16762d3](https://github.com/Vulguinho/Lojas1000/blob/16762d3cab1df24e1d01dd8b7cb5e4ec0e697a41/gdd/GDD_v1.1.md), incluindo D-480. O merge direto da branch de trabalho conflita nesse arquivo. A branch de integração `sync/amostra2-20261212` parte da main, com o conteúdo do jogo e documentos da branch de trabalho e a pasta gdd integral da main. Até integrar o PR, ler o jogo nessa branch.
- Nenhuma mudança de mecânica ou arte durante a sincronização. As imagens mostram o estado inicial da cena em Chromium, com enquadramento ajustado para cada andar. As referências artísticas originais são distintas destas capturas.

| [Térreo](docs/capturas/2026-12-12/terreo.png) | [Superior](docs/capturas/2026-12-12/superior.png) |
|---|---|
| ![Térreo](docs/capturas/2026-12-12/terreo.png) | ![Superior](docs/capturas/2026-12-12/superior.png) |

## Executar e localizar o código

Na raiz, execute `python3 -m http.server 8781 --bind 127.0.0.1` e abra http://127.0.0.1:8781/amostra2/3d.html em navegador com WebGL. Use HTTP para carregar os módulos ES. Não há instalação npm, compilação ou serviço de jogo obrigatório. Three.js vem em `amostra2/js3d/vendor/three.module.min.js`.

- `amostra2/3d.html` integra renderização, eventos, atualização dos sistemas e ganchos de teste. `css/` contém estilo, HUD, catálogo, cartas, recrutamento e edição. `js/config.js`, `js/mundo.js` e `js/hud.js` são scripts clássicos. `dados/` guarda configurações, inclusive valores provisórios.
- Os módulos da tabela abaixo ficam em `amostra2/js3d/`. A geometria efetiva da versão 3D está em `dados-loja-3d.js`. Coordenadas antigas de escada e refeitório em `js/mundo.js` isoladamente induzem a erro.
- `amostra2/index.html`, `amostra/`, `planos/` e protótipos são referências separadas. Ver também [direção visual](docs/REFERENCIA_VISUAL_LAYOUT_FINAL.md), [instruções](AGENTS.md), [histórico](STATUS.md) e [mapa técnico](HANDOFF.md). Há notas históricas anteriores à circulação híbrida e ao zoom atual.

## Planta e mudanças consolidadas

Coordenadas locais por andar, inclusivas. X cresce à direita e Y dos fundos à frente. As origens dos andares são distintas. A altura entre pisos é 4 unidades.

- **Térreo 15 × 24.** Entrada X 6–8, Y 22–23, tapete vermelho na linha 23, pilar X 7–8, Y 11–12. Escada fixa nos fundos à esquerda, X 0–1, Y 0–5, seis degraus, pé em Y 6, vidro inclinado. Escada, pilar e entrada são protegidos da construção.
- **Superior 14 × 18 mais extensão 8 × 8.** Vão frontal X 0–1, Y 15–17, chegada em Y 14 nas duas colunas. Os três degraus aparentes têm espessura uniforme. Vidro esquerdo acompanha a descida, proteção direita e parapeito frontal ficam na borda da laje. Área comercial cinza X 2–13, Y 8–17, 120 células antes dos móveis. Só essa área aceita construção no superior.
- **Fundos.** Estoque fechado 3 × 3 em (0,0), porta em (1,2), aproximação em (1,3). Refeitório X −8 a −1, Y 0–7 no mesmo nível. Porta deslizante entre (0,4) e (−1,4) acompanha a passagem de vendedores. Mesa, cadeiras, pia, bebedouro, armários, micro-ondas e geladeira são fixos.
- **Caixas.** Reserva X 7–13, Y 0–3. Balcão de cinco posições X 8–12 em Y 3 com laterais fechadas, portinhola cenográfica, mesa e impressora junto às máquinas. A faixa atrás do balcão ainda não recebe operadoras funcionais.
- **Fila visual.** Delimitadores baixos de (1,13) a (1,7), depois (10,7) e (10,5). A célula (10,4) fica livre para cruzar diante do balcão. Preservar também X 0 e os dois patamares. Isso mantém os acessos quando há móveis em (2,14) e (3,14).

## Sistemas, cobertura e limites

| Sistema e arquivos | Comportamento atual | Verificação e limite |
|---|---|---|
| Cena, câmera, gestos e HUD — cena-loja-3d.js, camera-3d.js, gestos2.js, zoom-magnetico.js, hud-ponte.js | Rotação, pan e pinça. Afastar mostra o superior. Resistência e retorno suave entre 1,04 e 1,22. Grupos de piso carregam personagens, móveis e arquitetura juntos. Pan alcança a extensão. | Rotação, pinça, retorno, visibilidade e capturas conferidos. Os valores antigos em HANDOFF §7 foram superados. Menus de teste ainda presentes. |
| Catálogo e construção M4.8/M4.9 — catalogo-ui.js, catalogo-produtos.js, construcao-catalogo.js, construcao.js, loja-construida.js | Produto gera estrutura posicionável. Prévia por grade, rotação, validação de sobreposição e reservas. Toque longo edita, transfere ou remove. Registro em memória e atualização de obstáculos. | Testados sofá, colisão, cancelar, transferir, remover e grade superior. Sem validação individual de todo o catálogo ou persistência entre recargas. |
| Cartas e equipe — carta-ui.js, gerador-cartas.js, recrutamento.js, recrutamento-ui.js, contratacao.js, equipe-ativa.js | Painéis de teste, geração de cartas, seleção e sincronização da equipe. | Equipe simulada nos testes de circulação. Sorteios, campanhas e todo o fluxo manual de contratação não foram revalidados nesta sincronização. |
| Movimento M4.7 e escada — navegacao.js, movimento-loja.js, tiles-andar.js, funcionarios-loja.js, clientes-loja.js | A* ortogonal, obstáculos físicos, travessia por coluna em 3 s de teste. Personagens podem cruzar. Capacidade conta área comum alcançável, vendedores e clientes, reservando subidas e excluindo operadoras. Obras recalculam o limite sem expulsão. | Cruzamentos simultâneos, restrição do refeitório, rotas e capacidade testados. Sem garantia de rota se o próprio jogador cercar um destino. |
| Trabalho M5.0 — postos-trabalho.js, rotinas-funcionarios.js, funcionarios-3d.js | Atribui postos alcançáveis com preferência por especialidade. Reavalia após obras e limita tentativas. Reservas lógicas de interação sobrevivem aos cruzamentos. | Vendedor chegou ao posto superior e voltou. Especialidade não produz resultado financeiro. |
| Clientes M5.1 — rotina-clientes.js, clientes-3d.js, dados/clientes.js em amostra2 | Cliente simples entra no térreo, procura expositor, circula e espera. Anel verde/amarelo/vermelho, interrogação vermelha tremendo na última tentativa. Paciência 60 s mais 10 s provisórios. Retorno à entrada com remoção de segurança após 30 s de saída. Chegada automática desligada inicialmente. | Oito clientes em um setor, espera, urgência, saída e retorno de outro andar testados. Perfis adicionais inativos. Vínculo exclusivo e projeção de ordem da fila são ganchos sem atendimento ou cobrança. |

## Divergências e pendências

- **GDD.** D-317 menciona 14 × 14 no superior e porta escrita “Estoque”. O jogo usa 14 × 18 mais a extensão e porta sem letreiro. D-348 descreve nove degraus de três células, hoje seis de duas. D-449 exige quatro passos até a porta. Há 12 linhas de diferença e o tile da porta é bloqueado. A distância vertical não é uma medição do trajeto caminhável. D-476 a D-478 correspondem à composição recente, sem resolver explicitamente todas as medidas antigas. D-360 corresponde ao balcão 1 × 5. Manter essas diferenças para decisão do responsável.
- **Bugs e riscos.** Nenhuma falha reproduzida nos cenários aprovados abaixo. A antiga espera por ocupação de personagens foi substituída por cruzamentos livres. Se obstáculos físicos tornarem ambos os extremos indisponíveis ou não houver tile para realocação, é necessário liberar espaço e revalidar. O limite de saída pode ocultar uma rota impossível. Inspecionar o caminho antes de concluir que o cliente saiu pela porta.
- **Parcial.** HUD e cartas experimentais, espera sem atendimento, caixa e fila visuais, estoque sem interior, mobiliário do refeitório sem rotina completa de pausa. Validar gestos, legibilidade e desempenho em Android físico.
- **Ainda sem fluxo jogável.** Atendimento completo, venda, pagamentos, operação de caixa, reposição de estoque e ciclo econômico integrado. Não inferir regras a partir dos marcadores.
- **Arte futura.** D-479 prevê exposição de ventiladores com 28 caixas. D-480 prevê decorações posicionáveis sem bônus. Ambas são futuras. Geometria e personagens provisórios. As referências originais mencionadas no documento visual não são as capturas desta entrega.

## Validação de 12/12/2026 e continuidade

Chromium com Playwright, toque emulado e quadros controlados. Passaram 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Nenhum erro de página observado. O teste adicional em 412×860 ocupou os 120 grids, reduziu a capacidade de 191 para 71 e confirmou dois ciclos da porta e a descida do vendedor. Os scripts são externos. A suíte Node histórica não foi reexecutada.

Para reproduzir a verificação manual, use o servidor acima e os ganchos de HANDOFF §9 no console de desenvolvimento.

1. Alterne com pinça e gire. Para fixar cada vista, use `__definirZoom(1.9)` e `__definirZoom(1)`. Verifique o piso ativo, vidro, móveis e personagens.
2. Construa pelo catálogo, tente sobrepor e ocupar fila ou patamar. Edite, gire, cancele, transfira e remova. Compare `__lotacaoSuperior()` antes e depois.
3. Com expositor no superior e vendedor contratado, chame clientes pelo painel de testes ou `__rotinaCliRef.chamar()`. Acompanhe `__rotinaCliRef.resumo()`, espera, última tentativa e saída pelo térreo. Teste cruzamentos com cinco e seis personagens, sem reservar o piso por personagem.
4. Verifique a passagem em (10,4) ao ocupar (2,14) e (3,14). Teste vendedor até (−2,4) e de volta. Cliente e operadora devem ser recusados. A porta deve fechar após cada travessia.
5. Antes de continuar, atualize as referências remotas, leia AGENTS, STATUS, HANDOFF e o GDD oficial vigente. Confira a branch e o estado do PR. Trabalhe sobre a revisão integrada mais recente. Registre novas divergências e obtenha decisão sobre medidas antes de mudar a planta.

## Arquivos da sincronização

O primeiro bloco corresponde ao commit do jogo em relação a bd169db. O relatório é o arquivo adicional do commit de documentação.

```text
AGENTS.md
HANDOFF.md
STATUS.md
amostra2/3d.html
amostra2/dados/movimento-loja.js
amostra2/js3d/cena-loja-3d.js
amostra2/js3d/clientes-loja.js
amostra2/js3d/construcao.js
amostra2/js3d/dados-loja-3d.js
amostra2/js3d/funcionarios-loja.js
amostra2/js3d/movimento-loja.js
amostra2/js3d/navegacao.js
amostra2/js3d/rotina-clientes.js
amostra2/js3d/rotinas-funcionarios.js
amostra2/js3d/tiles-andar.js
amostra2/js3d/zoom-magnetico.js
docs/capturas/2026-12-12/superior.png
docs/capturas/2026-12-12/terreo.png
ESTADO_ATUAL.md
```

Arquivos adicionais já presentes na branch de trabalho e incluídos na integração em relação a 16762d3. CSS, bibliotecas locais e demais arquivos inalterados continuam versionados.

```text
CLAUDE.md
amostra2/dados/clientes.js
amostra2/js3d/clientes-3d.js
amostra2/js3d/funcionarios-3d.js
amostra2/js3d/recrutamento-ui.js
docs/REFERENCIA_VISUAL_LAYOUT_FINAL.md
```
