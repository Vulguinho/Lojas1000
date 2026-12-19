# Kit 17 — pisos e condensadora externa

Proposta visual solicitada pelo proprietário em 18/12/2026. Modelos GLB reais e independentes, sem alterar os 16 kits anteriores, código, GDD, planta ou mecânicas.

| Modelo | Uso visual |
|---|---|
| `modelos/piso_branco.glb` | Base branca nas áreas comuns da loja. |
| `modelos/piso_cinza_setor.glb` | Cinza distinguível nas células que o jogo já reconhece como área de setor. |
| `modelos/condensadora_externa.glb` | Condensadora decorativa com grade, hélice estática, grelhas laterais e suportes; somente na face EXTERNA das paredes. |

## Contrato de integração
- 1 unidade = 1 tile; GLB Y-up. Pisos 1×1, superfície em Y=0, espessura abaixo (0,13), pivô central superior. A cor muda conforme a zona **já existente**; não criar novas zonas, regras de construção ou efeitos comerciais. Instanciar os dois modelos ou compartilhar seus materiais na malha de piso existente para preservar tintas de seleção, desempenho e navegação.
- Condensadora: aproximadamente 1,09×0,81×0,42 (X/Y/Z); pivô no ponto de fixação na parede, Z=0; frente +Z. Posicionar o pivô sobre a face externa e rotacionar de acordo com a normal exterior. Usar altura compatível com a parede real. Nunca colocar a peça no espaço interno; não ocupa tile, não bloqueia passagem, não é comprável, não afeta reputação, estamina ou economia. Sem animação, som ou mecânica. Quantidade e posições da prévia são apenas exemplo. Não tapar porta/vitrine, não alterar a planta aprovada. Herdar visibilidade do pavimento/parede.
- Testar piso branco/cinza nas zonas existentes e suas marcações, rotação da câmera, troca de pavimento e passagem/colliders preservados. Sem regressão ampla para esta entrega de arte.
- O manifesto contém medidas, pivôs e contagem real. `gerar_kit.py` reproduz modelos, fonte Blender e imagens de estúdio; `validar_kit.py` checa containers e reimporta no Blender. A prévia é uma renderização dos modelos reais, não captura ingame.

## Estado
3/3 GLBs passaram na reimportação e nas verificações de dimensões, buffers de cabeçalho e ausência de animações. Integração e avaliação na build e no celular pendentes. Aprovação visual pendente; sem merge na main.
