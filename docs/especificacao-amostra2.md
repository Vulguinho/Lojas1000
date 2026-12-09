# Lojas 1000 — Especificação da Amostra 2 por módulos (09/12/2026)

> Cópia fiel das duas mensagens da especificação publicadas na conversa "Analisar base da Amostra 2" do projeto no Claude em 09/12/2026, seguida, na seção final, dos esclarecimentos e escolhas que o Ítalo deu depois, copiados das mensagens dele. O texto não foi alterado.

A especificação da Amostra 2 está pronta, em duas partes. Nada foi programado e nenhum arquivo foi criado. Há 4 dúvidas que bloqueiam, todas no fim da Parte 2.

Além das 6 classificações, uso uma etiqueta a mais: **[ORIENTAÇÃO A2]** marca o que você definiu hoje só para a Amostra 2. Ela vale para a implementação, mas ainda não está no GDD.

# Parte 1 de 2

## M0. Organização [PROPOSTA]
- **Pasta nova `amostra2/`** com estes arquivos:
  - `index.html`
  - `css/estilo.css`
  - `js/config.js`: todos os valores, cada um com o ID da decisão e os provisórios marcados
  - `js/mundo.js`: grade e pavimentos
  - `js/camera.js`
  - `js/render.js`
  - `js/hud.js`
  - `js/catalogo.js`
  - `js/construcao.js`
  - `js/sim/`: clientes, venda, caixa, estoque e equipe, em etapas posteriores
- **Documentos da pasta:**
  - `NOTAS.md`: o que foi implementado, testado e o que está pendente em cada etapa
  - `DIVERGENCIAS.md`: diferenças entre a A2 e o GDD, para a futura atualização formal
- **Artifact novo** "Lojas 1000 — Amostra jogável 2".
- **Não toco** no protótipo, na Amostra 1, em `amostra/`, em `planos/` nem no GDD.
- **Leveza [ESTUDO VISUAL]:** desenhar uma vez e reaproveitar, sem laço de redesenho. Uma versão antiga travou o app no seu celular.

## M1. Loja e pavimentos
- **Confirmado:**
  - Térreo 15×24 [GDD D-317]
  - 1 pilar central, o único tile não construível [GDD D-348]
  - Escada à esquerda, com 9 degraus e 3 tiles de largura, fixa [GDD D-348, D-353, D-356]
  - Entrada de 3×2 com tapete vermelho fixo [GDD D-262, D-363]
  - Estoque e porta "Estoque" em cima, sem interior [GDD D-317]
  - Porta a 4 passos da chegada da escada, no canto superior esquerdo [GDD D-449]
  - O andar de cima também é construível [GDD D-348]
  - **Andar de cima 14×18, posição C** [ORIENTAÇÃO A2]
- **Referência visual [ESTUDO VISUAL]:** blocos isométricos, linha tracejada azul com setas, guias dos cantos, escada constante e sem poço translúcido.
- **Liberdade de composição:** colunas exatas, desde que respeitem a D-449.
- **Pendente:**
  - Posição da entrada
  - Como centralizar o pilar 2×2 na largura 15
  - Os 3 tiles livres em volta do caixa (D-261)
  - Balcão: ver M7

## M2. Câmera, zoom e pavimento [ORIENTAÇÃO A2 + ESTUDO VISUAL 65b37b69]
- **Confirmado:**
  - Câmera sempre livre, inclusive no Construir
  - Zoom só por pinça, sem botões de zoom nem de navegação
  - O pavimento troca sozinho com o zoom: afastado mostra o andar de cima, aproximado mostra o térreo
- **Limites de zoom [GDD D-183]:** o mais próximo mostra uma negociação, e o mais afastado mostra pelo menos 2/3 da loja.
- **Gestos do estudo:**
  - Um dedo parado é toque, com movimento menor que 8 dp.
  - Um dedo movendo arrasta a câmera.
  - Com dois dedos, o gesto nunca vira toque.
  - Só o pavimento ativo recebe toques.
- **[PROPOSTA] do estudo, não aprovada:**
  - A troca acontece ao soltar, com histerese entre dois limiares e uma trava curta de toque.
  - Tolerância de toque de 24 dp.
  - Ícone do refeitório no afastado.
  - Os valores dos limiares estão [PENDENTE].
- **Pendente:** zoom contínuo ou em 3 níveis.

## M3. HUD inferior e catálogo
- **Confirmado:**
  - HUD embaixo, que se expande no Construir, com o catálogo dentro [ORIENTAÇÃO A2]
  - Telas que se substituem, com Voltar e sem lista acumulada [GDD D-130]
  - Categorias atuais: Eletrodomésticos, Eletroeletrônicos e Portáteis [GDD D-114]
  - Textos nítidos e independentes do zoom, sem nomes escritos no mapa [GDD D-130]
- **Referência [ORIENTAÇÃO A2]:**
  - Organização do catálogo clássico do Habbo: categorias separadas visualmente, e cada categoria abre uma tela própria com miniaturas.
  - Nenhum gráfico do Habbo é copiado.
- **Prévia dos itens [ESTUDO VISUAL]:** imagem, nome embaixo e cores.
- **Liberdade de composição:** grade das miniaturas, abas e altura da HUD expandida.
- **Pendente:** o que fica no topo da tela (os contadores de D-321).

## M4. Construção (sem simplificar)
- **Confirmado:**
  - Setores por categoria e tamanho 1×2, 1×4 e 1×6 [GDD D-112, D-113]
  - Prévia antes de confirmar [GDD D-119, D-192]
  - Rotação de 90° que atualiza a prévia e a ocupação [GDD D-118]
  - Bloqueio de sobreposição [GDD D-119]
  - Tile vermelho em tempo real, que também protege o acesso de outros setores [GDD D-258, D-357]
  - Acesso só pelos lados [GDD D-242]
  - Confirmação manual e cancelamento [GDD D-192 + ORIENTAÇÃO A2]
  - Para mover, segurar 3 s, com os produtos no chão até o vendedor recolocar [GDD D-193, D-245]
  - Custos 1.000/1.500/1.900 e 1.100/1.700/2.200 [GDD D-448, provisórios]
- **Já existe [AMOSTRA]** na A1: prévia, rotação, tile vermelho, mover e remover. A lógica será reaproveitada por cópia.
- **Atenção:** a prévia por arraste com câmera livre cria um conflito de gestos. Está na dúvida 2.
- **Pendente:**
  - Remoção com liquidação progressiva [GDD D-240]: entra só se você autorizar
  - Regras de acesso para peças únicas (D-346)

---

# Parte 2 de 2

## M5. Direção de arte dos móveis
- **Confirmado:**
  - Pixel art 2.5D, moderna e detalhada [GDD D-094, D-095]
  - Sprites de base 64×64 [GDD D-158]
  - Habbo como referência visual, sem copiar [GDD D-159, D-316, D-346]
  - Isométrica com aparência 3D, cores vibrantes, volume e **4 orientações reais**, só para móveis e não para personagens [ORIENTAÇÃO A2]
- **Liberdade de composição:** desenho de cada móvel em cada orientação.
- **Atenção:** a A1 desenha blocos simples [AMOSTRA]. Fazer as 4 orientações reais de cada móvel é um trabalho grande. Vou propor um móvel por etapa.

## M6. Refeitório
- **Layout [ORIENTAÇÃO A2]:**
  - 8×8 tiles
  - Pia e bebedouro no canto superior esquerdo
  - Porta no canto superior direito
  - Armários no canto inferior esquerdo
  - Geladeira e micro-ondas no canto inferior direito
  - Mesa 2×2 no centro, com 4 cadeiras
- **Liberdade de composição:** posições exatas e lugar no andar de cima, mantendo a circulação.
- **Comportamento:** **não localizado como regra confirmada.**
  - **No GDD [GDD D-393]:** existe só a direção. O refeitório é comprável e expansível e recupera estamina. O jogador pode impedir o descanso, e quem se exaure pede as contas.
  - **Os números estão só na P-19 [PROPOSTA].** São estes:
    - Estamina de 0 a 100. Atendimento gasta 4 e reposição gasta 2.
    - Abaixo de 30, o vendedor fica 20% mais lento.
    - Abaixo de 40, vai descansar.
    - No refeitório, recupera 10 a cada 10 s.
    - 3 exaustões no mês fazem ele pedir as contas.
  - **Divergência com a P-19:** ela fala em refeitório de 3×3 com 2 lugares, R$ 3.000, expansível até 6 lugares. Você pediu 8×8 com 4 cadeiras.
  - Procurei também nos 4 chats antigos. Eles são de 06 e 07/12, de antes desse tema.

## M7. Balcão do caixa: ISOLADO [PENDENTE]
- **Contradição 1:** "balcão único de ponta a ponta" [GDD D-348] contra balcão 1×5 [GDD D-360]. Não vou resolver.
- **O que vale sem depender dela:**
  - Operadoras atrás do balcão [GDD D-360]
  - Fila única sem limite [GDD D-362, D-447]
  - Até 3 atendimentos por vez [GDD D-362]
  - Tempo no caixa [GDD D-446]
- **Na implementação:** fica um módulo separado, com o tamanho num único parâmetro e um marcador "pendente" na tela.

## M8. Simulação (etapas seguintes, conforme o plano)
- **Já definido no [GDD]:**
  - Tempo: D-203 a D-206, D-211
  - Fim do expediente: D-287
  - Dinheiro inicial de R$ 15.000: D-327
  - Equipe inicial: D-251, D-382, D-385
  - Clientes por dia: D-443
  - Lotação e fila externa: D-444, provisórios
  - Duelo e barra: D-441, D-442
  - Corações em pontos: D-403
  - Caixa: D-446, D-447
  - Estoque: D-396, D-354, D-232
  - Reposição: D-281, D-328, D-398
  - Salvamento por dia: D-428
- **[PENDENTE]:**
  - Efeitos extras dos status (D-442)
  - Agilidade da operadora inicial
  - O que acontece ao fechar o app no meio do dia
  - Perda de reputação de quem sai da fila (D-279)

## Futuro: NÃO implementar agora
- Portáteis, sofás, camas e máquinas de lavar
- Níveis comum e premium, e evolução
- Clientes comum, premium e VIP
- Marcas, contratos, eventos e concorrente
- Trilha de títulos, conquistas e skins
- Carnêzinho, metas, treinamento e demissão
- Contratação paga e cartas no fechamento
- Expansão do refeitório
- Assistente
- Telas de Funcionários, Marcas e Eventos

## Divergências com o GDD, para registro futuro
1. Andar de cima: 14×18 na A2 contra 14×14 do GDD (D-317).
2. HUD: inferior e expansível na A2 contra painel vertical de 1/3 da largura do GDD (D-321, D-351).
3. Refeitório: 8×8 com 4 lugares contra a P-19, que é proposta.
4. Balcão: contradição D-348 × D-360, ainda aberta.

## Dúvidas que bloqueiam
1. **Comportamento no refeitório:** você quer que eu use a P-19 como regra da A2, ou passa a especificação que mencionou? Só isso bloqueia o M6.
2. **Arraste da prévia com câmera livre:** minha [PROPOSTA] é esta. Um arraste que começa sobre a prévia move a prévia. Um arraste que começa fora dela move a câmera. O toque reposiciona a prévia. Bloqueia o M4.
3. **Entrada e pilar:** você define a posição da entrada e como centralizar o pilar na largura 15? Ou eu componho e marco como provisório? Bloqueia o M1.
4. **Zoom:** contínuo ou em 3 níveis? Bloqueia o M2.

**Primeira etapa que proponho, para você autorizar:** M0 + M1 + M2. São a estrutura, os dois pavimentos, a câmera e a pinça, ainda sem construção nem simulação.

---

# Esclarecimentos posteriores do Ítalo

## Mensagem do Ítalo de 09/12/2026 (respostas às dúvidas e autorização da etapa 1)

Revisei a especificação. Vamos esclarecer as pendências:
M6 — Comportamento do refeitório
A especificação correta para a Amostra 2 é:

* A recuperação de estamina começa automaticamente quando o funcionário entra no refeitório.
* Não depende de sentar ou interagir com equipamentos.
* O funcionário pode circular, beber água, pegar comida, utilizar o micro-ondas ou sentar.
* A recuperação continua independentemente dessas atividades.
* Sentar é opcional.
* As quatro cadeiras não limitam a capacidade de descanso.
* As interações com pia, bebedouro, geladeira e micro-ondas serão simples, com aproximação e movimento de braço.
* Não precisamos de animações elaboradas nesta versão.

Não utilize os valores numéricos da P-19 como regras confirmadas. A velocidade e os valores de recuperação continuam pendentes.
M2 — Zoom
Utilize três níveis de zoom, conforme o estudo visual.
A câmera será controlada por gestos de arraste e pinça, sem botões de zoom.
A visualização dos pavimentos deverá acompanhar o nível de zoom, respeitando o estudo visual da HUD inferior.
M1 — Entrada e pilar
Você tem liberdade para compor visualmente o layout, respeitando:

* Térreo de 15×24 tiles.
* Pilar central de 2×2.
* Entrada com tapete vermelho.
* Mínimo de três tiles para a entrada e área livre de 3×2.
* Demais regras de posicionamento já registradas no GDD.

Não precisamos definir coordenadas exatas antecipadamente. Apresente a composição para avaliação.
M4 — Gestos de construção e câmera
Para evitar conflitos:

* Arraste iniciado sobre a prévia movimenta o objeto.
* Arraste iniciado fora da prévia movimenta a câmera.
* A prévia permanece ativa durante a movimentação da câmera.
* Os gestos devem ser diferenciados para evitar movimentações acidentais.

AUTORIZAÇÃO
Autorizo a implementação de M0 + M1 + M2.
O escopo desta primeira etapa é exclusivamente:

* Estrutura independente da Amostra 2.
* Dois pavimentos.
* Composição visual inicial da loja.
* Câmera.
* Três níveis de zoom.
* Controle por pinça.
* Alternância visual dos pavimentos.

Não implemente ainda construção, refeitório funcional, funcionários ou simulação.
Preserve integralmente o protótipo original e a Amostra 1.
Antes de começar, informe os arquivos que serão criados e apresente brevemente o plano de implementação, conforme nosso processo de trabalho.

## Mensagem do Ítalo de 09/12/2026 (correção do refeitório)

A primeira etapa está boa, mas identifiquei um ajuste necessário no layout do andar superior.
Quero deslocar o refeitório inteiro para baixo, mantendo sua posição horizontal atual.
Ele deve ficar o mais próximo possível da extremidade inferior direita do pavimento, sem sair dos limites da área construída.
Importante:

* Manter a dimensão de 8×8 tiles.
* Não alterar a disposição interna dos móveis.
* Não alterar a posição relativa da porta, pia, bebedouro, armários, geladeira, micro-ondas, mesa e cadeiras.
* Preservar a circulação interna.
* Não modificar escada, estoque, pilar, câmera, zoom, HUD ou qualquer outro elemento.

Faça somente essa correção e apresente novamente a Amostra 2 para avaliação.
Não avance para a próxima etapa.

## Escolha do Ítalo no cartão de decisão (09/12/2026)

Pergunta: "Como resolver o refeitório, que encosta no pilar ao descer?"
Opção escolhida pelo Ítalo: **"Pilar só no térreo"**: "O pilar deixa de aparecer no andar de cima, e o refeitório desce para o canto inferior direito (linhas 10 a 17). Isso altera o pilar."

Resultado aplicado na Amostra 2: refeitório nas colunas 7 a 14 e linhas 10 a 17 do andar de cima; pilar só no térreo (divergência 7 em `amostra2/DIVERGENCIAS.md`).
