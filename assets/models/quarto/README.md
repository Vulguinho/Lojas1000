# Lojas 1000 — Kit 3D 05 | Quarto

Nove modelos GLB originais. Camas seguem a referência AR-002: solteiro, casal e king, com estrado, colchão, roupa de cama, travesseiros e cabeceira estofada. Guarda-roupas e cômodas são propostas originais deste kit que reutilizam materiais e estilo AR-010 (a referência existente retrata armários de cozinha, não guarda-roupas). Branco, carvalho/marfim e nogueira/grafite; espelho premium estilizado, sem reflexão em tempo real.

## Contrato visual
- Formato GLB 2.0, Y para cima, largura X, profundidade Z, frente +Z. Pivô no plano da base Y=0; na cama, +Z é o pé e −Z é a cabeceira.
- GDD D-112/D-174/D-316/D-347 e protótipo: cama é peça única, 2×3 (X×Z) fixo em todos os níveis. O colchão simples é visualmente menor e o premium ocupa quase toda a área; nunca ampliar/reduzir a área lógica pela malha. Altura do volume lógico atual 0,6; cabeceiras e travesseiros ultrapassam apenas visualmente. Não mudar colisão, área livre, setor, navigation, capacidade ou regra de posicionamento.
- Variantes guarda-roupa/cômoda são propostas visuais sem footprint lógico definido aqui. D-171: não definir preços, progressão, contratos, tamanhos lógicos, slots ou novas mecânicas com base nos modelos.
- Manter picking e lógica do pai (compensar Y se origem do pai coincidir com centro de sua caixa lógica), visibilidade por pavimento, estoque e movimentação. Cache de GLB/material e fallback visual existente se arquivo não carregar.
- Modelos estáticos agrupados por material para reduzir chamadas de desenho; gavetas/portas fechadas; tecidos e almofadas sem física. Fonte editável Blender incluída. Espelho é acabamento estilizado sem renderização de reflexos em tempo real.
- Prévias são renders dos próprios modelos, não ilustrações conceituais substitutivas.

## Validação
9 GLBs independentes; 18.092 triângulos somados e 1.004.824 bytes, sem dependências externas. Reimportação no Blender 4.3, estrutura, pivôs e limites X×Z conferidos. Ainda não testado ingame.
Reprodução: `blender -b -P gerar_kit.py`, `python validar_glb.py`, `blender -b --python-exit-code 1 -P testar_importacao.py`.
