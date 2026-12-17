# Lojas 1000 — Kit 3D 02 | televisores e expositores

Arte original, aprovada para avaliação em jogo. Seis GLBs independentes, fonte editável Blender 4.3, prévias renderizadas dos próprios modelos e manifesto.

## Conteúdo
- Expositor simples creme, três níveis, seis posições visuais.
- Expositor comum metálico cinza, três níveis (correção artística aprovada), quatro posições ilustrativas.
- Expositor premium grafite, podium baixo com uma posição ilustrativa.
- Televisores simples (moldura creme), comum (preto), premium (tela grande, moldura fina), cada qual com suportes, tela e acabamento traseiro.

## Integração visual (Claude)
- Unidade: 1 tile = 1 unidade de modelo; expositor ocupa 1 × 2 tiles (X × Z), frente +X, Y para cima, pivô no centro da base Y=0. Rotação do pai no eixo Y: 0° +X, 90° −Z, 180° −X, 270° +Z.
- O expositor lógico existente tem altura 1,8. A silhueta premium é baixa, como na referência; não alterar altura lógica, picking, colisão nem navegação para adaptar essa arte. Se o pai usa origem no centro da caixa lógica, compensar o GLB verticalmente em −altura/2.
- Carregar e instanciar os GLBs com cache de geometria e materiais. Não embutir televisores permanentemente: cada TV é independente e pode ser exibida/ocultada segundo o sistema existente.
- Pontos `slot_00` etc são nós locais vazios; coordenadas também estão no manifesto. Simples: de baixo para cima, dois por nível; conferência da ordem com a lógica existente antes de integrar. Comum e premium: composição artística ilustrativa, não determina estágios de estoque, capacidades ou regras. Integrar simples primeiro, validar no jogo e mapear os demais estágios com o sistema atual. GDD D-571/575/576 e D-582 continuam valendo; posições visuais não representam estoque real.
- Manter as regras atuais de nível, visibilidade por pavimento, interação, transformação, preço, contratos, disponibilidade e reposição. Substituir apenas representação visual; manter placeholder de reserva caso o carregamento falhe.
- Os televisores usam textura original neutra empacotada, sem logos; `screen_surface` permite substituir a imagem futuramente sem remodelagem.
- Prévia de referência: montagem dos GLBs na cena Blender. As cores em jogo variam conforme iluminação e tone mapping.

## Validação e orçamento
Seis GLBs 2.0, 3.294 triângulos somados (uma unidade de cada modelo), cerca de 307 KB somados. Reimportados no Blender e validados: dimensões, orientação, slots e encaixe sem sobreposição em cada montagem ilustrada. Ainda não testados no motor de jogo nem em aparelho móvel.

Reprodução: `blender -b -P gerar_kit.py`, `python validar_glb.py`, `blender -b --python-exit-code 1 -P testar_importacao.py`. A fonte contém coleções SRC_ ocultas na prévia e montagem de demonstração separada.
