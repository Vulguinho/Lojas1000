# Lojas 1000 — Kit 3D 01: Estrutura modular
**Versão:** 0.1 | **Data:** 17/12/2026 | **Estado:** protótipo artístico para integração isolada

Primeiros modelos 3D reais da direção de arte do ADD v1.0 (fachada/acabamentos e iluminação). Os arquivos GLB são geometria e materiais, não imagens de conceito. Não houve alteração no GitHub, no layout ou no código do jogo.

## Conteúdo

- `modelos/`: 12 GLB independentes e autocontidos — piso, parede, pilar e luminária, cada um nas versões Simples, Comum e Premium.
- `Lojas1000_Estrutura_blend.zip`: contém o arquivo .blend editável no Blender 4.3; texturas incorporadas e cena demonstrativa.
- `previa_3d.webp`: render de consulta dos três ambientes construídos com os mesmos componentes (esquerda → direita, Simples/Comum/Premium). Luzes e fundo do estúdio são exclusivos da prévia, não dos GLB.
- `manifesto.json`: dimensões, níveis, pivôs, número de triângulos, bytes, materiais e texturas.
- `gerar_kit.py`, `validar_glb.py`, `testar_importacao.py`: fontes e testes reprodutíveis.

## Modelos
| Tipo | Variantes | Dimensão de referência (GLB X,Y,Z) |
|---|---|---|
| Piso | simples / comum / premium | 1 × 0,13 × 1; face superior Y=0 |
| Parede | simples / comum / premium | 1 × 2,70 × ~0,194 |
| Pilar | simples / comum / premium | 0,53 × 2,72 × 0,53 |
| Luminária | simples / comum / premium | variar por modelo; ver manifesto |

**Escala candidata:** 1 unidade de GLB = 1 tile lógico. Ajustar fator somente no adaptador de visualização conforme as unidades já utilizadas pelo jogo. É uma proposta de asset, não decisão de estado, footprint, altura ou tamanho de pavimento. GLB usa Y para cima; o Blender usa Z para cima. Os modelos de piso/parede/pilar têm centro local X/Z=0 no plano de referência, Y=0 na superfície do piso; piso ocupa valores Y negativos. Parede com comprimento no eixo X, centro alinhado à linha de parede. Luminária tem origem no centro do encaixe, não no chão, com projeção em +Z (frente local no GLB). Posicionar e orientar conforme a face real da parede.

## Direção artística
- Azul e laranja institucionais, paredes claras, três acabamentos cerâmicos de piso.
- Simples: acabamento econômico e luminária fria.
- Comum: acabamento mais claro e luz neutra.
- Premium: porcelanato mais quente e friso emissivo; sem fontes de luz dinâmica individuais.
- Formas retas, bordas suaves, visíveis por qualquer ângulo. Os modelos são intencionalmente geométricos para a primeira avaliação mobile; o refinamento de materiais/silhueta virá depois da comparação no jogo.
- Sem colisor, scripts, animações, shaders externos, física ou mecânicas embutidas. Transparência de parede fica sob controle do renderer do jogo.

## Instruções para Claude/Codex (integração somente mediante autorização)

1. Extrair o ZIP. Criar branch de teste isolada a partir da branch de desenvolvimento atual, sem sobrescrever trabalho mecânico nem mudar a planta.
2. Ler o ADD v1.0, o GDD vigente e o protótipo atual. Não alterar a arquitetura do motor só para importar GLB; usar o carregador compatível já existente. Se não existir, avaliar integração isolada e apresentar limitações primeiro.
3. Substituir APENAS o visual de uma área de teste, sem criar paredes, pilares, tiles ou luzes adicionais na simulação. O mesh é filho da entidade visual existente. Manter sua posição, rotação, visibilidade por piso, zona de construção, colisão e regras.
4. Instanciar/compartilhar geometria, texturas e materiais, em vez de carregar cada piso individualmente. Não usar a cena de estúdio como parte da loja.
5. Respeitar giração livre da câmera, transparência de paredes conforme obstrução e escala real. Validar giro 360°, zoom, troca de andar e seleção/construção. A orientação horizontal do jogo é tarefa separada; os modelos 3D não dependem da orientação da tela.
6. Comparar a imagem real com a referência aprovada. Medir desempenho no celular (FPS, tempo de quadro, memória e quantidade de draw calls). Não afirmar desempenho garantido só pelo tamanho dos assets.
7. Apresentar a prévia jogável e aguardar validação antes de substituir toda a loja ou fazer merge.

## Verificação
Os modelos foram produzidos com Blender 4.3.2; validação do container glTF 2.0, buffers, índices, normais e contagem de triângulos; reimportação de cada GLB no Blender e conferência de dimensões. A integração no motor do Lojas 1000 e o desempenho real no celular ainda não foram testados. Não são modelos de produção final.
