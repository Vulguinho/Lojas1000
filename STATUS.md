# STATUS.md — Estado atual do projeto (dinâmico)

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

Validação executada em 13/12/2026. 62 testes Node aprovados. Chromium com sete telas de AGENTS.md para caixas, pós-negociação e Modo Funcionários. Cenários com cinco pagamentos em dois caixas, retirada durante processamento, seis pagamentos únicos no total e saída física pela escada. Fórmula testada nas vinte combinações de tipo e Agilidade. Construção, edição, visibilidade, gestos, corredores e escada passaram na regressão. Colisões conferidas em 2.324 poses por piso. Captura da prévia em 412×860. Android físico pendente.

D-383/D-385 criam uma operadora gratuita no estado real de recrutamento ao iniciar a sessão. Usa a representação e o personagem de teste existentes, salário cadastrado de R$ 300 e Agilidade 1 marcada como TESTE, pois a Agilidade inicial ainda não está confirmada. Operadoras escaladas ocupam os postos já desenhados em x=8 a 12, y=2, atrás do balcão superior. Só vendedores recebem postos comerciais.

A fila registra a chegada física em (1,14), avança célula a célula entre as fitas e preserva reservas exclusivas. Não há limite de seis. O percurso suporta 18 posições, com espera no acesso se estiver cheio. O limite geral da sessão continua em oito clientes. Clientes chamados caminham até y=4, diante do posto da operadora. Só então começa o tempo D-446. Se uma operadora sair, o comprador mantém a reserva, aguarda substituição e não volta atravessando a fila.

O registro de unidades da compra ainda não existe. O módulo usa provisoriamente uma unidade com `teste:true`, origem `teste-2.4`, somente se não houver quantidade real. O tempo preserva os decimais e usa o tipo real do cliente e Agilidade da operadora. Pagamentos concluídos aparecem em `__rotinaCliRef.caixas.pagamentos()`. Não há preços nem receita calculada. Depois do pagamento, a saída física e a escada reutilizam a etapa 2.3.

O Modo Funcionários exibe Agilidade e atividade de caixa reais. Economia completa, impaciência na fila e inventário da compra permanecem pendentes. Alterações locais aprovadas de câmera, balões e fila central foram preservadas como pré-requisito em commit próprio.


## 13/12/2026 — Etapa 2.3, parte 1

Base do PR #10 em `33cc756`, com orientação concluída. D-447 aplicada aos destinos. Sem compra, saída física pela porta do térreo. Com compra, espera entre as fitas, a partir do extremo junto ao balcão. O emoji permanece por 4 s. Vendedores são liberados no resultado definitivo. Fila funcional e pagamento pendentes.

- 59 testes Node na branch e 61 na prévia com os ajustes locais anteriores da câmera. Os novos testes cobrem saída bloqueada por 45 s, retomada após lotação, segunda tentativa e revalidação de obra.
- Chromium em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Quatro resultados simultâneos controlados, caminhos nos dois pisos, escada nos dois sentidos, desvio após obra, chegada e espera sem receita. Modo Funcionários testado nas mesmas telas.
- Na prévia, regressão de construção, edição, visibilidade, circulação, escadas, gestos e colisões (2.324 poses por piso, folga mínima de 0,25 tile). Não houve teste em Android físico.
- A espera ocupa capacidade até a implementação seguinte. Não há processamento da fila nem pagamento. Registros abaixo são históricos.


## Ajuste local da câmera — 13/12/2026

- Vista frontal do térreo ajustada para 575/591 da largura em celular. Cruzar o limite de 1,25× ativa a subida imediatamente. Teste de pinça de 200 para 199 px e 55 testes Node aprovados. Capturas em 591×1066, 412×860, 360×740 e 844×390.

### Validação anterior
- Zoom do térreo até 1,50× antes da subida. Fundo desfocado no superior. Verificados 54 testes Node, Modo Funcionários em sete resoluções e 2.324 poses de colisão por piso. Capturas em 412×860 e 844×390. Falta avaliar desempenho em Android físico.

## 13/12/2026 — PR #10, Etapa extra 2.2.1 em avaliação

- Base main 29cabb2 e ponta inicial do PR 3331373. A base continha atendimento até a 1.2. Recuperados o alinhamento das colisões da 1.3, negociação, segunda chance e ritmo de balões do trabalho anterior. Mantida a câmera por zoom do PR #10. GDD intacto.
- A pinça continuada podia perder incrementos durante a atração e a roda podia deixar a câmera entre os pisos. Ambas completam a transição. O foco vertical acompanha o piso visível. No acompanhamento, o zoom é automático, o painel usa dados da sessão e o X restaura a navegação.
- Node passou em 53 testes, com 13 de seleção, 12 de aproximação, 22 de negociação e integração e 6 de zoom e balões. Colisões no Chromium em 2.324 poses por piso, folga mínima de 0,25 tile.
- Playwright em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180, com renderização reduzida nos quadros intermediários. Testados construção, edição, visibilidade, trânsito simultâneo, seleção, troca de carta e categoria, zoom de acompanhamento, bloqueio dos gestos de zoom, escada, negociação com retomada controlada, saída pelo X, pinça nos dois sentidos e rotação após fechar. Operadora somente em cenário de teste. Contratação pela interface conferida em 360×740.
- Aguardando avaliação em Android físico. O acesso HTTPS temporário é autenticado. Estamina não disponível. Sem pagamento nem trajeto posterior. Os registros seguintes são históricos.

## 13/12/2026 — Etapa 2.2

- Base `main` bd45c95 com o código da 2.1 (PR #6, inclui #5). GDD preservado. Após falha inicial, Objeções e Humor efetivos determinam a aceitação. Se houver retomada, a dupla permanece reservada e só há mais um sorteio de venda. Ver HANDOFF §6.
- Node passou em 47 testes (13 de seleção, 12 de aproximação, 12 de negociação e integração e 10 específicos da segunda chance e ritmo). Cobertura de recusa, sucesso, falha, interrupção, piso de 5%, penalidade e limite de duas tentativas nos dois pisos.
- Em 1.000 conversas de 20 s por versão, a média de balões intermediários passou de 9,539 para 7,342 (passo de 50 ms, semente 22). Em Chromium móvel 412×860, tempo acelerado e sorteios controlados, foram observados pausa, retomada sem reação final antecipada, sucesso e fracasso definitivos. Colisões passaram com 2.324 poses em cada piso e folga mínima de 0,25 tile.
- Regressão Playwright sem falhas observadas em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Incluiu circulação, escada, lotação, construção, edição, câmera, espera e reservas. Sem aparelho físico.
- Encerramento provisório da 2.1 preservado. Sem novos destinos ou pagamento.

## 13/12/2026 — Etapa 2.1

- Base `main` d5490b8 com a correção de colisões 407432a do PR #5 incorporada na branch da etapa. GDD preservado.
- Atendimento adjacente inicia conversa com pausas. O sorteio único ao final libera o vendedor. Histórico local em `__rotinaCliRef.resultados()`. Ver HANDOFF §6. Sem segunda oportunidade, caixa ou deslocamento posterior.
- Node passou em 34 testes (13 de seleção, 12 de aproximação e 9 de negociação). Playwright/Chromium verificou 2.324 poses por piso no teste de colisões, folga mínima de 0,25 tile.
- Regressão local em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180 sem falhas observadas em construção, edição, circulação, lotação, escada, reserva, paciência e câmera. O cenário com oito clientes e dois vendedores foi observado antes do primeiro desfecho. Em 412×860 foram inspecionados os balões de conversa e os dois resultados, com tempo acelerado e fracasso induzido. Sem teste em aparelho físico.

## 13/12/2026 — Etapa 1.3

- Base main 9f38f96. O encaixe em coordenadas da cena e o attach mantinham o móvel deslocado e com escala inversa no grupo do piso. Um sofá de centro local esperado (3,5; 5) ficou em (4,04; 5,94) com escala local 0,865. Agora o toque é convertido para a grade do piso e a escala local confirmada é 1.
- Chromium com Playwright, 950 × 840, dois andares e quatro ângulos por piso (35°, 125°, 215°, 305°). Em cada piso foram medidas 2.324 poses durante o teste, sem interseções, com folga mínima observada de 0,25 tile. Sofás e prateleiras contíguos, camas junto à parede e giradas, quatro rotações, corredor de um tile, edição, construção e remoção em movimento, espera e atendimento. Ver HANDOFF §3 para reproduzir.
- Passaram 13 testes Node da seleção e 12 da aproximação. Regressão externa nas sete telas de AGENTS.md passou com projeção dos toques da grade local para a cena, incluindo transferências, cancelamento, dois atendimentos simultâneos e escada nos dois sentidos. Sem teste em Android físico. Objetos altos ainda podem ocultar personagens atrás deles conforme a perspectiva.

## 13/12/2026 — Etapa 1.2

- Base main 4ac2f00. Aproximação da dupla da 1.1, suspensão do posto, congelamento até dois tiles no mesmo piso e início de atendimento a um tile ortogonal. Correção de troca de rota no meio de um passo. Sem negociação ou término automático do atendimento.
- Node 24 passou nos 13 testes da seleção e nos 12 da aproximação. O teste anterior do gancho agora posiciona o vendedor na célula adjacente exigida por D-484. A simulação de obras usa a revalidação de posição do jogo antes de recalcular a rota.
- Chromium e Playwright passaram nas sete resoluções de AGENTS.md. Oito clientes, duas duplas em atendimento, chegada junto ao expositor no superior, construção, edição, câmera, visibilidade, última tentativa e escada simultânea com cinco e seis personagens. Scripts externos e quadros controlados. Android físico pendente.
- GDD preservado. Para reproduzir, ver HANDOFF §6. As anotações abaixo são históricas.

## 13/12/2026 — Etapa 1.1

- Base main 4d4bc8e. Seleção automática e reserva exclusiva entre clientes em espera e vendedores ativos. Ver critérios e diagnóstico em HANDOFF §6. Sem novas ordens, mudança visual, pausa da paciência ou início de atendimento.
- Node 24 passou nos 13 testes de `node testes/atendimento-1-1.test.mjs`, incluindo 50%, tolerância inclusiva de 10 pontos, espera, proximidade, exclusividade, troca de equipe, dois pisos, desistência, saída e bloqueios.
- Chromium com Playwright nas sete telas de AGENTS.md passou com oito clientes e duas reservas exclusivas, reserva no superior e retorno pela entrada, travessias com cinco e seis personagens, construção, edição, câmera, visibilidade e paciência. Scripts externos com quadros simulados. Sem validação em aparelho físico.
- D-484 parcial por escopo. A busca usa a posição atual do cliente para seleção. Aproximação, congelamento, posição adjacente e correção de rota durante a aproximação ficam para autorização posterior. GDD intacto.

## Piso superior e fila visual — revisão local

- Porta de correr do refeitório acionada na travessia de vendedores e vidro esquerdo inclinado no vão. Chromium 412 × 860 passou na regressão curta e nos dois ciclos da porta com os 120 grids comerciais ocupados.
- Escada superior com três degraus de espessura uniforme, sem base prolongada. Captura verificada e regressão curta em 412 × 860 aprovada, incluindo travessias com 5 e 6 personagens.
- Ajuste visual posterior em cena-loja-3d.js. Impressora junto aos equipamentos e balcão fechado com portinhola cenográfica. Regressão curta em Chromium 412 × 860 passou em construção, circulação, escada, câmera e rotinas.

- Refeitório lateral 8 × 8, piso principal 14 × 18, 120 células comerciais, estoque fechado, vidro frontal, balcão e equipamentos provisórios. Fila cenográfica com passagem transversal em (10,4). Sem pagamentos.
- Chromium e Playwright nas sete resoluções do AGENTS.md passaram na validação dos 252 grids principais, passagem independente, acesso restrito, construção e edição, visibilidade, pinça, escada simultânea (5 e 6 personagens), rotinas, paciência e saída. Scripts externos com quadros simulados.
- Teste adicional em 412 × 860 ocupou os 120 grids. Capacidade de 191 para 71, rotas públicas mantidas, vendedor entrou e saiu do refeitório, chegou à porta do estoque e desceu. Validação visual no Android físico pendente.

## Layout 3D — revisão local

- Escada de seis degraus nos fundos à esquerda, corrimãos de vidro, vão 2 × 3 com parapeito à direita. Dimensões preservadas. Coordenadas no HANDOFF §4.
- Chromium com Playwright em sete resoluções passou nos cenários de visibilidade, câmera, construção, acessos, trânsito simultâneo, capacidade e rotinas. Scripts externos. Android físico pendente.
- Divergência D-449. Da chegada (1,14) à porta do estoque (1,2) há 12 células de diferença vertical, acima das quatro previstas. GDD intacto.

## Circulação híbrida — revisão local

- O A* e os passos ignoram a posição dos demais personagens, inclusive no desembarque. Obstáculos, acesso ao refeitório e capacidade por pessoa continuam ativos. As reservas lógicas separam postos, pontos de espera e vínculos exclusivos. Nenhum atendimento é iniciado pelo jogo.
- A projeção de fila ordena por chegada sem duplicar IDs. O espaçamento visual provisório de meio tile é configurável. Sem fila ativa, caixa ou venda.
- Node passou em corredores de um tile com 2, 4, 8 e 12 personagens. Chromium e Playwright passaram nas sete telas do AGENTS.md. Oito clientes no mesmo expositor, reservas distintas, rejeição de vínculo duplicado no gancho, construção durante cruzamento, escada simultânea com 5 e 6 personagens, lotação, refeitório, rotinas, saída pela entrada, visibilidade e câmera. Operadora simulada. Scripts externos, Android físico pendente.
- O histórico abaixo inclui verificações de exclusividade física substituídas por esta decisão.

## Complemento local — passagem livre e lotação do superior

- Substitui o recuo anterior. Durante o trânsito não há reserva de tiles. O desembarque verifica obstáculos, próximo passo e ocupantes. Se a saída continuar bloqueada, há retorno pela escada quando a origem está livre.
- Capacidade calculada a partir das chegadas pela área comum alcançável (103 tiles na planta inicial). Construir, editar e remover recalculam o limite. Contam clientes e vendedores presentes, mais vagas para subidas em curso. Refeitório exclusivo de vendedores. Operadora representada em teste por `funcao: 'operadora_caixa'`, sem implementar caixa.
- Sete telas do AGENTS.md passaram em Chromium com Playwright. Testados cruzamento na mesma coluna, 5 e 6 personagens, reservas fora da escada, patamar temporariamente ocupado, construção, transferência, remoção, setores, entrada e saída, câmera, visibilidade e acesso ao refeitório. Obras reduziram a capacidade de 2 para 1 com dois presentes sem expulsão. Node passou em 16 cenários de tráfego e retorno com saída bloqueada.
- Limites: se ambos os extremos estiverem indisponíveis é preciso liberar um acesso. Sem tile físico válido, a realocação depende de liberar espaço e revalidar. Testes externos ao repositório. Validação em Android físico pendente.

## Escada e câmera — revisão local sobre cd483cb

- A geometria provisória gira 180° no eixo vertical, com 6 degraus e largura de 2,7 tiles. Planta e acessos inalterados. A máscara da parede impede usar x=0 nos acessos. O fluxo real utiliza x=1 e x=2.
- Recuo para ceder passagem e espera durante o trânsito. A* e reservas por andar mantidos. Térreo completo a partir de 1,22×, transição desde 1,04× e resistência proporcional à pinça.
- Playwright Chromium nas sete telas do AGENTS.md, sem falha nos cenários testados. Subida até sofá construído, funcionário no posto e descida, cliente da entrada até o setor e de volta à entrada, destino bloqueado, reservas, filas mistas com 5 e 6 ocupantes, construção, edição, transferência, remoção, visibilidade, câmera e pinça simulada via CDP. Lógica acelerada com os ganchos da página.
- Node passou em 16 cenários de fluxo em grade isolada e 120 gestos de zoom simulados. Scripts externos ao repositório. Pendente validação física no Android e aprovação. Não há garantia para acessos totalmente obstruídos. As seções seguintes são históricas.

## Visibilidade — revisão local sobre handoff/codex-migracao (050dbfa)

- O mesmo limiar de foco controla o piso ativo e a visibilidade dos dois grupos. Móveis e subgrupos de personagens seguem o andar. Cancelar edição restaura também a escala local.
- Chromium com Playwright Python, relógio controlado e ganchos da página. Os dois cenários de visibilidade descritos pelo `cl_ui` passaram nas sete telas (14/14, sem erros de página) em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Verificados os quadros da transição, a hierarquia e a transformação do sofá, e os grupos de clientes e funcionários.
- Regressão direcionada passou nas sete telas. Construção, sobreposição, giro, cancelamento, transferência, remoção, registro, máscara de navegação, câmera, atribuição de posto e temporizador da última tentativa. Personagens posicionados no superior pelo teste, sem validar o trajeto.
- Os scripts originais de /tmp não vieram com a branch. As verificações foram recriadas, sem executar a suíte histórica completa ou validar gestos em aparelho físico. Permanecem pendentes a validação do responsável, a escada lotada e os testes de navegação da escada. Sem publicação.
- Os resultados abaixo são o histórico anterior à revisão.

## Versão e branch
- Branch: `main`. Último commit: `f87617c` (feat: rotinas de trabalho dos funcionários M5.0). `origin/main` = `f87617c`.
- Artifact publicado (cópia): versão `1797069903-eb39` (M5.1 ajustes). **Não reflete** o trabalho de escada e visibilidade, que está só na working tree.

## Alterações não sincronizadas (não commitadas, não aprovadas)
Modificados: `amostra2/3d.html`, `amostra2/dados/movimento-loja.js`, `amostra2/js3d/construcao.js`, `amostra2/js3d/funcionarios-3d.js`, `amostra2/js3d/funcionarios-loja.js`, `amostra2/js3d/movimento-loja.js`, `amostra2/js3d/recrutamento-ui.js`, `amostra2/js3d/rotinas-funcionarios.js`.
Novos: `amostra2/dados/clientes.js`, `amostra2/js3d/clientes-3d.js`, `amostra2/js3d/clientes-loja.js`, `amostra2/js3d/rotina-clientes.js`, `amostra2/js3d/tiles-andar.js`.
Documentação de handoff (novos): `AGENTS.md`, `CLAUDE.md`, `HANDOFF.md`, `STATUS.md`.

## Estado das funcionalidades

### Aprovado
- M4.x e M5.0 (commitados até `f87617c`).
- M5.1 clientes: circulação e sistema de paciência aprovados pelo responsável ("ficaram muito bons e estão APROVADOS"). Inclui: multi-cliente por expositor, anel de paciência (verde ≥ 60%, amarelo 59–30%, vermelho 29–10%, vermelho piscando 9–0%), estado "última tentativa" com "?" tremendo, desistência, entrada livre com loja cheia.
- **Pendente de commit:** aguarda autorização explícita (arquivos acima).

### Aguardando aprovação (em desenvolvimento, não aprovado)
- **Visibilidade dos objetos ao trocar de pavimento** (móveis construídos anexados ao grupo do andar; ocultação por grupo). **Falha nos testes de navegador** (ver abaixo).
- **Navegação entre pavimentos pela escada** (movimento A* com ligação pé ↔ chegada; trânsito de `escadaSegundos` = 3 s TESTE; clientes podem visitar expositor superior; funcionários podem assumir postos no superior). Testes lógicos Node passaram; **testes de navegador ainda não executados para esta etapa.**
- Limitação conhecida: escada lotada (3 tiles de pé + 2 de chegada ocupados por 5 personagens querendo atravessar) trava; não há mecanismo de cessão de passagem.

### Pendentes (não implementados)
- Atendimento, vendas, caixa, economia (fora de escopo atual).
- Gancho `sendo_atendido` existe, não é acionado.
- Parâmetro `caminhoAte` em `rotinas-funcionarios.js` ficou sem uso pela página.

## Resultados de testes (reais, desta preparação)
- **Node (lógica):** suíte `cc, mv, fl, eq, contr, recr, ger, rt, cli` — "FALHAS: nenhuma" em todas as suítes que concluíram. Os scripts estão em `/tmp` (fora do repositório). Execução de `esc` (escada) passou no cenário realista; cenário lotado é a limitação acima.
- **Navegador — `cl_ui` (clientes M5.1 + visibilidade):** 175 OK, 12 FALHA. As falhas são sempre as mesmas duas verificações de visibilidade:
  - "superior: móveis, funcionários e clientes do térreo ocultos" — o móvel/objeto do térreo continua visível com o superior em foco.
  - "térreo: móveis do superior ocultos, térreo restaurado" — com o térreo em foco, os grupos do superior continuam com visibilidade incorreta.
  - **Conclusão: a correção de visibilidade NÃO está validada.**
- **Navegador — demais suítes** (`cm_ui`, `rt_ui`, `cam_ui`, `mv_ui`, `fl_ui`, `rec_eq`, `cc_ui`, `sk8`, `ras`, `teste_regressao_rapida`, `teste_etapa5_dbg`): **não concluídas** no momento deste relatório. A regressão nas sete telas não foi finalizada.
- Smoke test do navegador após a mudança da escada: página carrega, ganchos presentes, sem erro no console (executado antes da suíte completa).

## Próxima tarefa
1. Corrigir a visibilidade por andar até `cl_ui` passar nas verificações de superior e térreo (sem alterar a planta aprovada nem o GDD).
2. Escrever e executar os testes de navegador da escada (ambos os sentidos, funcionário no posto superior, cliente pela escada, saída, vários personagens, remoção durante trajeto).
3. Regressão completa nas sete telas: 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768, 820×1180.
4. Atualizar o Artifact para validação em celular.
5. Aguardar autorização antes de commit/push.

## Problemas de documentação conhecidos
- O texto de handoff menciona o repositório como "Vulquinho/Lojas1000"; o remoto real é `Vulguinho/lojas1000` (usado aqui).
- `memoria/*.md` cita `/mnt/project-files/` (caminho do Claude).
- Scripts de teste estão em `/tmp`, fora do repositório: não são reproduzíveis a partir do repo.

## Aprovações pendentes do responsável
- Commit/push da M5.1 (clientes) e dos ajustes — aguardando.
- Validação da visibilidade e da escada — aguardando testes e Artifact.

## Transferência para o Codex (14/12/2026)
- Branch de transferência: `handoff/codex-migracao`, criada a partir de `f87617c` com todas as alterações locais acima.
- Funcionando (validado em Node): movimento A* por andar, ligação pela escada na lógica, rotinas de funcionários, clientes com circulação e paciência.
- Incompleto: visibilidade por andar (falha no `cl_ui`: 12 verificações); testes de navegador da escada não escritos; regressão nas sete telas não concluída.
- Não mesclar na `main` antes da validação.
