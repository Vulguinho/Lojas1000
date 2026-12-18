# Lojas 1000 — Kit 3D 04 | Sala

Nove modelos originais baseados na referência de sofás AR-001 e identidade visual do ADD. Sofá simples 2 lugares em tecido areia; comum 3 lugares em tecido oliva; premium 3 lugares em caramelo com chaise em L. Racks e painéis em carvalho, nogueira, marfim e grafite; são propostas visuais deste pack, sem novas regras comerciais. Não incluem TVs (Kit 02 tem TVs independentes).

## Integração
- GLB 2.0, Y para cima, X largura, Z profundidade. **Frente +Z** (diferente do expositor de TV +X). Pivô no plano Y=0. Com rotação Y=0, sofás respeitam os limites locais X ±1,5 e Z ±1, conforme D-226 e catálogo `sofa: w:3,h:2,alt:0.9`. Rodar o pai junto com o modelo; alinhar orientação a qualquer convenção visual do motor sem girar apenas a malha para fora do footprint. Compensar altura se o pai usar origem centrada na caixa lógica.
- Todos os níveis do sofá ocupam a mesma área lógica 3×2; o premium em L não adiciona colisão nem uma célula extra. As variações de materiais são somente estéticas.
- Racks e painéis não substituem expositores TV do Kit 02; são modelos de móveis de sala para avaliação futura. D-171 e D-356: não criar setor, preço, contrato, capacidade, slots ou regras somente por existirem esses assets.
- Geometria estática agrupada por material para reduzir chamadas de desenho; fonte Blender editável e cena de demonstração separada. Não há mecanismo retrátil animado; chaise é a forma visual. Preservar comportamento, visibilidade por pavimento, picking, rotação e reposição existentes.
- Se motor não carregar GLB, manter placeholder; cache por modelo/material. Materiais podem ser ajustados sem reexportar malhas se necessário.

## Validação
9 GLBs, 14.980 triângulos somados, 807.928 bytes, sem dependências externas. Reimportação no Blender 4.3, limites e pivôs conferidos. Prévias renderizadas a partir das próprias malhas. Ainda não testado ingame.
Reproduzir: `blender -b -P gerar_kit.py`, `python validar_glb.py`, `blender -b --python-exit-code 1 -P testar_importacao.py`.
