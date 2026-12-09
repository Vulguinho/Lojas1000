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

### Fora desta etapa
Construção, catálogo, refeitório funcional, funcionários, clientes e simulação.
