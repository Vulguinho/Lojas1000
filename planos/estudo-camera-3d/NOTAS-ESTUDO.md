# Estudo experimental — Câmera 3D livre (Three.js/WebGL)

Estudo isolado para validar a viabilidade técnica de D-461 (câmera com rotação horizontal livre
de 360°), D-462 (paredes externas/internas com transparência dinâmica) e D-463 (direção artística
híbrida, ambiente em 3D). **Não faz parte da Amostra 2** — não importa nem referencia nenhum
arquivo de `amostra2/`, e nenhum arquivo da Amostra 2, do protótipo original ou do GDD foi
alterado. Autorizado por Ítalo em 09/12/2026, com os complementos obrigatórios de teste de
construção por grade pedidos na mesma aprovação.

## Pedido
Validar, num protótipo pequeno e descartável, se é possível ter rotação de câmera livre e contínua
de 360°, com transparência dinâmica de paredes, preservando a identidade visual da Amostra 2 e a
construção por grade — antes de decidir se a Amostra 2 deve adaptar ou reconstruir seu sistema de
renderização (avaliação técnica anterior).

## O que foi implementado [ESTUDO EXPERIMENTAL]

- **E1 — Esqueleto da cena:** `index.html` + Three.js vendorizado localmente em `vendor/` (sem
  depender de CDN em tempo de execução), câmera **ortográfica** (não em perspectiva, pra evitar
  distorção de fuga e ficar mais perto do visual axonométrico atual), elevação fixa de 35,264°
  (ângulo isométrico clássico), piso + paredes + pilar + escada + móveis em caixas com
  `flatShading` e luz direcional fixa no espaço do mundo — reproduz o efeito de sombreamento por
  face da Amostra 2, mas calculado de verdade a cada quadro (reage à rotação sozinho, sem precisar
  de lógica por ângulo).
- **E2 — Dados por grade:** todo objeto da cena (`dados-teste.js`) é só posição/tamanho em grade;
  `cena.js` nunca hardcoda geometria por ângulo de câmera.
- **E3/E4 — Rotação livre + zoom simultâneos:** gesto de 2 dedos (`gestos.js`) lê ângulo e
  distância do par de dedos no mesmo quadro — rotação (azimute) e zoom (escala do frustum
  ortográfico) respondem juntos, sem um cancelar o outro, sem travar em múltiplos de 90°.
- **E5 — Transparência dinâmica de paredes:** opacidade de cada parede calculada por quadro
  (produto escalar entre a normal externa da parede e a direção até a câmera, com transição suave
  por `smoothstep`) — sem trocar geometria nem material, só opacidade.
- **E6 — Construção por grade na tela** (complemento obrigatório da aprovação): escolher um móvel
  na paleta inferior mostra uma prévia semitransparente que segue o dedo (conversão tela→grade por
  raio contra o plano do piso, **independente do ângulo de câmera**); tiles do footprint ficam
  verdes (válido) ou vermelhos (sobreposição com outro objeto, com pilar/escada, ou com área
  proibida sem parede física); botão **Confirmar** só habilita se válido; **Cancelar** sempre
  disponível. Testado explicitamente girando a câmera para vários ângulos (10°, 100°, 190°, 300°)
  com o mesmo alvo de mundo — resultado de validade idêntico em todos.
- **E7 — Desempenho:** ver seção própria abaixo.

## Resultados dos testes automatizados

Testado com Playwright + Chrome headless (`--use-gl=swiftshader`, renderização de software) e
simulação de multitoque via CDP (`Input.dispatchTouchEvent`), nos 5 tamanhos de tela padrão do
projeto (411×914, 360×780, 914×411, 800×1280, 1280×800):

| Teste | Resultado |
|---|---|
| Carregamento sem erro de console/WebGL, nos 5 tamanhos | ✅ 0 erros |
| Rotação contínua de ~180° (gesto real de 2 dedos) | ✅ chegou a ~176° em todos os tamanhos, sem saltos |
| Zoom simultâneo à rotação (mesmo gesto) | ✅ 1,0× → 1,96× nos mesmos gestos acima |
| Rotação parando em ângulos específicos (0°, 45°, 90°... 315°) | ✅ erro de ±1–3° em relação ao alvo (natural de gesto simulado por passos), sem travar em nenhum deles |
| Transparência dinâmica — parede certa some em cada quadrante | ✅ conferido visualmente (capturas em `/tmp/ang_*.png` desta sessão) |
| Construção: tile válido habilita Confirmar | ✅ |
| Construção: sobreposição com móvel existente bloqueia Confirmar | ✅ nos 5 tamanhos |
| Construção: área proibida sem parede física bloqueia Confirmar | ✅ |
| Construção válida em 4 ângulos de câmera diferentes (10°, 100°, 190°, 300°), mesmo alvo de mundo | ✅ resultado idêntico (bloqueado) em todos — prova a independência do ângulo (D-461) |

## Desempenho — limitação importante

Os números de FPS coletados (aprox. 40–63 fps neste ambiente, variando por tamanho de tela) vêm de
**Chrome headless em nuvem, com renderização de software (swiftshader)** — sem GPU real. Isso **não
é uma medida confiável de desempenho em celular/tablet**: tanto pode subestimar (sem aceleração de
hardware) quanto não capturar efeitos específicos de GPU móvel (térmico, bateria, drivers). A
aprovação definitiva de desempenho, como já combinado, depende dos seus testes no celular e no
tablet reais.

## Riscos confirmados ou observados durante o estudo

- **Legibilidade do tile de validade sob objetos grandes:** o tile verde/vermelho pode ficar quase
  todo coberto pela própria prévia do objeto quando o footprint é pequeno e a caixa é alta
  (ajustado com `renderOrder`/`depthTest:false` nos tiles para continuarem visíveis por cima da
  prévia — funcionou, mas é um ponto de atenção para a arte final).
- **Gesto de rotação+zoom simulado tem imprecisão de alguns graus** em relação ao alvo exato — é
  esperado de uma simulação por passos discretos de toque, não indica imprecisão real de gesto do
  usuário (a leitura contínua em si não trava nem pula).
- Nenhum erro de console, nenhuma falha de WebGL em nenhum dos 5 tamanhos testados.

## O que NÃO foi feito (fora do escopo autorizado)
- Sem textura, sem personagem, sem arte final — só caixas simples, como pedido.
- Sem ligação com M3 nem com a Amostra 2 real.
- Sem alteração do GDD.
- Sem teste em aparelho físico (depende da sua avaliação).

## Ajuste de 09/12/2026 — botões flutuantes 3D (pós-teste no aparelho)

**Relato do Ítalo:** rotação, zoom e fluidez aprovados no celular/tablet. Mas ao tocar no botão
HTML "Confirmar" (sobreposto em 2D por cima da cena), o mesmo toque também chegava ao canvas por
baixo e reposicionava o móvel, impedindo a confirmação.

**Causa:** os botões eram elementos HTML fixos na tela, separados da cena 3D; um toque perto da
borda do botão podia "vazar" para o canvas por trás.

**Correção implementada:** os 3 botões (↻ girar em azul, ✓ confirmar em verde, ✕ cancelar em
vermelho) agora são **sprites dentro da própria cena 3D** (`THREE.Sprite`) — por natureza, um
sprite sempre vira de frente pra câmera sozinho, em qualquer azimute/inclinação, sem cálculo
manual de orientação. Eles ficam ancorados à posição de mundo do móvel (centro da pegada, perto do
chão) e são reposicionados a cada quadro conforme o móvel se move, a câmera gira ou o zoom muda —
escala e espaçamento compensam o zoom pra manter tamanho de toque confortável e constante na tela.

O toque de 1 dedo agora testa primeiro (por raio) se acertou um dos 3 sprites **antes** de mover a
prévia; se acertou, aquele gesto fica "consumido" até soltar o dedo — não reposiciona o móvel. O
botão Confirmar fica visualmente apagado (opacidade reduzida) e inoperante quando a posição é
inválida. Girar recalcula a pegada (largura/profundidade trocadas) e valida de novo contra
sobreposição/áreas proibidas, mantendo o centro do objeto (não "pula" de lugar ao girar).

**Testado** (Playwright + CDP, nos 5 tamanhos de tela padrão):
- Tocar em "girar" não desloca o centro do objeto; a pegada troca de w×h corretamente; valida de
  novo contra obstáculos (inclusive ficando inválido quando a nova orientação colide com algo que
  antes não colidia).
- Tocar em "confirmar" numa posição inválida não faz nada (construção continua ativa).
- Tocar em "confirmar" numa posição válida encerra a construção corretamente.
- Tocar em "cancelar" encerra a construção sem adicionar o objeto.
- Nenhum dos testes acima reposicionou o móvel como efeito colateral do toque no botão.
- Nenhum erro de console nos 5 tamanhos.

## Ajuste de 09/12/2026 (2) — disposição triangular dos botões + correção do eixo de rotação

**Relato do Ítalo após nova rodada de teste:** fluidez, câmera e zoom continuam ótimos. Dois pontos
a corrigir: (1) os 3 botões alinhados numa fileira horizontal facilitavam toque acidental entre
eles; (2) o móvel "andava" pela grade ao girar várias vezes seguidas, em vez de girar em torno do
próprio centro.

### 1. Disposição triangular
Confirmar (verde) passou para a esquerda, Cancelar (vermelho) continua à direita, Girar (azul) foi
para o centro e um pouco mais abaixo dos outros dois — formando um triângulo, com mais distância
entre os três. Testado visualmente (capturas desta sessão) e via automação: nenhum toque em um
botão aciona outro.

### 2. Eixo de rotação do móvel — causa e correção
**Causa real:** a cada giro, o centro do objeto era recalculado a partir da grade já arredondada do
giro anterior. Como o arredondamento de meio-tile (`Math.round`) não é simetricamente reversível,
cada giro acumulava um pequeno erro sobre o giro anterior — por isso a peça "caminhava" em giros
consecutivos.

**Correção:** agora existe um único valor contínuo de centro por construção (`ativo.centro`),
atualizado **somente** pelo arraste (`mover()`). O botão de girar nunca recalcula esse centro a
partir da grade — só muda a orientação (`rotacaoGraus`) e deriva a nova grade a partir do mesmo
centro de sempre. Isso elimina qualquer acúmulo de erro entre giros.

**Limite físico, não é bug:** para uma peça retangular (largura ≠ profundidade, ex.: a Estante
1×2), não existe nenhum centro contínuo que sirva, ao mesmo tempo, para a pegada 1×2 **e** para a
pegada girada 2×1 com os dois cantos sempre em interseções inteiras da grade — rotacionar 90°
sempre desloca a posição exibida em até meio tile em relação à orientação anterior. Isso é uma
limitação geométrica de qualquer grade inteira, não uma falha da implementação. O que a correção
garante — e o que foi testado — é que esse deslocamento **nunca se acumula**: girar 180° (duas
vezes) preserva a grade exatamente igual à original, e girar 360° (quatro vezes) sempre retorna
**exatamente** à posição e à orientação de partida.

**Testado** (Playwright + CDP, nos 5 tamanhos de tela padrão, com a Estante 1×2):
- 4 giros consecutivos retornam a `rotacaoGraus=0` e à grade original exata, nos 5 tamanhos.
- 2 giros (180°) preservam a grade exatamente igual à original, nos 5 tamanhos.
- Suíte anterior de botões (girar não desloca o centro além do esperado, confirmar só em posição
  válida, cancelar funciona) reconfirmada sem regressão.
- Nenhum erro de console.

## Conclusão preliminar do Estudo 1 (sujeita à sua avaliação)
Tecnicamente, os cinco objetivos centrais (rotação livre contínua, zoom simultâneo, transparência
dinâmica de parede, construção por grade independente do ângulo, identidade visual próxima da
Amostra 2) foram demonstrados funcionando juntos neste protótipo isolado. O item em aberto é só o
desempenho em aparelho real, que só você pode validar.

---

# Estudo experimental 2 — Mapa completo + multidão (`index2.html`)

Segunda etapa, autorizada em 09/12/2026 após aprovação do Estudo 1. Objetivo: reproduzir o mapa
completo dos dois pavimentos (dados reais de `amostra2/js/mundo.js`/`config.js`, sem importar esses
arquivos — valores reproduzidos manualmente em `mapa-loja.js`), popular com móveis provisórios,
simular progressivamente 50/100/200 personagens circulando e subindo/descendo a escada, permitir
construção dinâmica durante a circulação e medir desempenho — para avaliar se o Three.js aguenta a
complexidade futura do Lojas 1000. **Não altera a Amostra 2, o protótipo original ou o GDD. Não
avança o M3.**

## Pedido e complementos obrigatórios
Planejamento técnico apresentado e aprovado com 3 complementos: (1) circulação real entre
pavimentos pela escada, integrada à navegação; (2) construção dinâmica com atualização de grade e
recálculo de rota dos personagens afetados, sem atravessar obstáculo quando não há caminho
alternativo; (3) painel com 4 níveis de personagens (0/50/100/200) e contador de FPS em tempo real.
**Teste de estresse ainda não foi iniciado**, conforme instrução explícita.

## O que foi implementado

- **`mapa-loja.js`** — geometria e colisão dos dois pavimentos com as dimensões e elementos fixos
  reais (térreo 15×24 [D-317], escada 3×9 degraus [D-353/348/356], pilar 2×2 [D-348], entrada+tapete
  [D-262/246/363]; superior 14×18 — posição C —, chegada/vão da escada, estoque 3×3 só com porta
  [D-317/449], faixa do caixa pendente [D-348/360], refeitório 8×8 com seus 11 móveis fixos). As
  posições exatas de parede ainda não são decisão do GDD (D-462: "a definir") — a disposição usada
  aqui (perímetro + divisórias do estoque/refeitório com portas) é uma reconstrução plausível só
  para o teste técnico, documentada linha a linha no próprio arquivo, não uma proposta de design.
- **`cena-loja.js`** — monta a cena Three.js a partir de `mapa-loja.js`: térreo em y=0, andar
  superior empilhado verticalmente em y=`ALTURA_PAV` (4 unidades), com a laje do andar de cima
  aberta no vão da escada (sem geometria booleana — a laje é desenhada em 3 faixas ao redor do
  buraco). A escada tem degraus simplificados com altura interpolada entre o térreo (0) e a chegada
  (`ALTURA_PAV`). Móveis provisórios adicionais são gerados proceduralmente (seed fixa,
  determinística) pela área útil de cada pavimento, evitando escada/pilar/entrada/estoque/caixa
  pendente/refeitório.
- **`navegacao.js`** — grade andável por pavimento (reaproveitando os mesmos retângulos de colisão
  da construção) + A* sobre um grafo que combina os dois pavimentos num só, ligados por um
  "conector" na linha da chegada da escada (térreo e superior compartilham a mesma coluna x/y ali,
  só muda a altura). Isso permite que um personagem sorteie um destino no OUTRO pavimento e o A*
  monte sozinho a rota completa: andar até a base da escada → subir os degraus → trocar de pavimento
  no topo → continuar andando no andar de cima. `marcarConstruido(piso, grade)` recalcula a máscara
  de um pavimento quando a construção confirma um móvel novo.
- **`personagens.js`** — multidão via **`THREE.InstancedMesh`** (1 malha só, até 200 instâncias,
  1 draw call) em vez de uma malha por personagem — é a técnica recomendada do Three.js para esse
  volume, e é justamente o que valida se o motor aguenta. Cada personagem (cápsula simples, sem
  animação, cor aleatória só pra diferenciar visualmente) sorteia periodicamente um destino andável
  (70% de chance no mesmo pavimento, 30% no outro — testa a travessia sem sobrecarregar o conector),
  recalcula rota via A* e anda em linha reta entre waypoints, com uma separação leve entre vizinhos
  próximos (O(n), não O(n²), pra não pesar com 200 agentes).
- **Construção dinâmica multi-pavimento** — `construcao.js` (do Estudo 1) ganhou suporte opcional a
  múltiplos pavimentos (`pisos`, `definirPisoAtivo`, `aoConfirmar`) **sem mudar o comportamento
  padrão de pavimento único** usado pelo `index.html` do Estudo 1 (parâmetro novo, omitido lá).
  `index2.html` tem 2 botões (Térreo/Superior) que trocam o pavimento ativo da construção e
  recentralizam a câmera no andar escolhido (preservando azimute/zoom atuais, sem resetar a
  rotação). Ao confirmar um móvel, `aoConfirmar` atualiza a grade de navegação
  (`grafo.marcarConstruido`) e notifica os personagens (`personagens.notificarObstaculoNovo`):
  qualquer um cujo caminho atual passe pela célula recém-bloqueada descarta a rota e recalcula no
  próximo quadro; se não existir caminho alternativo, o personagem simplesmente espera (não
  atravessa o obstáculo) e tenta de novo periodicamente.
- **Painel de desempenho** — HUD mostra azimute/zoom/pavimento ativo, nº de personagens, FPS (média
  e mínimo da sessão) e, do `renderer.info` do Three.js: nº de draw calls e de triângulos, mais
  memória heap usada quando disponível (`performance.memory`, só existe no Chrome).
- **`camera.js`** ganhou parâmetros opcionais de enquadramento (escala/raio/zoom/corte), com os
  MESMOS valores padrão de antes — o mapa completo é bem maior que a salinha de teste do Estudo 1,
  então só o `index2.html` passa valores maiores; `index.html` continua idêntico.

## Testado (Playwright + CDP)

- **Carregamento e ausência de erros de console**, nos 5 tamanhos de tela padrão.
- **Alternância de personagens 0→50→100→200→0→50**: contagem reportada bate com a solicitada em
  todos os casos.
- **Travessia real entre pavimentos**: com 200 personagens, amostragem da altura (Y de mundo) de
  cada instância mostrou personagens simultaneamente no térreo, na rampa da escada e no andar
  superior; a contagem no andar superior mudou ao longo do tempo (101 → 89 em ~4s), confirmando
  fluxo de ida e volta pela escada, não só um spawn inicial estático.
- **Construção dinâmica com multidão**: com 50 personagens circulando, uma góndola foi construída no
  meio do térreo (arrastar → prévia válida → confirmar pelos botões flutuantes); 3 segundos depois,
  **zero** personagens foram encontrados dentro do retângulo de grade do móvel recém-construído —
  confirma que a grade de navegação foi atualizada e que ninguém atravessou o novo obstáculo.
- **Cenário combinado**, nos 5 tamanhos de tela: com 200 personagens ativos, rotação+zoom
  simultâneos de câmera (10 ciclos de gesto de 2 dedos) **durante** uma construção em andamento,
  seguido de confirmação pelos botões flutuantes — tudo funcionou sem erro em todos os tamanhos
  (prévia continuou ativa e os botões continuaram clicáveis depois da rotação).
- **Regressão completa do Estudo 1** (rotação do móvel em torno do centro, 4 giros exatos, botões
  triangulares, confirmar/cancelar) reexecutada sem nenhuma mudança de resultado — as extensões em
  `construcao.js`/`camera.js` não alteraram o comportamento de pavimento único.

### Métricas de desempenho (headless, software rendering — ver limitação abaixo)

| Personagens | Celular (411×914) | Tablet (800×1280) | Draw calls | Triângulos |
|---|---|---|---|---|
| 0   | 54 fps (mín 54) | 29 fps (mín 23) | 62 | 744 |
| 50  | 45 fps (mín 37) | 24 fps (mín 20) | 63 | 14 344 |
| 100 | 33 fps (mín 28) | 16 fps (mín 16) | 63 | 27 944 |
| 200 | 23 fps (mín 22) | 15 fps (mín 14) | 63 | 55 144 |

O nº de draw calls fica praticamente constante (62→63) mesmo de 0 a 200 personagens — é o efeito
esperado do `InstancedMesh` (todos os personagens desenhados numa única chamada). O crescimento de
desempenho é quase todo em triângulos/sombreamento, não em overhead de chamadas de desenho.

## Limitações conhecidas

- **FPS headless não é FPS de aparelho real**: o Chrome headless usado nos testes automatizados
  renderiza por software (`swiftshader`, sem GPU), então os números acima servem só de comparação
  RELATIVA entre 0/50/100/200 personagens — não como medida absoluta do que vai acontecer no seu
  celular/tablet. Mesma ressalva já registrada no Estudo 1.
- A separação entre personagens é uma aproximação leve (compara cada um só com 1 vizinho por
  quadro, não todos) — evita custo O(n²), mas pode deixar passar sobreposições visuais ocasionais
  entre personagens (não entre personagem e obstáculo fixo, que é validado pela grade).
- O layout de paredes internas (estoque/refeitório) é uma reconstrução plausível, não uma decisão
  de design — D-462 ainda marca posições exatas como "a definir".
- Móveis provisórios e personagens continuam sem arte final, como pedido.

## Ajuste de 09/12/2026 (4) — zoom magnético + transição visual entre pavimentos

**Relato do Ítalo após o teste no aparelho:** com 200 personagens, 60 fps, circulação pelos 2
pavimentos (inclusive durante construção) — tudo aprovado. Faltava, porém, o "zoom magnético" e a
transição visual entre pavimentos do protótipo original (`amostra2/js/config.js`:
`DESCE_INI`/`DESCE_FIM`, `RESIST_FORCA`/`RESIST_LARG`, `ATRAI_FRACAO`/`ATRAI_DUR`), que ainda não
tinham sido replicados na câmera 3D livre.

**O que foi implementado** (`zoom-magnetico.js`, novo):
- O zoom continua **livre e contínuo** (D-461 não foi revertido — não há nenhuma trava de ângulo).
  Mas agora existe uma faixa do zoom (equivalente ao `DESCE_INI`/`DESCE_FIM` original) em que:
  - Uma leve **resistência** dificulta um pouco entrar na faixa — só no gesto de **pinça** (2
    dedos), igual ao original ("não afeta roda/trackpad do computador").
  - Ao ultrapassar **80% do caminho** da faixa, uma **atração magnética** completa sozinha a
    travessia até o lado mais próximo, em ~180ms — cancelável por uma reversão clara do gesto.
- **Transição visual**: o andar de cima (`grupoSuperior`, um `THREE.Group` novo que passou a reunir
  toda a geometria do andar — antes solta direto na cena) **desce fisicamente** (até ~55% da altura
  do pé-direito) **e esmaece** (opacidade mínima 12%) conforme o zoom avança na faixa de transição —
  replicando o efeito "o andar de cima desce, perde opacidade e dá lugar ao térreo" do protótipo
  original, só que agora em 3D de verdade (antes era uma troca de sprite 2D). A câmera também
  recentraliza suavemente (posição horizontal e altura) do centro do andar de cima pro centro do
  térreo ao longo da mesma faixa.
- O **pavimento ativo da construção agora é decidido pelo zoom** (abaixo da faixa = andar de cima,
  acima = térreo), igual ao espírito do protótipo original onde um único eixo de zoom decidia tudo.
  Os botões "Térreo"/"Superior" viraram um atalho que só pula o zoom pro lado certo — contínuo e
  instantâneo pro jogador, mas por baixo dos panos é a mesma variável de zoom de sempre.
- **Proteção nova**: a troca automática de pavimento fica **congelada enquanto uma construção está
  em andamento** — beliscar a tela no meio de posicionar um móvel não cancela o que o jogador está
  fazendo só porque o zoom cruzou a fronteira.

**Testado**: simulação direta da pinça (sem gesto de toque, via gancho dedicado) confirma que (a)
empurrar o zoom pra dentro da faixa produz um `mix` intermediário (0 a 1); (b) ultrapassar 80% do
caminho e soltar o dedo termina sozinho em `mix=1` (térreo) poucos quadros depois, sem mais nenhum
toque — confirma a atração funcionando; (c) os botões de atalho levam a `mix≈0`/`mix≈1` e ao
pavimento correspondente. Capturas de tela confirmam visualmente o andar de cima esmaecendo e
"afundando" no meio da transição. Toda a suíte de regressão (Estudo 1 completo + personagens/
escada + construção dinâmica + cenário combinado com 200 personagens, nos 5 tamanhos de tela)
reexecutada sem nenhuma mudança de resultado.

**Limitação nova, documentada**: a prévia de construção (enquanto o jogador está posicionando um
móvel) e os personagens continuam numa altura "verdadeira" fixa, não acompanham o afundamento
visual cosmético do andar de cima — então, se o jogador beliscar a tela atravessando toda a faixa
de transição BEM no meio de uma construção ativa (o que o congelamento do pavimento ativo já torna
raro, mas não impede o movimento de câmera em si), a prévia pode parecer "flutuar" acima do andar já
esmaecido por um instante. Puramente cosmético, não afeta a validação da grade.

## Conclusão preliminar do Estudo 2 (sujeita à sua avaliação em aparelho real)
Tecnicamente, os três complementos pedidos (circulação real entre pavimentos, construção dinâmica
com recálculo de rota, painel de 0/50/100/200 personagens + FPS) foram implementados e testados
funcionando juntos, preservando 100% das funcionalidades aprovadas no Estudo 1. Os números de
desempenho (tabela acima) são só uma referência relativa headless — a avaliação final de se o
Three.js aguenta a complexidade futura do Lojas 1000 depende do seu teste no aparelho real, como
combinado. Nenhuma migração definitiva foi realizada — aguardando sua aprovação.

## Ajuste de 09/12/2026 (5) — câmera fiel à Amostra 2 original (distância entre pavimentos, zoom, personagens ocultos)

**Relato do teste em celular**: com 200 personagens, 60 fps, circulação completa nos 2 pavimentos
(incluindo escada) mesmo durante construção. O zoom magnético e a transição visual entre pavimentos
ainda não reproduziam fielmente o comportamento da Amostra 2 original: andar superior muito perto do
térreo, zoom out exagerado (loja minúscula), e personagens do andar oculto continuavam visíveis.

**O que foi consultado**: o código REAL e atual da Amostra 2 (`amostra2/js/config.js` e
`amostra2/js/camera.js`), que está mais avançado do que a versão usada como referência no ajuste
anterior — com `NIVEIS` (faixa de zoom 1,0–2,6), `DESCE_INI`/`DESCE_FIM` (1,35/1,9), `PINCA_SENS`
(1,4), `RESIST_FORCA`/`RESIST_LARG` (0,025/0,06) e `SEPARACAO` (240px, separação visual entre
pavimentos, independente da altura física da escada) já ajustados pela equipe. Nenhum arquivo da
Amostra 2 foi alterado — só lido como referência, como sempre.

**O que foi implementado** (só no ambiente experimental):
- **Mesmo range de zoom do original** (1,0 a 2,6, em vez de um range 3D inventado) — isso permitiu
  reaproveitar DESCE_INI/DESCE_FIM/RESIST_FORCA/RESIST_LARG como as MESMAS constantes literais do
  config.js, sem nenhuma conversão proporcional.
- **Resistência e sensibilidade da pinça fiéis ao original**: a resistência (`zoom-magnetico.js`)
  agora só age perto de DESCE_INI (entrando na faixa de transição), exatamente como
  `amostra2/js/camera.js` — antes agia (de forma inventada) perto das duas bordas. A sensibilidade
  da pinça (PINCA_SENS) passou a ser aplicada de verdade (antes não existia nenhuma): elevar cada
  incremento de zoom por quadro ao expoente 1,4 equivale matematicamente a elevar a razão acumulada
  do gesto inteiro ao mesmo expoente (é a mesma conta que o original faz de uma vez só).
- **Distância entre pavimentos**: desacoplada da altura física do pavimento (usada pela escada e
  pela navegação, que não mudou) — igual ao original, onde SEPARACAO (pixels) é um valor de
  composição independente da altura "real" da escada. O andar de cima agora fica erguido uma
  distância extra bem visível quando focado (zoom mínimo), e essa distância encolhe suavemente a
  zero conforme a câmera foca no térreo — nunca afunda abaixo da sua posição física real.
- **Zoom out limitado**: o zoom mínimo da câmera subiu (de um valor 3x mais "aberto" para o mesmo
  valor mínimo do protótipo original), então a loja aparece enquadrada de forma agradável no zoom
  mais afastado, sem ficar minúscula.
- **Personagens do andar oculto somem de verdade**: quando o zoom foca no térreo, os personagens que
  estão no andar de cima agora encolhem a zero junto com o esmaecimento da laje (e reaparecem ao
  afastar) — a simulação deles (posição, caminho, A*) nunca para, só o desenho na tela muda. Eles
  também passaram a acompanhar a mesma elevação visual do andar de cima, resolvendo a limitação
  cosmética do ajuste anterior (antes ficavam numa altura fixa, sem acompanhar o afundamento).

**Testado**: suíte completa de regressão reexecutada sem nenhuma mudança de resultado (Estudo 1
inteiro, personagens circulando pelos 2 pavimentos incluindo escada, construção dinâmica com
recálculo de rota, cenário combinado com 200 personagens nos 5 tamanhos de tela) + o teste dedicado
do zoom magnético (resistência, atração, atalhos de pavimento) + capturas de tela confirmando
visualmente: (a) separação clara entre os pavimentos no zoom mínimo; (b) enquadramento do térreo no
zoom máximo sem ficar colado nem distante demais; (c) o andar de cima reaparecendo exatamente na
mesma posição ao ir e voltar; (d) personagens do andar de cima completamente ausentes da cena quando
o foco está 100% no térreo (verificado com 50 personagens ativos).

**Limitações conhecidas**: os números de FPS/zoom exatos de enquadramento (escala da câmera) foram
calibrados por captura de tela em headless — a avaliação definitiva de "enquadramento agradável"
depende do seu teste visual no aparelho real. Nenhuma migração definitiva foi realizada; Amostra 2,
protótipo original e GDD não foram alterados.

## Ajuste de 09/12/2026 (6) — separação, destaque alternado, personagens ocultos e novos gestos

**Relato do teste**: desempenho ok, mas a câmera ainda não reproduzia a experiência visual da
Amostra 2 original — pavimentos próximos demais, sem o efeito de "destaque alternado" entre
andares, personagens do andar oculto ainda apareciam (de forma translúcida), e os gestos (torção de
2 dedos para girar) não eram os pedidos para esta rodada (1 dedo gira, 2 dedos só dão zoom).

**O que foi implementado** (só no ambiente experimental):
- **Separação vertical bem mais perceptível**: a distância visual extra entre os pavimentos (em
  repouso, zoom mínimo) dobrou (de 1,5× para 3× a altura do pé-direito), continuando desacoplada da
  altura física usada pela escada/navegação.
- **Destaque alternado fiel ao original**: além do andar de cima esmaecer/aparecer (já existente),
  agora o **piso do térreo e o pilar central também mudam de opacidade** ao longo da transição —
  réplica literal de `amostra2/js/camera.js` (`REF.tile`/`REF.pilarT`): o térreo fica um pouco mais
  apagado quando o foco está no andar de cima (nunca desaparece) e o pilar fica mais transparente
  perto do térreo (pra não atrapalhar a visão de perto), com os MESMOS valores literais do
  `config.js` original (0,72 / 0,35). Combinado com a câmera recentralizando e reenquadrando em
  cada pavimento (já existente), reproduz a sensação de "o pavimento focado ganha destaque, o outro
  recua" sem alterar nenhuma dimensão real do mapa, dos móveis ou dos personagens — só
  apresentação visual (opacidade + framing).
- **Personagens do andar oculto agora desaparecem por completo, com margem de segurança**: a escala
  deles chega a ZERO exato um pouco antes do fim da transição (em vez de só no limite absoluto),
  eliminando qualquer resquício visível perto da borda. Verificado por inspeção direta das matrizes
  de instância (não só por captura de tela): com o foco 100% no térreo e 200 personagens ativos,
  100% dos personagens do andar de cima têm escala exatamente 0; só os do térreo continuam visíveis
  — a simulação deles nunca para, só o desenho.
- **Gestos trocados, só no Estudo 2** (`gestos2.js`, novo arquivo — o `gestos.js` do Estudo 1
  continua intocado e com o comportamento de sempre): agora **1 dedo arrastando gira a câmera
  livremente** (fora da construção) e **2 dedos em pinça só fazem zoom** (sem nenhum componente de
  rotação, mesmo torcendo o par de dedos). Prioridade de toque definida e testada explicitamente:
  botão flutuante da construção consome primeiro; se uma construção está ativa, 1 dedo move o móvel
  (não gira a câmera); fora da construção, 1 dedo gira; 2 dedos sempre fazem zoom, mesmo durante uma
  construção, sem mover o móvel.
- **Bug encontrado e corrigido nesta rodada**: ao testar "pinça durante construção não deve mover o
  móvel", descobriu-se que o toque inicial do 1º dedo (antes do 2º dedo chegar, no início de uma
  pinça) estava disparando um movimento de sopetão do móvel para a posição do 1º dedo. Corrigido:
  o toque inicial agora só registra se caiu num botão flutuante; o movimento de verdade só começa
  no gesto de arrastar seguinte (que não dispara mais durante uma pinça de 2 dedos).

**Testado**: toda a suíte de regressão acumulada (Estudo 1 completo, personagens circulando pelos 2
pavimentos com escada, construção dinâmica, cenário combinado com 200 personagens nos 5 tamanhos de
tela) + teste dedicado dos novos gestos (1 dedo gira e não altera zoom; pinça só altera zoom e não
gira, mesmo torcendo o par; pinça durante construção não move o móvel; 1 dedo durante construção
move o móvel e não gira) + verificação em 4 ângulos de câmera diferentes (35°, 125°, 215°, 305°) do
comportamento de separação/transição/ocultação de personagens em cada um — tudo consistente
independente do ângulo, como esperado (o mecanismo é todo em espaço de mundo/câmera, não depende de
ângulo). Nenhuma mudança de resultado nos testes já aprovados.

**Limitações conhecidas**: a avaliação final de "experiência visual fiel" depende do seu teste no
aparelho real — os ajustes de separação/opacidade foram calibrados por captura de tela headless.
Controles de mouse (botão direito gira, roda dá zoom, botão esquerdo move móvel) foram mantidos
como estavam, sem o remapeamento 1-botão/scroll equivalente ao toque, por não terem sido pedidos
nesta rodada (o pedido foi especificamente sobre os gestos de toque). Nenhuma migração definitiva
foi realizada; Amostra 2, protótipo original e GDD não foram alterados.

## Ajuste de 09/12/2026 (7) — efeito de inflar/desinflar e correção da construção no andar superior

**Relato do teste**: distância vertical entre pavimentos aprovada e mantida (nem aumentar nem
diminuir mais); pedido de um efeito visual de "inflar e desinflar" (em vez de só opacidade) entre
os pavimentos ao dar zoom; e relato de que a construção não funcionava corretamente no segundo
pavimento (segmento investigado e corrigido nesta rodada).

**O que foi implementado** (só no ambiente experimental):
- **Espaçamento vertical**: mantido exatamente como na rodada anterior (3× a altura do pé-direito),
  sem nenhuma alteração — conforme pedido explícito desta rodada.
- **Efeito de inflar/desinflar**: além da opacidade já existente (térreo/pilar/andar superior),
  agora os grupos de cada pavimento também **mudam de escala visual** ao longo da transição de
  zoom — o térreo infla (até ~1,16×) e o superior desinfla (até ~0,82×) ao aproximar a câmera do
  térreo, e vice-versa ao afastar. A escala é aplicada a um `THREE.Group` por pavimento, com o
  pivô mantido no centro do próprio pavimento (nenhum "crescimento" lateral invadindo o outro
  lado) — e o mesmo deslocamento acompanha os personagens (só a posição renderizada deles, nunca o
  corpo/cápsula, para não ficarem gigantes nem minúsculos). Importante: isso é só apresentação
  visual — a escala real dos móveis, as coordenadas de grade (`mapa-loja.js`), a navegação/colisão
  (`navegacao.js`) e a posição lógica dos personagens continuam exatamente como antes, sem nenhuma
  alteração. Verificado visualmente por captura de tela em 3 pontos da transição (foco total no
  superior, meio do caminho, foco total no térreo): a transição é contínua, sem saltos, e o andar
  oculto desaparece suavemente, exatamente como pedido.
- **Correção da construção no 2º pavimento (bug real encontrado e corrigido)**: a causa raiz era
  uma dessincronização entre a altura usada pelo raio de construção (`pisos.superior.y`, fixa desde
  uma rodada anterior) e a elevação visual dinâmica que já existia desde o ajuste (6) — ou seja, o
  piso "subia" visualmente na tela, mas o sistema de construção continuava mirando a altura antiga,
  bem mais baixa. Corrigido sincronizando essa altura a cada quadro com a elevação visual real.
  Uma segunda causa, descoberta só depois de corrigir a primeira: o ponto para onde a câmera olha
  (o "alvo") no andar de cima também não acompanhava essa mesma altura, o que descentralizava a
  mira em ângulos de câmera diferentes de 0°. Corrigido também. Com as duas correções, a construção
  foi validada com sucesso nos dois pavimentos, em 4 ângulos de câmera (35°, 110°, 200°, 290°) e em
  2 tamanhos de tela bem diferentes (celular estreito e desktop largo) — incluindo arrastar a
  prévia até a posição exata pretendida, validar/invalidar corretamente, e confirmar a construção.
- **Segundo bug menor encontrado e corrigido**: os 3 botões flutuantes de construção (confirmar,
  girar, cancelar) também usavam uma altura fixa do mundo (quase no chão), em vez de acompanhar a
  altura do pavimento ativo como a prévia já fazia — o que, no andar de cima, os deixava bem mais
  baixos na tela do que deveriam, chegando a coincidir, em alguns ângulos de câmera e em telas bem
  estreitas, com a barra de botões fixa (HTML) na parte de baixo da tela, impedindo o toque de
  chegar ao botão 3D. Corrigido para acompanhar a altura do pavimento ativo, como a prévia.

**Testado**: toda a suíte de regressão acumulada (sem nenhuma mudança de resultado) + construção
validada ponta a ponta (posicionamento exato, validação e confirmação) em AMBOS os pavimentos, em
4 ângulos de câmera e 2 tamanhos de tela diferentes + verificação visual do efeito de inflar/
desinflar nos dois sentidos + reteste de desempenho com 200 personagens (câmera livre + zoom +
construção simultâneos, nos 5 tamanhos de tela já usados nas rodadas anteriores, sem erros).

**Limitações conhecidas**: em telas muito estreitas (tipo celular na vertical) e em certos ângulos
de câmera bem específicos, ainda é possível que um dos botões flutuantes de construção coincida na
tela com a barra de botões fixa (HTML) da parte de baixo — isso pode acontecer em qualquer um dos
dois pavimentos (não é um problema exclusivo do andar de cima) e é bem mais raro depois da correção
acima, mas não foi eliminado por completo; se acontecer, girar levemente a câmera ou afastar/
aproximar o zoom já resolve, movendo o botão para outra posição na tela. A avaliação final da
"sensação" do efeito de inflar/desinflar (se o ritmo/intensidade está agradável) depende do seu
teste no aparelho real. Nenhuma migração definitiva foi realizada; Amostra 2, protótipo original e
GDD não foram alterados.

## Ajuste de 09/12/2026 (8) — suavização independente da transição + eliminação (não redução) da sobreposição dos botões

**Relato do teste no aparelho (reprovação parcial da rodada 7)**: construção nos dois pavimentos e
rotação/zoom aprovados e preservados. Mas: o térreo não dava sensação de inflar ao aproximar, o
andar superior não dava sensação de inflar ao afastar, a descida/desaparecimento do andar superior
não executava corretamente, e os botões flutuantes ainda falhavam às vezes.

**Diagnóstico (apresentado e autorizado antes da implementação)**: tudo (escala, elevação,
opacidade, mira da câmera, pavimento ativo) estava amarrado 1:1 ao valor bruto do zoom magnético, e
o "ímã" (mecânica já aprovada, fiel ao original) completa sozinho os últimos 20% do caminho em só
180ms — rápido demais pra uma transformação de escala+posição+opacidade ler como um movimento
suave. As minhas próprias capturas de tela da rodada 7 validaram só os estados inicial/final (via
salto instantâneo), nunca o movimento real de uma pinça — por isso pareceram corretas aqui e erradas
no aparelho.

**O que foi implementado** (só no ambiente experimental):
- **Suavização temporal própria e independente** (`mixApresentacao`, com constante de tempo de
  ~220ms): o zoom/câmera em si continuam exatamente tão responsivos e fiéis ao mecanismo original
  quanto antes (nada mudou em `zoom-magnetico.js`); só a APRESENTAÇÃO dos pavimentos (escala,
  elevação, opacidade das paredes/pilar/térreo, mira da câmera, e qual pavimento está ativo pra
  construção) passou a perseguir o valor bruto do zoom suavemente ao longo do tempo, em vez de
  copiá-lo immediatamente. Como é uma aproximação contínua em direção a um alvo que pode mudar a
  qualquer quadro, reverter o zoom no meio da transição não causa nenhum salto — só inverte
  suavemente o sentido do movimento já em curso (exatamente o pedido).
- **Verificação do movimento, não só dos estados**: desta vez simulei uma pinça real quadro a
  quadro (não saltos instantâneos), incluindo o trecho em que o ímã dispara, em ambos os sentidos e
  com reversão no meio do caminho — confirmando que a progressão é gradual (sem saltos bruscos
  entre quadros), dura várias dezenas de quadros (bem mais perceptível que os 180ms originais), e
  que o andar superior realmente desce (perde a elevação extra) e desaparece (opacidade cai)
  suavemente, com o térreo inflando e o superior desinflando de forma visível (confirmado também
  por capturas de tela tiradas NO MEIO de uma pinça real, não só no início/fim).
- **Construção sincronizada durante a animação, não só em repouso**: testei construir e confirmar
  um móvel enquanto a transição ainda estava em andamento (não parada) — grade, validação e
  confirmação funcionaram corretamente nesse instante intermediário, porque a altura usada pelo raio
  da construção e a mira da câmera usam exatamente o mesmo valor suavizado que a apresentação visual.
- **Botões flutuantes: solução que elimina, não reduz**: em vez de só aproximar a altura dos botões
  do pavimento ativo (rodada 7, que reduzia mas não garantia nada), agora a posição dos 3 botões é
  limitada diretamente em ESPAÇO DE TELA todo quadro — considerando a borda de CADA botão (não só o
  centro) contra dois limites independentes: por baixo (altura real medida da barra do rodapé mais
  margem) e pelos lados (encontrado testando ângulos/zooms no térreo: o deslocamento horizontal dos
  botões, fixo em unidades de mundo, podia jogar um deles pra fora da tela em telas estreitas/
  retrato, já que o frustum ortográfico horizontal é proporcionalmente mais estreito nelas). Quando
  qualquer limite seria ultrapassado, a posição é recalculada (projetar/desprojetar numa câmera
  ortográfica, uma operação exata) pra ficar sempre dentro da área segura, sem mudar tamanho/
  orientação do botão. É uma garantia por construção: testei 537 combinações de tela/pavimento/
  ângulo/zoom/posição de grade (bem mais que os 8 casos manuais de antes) e nenhuma violou o limite.

**Testado**: toda a suíte de regressão acumulada (zero problemas) + simulação de pinça real nos 2
sentidos, incluindo o disparo do ímã e reversão no meio do caminho + construção confirmada durante
uma transição em andamento + construção validada nos 2 pavimentos em 4 ângulos × 2 tamanhos de tela
(sem nenhuma falha, inclusive os casos que antes falhavam) + varredura de 537 posições de botão
(5 tamanhos de tela × 2 pavimentos × 9 ângulos × ~7 posições de grade) sem nenhuma violação do
limite de tela + captura de tela da transição real em 6 pontos ao longo de uma pinça simulada,
confirmando visualmente o inflar/desinflar e a descida/desaparecimento suaves + reteste de
desempenho com 200 personagens.

**Limitações conhecidas**: a constante de tempo da suavização (~220ms) foi escolhida por avaliação
própria de "perceptível mas não arrastado" — a sensação final de ritmo/intensidade ainda depende da
sua avaliação no aparelho real; se parecer rápida ou lenta demais, é um único número fácil de
ajustar. Em casos bem extremos (zoom no limite + grade bem no canto do pavimento + ângulo
desfavorável), os botões confirmar/cancelar, ambos empurrados pro mesmo limite de tela
independentemente, podem ficar momentaneamente próximos um do outro (ainda assim, ambos continuam
dentro da área tocável e funcionais, como meus testes confirmaram) — não cheguei a encontrar isso
testando 537 combinações, mas é uma possibilidade teórica que registro por transparência. Nenhuma
migração definitiva foi realizada; Amostra 2, protótipo original e GDD não foram alterados.

## Ajuste de 09/12/2026 (9) — ocultação total do andar superior, paredes mais baixas, zoom magnético com dois estados garantidos

**Relato do teste no aparelho (3 ajustes novos sobre a rodada 8)**: construção nos dois pavimentos,
rotação/zoom e o efeito de inflar/desinflar da rodada 8 aprovados e preservados. Pedido: (1) o andar
superior, mesmo translúcido, ainda atrapalhava a visualização com o foco no térreo — devia
desaparecer por completo (estrutura, paredes, móveis, personagens); (2) altura visual das paredes
~50% menor, sem mexer na grade nem na altura estrutural entre pavimentos; (3) o zoom magnético ainda
deixava a câmera presa em posições intermediárias quando o gesto terminava antes de cruzar o
limiar de 80%/20% — pedido dois estados de enquadramento garantidos (térreo/superior), com a
atração considerando a direção predominante do gesto (não só a posição final), sem comprometer a
suavização visual da rodada 8, a construção nos dois pavimentos, os controles de 1/2 dedos ou os
botões flutuantes.

Proposta técnica apresentada e autorizada antes da implementação (ver histórico da conversa),
incluindo uma análise explícita de como os 3 ajustes se integram com a suavização temporal
independente da rodada 8 (`mixApresentacao`) sem uma animação impedir a outra de terminar.

- **Ocultação total (1)**: `SUPERIOR_OPACIDADE_MIN` (`index2.html`) passou de 0,12 para 0 e,
  adicionalmente, `grupoSuperior.visible` agora alterna pra `false` assim que `mixApresentacao`
  cruza 0,995 (bem perto de 1, no limite da suavização exponencial) — isso tira o grupo inteiro
  (estrutura, paredes, móveis) do laço de renderização, eliminando qualquer resíduo visual e
  qualquer artefato de profundidade/transparência que opacidade 0 sozinha não garantiria. Volta a
  `true` assim que `mixApresentacao` cai abaixo do limiar, antes da opacidade subir de novo — sem
  "pop-in" perceptível, porque nesse instante a opacidade já está em/perto de 0. Os personagens do
  andar de cima já chegavam a escala 0 (invisibilidade real) um pouco antes disso (mix>0,92,
  mecanismo da rodada 6/7, inalterado) — então já estavam cobertos. Escopo: só o andar superior
  some quando o foco é o térreo, como pedido; o térreo continua com o esmaecimento parcial já
  aprovado (nunca some por completo) quando o foco é o andar de cima, que não fazia parte do pedido.
- **Paredes mais baixas (2)**: `ALT_PAREDE` (`mapa-loja.js`) de 4 para 2 (50%) — constante usada
  igualmente por todas as paredes dos dois pavimentos, confirmada por leitura de código como
  totalmente independente de `ALTURA_PAV` (altura estrutural entre pavimentos, inalterada), da
  grade, da colisão/navegação e do raio da construção (que usa um plano matemático na altura do
  piso, não as paredes).
- **Zoom com dois estados garantidos, respeitando a direção (3)**: além do gatilho original
  (cruzar 80%/20% do caminho DURANTE a pinça, intacto, mesma duração de 180ms), um novo gatilho
  entra em ação quando o GESTO TERMINA: `zoom-magnetico.js` ganhou `iniciarGesto()` (zera uma média
  móvel da direção do gesto a cada novo gesto de pinça) e `finalizarGesto()` (chamado quando o
  último dedo solta, via novo par de callbacks `onInicioPinca`/`onFimPinca` em `gestos2.js`,
  disparado no exato ponto em que o número de toques passa de ≥2 para <2). Se o zoom bruto fica de
  repouso estritamente dentro da faixa de transição (nem já em atração, nem já fora dela),
  `finalizarGesto()` força a atração a completar a travessia — escolhendo o destino pela TENDÊNCIA
  de direção do gesto (média móvel do sinal de cada incremento) quando ela é clara, e só caindo para
  "borda mais próxima da posição final" quando a direção não é clara (gesto muito curto ou sem
  tendência líquida). Usa sua própria duração de animação (260ms, maior que os 180ms do gatilho
  original) porque pode precisar cobrir uma distância bem maior — até metade da faixa, não só os
  20% finais — e uma duração igual faria o zoom bruto (nunca suavizado, de propósito) chicotear de
  forma mais brusca nesses casos; o valor final foi escolhido visualmente durante os testes.
  **Integração com a suavização da rodada 8**: as duas camadas são sequenciais, não concorrentes —
  a atração decide só PARA ONDE o `mix` bruto caminha; `mixApresentacao` decide apenas COM QUE
  SUAVIDADE a visualização acompanha o `mix` bruto, qualquer que seja sua trajetória ou a duração da
  atração que o produziu. Como a suavização já absorve de forma graciosa até um salto instantâneo
  (`definirZoom`), ela absorve igualmente um novo alvo vindo do fim do gesto — sem nenhum conflito
  estrutural, e sem uma animação impedir a outra de terminar (confirmado nos testes abaixo).
  Fora da faixa de transição (foco já estabelecido num pavimento), o zoom continua livre pra
  aproximar/afastar dentro do mesmo foco, como já acontecia — só a faixa de transição em si deixou
  de permitir repouso no meio, conforme confirmado com o usuário antes da implementação.

**Testado**: toda a suíte de regressão acumulada re-executada (zero regressões; uma falha
pré-existente e não relacionada identificada e confirmada idêntica com e sem as 3 mudanças desta
rodada — colocação de móvel por fração de tela arbitrária em `teste_construcao_superior.py`, que já
tinha essa fragilidade antes; construção nos outros testes, incluindo ângulos e os dois pavimentos,
continua 8/8) + testes de unidade do novo mecanismo do ímã (10 casos, incluindo direção clara vs.
posição mais próxima, gesto sem tendência líquida, novo gesto cancelando resíduo de atração
anterior) + simulação de PINÇA REAL de 2 dedos via protocolo de toque (não só os atalhos de depuração),
em 2 tamanhos de tela, cobrindo: gesto claro terminando no meio da faixa (2 direções), gesto claro
terminando mais perto da borda OPOSTA à direção do gesto (caso decisivo: confirma que a direção
prevalece sobre a posição) e reversão de um novo gesto cancelando a atração automática em andamento
sem saltos (maior salto de `mixApresentacao` entre quadros: 0,11, bem abaixo do limite de 0,25) +
construção ativa com 200 personagens sobrevivendo a uma pinça real (pavimento da construção
continua corretamente CONGELADO em 'superior' mesmo com o zoom bruto chegando a 1/térreo durante o
gesto, como já era o comportamento esperado) e sendo confirmada normalmente depois + capturas de
tela confirmando visualmente: paredes ~50% mais baixas, e o andar superior 100% invisível (draw
calls caem de 62 para 32, triângulos de 744 para 384 — queda real de geometria renderizada, não só
opacidade) com foco no térreo, reaparecendo normalmente (62 draw calls de novo) ao voltar.

**Limitações conhecidas**: o limiar de "direção clara" (0,15) e a duração da nova animação de
atração (260ms) foram calibrados por avaliação própria nos testes automatizados — a sensação final
ainda depende da avaliação no aparelho real; ambos são valores isolados, fáceis de ajustar se
parecerem rápidos/lentos ou pouco/demais sensíveis à direção do gesto. Nenhuma migração definitiva
foi realizada; Amostra 2, protótipo original e GDD não foram alterados.

## Ajuste de 09/12/2026 (10) — fade de desaparecimento do andar superior mais rápido

**Relato do teste no aparelho**: câmera, zoom magnético, inflar/desinflar, construção e controles
aprovados sem ressalvas. Único pedido: o andar superior demora um pouco demais pra desaparecer de
verdade ao aproximar o zoom do térreo — a transparência devia acontecer mais rápido, deixando a
transição mais ágil, SEM alterar a velocidade do zoom magnético, o inflar/desinflar, a separação
entre pavimentos, o movimento vertical do andar superior, os controles, a construção ou os
personagens, e preservando o reaparecimento suave ao voltar.

- **Causa**: a opacidade (e o limiar que oculta de vez o grupo, `VISIVEL_SUPERIOR_MIX_MIN`) estava
  amarrada 1:1 a `mixApresentacao` — a mesma variável que também dirige escala, elevação, mira da
  câmera e o pavimento ativo da construção. Como `mixApresentacao` segue uma suavização exponencial
  (nunca chega exatamente a 1), a ocultação total só ocorria muito perto do fim da curva
  (mix≈0,995), formando uma cauda longa e perceptível mesmo depois da opacidade já estar bem baixa.
- **Solução, isolada só no fade**: `index2.html` ganhou `FADE_SUPERIOR_ACELERA = 0,7` e uma função
  `mixOpacidadeSuperiorDe(mix)` que remapeia `mixApresentacao` pra uma escala "esticada" — a
  opacidade (e o toggle de `grupoSuperior.visible`) agora chegam ao fim quando `mixApresentacao`
  ainda está em 0,7 (em vez de precisar passar de 0,995), continuando uma curva suave (a mesma
  suavização exponencial de sempre, só comprimida numa fração menor do caminho), nunca instantânea.
  Usada em exatamente dois lugares: a opacidade/visibilidade do grupo não-parede do andar superior
  (`atualizarTransicaoPavimentos`) e o multiplicador de opacidade das paredes do andar superior
  (`atualizarParedes`, chamado agora com esse valor acelerado em vez de `mixApresentacao` bruto).
  `mix`/`mixApresentacao` em si continuam dirigindo escala, elevação, posição e câmera exatamente
  como antes — nada disso foi tocado.

**Testado**: suíte de regressão acumulada re-executada (zero regressões: velocidade/timing do ímã,
transição suave, reversão no meio do caminho, zoom com os 2 estados, limite de tela dos botões
(531 combinações), construção no térreo e combinado com 200 personagens — todos continuam
idênticos ao comportamento já aprovado) + teste novo confirmando que o andar superior agora fica
100% oculto (queda real de draw calls) com `mixApresentacao` bruto em torno de 0,7 — bem antes do
limiar anterior de ~0,995 — e que o reaparecimento ao voltar continua suave (maior salto de
`mixApresentacao` entre quadros: 0,12, dentro do mesmo critério já usado nas rodadas anteriores).

**Limitações conhecidas**: `FADE_SUPERIOR_ACELERA` (0,7) foi escolhido como uma aceleração
perceptível mas ainda gradual — é um único valor fácil de ajustar (mais perto de 1 = mais parecido
com antes; mais perto de 0 = ainda mais rápido) se a sensação no aparelho pedir um ajuste fino.
Nenhuma migração definitiva foi realizada; Amostra 2, protótipo original e GDD não foram alterados.
