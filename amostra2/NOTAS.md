# Amostra jogável 2 — Notas por etapa

Implementação independente. O protótipo original (artifact 580fe815), a Amostra 1 (artifact 6f31b41a, `amostra/index.html`), o GDD e os estudos em `planos/` **não foram alterados**.

Arquivos: `index.html`, `css/estilo.css`, `js/config.js` (valores com fonte), `js/mundo.js` (plantas), `js/render.js` (desenho), `js/camera.js` (gestos, zoom, pavimento), `js/hud.js` (barra e selo), `js/main.js` (início).

## Etapa 1 — M0 + M1 + M2 (09/12/2026)

### Implementado [AMOSTRA]
- Estrutura própria da Amostra 2.
- **Térreo 15×24** [GDD D-317]:
  - escada à esquerda, com 9 degraus de 3 tiles e fixa [GDD D-348, D-353, D-356]
  - pilar 2×2 central [GDD D-348], transparente no zoom aproximado
  - entrada com área livre 3×2 e tapete vermelho fixo, centrada na frente [GDD D-262, D-363]
  - batentes da porta [COMPOSIÇÃO]
- **Andar superior 14×18, posição C** [ORIENTAÇÃO A2]:
  - chegada da escada e vão [ESTUDO VISUAL]
  - estoque 3×3 com porta e placa "ESTOQUE", sem interior [GDD D-317]
  - porta a 4 passos da chegada, no canto superior esquerdo [GDD D-449]
  - faixa "Caixa: pendente", sem balcão [PENDENTE]
  - refeitório 8×8 só como desenho, sem função
- **Ligação entre os pavimentos** [ESTUDO VISUAL]: linha tracejada azul com setas, guias tracejadas nos cantos e escada com altura constante.
- **Câmera e zoom:**
  - arraste com 1 dedo e pinça com 2 dedos, sem botões de zoom
  - 3 níveis: durante a pinça o zoom acompanha os dedos; ao soltar, encaixa no nível mais próximo, com animação de 200 ms
  - **pavimento automático:** níveis 1 e 2 mostram o andar superior; o nível 3 mostra o térreo
  - a troca só acontece ao soltar e mantém a mesma região da planta na tela
  - o selo do topo avisa "ao soltar: térreo" e mostra o nível atual com 3 pontos
  - trava de toque de 400 ms depois da troca [ESTUDO VISUAL, proposta]
  - um toque com menos de 8 dp de movimento não move a câmera
  - no computador, roda do mouse ou pinça do touchpad
- **Refeitório como ícone no nível 1** [ESTUDO VISUAL].
- **HUD inferior** com os 5 botões do estudo. Só "Ver loja" funciona; os outros avisam "próximas etapas".
- **Leveza:** a loja é desenhada uma vez em SVG `<defs>`. Os gestos só mudam a transformação, no máximo uma vez por quadro, e a cena só é remontada ao trocar de nível. Não há laço de redesenho.

### Escolhas de composição, para avaliação
- **Pilar:** x 7–8 e y 11–12. Como a largura 15 é ímpar, ele fica meio tile à direita do centro.
- **Entrada:** x 6–8 na borda da frente, que é a borda y = 24.
- **Refeitório:** na versão 1, x 7–14 e y 3–10. Depois mudou: ver a Correção 1.1.
- **Cantos do refeitório:** lidos na planta, com o fundo como "superior".
  - pia e bebedouro no canto superior esquerdo
  - porta no canto superior direito (na versão 1.1 abre para a linha y = 9)
  - armários no canto inferior esquerdo
  - geladeira e micro-ondas no canto inferior direito
  - mesa 2×2 no centro, com 4 cadeiras

### Testado de verdade
Testei no Chrome automatizado, com toque simulado por eventos de toque reais (CDP) e telas de 411×914, 360×780, 914×411, 800×1280 e 1280×800. Nenhum erro apareceu no console.
- Pinça do nível 1 para o 2: o andar superior continua ativo.
- Pinça do nível 2 para o 3: o selo avisa "ao soltar: térreo" e, ao soltar, o térreo vira o ativo.
- Pinça de afastar do nível 3 para o 1: o andar superior volta.
- Arraste com 1 dedo move a câmera.
- Toque curto não move a câmera.
- Pinça pequena volta ao mesmo nível.
- "Ver loja" volta ao nível 1, com o andar superior ativo.
- Roda do mouse encaixa no nível 2.

### Falta testar no aparelho real
- Pinça e arraste num celular e num tablet de verdade.
- Desempenho no Galaxy A56 (D-437).
- Legibilidade no nível 1 em retrato: no retrato a loja fica pequena.
- Se os limiares dos 3 níveis e os 400 ms da trava estão confortáveis.

### Pendente
- Balcão do caixa: D-348 × D-360.
- Valores da recuperação de estamina no refeitório.
- Valores reais dos níveis de zoom e da trava.
- Arte final em pixel art: hoje são blocos simples, como nos estudos.

### Correção 1.1 (09/12/2026, pedida pelo Ítalo)
- Refeitório deslocado para baixo, mesma posição horizontal: de x 7–14, y 3–10 para **x 7–14, y 10–17** (canto inferior direito do andar de cima, encostado nas bordas). Móveis e porta deslocados juntos (+7 linhas): disposição interna e posições relativas iguais.
- Descer o refeitório colidia com o pilar (x 7–8, y 11–12). Escolha do Ítalo no cartão: **o pilar aparece só no térreo**; o andar de cima não mostra mais o segmento do pilar.
- Sem colisão com vão da escada (x 1–3, y 7–12), estoque (x 1–3, y 0–2) nem faixa do caixa (y 0–1). Corredor x 4–6 e o corredor do fundo continuam livres; a porta do refeitório abre para a linha y = 9.
- Nada mais mudou (escada, estoque, pilar do térreo, câmera, zoom, HUD).
- Testado: mesma bateria automatizada (5 tamanhos de tela, pinça, arraste, toque, 3 níveis, troca de pavimento, Ver loja), sem erros.
- Observação visual: no zoom intermediário, a linha azul tracejada da escada passa por cima do refeitório na tela (é só sobreposição de desenho; não há colisão na planta).

### Correção 1.2 (08/12/2026, pedida pelo Ítalo) — zoom contínuo, sem encaixe

**Problema relatado:** a pinça era reconhecida, mas a troca de pavimento e o ajuste fino da escala só pareciam acontecer depois de soltar os dedos.

**Diagnóstico:** a escala já acompanhava os dedos a cada quadro, mas (1) o conteúdo da cena (pavimento ativo, transparência do pilar, ícone × móveis do refeitório, escala da etiqueta "Caixa: pendente") só era remontado quando o nível confirmado mudava — ou seja, só ao soltar — e (2) ao soltar, a câmera sempre era empurrada, com animação de 200 ms, para o nível fixo mais próximo (1×, 1,6× ou 2,6×). Essa correção animada era o salto mais visível da tela, dando a impressão de que "o zoom só acontece ao soltar".

**Implementado [AMOSTRA]:**
- Zoom livre e contínuo durante a pinça, sem pontos obrigatórios de parada; ao soltar, a câmera permanece exatamente na escala alcançada (só clampada entre o mínimo e o máximo), sem nenhum encaixe nem animação corretiva. A roda do mouse/touchpad segue a mesma regra.
- A cena inteira (os dois pavimentos, o pilar, o ícone e os móveis do refeitório, a etiqueta) passa a ser montada **uma única vez**; a cada quadro só mudam a transformação da câmera e a opacidade de cada parte, numa mistura contínua (sem laço de redesenho, como antes).
- Os três valores de zoom (1×, 1,6×, 2,6×) continuam existindo, agora só como referência: entre 1,6× e 2,6× o pavimento ativo passa de andar superior para térreo em mistura contínua (crossfade); entre 1× e 1,6× os móveis do refeitório passam do ícone para o desenho completo, também em mistura contínua. Os pontinhos do selo continuam indicando o nível de referência mais próximo, só como indicador visual.
- A etiqueta "Caixa: pendente" passa a acompanhar a escala ao vivo (antes usava a escala do nível confirmado, e desalinhava durante a pinça).
- A trava de toque (400 ms) passa a disparar quando o pavimento ativo muda de identidade (térreo×superior) durante o próprio gesto, em vez de depender de um "soltar" discreto.
- Ponto de referência da pinça, a função "Ver loja" e os demais comportamentos já aprovados foram preservados.

**Testado [TESTADO]:** script próprio com Chromium headless (Playwright) e toque simulado via protocolo do Chrome (CDP, mesma técnica das etapas anteriores), nos 5 tamanhos de tela já usados (411×914, 360×780, 914×411, 800×1280, 1280×800):
- Zoom contínuo confirmado numericamente: a cada passo da pinça, a escala e as opacidades de mistura (pavimento e ícone×móveis) avançam de forma gradual e proporcional ao gesto, sem saltos — inclusive passando pelos dois limiares (1,6× e 2,6×) com valores intermediários de opacidade (nem 0 nem 1).
- Ao soltar num valor de zoom que não é nenhum dos 3 níveis de referência, a escala permanece idêntica imediatamente após soltar e meio segundo depois, sem nenhuma correção.
- A etiqueta "Caixa: pendente" conferida ponto a ponto: sua escala inversa bate com 1/escala da câmera em cada instante da pinça (diferença desprezível, de arredondamento).
- A trava de toque dispara quando o gesto cruza de um pavimento para o outro, e se desfaz sozinha depois dos 400 ms.
- Nenhum erro no console em nenhum dos 5 tamanhos.
- "Ver loja" continua funcionando (volta ao nível mais afastado, andar superior ativo).

**Falta testar [PENDENTE]:** pinça e arraste num celular e num tablet de verdade (igual à etapa 1); sensação da velocidade do crossfade nos dois limiares no aparelho real.

### Correção 1.3 (08/12/2026, pedida pelo Ítalo) — o andar de cima volta a descer com o zoom

**Pedido:** recuperar a ideia visual de o andar de cima descer gradualmente em direção ao térreo conforme o zoom aumenta (e subir de volta no sentido contrário), sem reintroduzir o encaixe em 3 níveis.

**Levantamento:** conferi o código da própria Amostra 2 (antes de qualquer correção de hoje) e o estudo visual "Comparativo dos dois pavimentos" (artifact `9b528dae`), a referência original do conceito. Essa descida animada **nunca chegou a ser implementada** em nenhum dos dois: a Amostra 2 sempre desenhou o andar de cima numa posição fixa na tela, só trocando instantaneamente qual andar aparecia; e o próprio estudo visual registra isso como pendência, não como algo pronto ("a transição animada de separação e o fade curto não foram simulados aqui... para não pesar"). Portanto esta não é uma restauração — é a primeira vez que essa ideia é implementada de fato, como extensão do zoom contínuo da Correção 1.2.

**Implementado [AMOSTRA]:**
- A separação entre os pavimentos (hoje fixa em 240 px) passa a ser calculada ao vivo, a cada quadro, a partir da mesma mistura contínua já usada para o crossfade de opacidade: separação = 240 px × mistura do andar superior. Em zoom afastado ela vale 240 px (posição normal); conforme o zoom aumenta, encolhe continuamente até 0 (colada no térreo); no sentido inverso, volta a crescer — nos dois sentidos, sem saltos.
- A linha de conexão tracejada (escada → andar de cima) e as guias tracejadas dos quatro cantos passam a ser recalculadas a cada quadro com essa mesma separação ao vivo, em vez de terem o comprimento fixo de antes — encolhem junto com a descida e, como a opacidade delas usa a mesma mistura, desaparecem suavemente no mesmo ritmo, sem ficar sobrepostas ou compridas demais quando os pavimentos estão quase colados.
- Protegido matematicamente para a separação não inverter nem virar uma linha ao contrário quando chega perto de zero (ela some num ponto, de forma limpa).
- Preservados integralmente: zoom livre e contínuo, ausência de encaixe nos 3 níveis, ponto de referência da pinça, troca de pavimento em tempo real e os demais comportamentos já aprovados.

**Testado [TESTADO]:** mesmo script de Chromium headless com toque simulado via CDP, nos 5 tamanhos de tela:
- A posição vertical do andar de cima e a opacidade de todo o grupo (piso, paredes, refeitório, etiqueta) avançam exatamente juntas e de forma gradual em toda a faixa de zoom, nos dois sentidos (subindo e descendo o zoom).
- A linha de conexão e as guias são recalculadas a cada quadro (confirmado pela mudança do próprio conteúdo desenhado) e, no zoom do térreo, colapsam em um ponto (sem inverter nem aparecer do avesso).
- Nenhum erro no console em nenhum dos 5 tamanhos.
- Ao soltar os dedos em qualquer ponto do meio da transição, tudo (zoom, posição do andar de cima, opacidades) permanece exatamente onde estava.

**Falta testar [PENDENTE]:** sensação da velocidade e da distância de descida no aparelho real (ainda não avaliada fora do automatizado).

### Correção 1.4 (09/12/2026, pedida pelo Ítalo) — pinça mais sensível e transição entre pavimentos mais rápida

**Pedido:** (1) pinça mais sensível (menos movimento dos dedos para mais zoom, nos dois sentidos); (2) o andar superior começar a descer e desaparecer muito mais cedo, sem exigir ampliação exagerada; (3) manter só duas visualizações funcionais de pavimento (superior / térreo), com zoom livre e contínuo, sem paradas fixas.

**Levantamento:** os 3 valores de `NIVEIS` ([1, 1.6, 2.6]) já não controlavam 3 pavimentos — `PAV_NIVEL` (3 estados) estava morto desde a Correção 1.2 — mas ainda serviam de referência para duas misturas contínuas: a troca de pavimento (`mixG`, usando `NIVEIS[1]`–`NIVEIS[2]`, ou seja só o último terço do zoom) e a troca de ícone↔móveis completos do refeitório (`mixF`, usando `NIVEIS[0]`–`NIVEIS[1]`). Isso fazia a descida do andar começar tarde (só depois de 1,6×) e terminar só no zoom máximo (2,6×) — daí a sensação de transição lenta. A pinça, por sua vez, convertia a razão de distância dos dedos direto em zoom (`f = f₀ × d/d₀`, resposta 1:1).

**Implementado [AMOSTRA]:**
- **`config.js`:** `NIVEIS` passa a ter só os dois extremos, `[1, 2.6]` (andar superior / térreo), sem parada fixa no meio. Os antigos papéis de `NIVEIS[1]` viram parâmetros próprios: `DESCE_INI = 1,0` / `DESCE_FIM = 1,5` (faixa em que o andar desce e perde opacidade — começa no próprio zoom mínimo e termina bem antes do máximo) e `MOVEIS_INI = 1,0` / `MOVEIS_FIM = 1,3` (faixa do ícone↔móveis completos do refeitório, ajustada para terminar um pouco antes do andar sumir de vista). Novo parâmetro `PINCA_SENS = 1,8`. `PAV_NIVEL`/`NIVEL_ICONE` (já mortos) ficaram só como referência histórica, comentados como tal.
- **`camera.js`:** `mixG` e `mixF` passam a ler `DESCE_INI`/`DESCE_FIM` e `MOVEIS_INI`/`MOVEIS_FIM` em vez de índices de `NIVEIS`. Na pinça (só nela — roda do mouse/trackpad continua igual), a razão de distância dos dedos passa por um expoente antes de virar zoom: `f = f₀ × (d/d₀) ^ PINCA_SENS`, simétrico para afastar e para aproximar os dedos; o ponto de referência do gesto não muda (mesma lógica de `zoomEm`/`G.pin.w`).
- Preservados integralmente: zoom livre e contínuo (sem encaixe), ponto de referência da pinça, descida ao vivo do andar de cima já implementada na Correção 1.3, layout, refeitório e demais comportamentos já aprovados.

**Testado [TESTADO]:** script de Chromium headless com toque simulado via CDP:
- Sensibilidade da pinça conferida numericamente: para várias pinças pequenas e isoladas (2%, 4%, 6%, 8% de variação na distância dos dedos), o zoom alcançado bateu com a fórmula `f = f₀ × (d/d₀)^1,8` com diferença desprezível, nos dois sentidos (afastar e aproximar os dedos testados separadamente).
- Faixa de descida conferida nos valores exatos: em zoom 1,25× (meio de 1,0–1,5) a opacidade do andar superior está em 0,5; em 1,5× (fim da faixa) está em 0 — ou seja, o andar some por completo a menos de um terço do caminho até o zoom máximo (2,6×).
- Ponto de referência da pinça: o ponto do mundo sob o centro do gesto foi conferido antes, no meio e depois de uma pinça fora do centro da tela — permanece o mesmo.
- Retorno suave conferido: ao inverter o gesto (aproximar os dedos de volta), a sequência de valores de zoom é monotônica e sem saltos.
- Roda do mouse conferida separadamente: continua usando a fórmula antiga (`f × exp(-deltaY × 0,0015)`), sem o expoente da pinça.
- Repetido nos 5 tamanhos de tela de sempre (411×914, 360×780, 914×411, 800×1280, 1280×800): nenhum erro no console, selo da HUD mostrando só 2 pontos (duas visualizações).

**Falta testar [PENDENTE]:** sensação da sensibilidade e da velocidade da transição num aparelho real (toque de verdade, não simulado); calibrar `PINCA_SENS`, `DESCE_FIM` e `MOVEIS_FIM` depois dessa avaliação, se necessário.

### Correção 1.5 (09/12/2026, pedida pelo Ítalo) — faixa estável para observar o andar superior, pinça menos sensível e móveis do refeitório sempre visíveis

**Pedido, depois de avaliar a Correção 1.4:** (1) reduzir moderadamente a sensibilidade da pinça, sem voltar ao comportamento original; (2) os móveis do refeitório não devem mais desaparecer no zoom mínimo; (3) o andar superior precisa de uma faixa de zoom em que fique totalmente visível e parado, antes de começar a descer — sem eliminar a transição já construída, só adiando o início dela.

**Levantamento:** `DESCE_INI` estava em 1,0 (o próprio zoom mínimo), então a descida do andar começava no primeiro milímetro de pinça, sem nenhuma faixa de observação antes. Separadamente, o refeitório tinha uma troca própria (`MOVEIS_INI`/`MOVEIS_FIM`, com `mixF`) entre os móveis de verdade (`l2-moveis-full`) e um ícone genérico de garfo-e-faca (`l2-icone`, de `render.js`) — com `MOVEIS_INI = 1,0`, no zoom mínimo os móveis de verdade já estavam com opacidade 0 e só o ícone aparecia.

**Implementado [AMOSTRA]:**
- **`config.js`:** `PINCA_SENS` de 1,8 para **1,4** (sensibilidade reduzida, mas bem acima do comportamento 1:1 original). `DESCE_INI` de 1,0 para **1,35** e `DESCE_FIM` de 1,5 para **1,9**: de 1,0× a 1,35× o andar superior agora fica 100% parado e visível (faixa nova, para observação); dali até 1,9× ele desce e perde opacidade de forma gradual, igual a antes, só começando mais tarde; de 1,9× a 2,6× o térreo fica em foco estável. `MOVEIS_INI`/`MOVEIS_FIM` removidos.
- **`camera.js`:** `mixF` removida. Os móveis do refeitório (`l2-moveis-full`) passam a ter opacidade fixa 1 e o ícone (`l2-icone`) opacidade fixa 0, ambos ajustados uma única vez (não mais a cada quadro) — a visibilidade de ambos passa a vir só da opacidade do grupo do andar de cima (`l2-sup`), a mesma que já controla piso, paredes e estoque. Nenhuma posição, dimensão ou desenho dos móveis foi alterado — só a lógica de quando aparecem.
- Preservados integralmente: zoom livre e contínuo, ponto de referência da pinça, as duas visualizações de pavimento (sem parada fixa), a descida ao vivo do andar de cima, layout, refeitório (desenho) e demais comportamentos já aprovados.

**Testado [TESTADO]:** mesmo script de Chromium headless com toque simulado via CDP, nos 5 tamanhos de tela de sempre:
- No repouso (zoom mínimo) e numa pinça pequena (10% de variação na distância dos dedos, ainda dentro da faixa 1,0–1,35): o andar superior permanece com opacidade 1 e os móveis do refeitório com opacidade 1 (ícone em 0) nos dois casos — confirmando a faixa de observação e que os móveis não somem mais.
- Em 1,35× exato: opacidade do andar ainda em 1 (início da descida, não antes). Em 1,625× (meio da nova faixa 1,35–1,9): opacidade em 0,5 exata. Em 1,9× exato: opacidade em 0 e o selo já indica "Térreo".
- Sensibilidade conferida numericamente com o novo expoente (1,4): afastar os dedos 8% leva de 1,0× a 1,1138× (bate com `1,08^1,4`); aproximar os dedos 8% a partir daí volta exatamente a 1,0× — simétrico.
- Ponto de referência da pinça conferido antes/depois de um gesto fora do centro da tela: permanece o mesmo.
- Nenhum erro no console em nenhum dos 5 tamanhos; selo da HUD continua mostrando só 2 pontos.

**Falta testar [PENDENTE]:** sensação real no aparelho (toque de verdade); confirmar se a largura das três faixas (parado / descendo / térreo) está confortável no celular e no tablet.

### Correção 1.6 (09/12/2026, pedida pelo Ítalo) — "ímã" da câmera na pinça: resistência ao entrar na transição, atração ao completá-la

**Pedido:** uma sensação de ímã na pinça, em duas partes. (1) Resistência: ao chegar perto de `DESCE_INI`, uma pequena "grudadinha" — vencida ao continuar o gesto, sem travar nem saltar. (2) Atração: o jogador não deve conseguir deixar a câmera parada no meio-termo entre os dois pavimentos — ao ultrapassar 80% do caminho em qualquer sentido, a câmera completa sozinha a transição até o lado mais próximo (andar superior ou térreo), de forma suave, mesmo que o gesto pare ou os dedos saiam da tela; uma reversão clara do gesto cancela a atração na hora. Só na pinça; roda e trackpad inalterados.

**Levantamento:** a pinça convertia a razão de distância dos dedos direto em zoom, sem nenhum ponto de atrito. Para a resistência, bastava reformatar essa conversão bem perto de `DESCE_INI`, sem guardar nada entre quadros (função pura). Já a atração — "completar sozinha mesmo que o gesto pare" — exige o oposto: um estado que sobrevive entre quadros e continua avançando por um tempo próprio, independente de novos eventos de toque. As duas coisas não podiam usar a mesma técnica.

**Implementado [AMOSTRA]:**
- **`config.js`:** `RESIST_FORCA = 0,025` e `RESIST_LARG = 0,06` (força e largura da resistência, centrada em `DESCE_INI`); `ATRAI_FRACAO = 0,8` e `ATRAI_DUR = 180` ms (a partir de quantos % da mistura, em qualquer sentido, a atração entra em ação, e por quanto tempo dura o deslize).
- **`camera.js`:**
  - `resistir(f)`: função sem estado que usa um "bump" suave (baseado na mesma curva de suavização já usada no crossfade, com derivada zero nas bordas — sem nenhum kink) para atrasar levemente o valor da pinça perto de `DESCE_INI`, nos dois sentidos. Fora dessa janela estreita, devolve o valor exatamente como veio.
  - Um pequeno estado de atração (`ATR`), ativado quando o valor da pinça (já com a resistência aplicada) cruza 80% do caminho da mistura para qualquer lado, na direção certa (subindo rumo ao térreo ou descendo rumo ao superior). Enquanto ativo, a cada quadro a câmera recebe o maior valor (indo pro térreo) ou o menor valor (voltando pro superior) entre o que a pinça está pedindo naquele instante e o que o deslize (com a mesma curva suave, ao longo de `ATRAI_DUR`) já alcançou sozinho — nunca anda para trás em relação a qualquer um dos dois. Isso faz o deslize nunca brigar com um gesto mais rápido que ele, e nunca precisar de "encaixe": ele só preenche o que falta quando o gesto para antes do fim.
  - A cada quadro em que a atração está ativa, `aplicar()` se reagenda sozinha (via `requestAnimationFrame`), então o deslize continua mesmo que não chegue nenhum evento de toque novo — inclusive depois de soltar os dedos.
  - Cancelamento: se o gesto reverte claramente (volta a cruzar o mesmo limiar de 80%/20% para dentro da faixa livre), a atração é desativada na hora e o controle volta inteiro para a pinça, sem terminar o percurso à força.
  - "Ver loja" cancela qualquer atração em curso, para não puxar a câmera de volta depois do reset.
  - Preservados integralmente: zoom livre e contínuo, ponto de referência da pinça, a sensibilidade e a faixa de descida já ajustadas, os móveis sempre visíveis, layout e demais comportamentos já aprovados. Nenhuma mudança em `roda()` (mouse/trackpad).

**Testado [TESTADO]:** script de Chromium headless com toque simulado via CDP:
- Resistência: pinçando até o valor bruto 1,35 (exatamente `DESCE_INI`), o zoom efetivo medido foi 1,325 — exatamente 0,025 de atraso (`RESIST_FORCA`), confirmando a resistência no pico.
- Atração, indo para o térreo: ao cruzar o limiar (zoom bruto ≈1,80) e **parar os dedos sem nenhum novo evento de toque**, o zoom subiu sozinho, quadro a quadro (1,801 → 1,837 → 1,875 → 1,898 → 1,9) e parou exatamente em 1,9 (`DESCE_FIM`), sem ultrapassar.
- Mesmo teste **soltando os dedos no meio do deslize**: o zoom continuou subindo sozinho até 1,9 e parou lá, confirmando que a atração não depende dos dedos continuarem na tela.
- Cancelamento: ao cruzar o limiar e, em seguida, reverter claramente o gesto (voltar para zoom ≈1,5, bem dentro da faixa livre), o zoom efetivo ficou exatamente nos 1,5 pedidos pela pinça — não foi puxado de volta para 1,9. A atração foi cancelada corretamente.
- Atração espelhada, voltando para o andar superior: partindo do térreo (2,0×) e revertendo o gesto até cruzar o limiar de volta (≈20% da mistura), com os dedos parados o zoom desceu sozinho e parou exatamente em 1,35 (`DESCE_INI`).
- Suavidade: repetido nos 5 tamanhos de tela de sempre, a opacidade do andar superior durante o deslize automático caiu de forma monótona (sem subir em nenhum momento) e sem saltos maiores que ~0,05 por quadro de 25 ms — nenhum salto brusco de escala ou de opacidade.
- Roda do mouse: testada separadamente com várias "rodinhas" — o zoom seguiu só a fórmula de sempre (`f × exp(-deltaY×0,0015)`, acumulada), sem nenhum gatilho de resistência ou atração.
- Nenhum erro no console em nenhum dos 5 tamanhos; selo da HUD continua mostrando só 2 pontos.

**Falta testar [PENDENTE]:** sensação real da resistência e da atração num tablet de verdade (toque real, não simulado) — é o próximo passo, a pedido do Ítalo; calibrar `RESIST_FORCA`/`RESIST_LARG`/`ATRAI_FRACAO`/`ATRAI_DUR` depois dessa avaliação, se necessário.

### Correção 1.7 (09/12/2026, pedida pelo Ítalo) — ao soltar a pinça no meio da transição, completar sozinha para o pavimento mais próximo

**Pedido:** enquanto a pinça estiver ativa, a sobreposição gradual entre os pavimentos continua permitida e desejada. Mas ao soltar os dedos, a câmera nunca deve ficar parada com os dois pavimentos semitransparentes e sobrepostos — deve identificar qual pavimento está mais próximo (andar superior ou térreo) e completar suavemente a transição para ele, sem salto, reaproveitando a resistência e a atração magnética já implementadas, e sem alterar roda/trackpad.

**Levantamento:** o fim da pinça (`up()`, quando o 2º dedo é solto) só desarmava `G.pin`, sem nenhuma verificação do ponto em que a mistura (`mixG`) tinha ficado. A atração já existente (Correção 1.6) só entra em ação **durante** a pinça, ao cruzar 80%/20% do caminho — a faixa do meio (20%–80%) ficava sem nenhuma solução se o gesto terminasse ali, deixando os dois pavimentos sobrepostos como estado final.

**Implementado [AMOSTRA]:** só em `camera.js` (sem mudanças em `config.js`, conforme pedido):
- Nova função `fecharNoMaisPerto()`: ao soltar a pinça, se `mixG(E.f)` estiver estritamente entre 0 e 1 (câmera realmente no meio) **e não houver nenhuma atração já em andamento**, identifica o pavimento mais próximo com o mesmo corte de 50% já usado pelo resto da câmera (`mixG >= 0,5` → térreo, senão → andar superior) e cria o mesmo tipo de estado de atração (`ATR`) já existente, iniciando no valor exato em que a pinça parou. Reaproveita 100% o deslize suave de `ATRAI_DUR` (180 ms) já implementado — nenhum mecanismo novo, nenhum parâmetro novo.
- Chamada a partir do ponto exato em que a pinça deixa de estar ativa (`up()`, na transição de 2 para 1 dedo) — não espera o último dedo sair da tela, porque é nesse instante que o controle do zoom já deixou de ser da pinça.
- Se uma atração já estava em andamento (gesto já tinha cruzado 80%/20% antes de soltar), a função não cria uma segunda: a atração existente simplesmente continua, sem duplicar nem conflitar.
- Preservados integralmente: zoom livre e liberdade total de movimento enquanto os dedos estão na tela (nada muda durante o gesto, só no instante da soltura), a resistência, a atração já existente, a cancelação por reversão clara do gesto, layout, refeitório e o comportamento de roda/trackpad (`roda()` não foi tocada).

**Testado [TESTADO]:** script de Chromium headless com toque simulado via CDP, soltando um dedo de cada vez (como num toque real):
- Soltura em vários pontos do meio, nos dois sentidos: com a mistura medida no instante exato da decisão (instrumentado por um teste à parte) em 0,14 / 0,30 / 0,32 / 0,38 / 0,44 / 0,45 / 0,51 / 0,52 / 0,66 / 0,66 — toda vez abaixo de 0,5 terminou exatamente em 1,35 (andar superior) e toda vez acima de 0,5 terminou exatamente em 1,9 (térreo), nos 5 tamanhos de tela de sempre.
- Soltura bem perto da fronteira dos 50% (0,4973 e 0,5245): cada lado foi para o pavimento correto, sem ambiguidade.
- Soltura depois que a atração já tinha cruzado os 80% (atração já em andamento antes de soltar, confirmado via instrumentação): a trajetória continuou suave até 1,9 sem nenhum salto ou duplicação — a nova função detectou a atração existente e não criou uma segunda.
- Regressão: reversão clara do gesto ainda cancela a atração corretamente com os dedos na tela (de 1,82 para 1,52, não voltou a 1,9); uma pinça lenta cruzando toda a faixa **sem soltar os dedos** continuou acompanhando o gesto livremente, sem nenhum "grudamento" prematuro no meio; a roda do mouse seguiu só a fórmula de sempre, sem nenhum gatilho de resistência/atração.
- Nenhum erro no console em nenhum dos 5 tamanhos.

**Falta testar [PENDENTE]:** sensação real no tablet, soltando a pinça em pontos variados da transição — é o próximo passo, a pedido do Ítalo.

### Correção 1.8 (09/12/2026, pedida pelo Ítalo) — limpeza visual (remoção de linhas de estudo) e pilar mais alto

**Pedido:** dois ajustes visuais, antes de qualquer funcionalidade nova. (1) Remover de vez a linha azul tracejada com setas e círculos que conecta os pavimentos, e as guias tracejadas cinza dos cantos do andar superior — mas só a representação visual, sem tirar nenhuma função técnica que porventura dependesse delas. (2) Deixar o pilar central com aparência mais estrutural (hoje parece um móvel), só aumentando a altura — mesma posição, largura e comprimento; se a altura fosse controlada por um "grid", acrescentar exatamente um; sem alterar a escada.

**Levantamento:** as duas linhas tracejadas eram só decoração do estudo visual original — `ligacao()` (a linha azul com setas, ancorada perto da escada) e `guias()` (as guias cinza dos 4 cantos do andar superior), ambas em `render.js`, escritas a cada quadro por `camera.js` só para desenho (`REF.lig.innerHTML`/`REF.guias.innerHTML`), sem nenhuma outra parte do código ler ou depender do que elas desenhavam. A separação ao vivo entre os pavimentos (`sep`, calculada a partir de `mixG`) já era usada independentemente para deslocar o andar de cima (`REF.sup`) — as linhas só desenhavam POR CIMA dessa separação, nunca a alimentavam. Não havia, portanto, nenhuma função técnica a preservar: a remoção pôde ser completa (código e visual).

Já o pilar (`pilarTerreo()`) tinha sua altura amarrada à mesma constante da escada (`C.ALT_ESCADA`); aumentar só essa constante também deixaria a escada mais alta, o que não foi pedido. Não existe, no projeto, um sistema de grid explícito para altura (ela é um valor contínuo no mesmo espaço de tela da projeção isométrica) — o único módulo vertical formal já em uso é `TILE_H` (16), a mesma grade do plano.

**Implementado [AMOSTRA]:**
- **`render.js`:** funções `guias()` e `ligacao()` removidas por completo, junto com as tags `<g id="l2-guias">`/`<g id="l2-lig">` em `construirCena()` e `montarDefs()`, e a exposição delas em `L2.R`. `pilarTerreo()` passa a usar `C.PILAR_ALT` em vez de `C.ALT_ESCADA`.
- **`camera.js`:** removidas as linhas que escreviam/ajustavam `REF.guias`/`REF.lig` a cada quadro em `aplicar()`, e as que capturavam essas referências em `construir()`. Nada mais foi tocado — `mixG`, `sep`, `zoomEm`, a resistência, a atração e a soltura no meio continuam exatamente como estavam.
- **`config.js`:** nova constante `PILAR_ALT = 65` (= `ALT_ESCADA` 49 + um "grid" de `TILE_H` 16), independente da escada. Posição, largura e comprimento do pilar continuam vindo de `M.pilar` em `mundo.js`, sem nenhuma alteração.

**Testado [TESTADO]:** script de Chromium headless, nos 5 tamanhos de tela de sempre:
- Confirmado por inspeção do DOM e do objeto `L2.R`: os elementos `#l2-guias`/`#l2-lig` e as funções `guias`/`ligacao` não existem mais; só restam, com `stroke-dasharray`, dois elementos sem nenhuma relação com o pedido (o contorno do tapete da entrada e da faixa do caixa pendente) — nada do que foi pedido para remover sobrou.
- `PILAR_ALT` = 65, `ALT_ESCADA` continua em 49 (não mudou); posição/largura/comprimento do pilar (`M.pilar`) continuam `{x:7, y:11, w:2, h:2}`.
- Capturas de tela no zoom mínimo, no meio da transição e no térreo (vertical e horizontal, 5 tamanhos): o pilar aparece visivelmente mais alto e mais fino em proporção, com leitura mais estrutural; nenhuma linha, seta ou círculo de estudo aparece em nenhum dos enquadramentos; nenhum corte do pilar no topo da tela em nenhum zoom testado.
- Regressão completa da câmera: resistência (1,35 → 1,325, igual a antes), atração automática até o térreo soltando os dedos no meio do deslize (chegou a 1,9, igual a antes), soltura no meio sem ter cruzado o limiar (completou sozinha até o pavimento mais próximo, igual a antes), e roda do mouse (mesma fórmula, mesmo valor final) — todos os números bateram exatamente com os já registrados nas Correções 1.6/1.7, nos 5 tamanhos de tela.
- Nenhum erro no console em nenhum dos 5 tamanhos.

**Falta testar [PENDENTE]:** avaliação visual do resultado (pilar e tela limpa) no Artifact, antes de seguir para M3/M4.

### Correção 1.9 (09/12/2026, pedida pelo Ítalo) — escada (e andar superior) 1 grid à esquerda

**Pedido:** mover a escada 1 grid para a esquerda em relação à posição atual; como a chegada/vão do andar superior estavam alinhados com ela, mover junto, na mesma direção. Confirmado por pergunta direta (a mensagem original tinha instruções contraditórias): mover escada x:1→0, e mover a planta inteira do andar superior junto, para não deixar a escada com sobra para fora da borda do andar de cima.

**Levantamento:** a escada do térreo (x:1–3) estava exatamente alinhada com a borda esquerda do andar superior (`C.SUPERIOR.x = 1`). Só mover a escada para x:0 deixaria 1 grid dela "para fora" da planta de cima, que continuaria começando em x:1. Para manter tudo alinhado como está hoje (só deslocado), era preciso mover também a origem do andar superior e, com ela, tudo que é posicionado por coordenada absoluta dentro dele (estoque e sua porta, faixa do caixa pendente, refeitório e sua porta, e cada móvel do refeitório) — cada um 1 grid para a esquerda (x -1).

**Implementado [AMOSTRA]:** só em `mundo.js` e `config.js` (coordenadas; nenhuma lógica de desenho ou de câmera foi tocada — tudo em `render.js`/`camera.js` já deriva a posição de `L2.MUNDO`/`C.SUPERIOR`, então se ajustou sozinho):
- `config.js`: `SUPERIOR.x`: 1 → 0.
- `mundo.js`: `escada.x`: 1→0; `chegada.x`: 1→0; `vao.x`: 1→0; `estoque.x`: 1→0 (porta.x: 2→1, mesma posição relativa); `caixaPendente.x`: 4→3; `refeitorio.x`: 7→6 (porta.x: 14→13); todos os 11 itens de `refeMoveis`: x -1 cada (pia, bebedouro, 2 armários, micro-ondas, geladeira, mesa e as 4 cadeiras) — larguras, profundidades e posições em y não mudaram em nenhum elemento.
- Pilar, entrada e tapete (térreo) não foram tocados — ficam fora da área afetada, sem overlap com a nova posição da escada.

**Testado [TESTADO]:** script de Chromium headless, nos 5 tamanhos de tela de sempre:
- Conferido por leitura direta do estado: `escada`/`chegada`/`vao` em x:0, `SUPERIOR.x` em 0, `estoque` em x:0 (porta x:1), `caixaPendente` em x:3, `refeitorio` em x:6 (porta x:13) — todos exatamente 1 a menos que antes, nos 5 tamanhos.
- Capturas de tela no andar superior e no térreo: a escada aparece deslocada 1 grid à esquerda, com o andar de cima inteiro (estoque, faixa do caixa, refeitório e móveis) acompanhando na mesma posição relativa de antes — sem gap nem sobra na junção da escada com a planta de cima. Pilar e entrada do térreo continuam exatamente onde estavam.
- Regressão da câmera: resistência (1,35 → 1,325) e roda do mouse, idênticos aos valores já registrados — a mudança de coordenadas não afetou a lógica de zoom/pinça/atração, como esperado (tudo deriva da `limites()`/`base()`, recalculadas automaticamente a partir da nova posição).
- Nenhum erro no console em nenhum dos 5 tamanhos.

**Falta testar [PENDENTE]:** avaliação visual da nova posição no Artifact.

### Fora desta etapa
Construção, catálogo, refeitório funcional, funcionários, clientes e simulação.
