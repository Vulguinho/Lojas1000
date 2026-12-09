# Lojas 1000 — Relatório de estado do projeto (08/12/2026)

> Cópia fiel das 6 mensagens do relatório publicadas na conversa "relatório de estado" do projeto no Claude em 08/12/2026. O texto de cada parte não foi alterado; só foram adicionados os separadores entre as partes.

O relatório vai sair em 6 partes, porque ficou extenso. Esta é a **Parte 1 de 6 (Seções 1 e 2)**. Peça a próxima quando quiser.

---

# Lojas 1000 — Relatório de estado do projeto (08/12/2026)

**Parte 1 de 6: Identificação e Documentação**

Legenda usada em todo o relatório:
- **[GDD]**: aprovado no GDD (decisão D-xxx na seção 17).
- **[AMOSTRA]** ou **[PROTÓTIPO]**: implementado no código.
- **[TESTADO]**: testado na prática.
- **[PENDENTE]**: não decidido.
- **[PROPOSTA 💡]**: sugestão do Claude, ainda não decidida.
- **[ESTUDO ⚠]**: estudo visual não registrado no GDD.

Fontes consultadas: GDD_v1.1.md, GDD_v1.0.md (só para divergências), UPGRADE-NOTES.md, name-full.md, planos/plano-amostra-2.md, a lista de arquivos e de artifacts do projeto e as notas de memória do projeto.

## 1. Identificação do projeto

### 1.1 Conceito, gênero, visão e objetivos [GDD]
- **Nome oficial:** Lojas 1000, que também se lê "Lojas mil" (D-001, D-008, D-136). O "1000" é decorativo e representa sucesso (D-137).
- **Conceito:** simulador de gestão de uma loja de departamentos física brasileira, com gerenciamento espacial e estratégico. A inspiração é Manor Lords: em vez de uma vila, o jogador desenvolve uma loja (D-034). O jogador é o proprietário, não um funcionário (D-012).
- **Pontos da inspiração em Manor Lords (D-138):** criação de ambientes, evolução dos ambientes, uma economia que pode quebrar e encerrar o jogo, e reputação que atrai clientes. As regras e os valores disso estão em aberto.
- **Pitch:** "Simulador de loja varejista com foco em progressão visual" (D-140).
- **Público:** quem gosta de The Sims e de jogos de gerenciamento (D-141).
- **Sem narrativa nem lore** (D-139). O Sr. Lima é o gerente fixo e faz a orientação e o tutorial com balões (D-088, D-091, D-092).
- **Diretrizes centrais:**
  - A loja é o centro da experiência (D-035).
  - O espaço é estratégia, não decoração (D-036, D-043).
  - A construção é híbrida (D-045 a D-047). Desde a D-243, o jogador posiciona o layout e os funcionários só reabastecem.
  - A evolução visual é a principal recompensa (D-058, D-059). Pela D-168, além dos setores só o estoque evolui.
  - Visual em pixel art 2.5D (D-094). Isso substituiu o 3D estilizado da D-010.
- **Experiência:**
  - Progressão longa, sem punição por ausência e sem login diário (D-029).
  - Começar com dificuldade e, depois de horas, apreciar a automação (D-142).
  - Satisfação ao olhar a loja (D-068).
  - Modo único (D-148). Jogo contínuo, sem objetivo final (D-425).
- **Prioridade:** gestão e evolução de uma única loja (D-033). As mecânicas vêm antes do refinamento gráfico (D-102).
- **Fora do escopo:**
  - Filiais e expansão física ficam para o longo prazo (D-032, D-134).
  - Rankings entre jogadores foram descartados (D-430).

### 1.2 Plataformas e tecnologias [GDD]
- **Protótipo:** HTML, CSS e JavaScript no navegador de celular e tablet, sem instalação (D-101). Foi feito como Artifacts no claude.ai.
- **Desenvolvimento:** por enquanto, só pelo celular e pelo tablet, sem engine (D-149, D-435).
- **Futuro:** Unity (C#) como intenção (D-436). ⚠ Isso conflita com a D-435 (contradição 12 do GDD). A opinião do Claude sobre isso é a 💡 P-53, não aprovada.
- **Plataformas:** Android e iOS (D-150). PC virá depois (D-438). O aparelho de referência é o "A56", lido como Samsung Galaxy A56 (a confirmar; D-437).
- **Formato:** tela vertical, em retrato (D-153). Idiomas: inglês e português (D-154).
- **Ferramentas:**
  - Ferramentas gratuitas (D-002, D-151).
  - Aseprite para a arte e FL Studio para o som (D-439). ⚠ O Aseprite é programa de computador (contradição 12).
  - O próprio Ítalo fará as artes mais adiante (D-151).
- **Conectividade:** jogabilidade offline, com conexão para atualizações, anúncios e login (D-147, D-307). O login serve para salvar na nuvem (D-440). Se o login é obrigatório: a confirmar.
- **Monetização:** um único app gratuito com anúncios, mais uma compra interna de R$ 9,99 que remove os anúncios (D-306, D-339). Sem a compra, o jogo precisa de internet (D-340). A leitura "sem internet e sem compra, o jogo não abre" está a confirmar. Venda na Play Store e na App Store (D-152, D-213).
- **Salvamento:** automático a cada dia (D-428). Se fechar no meio do dia perde o dia em andamento: a confirmar.

### 1.3 Estado geral do desenvolvimento
- **Fase:** prototipagem (D-101). A 1ª etapa é "ter o jogo rodando" (D-432). As demais etapas estão só na 💡 P-48, não aprovada.
- **Sem MVP público:** o jogo só sai quando estiver 100% (D-431).
- **Critério para sair do protótipo (D-434):** ter todos os funcionários e produtos desejados e, no mínimo, 10 horas de jogo divertido.
- **Equipe:** o Ítalo e o Claude (D-433). A divisão "o Ítalo decide, o Claude auxilia" está a confirmar.
- **Código existente:**
  - **Protótipo original** ("Lojas 1000 — Protótipo", artifact 580fe815): somente leitura. Pelo GDD e pela memória, ainda **não** foi ajustado à v1.0 nem à v1.1. Ele não aparece na lista de artifacts deste projeto novo, e o slug completo não foi localizado.
  - **Amostra jogável 1** (07/12/2026): cópia enxuta do protótipo, com regras antigas (andar único 28×24, R$ 10.000) e escolhas provisórias. Detalhes na Parte 4.
  - **Amostra jogável 2:** só existe o plano. Nada foi implementado.
- **Momento atual:**
  - Revisão de propostas concluída. Foram aprovadas a P-32, a P-3 com a P-4, a P-5 e a P-23 com a P-24 (D-442 a D-448).
  - A D-449 tratou do estoque × escada.
  - Seguem os estudos visuais do layout de dois pavimentos e da HUD, nenhum registrado no GDD.

## 2. Documentação

### 2.1 Versão mais recente do GDD
- **GDD v1.1:** `/mnt/project-files/gdd/GDD_v1.1.md`, atualizado em 08/12/2026, com 2.684 linhas e cerca de 547 KB.
  - Abre com as "Notas da versão 1.1": resumo, decisões descartadas, status das propostas, 15 contradições e as leituras "a confirmar".
  - A **fonte de verdade é a seção 17** (Registro de decisões).
  - A seção 16 reúne as questões em aberto, com 59 linhas.
  - As propostas P-1 a P-55 ficam no fim da seção 6. A P-17 fica na seção 7.
- **Último ID registrado: D-449.**

### 2.2 Outros documentos considerados atuais
- `planos/plano-amostra-2.md` (08/12/2026): plano da Amostra 2. A memória registra que o Ítalo aprovou o plano, mas quer responder às 5 pendências antes de programar, sem valores de teste. **Divergência:** o plano lista "como a venda é decidida", "ritmo de chegada", "tempo no caixa" e "custo das exposições" como pendências. Depois dele vieram a D-442 (duelo), a D-443 e a D-444 (clientes por dia), a D-446 e a D-447 (caixa) e a D-448 (custo). O arquivo do plano não foi atualizado com isso. Ao que consta, a pendência 4 (layout de dois andares) segue aberta.
- `amostra/index.html`: fonte da Amostra jogável 1 (artifact 6f31b41a-6884-4e2a-8436-7d686e347337).
- `gdd/logos/`: logos de paródia das marcas (lv, mimdia, pamponic, samzurb e marcas_painel), ligados à D-411.
- **Estudos visuais** (todos ⚠, nenhum registrado no GDD):
  - `planos/estudo-andares/comparativo_v1.html`: "Comparativo visual dos dois pavimentos" (artifact 9b528dae…).
  - `planos/estudo-andares/index.html`, com as versões anteriores index_v1 a index_v4: "Separação variável com escada constante (posição C, régua L2)". O artifact "Linha tracejada com setas e guias nos cantos (escolha em avaliação)" (7c86a280…) foi atualizado no mesmo horário que esse arquivo (08/12, 11:30). A correspondência exata entre eles não foi confirmada.
  - `planos/estudo-hud-lateral/index.html`: "Estudo de HUD lateral e construção" (artifact 6930bb60…). O Ítalo não gostou da HUD lateral.
  - `planos/estudo-hud-inferior/index.html`: "Estudo de HUD inferior, pinça e pavimento automático" (artifact 65b37b69…). É o estudo mais recente, de 08/12 às 22:40 UTC.
- `UPGRADE-NOTES.md` e `name-full.md`: notas da migração do projeto antigo, em 07/12/2026, e o nome completo do projeto. A memória do projeto antigo não existia.

### 2.3 Documentos desatualizados ou substituídos
- **GDD v1.0** (`GDD_v1.0.md`): substituído pela v1.1 e mantido intacto, sem novas edições, por regra. O cabeçalho diz "versão 1.0, 06/12/2026". Mesmo assim, o arquivo já traz o Registro até a **D-441**. O que só existe na v1.1 são as Notas da versão, a seção 16 reorganizada e as decisões **D-442 a D-449**.
- **Artifact "Propostas de atualização do Registro de Decisões do GDD"** (3cc8b667…, 07/12): histórico. A memória o descreve como "doc de propostas (histórico)".
- **Estudos `index_v1` a `index_v4`:** versões anteriores do estudo de andares, substituídas por `index.html`.
- **Estudo de HUD lateral:** rejeitado pelo Ítalo em favor do de HUD inferior. Segue como arquivo.
- **Protótipo original e Amostra 1:** continuam válidos como base de código, mas suas regras estão desatualizadas em relação à v1.1.
- **Divergência interna na v1.1:** a tabela de status das propostas, nas Notas da versão, lista as aprovadas (P-3, P-4, P-5, P-23, P-24, P-30, P-32) e, na mesma tabela, diz "aguardando: P-1 a P-29, P-31 a P-55". Essa faixa inclui propostas já aprovadas. Vale a linha "✅ Aprovadas" e o Registro, mas o texto não foi corrigido.

### 2.4 Decisões registradas mais recentemente (todas de 08/12/2026)
- **D-441:** conciliação reputação × negociação.
  - A faixa "bravo" passa a ser de 0 a 24%.
  - A linha de sucesso é 55% para todos.
  - As 4 etapas movem a barra.
  - Sai o balão "chorando" e entra o "insatisfeito".
- **D-442:** duelo de status, com aprovação parcial da P-32.
  - O cliente tem 4 status ocultos. As faixas são: simples 1–3, comum 2–5, premium 4–7 e VIP 5–8.
  - Há 4 duelos: Exigência × Negociação, Indecisão × Fechamento, Desconfiança × Objeções e Mau humor × Humor.
  - A chance de o vendedor vencer é 50% + 8% × (status do vendedor − status do cliente), entre 5% e 95%.
  - A barra começa em 42% no cliente simples e em 30% nos demais. Vitória soma 10 pontos e derrota tira 3. A venda ocorre acima de 55%.
  - Os efeitos extras de cada atributo estão pendentes.
- **D-443:** clientes por dia, com P-3 e P-4 aprovadas.
  - Fórmula: (12 + 4 × corações) × (1 + bônus) × estágio × dado.
  - O teto de 55% vale só para o bônus, ou 70% em dia de evento.
  - O dado 1d6 vai de ×0,7 a ×1,3. Em dia de evento, valem 2 dados.
- **D-444:** lotação de 15 clientes, fila externa de até 10 e fim às 4:30. Os valores são provisórios.
- **D-445:** os bônus de variedade e nível deixam de ter peso sorteado. É uma revisão parcial da D-296.
- **D-446:** tempo no caixa = (3 s + 2 s por unidade) × tipo do cliente × agilidade da operadora. A P-5 foi aprovada.
- **D-447:** só quem comprou passa no caixa. A fila é única.
- **D-448:** custo das exposições pela opção A, com valores provisórios de teste.
  - TV: 1×2 = R$ 1.000, 1×4 = R$ 1.500 e 1×6 = R$ 1.900.
  - Geladeira: 1×2 = R$ 1.100, 1×4 = R$ 1.700 e 1×6 = R$ 2.200.
- **D-449:** a escada chega perto do estoque, no canto superior esquerdo do andar de cima. A distância de 4 tiles até a porta é contada em passos, em 4 direções. A posição exata em colunas e linhas está pendente.

*Fim da Parte 1. A Parte 2 cobre a Seção 3 (Mecânicas), de construção até caixas e filas.*

---

<!-- próxima parte -->

Aqui está a **Parte 2 de 6**. Em seguida mando as Partes 3 a 6, uma por mensagem.

---

# Lojas 1000 — Relatório de estado do projeto (08/12/2026)

**Parte 2 de 6: Seção 3, Mecânicas e sistemas (A)**

Legenda: **[GDD]** = aprovado no GDD · **[PENDENTE]** = não decidido · **[PROPOSTA 💡]** = sugestão não decidida · **[ESTUDO ⚠]** = estudo visual não registrado. O que já está implementado aparece na Parte 4.

## 3. Mecânicas e sistemas

### 3.1 Construção e organização da loja

**Definido [GDD]**
- A construção é por grade, com objetos de tamanhos diferentes (D-011, D-123). A loja começa vazia e o jogador a constrói (D-111).
- O jogador posiciona o layout como quiser. A única coisa automática é o reabastecimento feito pelos funcionários (D-243). Isso substituiu a montagem do setor pelos vendedores (D-124).
- **Setores:**
  - São construídos de uma vez, pela aba Setores, escolhendo categoria e tamanho, nunca tile por tile (D-112).
  - Tamanhos: 1×2, 1×4 e 1×6 (D-113). Valem só para TV, refrigerador e portáteis (D-174).
  - Cada exposição tem um único tipo de produto (D-116).
- **Posicionar e mover:**
  - Rotação em 90° (D-118).
  - Prévia transparente e bloqueio de construção inválida ou sobreposta (D-119, D-192).
  - Segurar 3 s abre o modo de reposicionar ou girar, sem remover (D-192, D-193, D-245).
  - Móveis e expositores podem ser girados e reposicionados (D-194).
- **Validação:** tile vermelho em tempo real (D-258). O tile vermelho também impede tapar o único acesso de outro setor (D-357).
- **Acesso ao produto:** o cliente e o vendedor precisam estar a 1 tile de lado, sem diagonal (D-191, D-242). Se não houver acesso, ninguém coloca o produto ali e a falha fica visível (D-241).
- **Evolução:**
  - Muda o visual, não a área nem a capacidade (D-053, D-054, D-057).
  - O setor não muda de categoria (D-245), não regride (D-196) e não diminui de tamanho (D-260).
  - Ao evoluir, os produtos antigos saem com promoção de 20%, mais 10% por dia, com a faixa "-20%" (D-216, D-256). O visual troca só quando eles acabam, com fumacinhas e um funcionário indo até o setor (D-343).
- **Remoção:** liquidação progressiva. O desconto começa em 20% e sobe 10% por dia, até vender tudo (D-240, que substitui os 10% da D-190). O espaço só é liberado quando os produtos acabam (D-355).
- **Interface de construção:**
  - Telas que se substituem, com Voltar e sem nomes escritos no mapa (D-130).
  - Painel do Construir vertical, com 1/3 da largura e sem rolagem (D-321, D-351).
  - Botões ocupam no máximo 1/4 da tela (D-236).
  - Móveis aparecem bloqueados, com cadeado (D-228).
- **Personalização visual livre** como direção (D-413).

**Pendente**
- Custos de 1×4 e 1×6 para os outros produtos (D-122).
- Se a regra de 1/4 da tela (D-236) vale para o painel de 1/3 (D-321, D-351): a confirmar.
- Conteúdo das abas Funcionários, Marcas e Eventos (D-321): a confirmar.
- Regra consolidada de construção e circulação: só existe como 💡 P-43.
- **Divergência:** o GDD registra o painel lateral de 1/3 da largura (D-351). Depois disso, o Ítalo rejeitou a HUD lateral num estudo e pediu uma HUD inferior. Esse pedido **não está registrado no GDD** (detalhes na Parte 6).

### 3.2 Pavimentos, dimensões e layout

**Definido [GDD]**
- **Dois andares** (D-317, D-348):
  - **Térreo:** 15 de largura × 24 de profundidade.
  - **Andar de cima:** 14×14, também construível. Lá ficam os caixas e o estoque.
- **Escada:**
  - Layout fixo e não construível (D-356).
  - 9 degraus com 3 tiles de largura (D-348).
  - Fica à esquerda do térreo (D-353).
- **Pilar:** só 1, no centro (D-348). Ele substituiu os 4 pilares da D-131 e os 2 da D-238, D-239 e D-249. Fica transparente ao aproximar o zoom (D-183, D-238).
- **Entrada:** tapete vermelho fixo (D-363), com no mínimo 3 tiles e área de 3 × 2 livre (D-246, D-262).
- **Caixa:** balcão 1×5 com as operadoras atrás, cintas e pedestais (D-360). Ele substituiu a área 3×3 da D-263. O entorno precisa de pelo menos 3 tiles livres (D-261).
- **Estoque:** só uma porta na parede escrita "Estoque", sem interior visível (D-317, D-318, D-399). Fica ao lado do caixa, com o balcão 1 tile para trás em relação à porta (D-348).
- **Estoque × escada (D-449):**
  - A escada chega no canto superior esquerdo do andar de cima, perto do estoque.
  - A porta fica a 4 tiles, contados em passos pelo caminho mais curto, em 4 direções, a partir do tile de chegada mais próximo.
- **Infraestrutura:** pilar, área de eventos, estoque, escada e refeitório (D-424).
- **Limites de zoom:** de perto, ver uma negociação. De longe, a loja inteira ou pelo menos 2/3 dela (D-183).
- **Substituído:** grade de 24×28 (D-188, D-238), estoque 12×12 (D-248), área de eventos 7×3 (D-250, D-326) e caixas no térreo.

**Pendente**
- Posição exata da escada e da porta do estoque, em colunas e linhas (D-449). Posição da entrada (D-348).
- Centralização do pilar 2×2 numa largura ímpar (D-348).
- ⚠ **Contradição 1:** "balcão de ponta a ponta" (D-348) × balcão 1×5 (D-360). A leitura "1×5 substitui" está a confirmar.
- Relação do balcão com os 3 tiles livres da D-261. Formato da fila do balcão.
- ⚠ **Contradição 10:** área de eventos como infraestrutura (D-424) × área removida e só visual (D-348, D-410). Onde ficam os eventos e os banners: a confirmar.
- Evolução do estoque (D-062, D-168 × D-317): a confirmar.
- Posição do refeitório e relação com a regra de que a loja não se expande (D-134): a confirmar.
- **Como mostrar os dois andares na tela:** não decidido. Há só estudos, todos ⚠ e não registrados (Parte 6).

### 3.3 Setores, exposições, móveis e estoque

**Definido [GDD]**
- **Menu atual:** Eletrodomésticos, Eletroeletrônicos e Portáteis. Móveis ficam visíveis, mas bloqueados (D-114, D-228). Não existem "setores principais" (D-386).
- **TV:**
  - A exposição é definida pelo nível e ocupa sempre 1×2 (D-173, D-175):
    - Simples: prateleira de 3 andares com 6 TVs.
    - Comum: 4 TVs.
    - Premium: 1 TV sobre mesinha.
  - Por setor (D-314): 1×4 tem 2 exposições e 1×6 tem 3. São 12 e 18 TVs simples, 8 e 12 comuns, 2 e 3 premium.
  - As prateleiras são só visuais e não exigem parede (D-224, D-244).
- **Geladeira:** ocupa 2 tiles. O 1×2 simples mostra 2 geladeiras e, evoluído, mostra 1 (D-225, D-315).
- **Portáteis:**
  - Têm prateleira própria (D-120), só em 1×2 (D-356).
  - Os produtos ficam embaixo, no centro e no topo (D-358).
  - O que aparece na prateleira é estético (D-259).
  - São repostos só quando zeram (D-259, D-359).
- **Sofás, camas e máquina de lavar:** peças únicas, posicionadas manualmente (D-174, D-316). A máquina de lavar ocupa 2×2 e não tem setor (D-356). A referência visual é o Habbo Hotel (D-316, D-346).
- **Preços:**
  - D-253, nível simples: TV com custo de 700 e venda de 900. Geladeira com custo de 1.200 e venda de 1.800.
  - **D-448 (provisório de teste):**
    - TV: 1×2 = R$ 1.000, 1×4 = R$ 1.500 e 1×6 = R$ 1.900. O módulo é uma prateleira de R$ 300.
    - Geladeira: 1×2 = R$ 1.100, 1×4 = R$ 1.700 e 1×6 = R$ 2.200. O módulo custa R$ 400.
  - D-189 traz a tabela de evolução de TV e refrigerador. Parte dela foi alterada pela D-448.
- **Estoque:**
  - Cada produto do geral completa até 10 unidades, sem escolha de quantidade (D-396).
  - A compra só acontece no fechamento do mês, nunca pela HUD (D-232). O estoque restante passa para o mês seguinte (D-014).
  - No 1º mês, que é tutorial, cada construção ou evolução dá 5 unidades, e há uma compra no fim do 3º dia (D-354).
  - Começa com 0 produtos (D-327).
  - Setor que esvazia no meio do mês fica vazio até o fechamento (D-397).
- **Reposição:**
  - Prioridade: clientes, depois exposições zeradas, depois exposições abaixo de 30% (D-281, D-328).
  - TV e geladeira não podem ficar sem exposição (D-359).
  - Quem expõe fica 25% mais lento, ou 12,5% com humor 10 (D-281).
  - Tudo sai embalado e é desembalado na exposição. Os premium vão de carrinho (D-398).
- **Setor evoluído com reputação abaixo do patamar:** fica inoperante, sem reposição, e não é demolido (D-218, D-311, D-320). Volta quando a reputação volta (D-350).
- **Setores agregam reputação** (D-404). Os valores só existem como 💡 P-31.

**Pendente**
- ⚠ **Contradição 2:** prateleira de portáteis com "3 andares" (D-356) × 2 prateleiras (D-358). A leitura "3 posições" está a confirmar.
- ⚠ **Contradição 3:** móveis liberados por título da trilha (D-394) × por contrato com marca (D-322, D-323).
- D-189 tem pontos em aberto: evolução premium do refrigerador sem tamanho e margem da TV premium menor que a da comum. Se "reposição" significa preço de compra (D-232 × D-189): a confirmar.
- Valores dos níveis comum e premium dos produtos: 💡 P-8 e proposta da seção 9, não aprovadas.
- Produtos além de TV e geladeira: não definidos (D-171 foi adiada).
- Portáteis repostos só ao zerar × regra geral dos 30% (D-328 × D-259 e D-355): a leitura está a confirmar.

### 3.4 Funcionários, cartas, atributos e contratação

**Definido [GDD]**
- **Quem é carta:** só vendedores e operadoras de caixa (D-385). O Sr. Lima é fixo: negro, de cabelo curto, personalidade neutra e às vezes bravo, e ensina conforme o jogo avança (D-088, D-091, D-389).
- **Assistente de gerente:**
  - Vem só por promoção. Os auxiliares ficam para o futuro (D-300).
  - Só existe 1 por enquanto (D-209). Recebe R$ 4.000 por mês (D-335).
  - Ao entrar numa negociação, dá +1 em todos os status do vendedor e +10% de chance (D-298).
- **Cartas de vendedor** (D-185, D-270, D-373, D-374):
  - Estilo Super Trunfo.
  - 4 status de 0 a 10: negociação, fechamento, objeções e humor.
  - Fechamento dá +2% de velocidade por ponto (D-270).
  - Objeções reduzem os erros e dão a segunda chance (D-269, D-373). A segunda chance acontece só uma vez por cliente (D-367).
  - Humor evita a falha crítica e dá bônus de reputação (D-374).
  - Com negociação acima de 6, o vendedor pode dar desconto de até 10% (D-375).
- **Raridade (D-282):**
  - Faixas de status: simples 1–3, comum 2–5 e épica com mínimo de 5.
  - Salário base: simples R$ 800, comum R$ 1.200 e épica R$ 2.200.
  - Cada status no máximo da faixa multiplica o salário por 1,6.
  - Chance de cada raridade (D-381): simples 88%, comum 10% e épica 2%. A partir do 3º mês, 79%, 14% e 7%. Cada coração soma +2% à épica.
- **Especialidade:** geral ou portátil, sem bônus (D-387). Quem atende fora dela recebe −20% nos status, arredondado para baixo (D-237, D-247).
- **Operadora:** tem um único status, agilidade de 1 a 5 (D-275).
- **Início:**
  - 3 vendedores grátis, com status 2-1-1-1 e salário de R$ 300 por mês (D-251, D-382).
  - Depois, 1 operadora grátis com R$ 300 e bônus bem baixo (D-352, D-383, D-385).
  - Há 3 postos de caixa (D-325).
  - As contratações seguintes são pagas (D-352).
- **Contratação:** as cartas mudam todo mês e aparecem no fechamento mensal (D-144, D-209).
- **Limite de vendedores:** 5, podendo chegar a 10 pela trilha de títulos (D-394).
- **Fechamento, vendedor em destaque:** o jogador escolhe entre promover a assistente, dar aumento, não fazer nada ou demitir. Não fazer nada tira 1 de humor (D-298, D-334). O aumento é de 20%, 30% ou 45% no salário, com buff em status (D-299, D-301).
- **Treinamento:** termina com 10 vendas acima de 80% de satisfação (D-335). O custo depende da raridade (D-392).
- **Demissão:** manual ou automática após 3 metas individuais fracassadas, com aviso do Sr. Lima (D-384). O vendedor também sai com humor 0, e há um evento raro em que o concorrente o contrata (D-393).
- **Ranking entre vendedores** (D-429). Cartas não se coletam nem se trocam fora do jogo (D-395).
- Uniformes e paleta: D-182.

**Pendente**
- Agilidade da operadora inicial: a leitura "1" está a confirmar.
- Se as 3 metas da D-384 são seguidas ou no total. Definição das metas individuais: 💡 P-15.
- ⚠ **Contradição 14:** treinamento de 10 vendas para todos (D-335) × duração por raridade (💡 P-18).
- ⚠ **Contradição 15:** buff da loja inteira (D-209) × ajuda só na negociação do assistente (D-297, D-298).
- Efeitos extras de cada atributo ao vencer um duelo (D-442): pendente.
- Se "raro" e "épico" são a mesma raridade (D-282): a confirmar.
- O que torna um vendedor "disponível para evoluir" (D-298, D-334): a confirmar.

*Fim da Parte 2. A Parte 3 cobre clientes, caixas, estamina, economia e eventos.*

---

<!-- próxima parte -->

Aqui está a **Parte 3 de 6**.

---

# Lojas 1000 — Relatório de estado do projeto (08/12/2026)

**Parte 3 de 6: Seção 3, Mecânicas e sistemas (B)**

Legenda: **[GDD]** = aprovado no GDD · **[PENDENTE]** · **[PROPOSTA 💡]** = não é decisão.

### 3.5 Clientes, atendimento, negociação e vendas

**Definido [GDD]**
- **Etapas da visita:** o cliente entra, procura o produto, é atendido, passa no caixa e sai (D-275). O vendedor vai até o cliente (D-128). O cliente já sabe o que procura (D-405) e chega com a quantidade que quer comprar (D-278).
- **Tipos de cliente:** simples, comum, premium e VIP (D-442, que resolveu a contradição 4).
  - O simples é o padrão. Os outros tipos são chances de aparecer, conforme reputação, variedade, nível e progresso (D-267, D-268).
  - Perfil de cada tipo: D-200 e D-266.
- **VIP:**
  - Compra mais de 3 itens; o premium compra mais de 2 (D-365).
  - Vai de produto em produto. Se falhar nos seguintes, não compra nada (D-365).
  - Ignora promoções (D-366).
  - Aparece no máximo 1 por dia, com 20% de chance se o dado der 6 (D-409; a leitura "só o 6" está a confirmar).
- **Dinheiro do cliente (D-277):** simples R$ 700–2.000, comum R$ 1.200–2.800, premium R$ 2.200–4.000, VIP R$ 4.000–12.000. Se o produto custa mais do que ele tem, a chance cai muito, mas o vendedor pode vender outro produto que caiba.
- **Paciência para ser atendido (D-280):** simples 10 s, VIP 20 s. No caixa, a paciência é 1,5x esse tempo.
- **Duelo de status (D-405, D-442, P-32 aprovada em parte):**
  - O cliente tem 4 status ocultos. Faixas: simples 1–3, comum 2–5, premium 4–7 e VIP 5–8.
  - São 4 duelos: Exigência × Negociação, Indecisão × Fechamento, Desconfiança × Objeções e Mau humor × Humor.
  - Chance de o vendedor vencer = 50% + 8% × (diferença de status), entre 5% e 95%.
- **Barra de negociação (D-376, D-441, D-442):**
  - Convive com as 4 etapas.
  - Começa em 42% no simples e em 30% nos demais.
  - Vitória soma 10 pontos e derrota tira 3.
  - A venda ocorre acima de 55%, para todos os tipos. A meta de 70% da D-276 saiu.
- **Balões:**
  - Um balão por etapa (D-390). Exceções: acerto crítico e sucesso imediato.
  - O humor do vendedor define o tom do balão (D-390).
  - Na falha, aparecem ícones de briga (D-257).
- **Reputação por resultado (D-403, P-30 aprovada):**
  - Gargalhada +0,9, feliz +0,8, satisfeito +0,7, neutro 0.
  - Insatisfeito −0,3, triste −0,6, bravo −0,8 (faixa de 0 a 24%).
  - Sem atendimento −0,96. Desistiu da fila −0,64. Fim do expediente −0,1.
  - VIP vale 1,5x nos ganhos. O balão "chorando" saiu (D-441).
- **Segunda chance:** uma única vez por cliente (D-367).
- **Desconto do vendedor:** até 10%, com negociação acima de 6 (D-375).
- **Fim do expediente (D-287, D-290, D-444):**
  - Os clientes entram de 0:30 a 4:30.
  - Quem está na fila ou olhando produtos sai sem penalidade.
  - Quem está em atendimento sai triste (−0,1).
- **Clientes por dia (D-443):** (12 + 4 × corações completos) × (1 + bônus de variedade e nível) × estágio × dado.
  - Variedade: +10% a cada 5 produtos diferentes (D-370).
  - Nível: +15% a cada 3 tipos comuns e +20% por tipo premium.
  - Teto do bônus: 55%, ou 70% em dia de evento.
  - Dado 1d6: de ×0,7 a ×1,3. Com 3 corações ou mais, o 1 vira 2.
  - Em dia de evento, 2 dados, com faixas de ×1,1 a ×1,7.
  - Os bônus não têm peso sorteado (D-445).
  - A chegada segue a curva com pico entre 2:30 e 3:00, com ±20% de variação nos horários (D-205, D-371).
- **Lotação e fila externa (D-444):** mecânica aprovada.
  - A loja comporta 15 clientes ao mesmo tempo.
  - Quem chega com a loja cheia espera numa fila na porta, de até 10 pessoas. Com 10 na fila, quem chega vai embora, sem perder reputação.
  - Às 4:30 essa fila se desfaz, e o relatório mostra quem não entrou.
  - **Os números (15, 10, paciência na porta etc.) são PROVISÓRIOS.**

**Pendente**
- Efeitos extras de cada atributo ao vencer um duelo (D-442). O restante da P-6 e da P-32 continua 💡.
- Valores exatos de paciência do comum e do premium (D-280).
- Se o peso sorteado também sai do termo de reputação (D-445): a confirmar.
- "Tipo" de produto = categoria no nível (D-443): a confirmar.
- Se a falha do VIP anula os produtos já negociados (D-365).
- Chances de acerto crítico e de sucesso imediato (D-390).
- Quem desiste impaciente e a perda de reputação nesse caso (D-279, D-447): a confirmar.
- Chance de cada tipo de cliente por estágio (D-267, D-268): não localizada no GDD.

### 3.6 Caixas e filas

**Definido [GDD]**
- **Posição e equipe:** balcão 1×5 no andar de cima, com as operadoras atrás (D-360). São 3 postos (D-325), e o jogo começa com 1 operadora (D-383).
- **Quem passa no caixa:** só quem comprou. A fila é única, e o próximo vai ao primeiro caixa livre (D-447).
- **Tamanho da fila:** sem limite. O caixa atende 3 por vez (D-362). Isso substitui a fila de 6 da D-361 e a área 3×3 da D-263.
- **Tempo no caixa (D-446, P-5 aprovada):** (3 s + 2 s por unidade) × tipo × agilidade.
  - Tipo: simples ×1,0, comum ×1,1, premium ×1,2, VIP ×1,4.
  - Agilidade: 1 → ×1,2, até 5 → ×0,8.
  - Os decimais são mantidos.
  - A fila não tem penalidade própria nesta decisão.
- **Pagamento:** o dinheiro entra quando o cliente passa pela operadora (D-388).
- **Paciência no caixa:** 1,5x a do atendimento (D-280). Saída por espera no caixa = −0,64 (D-403, D-441).

**Pendente**
- Formato da fila no andar de cima e relação com os 3 tiles livres (D-261, D-360).
- Leitura "quem desiste na fila do caixa não paga" (D-388): a confirmar.
- Valores dependem de teste de balanceamento (D-446).

### 3.7 Estamina e refeitório

**Definido [GDD]**
- Existe um sistema de **estamina** (D-393):
  - O **refeitório**, comprável e expansível, recupera a estamina.
  - O jogador pode impedir o descanso, o que leva à exaustão, e o funcionário pede as contas.
- O refeitório faz parte da infraestrutura (D-424).
- Direção antiga: área de almoço junto com a estamina (D-178).

**Pendente**
- Todos os valores e regras: limiar de descanso, recuperação, custo, tamanho, lugares e posição.
- **Só existe como 💡 P-19, não aprovada.** A P-19 sugere descanso abaixo de 40, recuperação de 10 a cada 10 s e refeitório no 1º andar: base 3×3 com 2 lugares por R$ 3.000, expansões de R$ 2.000 até 6 lugares.
- ⚠ Conflito anotado: "expansível" × "a loja não se expande" (D-134).
- Seção 16, linha 10: "Como funcionará a estamina dos funcionários?" segue em aberto.

### 3.8 Economia, calendário, relatórios e progressão

**Definido [GDD]**
- **Tempo:**
  - O dia dura cerca de 5 min em 1x e 2,5 min em 2x (D-104, D-285).
  - Velocidades: pausa, 1x e 2x (D-103).
  - Relógio contínuo de 0:00 a 5:00. Preparo de 0:00 a 0:30 e fechamento de 4:30 a 5:00 (D-206).
  - O próximo dia só começa com a confirmação do jogador (D-109).
  - Mês de 10 dias (D-211). Ano de 4 meses (D-210).
  - Comprar estoque não avança o calendário (D-106).
- **Relatórios:**
  - Diário, do Sr. Lima: faturamento, despesas, lucro, vendas, clientes atendidos e produtos esgotados (D-108).
  - Fechamento mensal separado (D-110), com contratação, compra de estoque e decisão sobre o vendedor em destaque (D-209, D-232).
  - Apuração do ano: mostra os meses e o faturamento, sem recompensas (D-337).
- **Fim do ano:** os clientes ficam 15% mais exigentes uma única vez, sem acumular, e nada é zerado (D-210, D-302, D-303).
- **Dinheiro:**
  - Moeda única, o real (D-400). Valores arredondados para baixo (D-335).
  - Começa com R$ 15.000 (D-327). Isso substituiu os R$ 10.000 da D-251.
  - Taxa anual de 20% do "valor anual", com mensagem do Sr. Sábados, o dono da loja (D-331, D-341).
  - Carnêzinho: empréstimo descontado por dia, com juro pequeno (D-401).
- **Falência:** reputação zero, dinheiro negativo e estoque zerado. Há um aviso quando qualquer um deles é atingido. Os 3 juntos dão game over (D-305, D-338).
- **Reputação:**
  - É a popularidade (D-402).
  - Vai de 0 a 5 corações em pontos, com frações (D-345, D-403, D-407).
  - Estágios: 1 abaixo de 2 corações, 2 de 2 a 2,9, 3 a partir de 3 (D-406, delegada).
  - Multiplicador de fluxo por estágio: ×1,0, ×1,15 e ×1,3 (D-408, delegada).
- **Meta mensal:** se não for alcançada, a reputação cai 1 coração inteiro. Não é gatilho de evolução (D-221).
- **Progressão:**
  - Jogo contínuo, sem objetivo final (D-212, D-425).
  - Trilha de títulos e marcos históricos no estilo passe de batalha. Ela libera produtos, vendedores e skins (D-394, D-417).
  - Marcos permanentes, em total acumulado: produtos vendidos, faturamento, contrato e liquidação de marca (D-264, D-313, D-364).
  - Conquistas de venda dão skins de marca (D-426).
  - Bloquinho de notas no canto superior direito para marcos e meta (D-231).
- **Salvamento:** automático a cada dia (D-428).

**Pendente**
- Tipo de indicador da meta mensal (D-221).
- ⚠ **Contradição 13:** 1 coração inteiro (D-221) × meio coração (💡 P-46).
- Limites e juros do Carnêzinho: 💡 P-28.
- "Valor anual" da taxa = lucro ou faturamento (D-341).
- Custo fixo da loja e fórmula do resultado do mês: só em proposta da seção 9, não aprovada.
- Trilha completa: 💡 P-20. Valores dos marcos de evolução (D-165, adiada).
- Leitura do D-331 × D-338 (falta de dinheiro para a taxa sozinha dá game over?): a confirmar.
- Fechar o app no meio do dia (D-428): a confirmar.
- Progresso offline: 💡 P-47.

### 3.9 Eventos e demais sistemas previstos

**Definido [GDD]**
- **Regras gerais:**
  - Eventos são anunciados 1 dia antes pelo Sr. Lima (D-223).
  - Podem coincidir com outros (D-421).
  - O jogador só ativa a liquidação de marca. Nos demais, ele reage (D-422).
  - A maioria ajuda e alguns atrapalham (D-423).
- **Primeiros eventos (D-223):**
  - Aniversário: chance de 1/100 entre os meses 2 e 3, clientes em dobro por 2 dias.
  - Visita do supervisor: chance de 1/20, +5% de negociação.
  - Festa do bolo: chance de 1/10, só com o funcionário Flavião contratado, +5% de humor.
- **Eventos só visuais:** Natal nos últimos 7 dias do ano e piscina com patinho no 2º mês do ano (D-420).
- **Concorrente (D-283, D-293, D-294):**
  - Entra no 1º evento ou contrato de marca.
  - É invisível no mapa, com ícone no HUD.
  - Causa −50% de fluxo e −15% de negociação por 7 a 10 dias.
  - A liquidação de marca custa R$ 10.000 (setor comum) ou R$ 20.000 (premium), dura 10 dias, reduz a queda de fluxo para −20% e dá +15% na negociação.
  - Debuffs: D-284, D-295.
- **Marcas e contratos:**
  - Nomes e logos de paródia: Samzurb, Mimdia, LV e Pamponic (D-170, D-411).
  - Dois tipos de contrato: um para liquidação e outro para vender a marca (D-412).
  - 1 contrato por vez, com espera de 1 mês depois que ele acaba (D-414).
  - O contrato dá −10 p.p. de falha por 3 dias (D-415, delegada).
  - Aumento de 5% no preço de venda só dos premium (D-416, delegada).
  - Quebrar ou perder um contrato bloqueia a marca por 3 meses (D-418).
  - Campanha só visual. Recusar não tem consequência (D-410, D-419).
  - Contrato que libera móveis: R$ 5.000, com reputação 3 e 50 vendas (D-322, D-323).
- **Futuro:** filiais e expansão (D-032, D-134), PC (D-438), trilha sonora (D-186), auxiliares (D-300), estacionamento (D-178).

**Pendente**
- ⚠ Contradições ligadas a eventos e marcas:
  - 5: bônus só dentro da área × campanha só visual.
  - 6: skins pela trilha × skins por conquista, e skin com efeito × skin cosmética.
  - 7: o limite de 1 contrato vale também para o contrato de venda?
  - 8: penalidade por não cumprir o contrato.
  - 9: Natal com data real × estações só no futuro.
  - 10: área de eventos.
  - 11: eventos disparados pelo jogador × "ele só ativa a liquidação".
- Valores por evento e impacto na reputação: 💡 P-42. Funcionamento do contrato de venda: 💡 P-39.
- Detalhes da carta especial do Flavião e mais eventos: não localizados.

*Fim da Parte 3. A Parte 4 cobre o protótipo e a Amostra jogável 1.*

---

<!-- próxima parte -->

Aqui está a **Parte 4 de 6**.

---

# Lojas 1000 — Relatório de estado do projeto (08/12/2026)

**Parte 4 de 6: Protótipo atual**

Existem dois códigos jogáveis, e nenhum segue o GDD v1.1:
- **"Lojas 1000 — Protótipo"** (artifact 580fe815, do projeto antigo). É só leitura por regra. Foi construído em camadas (v1 a v9) no chat "Protótipo do jogo Lojas 1000". O GDD e a memória dizem que ele **não foi ajustado à v1.0 nem à v1.1**. Não li o código dele nesta consulta. As informações sobre ele vêm do chat antigo e da memória.
- **"Lojas 1000 — Amostra jogável 1"** (artifact 6f31b41a…, fonte em `amostra/index.html`, de 07/12/2026). É uma cópia consolidada e enxuta do protótipo. Foi nela que conferi o código para esta parte.

Também há páginas de estudo visual. Elas não são jogáveis e aparecem na Parte 6.

### 4.1 O que está implementado na Amostra jogável 1 (conferido no código)
- **Mapa:**
  - Projeção isométrica com câmera.
  - Zoom por botões + / − e pela roda do mouse, entre o mínimo e 5,2x. **Não há zoom por pinça.**
  - Textos numa camada própria, nítida.
- **Layout antigo de um andar:**
  - Grade de 24×28 (D-188, D-238).
  - 2 pilares 2×2 (D-239, D-249), transparentes com zoom aproximado.
  - Área de eventos 6×3 entre os pilares (D-250).
  - Entrada 3×2 na frente (D-262).
  - 3 caixas no fundo, à direita, com área 3×3 e cintas (D-263).
  - Estoque com porta no canto superior esquerdo, fora da grade.
- **Construção:**
  - Telas que se substituem, com Voltar (D-130).
  - Setores de geladeira e TV em 1×2, 1×4 e 1×6.
  - Rotação, prévia, tile vermelho (D-258) e acesso só pelos lados (D-242).
  - Mover segurando 3 s (D-245).
  - Remover setor.
- **Caminhos:** busca em grade (BFS) para clientes e funcionários.
- **Produtos:** TV e geladeira simples com os valores da D-253. São 6 TVs por 1×2 (D-175) e 2 geladeiras por 1×2 (D-225).
- **Estoque:**
  - A compra fica num botão "Estoque", só no dia 1 de cada mês, unidade por unidade (D-232).
  - Capacidade de demonstração: 12 TVs e 8 geladeiras.
- **Reposição automática:** ela é a única coisa automática (D-243). Quem repõe fica 25% mais lento ao expor (D-281), sem a redução pelo humor.
- **Equipe:**
  - 3 vendedores iniciais 2-1-1-1 (D-251).
  - Botões "+ Vendedor", com status simples de 1 a 3 (D-282), e "+ Caixa", com agilidade **sorteada entre 1 e 5**.
  - Não há cartas, contratação, salários nem limite pela regra do GDD.
- **Clientes:**
  - Só o tipo simples, com R$ 700–2.000 (D-277).
  - Entram de 0:30 a 4:30 (D-204), com no máximo 12 na loja ao mesmo tempo.
  - Esperam 10 s pelo vendedor e 15 s no caixa (D-280).
  - Estados: entrando, olhando, esperando vendedor, atendido, fila, pagando e saindo.
- **Venda:** tempo fixo, acelerado pelo fechamento (+2% por ponto, D-270). Se o produto custa mais do que o cliente tem, ele vai embora. Isso é provisório.
- **Caixa:**
  - Fila **por caixa**: o cliente escolhe a fila menor.
  - O pagamento leva 2,4 s fixos.
- **Reputação:**
  - Começa em 3.
  - Cada venda paga soma +0,06.
  - Cada saída tira 0,15 × multiplicador da D-279 (1 na falha, 1,2 sem atendimento, 0,8 na fila).
- **Tempo:**
  - Dia de 300 s em 1x e **180 s em 2x**, mais pausa.
  - Mês de 10 dias (D-211).
  - Relatório diário do Sr. Lima (D-108) e fechamento mensal separado.
- **Dinheiro inicial:** **R$ 10.000** (valor da D-251, já substituído pela D-327).
- **Interface:** barra com dinheiro, relógio, reputação, zoom e velocidade. Botões Estoque, + Vendedor, + Caixa, Ver loja e Construir. Painel de informação ao tocar e avisos curtos.

### 4.2 O que funciona
- No projeto antigo, o Claude testou a lógica automaticamente: construção, sobreposição, abas com Voltar, abastecimento e relógio (1x fechou em 300 s, 2x em 180 s). O relatório saiu uma vez só e os números bateram com o caixa.
- O próprio chat registra que esses testes **não foram feitos em celular nem tablet reais**. Nitidez, toque, zoom e o gesto de rotação com dois dedos ficaram sem conferência na tela.
- **Testes práticos do Ítalo na Amostra 1: não localizados.**

### 4.3 Implementado, mas não testado adequadamente
- Nitidez do texto em todos os zooms e toque em celular e tablet (registrado no chat do protótipo).
- Gesto de rotação com dois dedos (protótipo).
- Desempenho em celular. A memória registra que uma versão antiga de página de estudo travou o app no celular do Ítalo, e por isso as páginas devem ser leves e sem laços de redesenho.
- Na Amostra 1: valores e comportamentos provisórios que ninguém balanceou (lista na 4.5).

### 4.4 O que ainda não existe (nem no protótipo nem na amostra)
- **Layout e construção:**
  - Dois andares de 15×24 e 14×14, escada, pilar único, balcão 1×5 e estoque no andar de cima (D-317, D-348, D-353, D-360, D-449).
  - Portáteis, sofás, camas e máquinas na amostra. O protótipo antigo tinha portáteis, mas sem preço.
  - Evolução de setores e liquidação progressiva.
- **Clientes e venda:**
  - Duelo de status com 4 etapas e barra (D-441, D-442), balões por etapa e segunda chance.
  - Tipos comum, premium e VIP.
  - Clientes por dia com dado e bônus (D-443).
  - Lotação de 15 e fila externa (D-444).
- **Caixa:** tempo pela fórmula da D-446 e fila única (D-447).
- **Reputação:** corações em pontos (D-403), meta mensal e estágios.
- **Equipe:**
  - Cartas de contratação, raridade, salários, demissão, promoção a assistente e treinamento.
  - Estamina e refeitório.
- **Estoque:** completar até 10, 5 unidades por construção no tutorial e compra no fim do 3º dia (D-354, D-396).
- **Economia:** R$ 15.000 iniciais, Carnêzinho, taxa anual e falência.
- **Calendário:** fim do ano, eventos, concorrente, marcas e contratos.
- **Progressão:** trilha, marcos, conquistas e bloquinho de notas.
- **Sistema:** salvamento e login.
- **Interface:** HUD inferior com prévia, pavimento automático pelo zoom e zoom por pinça. Esses só existem como estudo (Parte 6).
- **Amostra jogável 2:** só o plano (`planos/plano-amostra-2.md`). Nada foi implementado.

### 4.5 Problemas e limitações conhecidos (divergências código × GDD v1.1)
Estes valores estão no código da Amostra 1 e não são decisões do GDD:
- Andar único de 24×28 com 2 pilares e área de eventos. O GDD atual pede 2 andares e 1 pilar.
- R$ 10.000 iniciais (GDD: R$ 15.000, D-327).
- Dia de 180 s em 2x. A D-285 diz 2,5 min (150 s). O código ainda usa o valor antigo de 3 min.
- Área de caixa 3×3 com fila por caixa. O GDD pede balcão 1×5 (D-360) e fila única (D-447).
- Pagamento de 2,4 s fixos (GDD: fórmula da D-446).
- Agilidade sorteada de 1 a 5 (GDD: operadora inicial com bônus bem baixo, D-385).
- Venda por tempo fixo, sem duelo nem barra.
- Reputação de ±0,15 e +0,06 (GDD: pontos da D-403).
- Até 12 clientes ao mesmo tempo (GDD: 15, provisório, D-444).
- Ritmo de chegada do protótipo (GDD: D-443).
- Compra de estoque unidade por unidade, com capacidade de 12 e 8 (GDD: completar até 10, D-396).
- Sem salários (o relatório avisa "Salários ainda não são cobrados").
- Sem salvamento.

Outros pontos:
- Escolhas provisórias da amostra, segundo a memória (não são decisões): estoque fora da grade, área de eventos nas linhas 11–13, área 3×3 por caixa, prateleira de TV a R$ 300 e setor de geladeira a R$ 400 por 1×2. O cliente sem dinheiro vai embora. A base de reputação e o ritmo de chegada vêm do protótipo.
- Ao começar um novo dia, os clientes que estavam na loja somem e as filas são zeradas (chat do protótipo).
- No protótipo antigo, o relógio só é preciso com a aba em primeiro plano, e quedas de desempenho podem alongar o dia.
- No protótipo antigo, os portáteis valem R$ 0, e o abastecimento deles fica atrás do de TV.
- O protótipo original contém mecânicas já substituídas no GDD, como as prateleiras de parede que exigiam parede (D-117, substituída por D-173 e D-224) e o mês de 16 dias. Por isso não deve ser lido como fonte das regras atuais.

*Fim da Parte 4. A Parte 5 cobre decisões e pendências.*

---

<!-- próxima parte -->

Aqui está a **Parte 5 de 6**.

---

# Lojas 1000 — Relatório de estado do projeto (08/12/2026)

**Parte 5 de 6: Decisões e pendências**

## 5. Decisões e pendências

### 5.1 Decisões aprovadas e identificadores [GDD]
- **Onde estão:** seção 17 do GDD v1.1, de **D-001 a D-449**. A seção 17 é a fonte de verdade. As linhas antigas nunca são apagadas: as substituídas ficam riscadas com 🔄.
- **Faixas:**
  - D-001 a D-135: base e v1.0 (06/12/2026).
  - D-136 a D-441: respostas aos comentários da v1.0, consolidadas na v1.1 (07 e 08/12/2026).
  - D-442 a D-449: revisão de propostas e layout (08/12/2026).
- **Decisões por sistema:** estão nas Partes 2 e 3, com os IDs.
- **Escolhas delegadas** ("decida você"), revisáveis: D-406 (estágios), D-408 (fluxo por estágio), D-415 (valores do contrato), D-416 (+5% nos premium), D-326 (posições no térreo, já superada pela D-348).
- **Decisões com valores PROVISÓRIOS de teste:** a mecânica está aprovada, mas os números não são balanceamento definitivo.
  - D-444: lotação de 15, fila externa de 10, paciência na porta, permanência e capacidade de entrada.
  - D-448: custo das exposições.
  - D-443: valores de base "ajustáveis no teste".
  - D-446: depende de teste de balanceamento.
  - D-113: tamanhos revisáveis.
  - D-189: valores iniciais.
- **Principais substituídas, que não valem mais** (tabela das Notas da v1.1):

| Antiga | O que vale agora |
|---|---|
| D-007, não programar | D-101 |
| D-010, 3D estilizado | D-094, pixel art 2.5D |
| D-019, todos os funcionários são cartas | D-385 |
| D-013, mês de 16 dias | D-211 |
| D-023, popularidade separada | D-402 |
| D-131 (4 pilares) e D-238 (2 pilares) | D-348, 1 pilar |
| D-250, D-252 e D-326, área de eventos bloqueada | D-348 e D-410 |
| D-190, liquidação de 10% | D-240 |
| D-251, R$ 10.000 | D-327, R$ 15.000 |
| D-263, área de caixa 3×3 | D-360 |
| D-361, fila de 6 | D-362 |
| D-276, meta de 70%, e D-257, balão "chorando" | D-441 |
| "Pesquisa ao cliente" | D-405 |
| D-188 e D-238, grade 24×28 | D-317 |
| D-248, estoque 12×12 | D-317 |
| D-117, prateleira exige parede | D-173 e D-224 |
| D-124, vendedores montam o setor | D-243 |
| D-371, dado somado aos bônus | D-443 |
| D-296, pesos sorteados em variedade e nível | D-445 |
| Partes da D-189 | D-448 |
| Frase do estoque da D-348 | D-449 |

- **Descartadas:** D-031, desafios individuais e rankings competitivos (D-430). Bônus de especialidade (D-387).
- **Adiadas:** filiais e ampliação (D-027, D-134), PC (D-150, D-438), Unity (D-436), trilha sonora (D-186), modelos dos demais produtos (D-171), valores de evolução (D-165), abas de outros setores (D-227), áreas futuras (D-178) e estações (D-304).

### 5.2 Propostas aprovadas (viraram decisão)
- P-30 → D-403.
- Conciliação reputação × negociação → D-441.
- P-32, só a fórmula central → D-442. Os efeitos extras continuam pendentes.
- P-3 e P-4 → D-443 e D-444, com fila e tempos provisórios.
- P-5 → D-446.
- P-23 e P-24, opção A → D-448, com valores provisórios.

### 5.3 Propostas ainda NÃO aprovadas (💡, "NÃO é decisão")
Ficam no fim da seção 6 do GDD v1.1. A P-17 fica na seção 7.

| Tema | Propostas |
|---|---|
| Clientes e negociação | P-1 tipos e progresso · P-2 segunda chance · P-6 negociação (o que não entrou na D-442) · P-7 gasto, alternativa e desconto · P-8 faixas de dinheiro · P-9 VIP como fase bônus · P-34 balanceamento do VIP |
| Cartas e equipe | P-10 status por tipo de carta · P-11 objeções × humor na interface · P-12 campos da D-127 · P-13 evento Treinador · P-14 bônus e custo da épica · P-15 metas individuais · P-16 especialidade × categorias · P-17 roteiro do tutorial · P-18 treinamento e aumento · P-19 estamina e refeitório · P-51 evolução, assistente e demissão |
| Progressão | P-20 trilha de títulos · P-21 capacidade do estoque na trilha · P-45 conquistas e skins · P-46 meta mensal |
| Economia | P-22 preço de compra do estoque · P-25 tabela de preços de venda · P-26 economia com gestão · P-27 construção e evolução dos demais produtos · P-28 Carnêzinho · P-29 quebra da loja · P-52 taxa e produtos travados · P-55 taxa anual e Sr. Sábados |
| Reputação | P-31 reputação dos setores · P-33 abaixo de 1 coração · P-35 decaimento · P-47 sem progresso offline |
| Marcas e eventos | P-36 concorrente e rankings · P-37 área visual do evento · P-38 condições do contrato · P-39 os dois contratos e a renovação · P-40 marca, preço e personalização · P-41 benefícios da marca · P-42 eventos engraçados · P-49 concorrente e liquidação |
| Construção | P-43 regras de construção consolidadas · P-44 melhorias funcionais |
| Projeto | P-48 etapas de desenvolvimento · P-50 descrição do gênero · P-53 Unity e celular · P-54 versões mínimas |
| Seção 5 | Proposta de marcos de evolução |

- **Em parte superadas por decisões:** P-1 (D-409), P-16 (D-387), P-36 (D-429, D-430), P-38 (D-414, D-418) e P-40 (D-416, D-417).
- **⚠ A P-41 aguarda o aval do Ítalo** antes de qualquer alteração nas seções.
- **⚠ Inconsistência de texto no GDD:** nas Notas da v1.1, a linha "Aguardando aprovação" ainda diz "P-1 a P-29, P-31 a P-55". Essa faixa inclui P-3, P-4, P-5, P-23, P-24 e P-32, que já foram aprovadas. Valem a linha "✅ Aprovadas" e o Registro.

### 5.4 Contradições abertas (Notas da v1.1)
1. "Ponta a ponta" × balcão 1×5 (D-348 × D-360).
2. "3 andares" × 2 prateleiras de portáteis (D-356 × D-358).
3. Móveis por título × por contrato (D-394 × D-322, D-323).
4. ✅ Resolvida pela D-442: cliente "épico" × premium e VIP.
5. Bônus só na área e sobras voltando ao estoque × campanha só visual (D-219 × D-410, D-419; também D-025, D-041).
6. Skins pela trilha × por conquista, e skin com efeito × só cosmética (D-417 × D-426 × D-413).
7. O limite de 1 contrato por vez vale para o contrato de venda? (D-414 × P-39)
8. Penalidade por não cumprir o contrato (D-418 × P-38).
9. Natal com data real (D-420 × D-145) e estações (D-304).
10. Área de eventos como infraestrutura × removida e só visual (D-424 × D-348, D-410).
11. Promoção ao evoluir e liquidação são disparadas pelo jogador × "só ativa a liquidação de marca" (D-216, D-240 × D-422).
12. Desenvolver só no celular e tablet × Unity e Aseprite (D-435 × D-436, D-439).
13. Meta não batida tira 1 coração inteiro × meio coração (D-221 × P-46).
14. Treinamento de 10 vendas × duração por raridade (D-335 × P-18).
15. Buff da loja inteira × ajuda só na negociação do assistente (D-209 × D-297, D-298).

**Outras divergências que localizei:**
- **D-351 (GDD) × pedido do Ítalo no estudo de HUD:** o GDD registra o painel lateral de 1/3 da largura. No estudo, o Ítalo pediu HUD inferior. Isso não foi registrado (Parte 6).
- **D-236 × D-321 e D-351:** limite de 1/4 da tela × painel de 1/3.
- **Plano da Amostra 2 × D-442 a D-448:** o plano lista como pendentes itens que já foram decididos depois dele.
- **Código da Amostra 1 × GDD v1.1:** lista na Parte 4.
- **D-232 × D-218 e D-320:** "não haverá produtos parados" × produtos evoluídos esperando no estoque.

### 5.5 Questões abertas
- **Seção 16 do GDD:** 59 linhas por tema (gênero, tempo, clientes, plataforma, visual, loja, construção e circulação, cartas, Sr. Lima, estoque, economia, reputação, contratos, eventos, progresso e escopo). Ela foi montada na consolidação da v1.1. Não conferi se cada linha já reflete as decisões D-442 a D-449.
- **As mais ligadas ao próximo passo:**
  - Posição exata da escada, da porta do estoque e da entrada (D-449, D-348).
  - Balcão e fila no andar de cima.
  - Refeitório.
  - Como mostrar os dois andares no celular.
  - Efeitos extras dos atributos (D-442).
- **Leituras "a confirmar":**
  - D-409: "acima de 5" = só o 6.
  - D-410: produtos visuais não são vendidos.
  - D-414: banner sem área fixa.
  - D-418: o que é quebrar um contrato.
  - D-420: dias 4 a 10 do 4º mês.
  - D-422: aceitar a oferta conta como reagir.
  - D-428: fechar no meio do dia.
  - D-433: papéis.
  - D-437: Galaxy A56.
  - D-440: login obrigatório.
  - D-385: agilidade 1 da operadora inicial.
  - D-443: "tipo" de produto.
  - D-445: peso no termo de reputação.

### 5.6 Parâmetros provisórios (não são balanceamento)
- **No GDD:** D-444 (15 clientes, fila de 10, 20–40 s na porta, permanência de cerca de 46 s a 2,5 min, cerca de 18 entradas por minuto), D-448 (preços de TV e geladeira em 1×2, 1×4 e 1×6), D-443 (12 + 4 por coração e fatores) e D-446 (tempos do caixa).
- **Só na Amostra 1, não são decisões:** capacidade de 12 TVs e 8 geladeiras, base de reputação de 0,15 e +0,06, ritmo de chegada, 12 clientes simultâneos, 2,4 s no caixa e cliente sem dinheiro indo embora.

*Fim da Parte 5. A Parte 6 cobre o último ponto de trabalho e os cuidados importantes.*

---

<!-- próxima parte -->

Aqui está a **Parte 6 de 6**, a última.

---

# Lojas 1000 — Relatório de estado do projeto (08/12/2026)

**Parte 6 de 6: Último ponto de trabalho e cuidados importantes**

## 6. Último ponto de trabalho

### 6.1 Última tarefa realizada
- **No GDD:** a última decisão registrada é a **D-449** (estoque × escada, alternativa A), resposta ao croqui de layout de 08/12.
  - Antes dela, a revisão das 4 propostas foi concluída, uma por vez e só com aprovação do Ítalo: P-32 → D-442, P-3 e P-4 → D-443 a D-445, P-5 → D-446 e D-447, P-23 e P-24 → D-448.
- **Nos estudos visuais:** a última entrega foi o **"Estudo de HUD inferior, pinça e pavimento automático"**.
  - Artifact 65b37b69…, arquivo `planos/estudo-hud-inferior/index.html`, atualizado em 08/12 às 22:40 UTC.
  - Ele foi feito depois de o Ítalo **rejeitar a HUD lateral**.

### 6.2 O que estava sendo estudado (tudo ⚠ ESTUDO, nada registrado no GDD)
Ordem dos estudos, todos de 08/12, em `planos/`:

1. **Estudo dos dois andares** (`estudo-andares/index_v1` a `v4` e `index.html`):
   - **Posição C:** andar de cima de **14×18**, encostado no fundo e na direita, nas colunas 2–15 e linhas 1–18 do térreo 15×24.
   - **Régua L2:** pelo menos 408 dos 612 tiles (térreo 360 + andar 252) legíveis no zoom afastado.
   - **Separação variável com o zoom:** o andar de cima se afasta do térreo conforme o zoom.
   - **Escada constante:** 9 degraus, altura H = 2,5, mesma inclinação.
   - **Linha tracejada azul com setas** ligando o topo da escada à chegada no andar de cima, mais **guias tracejadas nos cantos** do andar.
   - O **poço translúcido foi retirado**, porque travava e fechava o app no celular do Ítalo.
   - O estudo traz uma conferência da D-449.
   - O artifact "Linha tracejada com setas e guias nos cantos (escolha em avaliação)" (7c86a280…) é dessa fase. O próprio estudo diz "escolha em avaliação, não aprovada em definitivo".
2. **Comparativo visual dos dois pavimentos** (`comparativo_v1.html`, artifact 9b528dae…):
   - Mostra 3 zooms em retrato e paisagem, as conexões, o andar de cima, o que se identifica em cada zoom e uma simulação.
   - Valores provisórios: H = 2,5, Hc = 1,8, e = 0, K = 6, separação de 240 e 96 px, zooms de 1,6x e 2,6x.
   - Pela memória, **o Ítalo gostou da identidade visual** (blocos isométricos, linha tracejada com setas, guias dos cantos, escada constante e 3 zooms) e quer preservá-la.
3. **HUD lateral** (`estudo-hud-lateral/`, artifact 6930bb60…):
   - Testou HUD lateral, prévia no Construir, seletor de pavimento, ícone do refeitório no zoom afastado e toque com tolerância.
   - Achado: no retrato, a HUD lateral diminui o tile no zoom afastado. Na paisagem melhora.
   - **O Ítalo não gostou.**
4. **HUD inferior, pinça e pavimento automático** (`estudo-hud-inferior/`, artifact 65b37b69…). **Pedido do Ítalo:**
   - HUD embaixo, no estilo da amostra.
   - Manter a prévia dos itens (imagem, nome abaixo, cores).
   - Sem botão Navegar: câmera sempre livre, também no Construir.
   - Sem seletor de pavimento: o pavimento ativo segue o zoom, com o afastado mostrando o andar superior e o aproximado mostrando o térreo.
   - Zoom só por pinça, sem + e −.

   **Ideias do Claude, marcadas ⚠ e não aprovadas:**
   - A troca de pavimento só acontece ao soltar os dedos.
   - Histerese entre um limiar de descida e um de subida, com trava curta de toque depois da troca.
   - Fantasma com setas e tolerância de toque.
   - Os limiares e tempos são **(a definir)**.

**Divergências a apontar, sem escolher versão:**
- **Planta 14×18 dos estudos × 14×14 do GDD** (D-317). Os estudos usam 14×18 como "referência do estudo, não decisão". O GDD v1.1 registra 14×14, e a medida 14×18 não aparece no GDD.
- **HUD:** o GDD registra o painel do Construir **lateral**, com 1/3 da largura (D-321, D-351). O pedido do Ítalo por HUD inferior, sem seletor de pavimento e com zoom por pinça **não foi registrado** no GDD.
- **Zoom:** o GDD pede ver a loja inteira, ou pelo menos 2/3, no mínimo (D-183). A Amostra 1 usa botões + e −. O estudo usa só pinça.

### 6.3 O que ficou aguardando a aprovação do Ítalo
- **A reação ao estudo de HUD inferior**, a entrega mais recente. Em aberto: zoom contínuo × encaixe em 3 níveis, valores dos limiares e as ideias ⚠ do Claude (troca ao soltar, histerese e trava).
- **A escolha da conexão entre pavimentos** (linha tracejada com setas e guias), "em avaliação, não aprovada em definitivo".
- **Layout dos dois andares, ainda aberto segundo a memória:**
  - Refeitório.
  - Andar sobre o térreo ou ao lado dele.
  - Balcão 1×5 e marcações.
  - Pilar.
  - Proporções, incluindo 14×14 × 14×18.
  - Posição exata da escada e da porta do estoque (D-449).
- **P-41:** o Ítalo pediu para ver antes de alterar as seções.
- **Amostra jogável 2:**
  - Plano aprovado, mas o Ítalo quer responder às 5 pendências antes de programar, sem valores de teste.
  - Quatro delas foram respondidas depois (D-442, D-443 e D-444, D-446 e D-447, D-448).
  - Ao que consta, **a pendência 4 (layout de dois andares) continua aberta**.
- **Todas as 💡 propostas restantes** (lista na Parte 5).

### 6.4 Próximo passo já previsto (registrado na memória, sem nova prioridade)
- A sequência anotada é: **layout dos dois andares**, depois **Amostra 2**, só com autorização. O Ítalo quer ver o registro e autorizar antes de qualquer programação.
- Pelo plano, a Amostra 2 começaria pelo passo **1A, loja nova**, a partir de uma **cópia da Amostra 1**, sem mexer no protótipo nem na Amostra 1.

## 7. Cuidados importantes

### 7.1 Regras que não mudam sem autorização do Ítalo
Fontes: instruções do projeto e memória do projeto.
- **Fonte de verdade:** a seção 17 do GDD v1.1.
- **Registro de decisões:**
  - Toda decisão nova entra na seção 17 com ID (a próxima é D-450) e data.
  - **Linhas antigas nunca são apagadas.** Quando algo muda, a linha ganha 🔄 e o texto antigo fica riscado.
  - **Sem uma mensagem real do Ítalo citada, nada é registrado.**
- **Seção 16:** é a lista de questões em aberto. Perguntas repetidas são agrupadas, e a lista é renumerada se alguma linha sair.
- **Propostas:** 💡 "NÃO é decisão" até aprovação explícita, mesmo depois de "faça você" ou "me ajuda". "Decida você" vira escolha delegada e revisável.
- **Interpretações** ficam marcadas "a confirmar".
- **Não inventar** mecânicas, custos ou valores. Lacuna = "não localizado" ou "(a definir)". Valores de teste só com autorização e marcados como provisórios no código e na tela.
- **Versões do GDD:** versão nova só quando o Ítalo pedir, sem sobrescrever a anterior. A v1.0 não é mais editada.
- **Código existente:** **nunca alterar o protótipo** (artifact "Lojas 1000 — Protótipo", só leitura) nem a amostra de layout. A Amostra 1 também ficaria intacta; a Amostra 2 sairia de uma cópia.
- **Antes de programar:** o Ítalo quer ver o registro e autorizar.
- **Forma de trabalhar:**
  - Etapas pequenas, alterando só o necessário e analisando o código existente antes.
  - Ao fim de cada etapa: o que foi implementado, o que foi testado e o que ficou pendente.
  - Respostas curtas em português, terminando com "Não mexi no protótipo." quando for o caso.
- **Eficiência (pedida em 08/12):**
  - Não reanalisar o projeto inteiro e consultar só os trechos relevantes.
  - Não repetir análises.
  - Usar modelo mais econômico nas tarefas rotineiras.
  - Antes de tarefas extensas, apresentar o escopo e os arquivos em poucas linhas.
- **Prioridades:** mecânicas funcionais, boa experiência em celular e tablet e economia de uso. Mecânicas antes da arte (D-102). As mecânicas aprovadas são preservadas (D-100).

### 7.2 Funcionalidades e escolhas a preservar
- **Da Amostra 1 e do protótipo** (lista "Preservar" do plano da Amostra 2):
  - Projeção isométrica, câmera, zoom e toque.
  - Camada de texto nítido.
  - Caminho por grade (BFS) e acesso só pelos lados.
  - Modo construção: prévia, rotação, tile vermelho, mover e remover.
  - Máquinas de estado de cliente e vendedor, e tarefas de reposição.
  - HUD, relógio, velocidades 1x e 2x e relatório do Sr. Lima.
  - Desenho das prateleiras de TV e geladeira.
- **Dos estudos** (pedido do Ítalo, registrado na memória):
  - A identidade visual do comparativo: blocos isométricos, linha tracejada azul com setas, guias dos cantos, escada constante e 3 zooms.
  - **Não usar poço translúcido.**
  - **Páginas leves:** desenhar uma vez e reaproveitar, sem laços de redesenho. Uma versão antiga travou o app no celular dele.
- **Da HUD, pedido do Ítalo ainda não registrado no GDD:** HUD inferior com prévia dos itens, câmera sempre livre, pavimento seguindo o zoom e zoom por pinça.

### 7.3 Decisões antigas que não podem voltar como se valessem
- **Andares e layout:**
  - Andar único de 24×28 (D-188, D-238).
  - 4 pilares (D-131) ou 2 pilares (D-238, D-239, D-249).
  - Área de eventos bloqueada de 6×3 ou 7×3 (D-250, D-252, D-326).
  - Caixas no térreo com área 3×3 (D-263) e fila de 6 (D-361).
  - Estoque 12×12 com interior visível (D-248, D-230).
- **Tempo e dinheiro:**
  - Mês de 16 dias (D-013).
  - Dia de 3 min em 2x (a D-285 fixou 2,5 min).
  - R$ 10.000 ou R$ 20.000 iniciais (D-251, D-132).
- **Venda e reputação:**
  - Meta de 70% na negociação (D-276).
  - Balão "chorando" (D-257).
  - "Pesquisa ao cliente".
  - Cliente "épico" (D-405 → D-442).
  - Popularidade separada da reputação (D-023).
  - Estrelas de reputação: agora são corações (D-345).
- **Construção:**
  - Vendedores montando o setor (D-124 → D-243).
  - Prateleira de TV que exige parede, ou escolha entre parede e mesinha (D-117 → D-173, D-224).
  - Liquidação de 10% (D-190 → D-240).
- **Equipe:**
  - Todos os funcionários como cartas (D-019 → D-385).
  - Bônus por especialidade (D-187 → D-387).
  - Faixas antigas de raridade (D-185 → D-282).
- **Fluxo e projeto:**
  - Dado somado aos bônus (D-371 → D-443).
  - Pesos sorteados em variedade e nível (D-296 → D-445).
  - 3D estilizado (D-010).
  - "Não programar" (D-007).
  - Rankings entre jogadores (D-031, D-430).
- **Atenção:** o protótipo original e a Amostra 1 ainda contêm várias dessas regras antigas (Parte 4). O código **não é fonte de regra atual**.

*Fim do relatório (Partes 1 a 6). Consultei somente arquivos e registros. Nenhum arquivo foi criado, alterado ou excluído, e não mexi no protótipo, na amostra nem no GDD.*
