# Lojas 1000 — Kit 3D 06 | Cozinha e sala de jantar

12 assets GLB originais seguindo as referências ADD AR-009 e AR-010:
- Cozinhas: conjunto branco compacto, carvalho/marfim com pedra grafite, nogueira/grafite com pedra clara e vitrines âmbar estilizadas.
- Mesas: quadrada em madeira mel, retangular em nogueira, retangular premium em pedra com pedestais ripados.
- Cadeiras: encosto simples, ripado e estofado premium.
- Conjuntos de jantar previamente montados com 4/6/6 cadeiras. Mesa e cadeira também estão disponíveis separadamente para uso modular.

## Contrato de integração
- GLB 2.0, +Y para cima, X largura, Z profundidade, frente +Z (mesa sem direção preferencial), pivô na base Y=0. Rotação de pai conforme catálogo; compensar altura se origem do pai for central.
- D-114/D-171: estes produtos pertencem à visão de catálogo, mas os modelos por nível e as regras comerciais dos itens ainda não cobertos foram adiados. **Não** usar dimensões visuais para definir grade, colisão, preço, contrato, evolução, estoques ou novas mecânicas. Conjuntos são arranjos visuais, sem definição se cadeira/mesa são vendidas ao conjunto ou individualmente.
- Os modelos comerciais não substituem o mobiliário funcional do refeitório; manter regras/slots/footprint existentes. Para futura exposição preferir instanciar mesa e cadeiras independentes com cache; conjunto GLB é uma opção de conveniência, não carregar duplicado com seus componentes.
- Manter visibilidade por pavimento, rotação, picking, reposição e fallback visual do protótipo. Portas e gavetas estáticas. Vitrines âmbar de material opaco estilizado; sem luz/reflexão em tempo real.
- Pedra premium usa textura original 128×128 empacotada no GLB; sem dependências externas. Malhas estáticas agrupadas por material. Fonte Blender editável e prévias de frente/traseira dos próprios objetos.
 
## Validação
12 GLBs, 30.908 triângulos e 1.794.800 bytes somados, incluindo componentes e conjuntos (não seriam todos usados juntos). Reimportação real Blender 4.3 com verificação de estrutura, pivôs e limites usando vértices. Ainda não testado no motor ou dispositivo móvel.
Reproduzir: `blender -b -P gerar_kit.py`, `python validar_glb.py`, `blender -b --python-exit-code 1 -P testar_importacao.py`.
