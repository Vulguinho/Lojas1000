# Lojas 1000 — Kit 3D 03 | Linha branca

Arte original baseada nas referências ADD AR-003, AR-004 e AR-011. Nove GLBs independentes e editáveis no Blender, com acabamento frontal e traseiro.
- **Refrigeradores:** branco de uma porta, inox Frost Free, grafite side-by-side com dispenser.
- **Lavadoras:** branca de abertura superior, inox/cinza de abertura superior, lava e seca grafite frontal.
- **Fogões:** branco compacto quatro bocas, inox quatro bocas, grafite cinco bocas. Estes três são opções visuais de catálogo, não regras comerciais; D-171 adiou a definição por nível até implementação.

## Contrato de integração visual
- glTF 2.0, unidades de grade, Y para cima, frente +X, origem no centro da base (Y=0). Rotação Y: 0° +X, 90° −Z, 180° −X, 270° +Z.
- D-174/D-225: setor de refrigeradores 1×2 mínimo, visual simples com 2 unidades lado a lado (centros locais Z ±0,5), evoluído com 1 ao centro. Os modelos respeitam essas envoltórias (largura simples .78, comum 1.28, premium 1.78). Confirmar o mapeamento contra a implementação vigente; não derivar estoque real da arte. Não substituir o setor lógico por um novo expositor móvel.
- D-356 e protótipo: lavadora peça única 2×2, altura lógica 1.0; o painel elevado das lavadoras simples/comum excede levemente a altura lógica apenas como detalhe visual. Não alterar colisão/grade.
- Fogões não têm footprint lógico prescrito por este pack; usar somente quando o catálogo/mecânicas forem definidos. Não inventar valores, slots, progressão ou alterar liquidação, reposição, contratos, navegação, seleção ou visibilidade por pavimento.
- Se a origem do pai for centrada na caixa lógica, compensar verticalmente o GLB em −altura lógica/2. Cache por modelo/material; fallback visual atual se carregamento falhar.
- Os modelos são estáticos; as partes foram agrupadas por material para reduzir draw calls. Não há portas animadas nem marcas comerciais. Cores são materiais editáveis na fonte; variar via instâncias/materiais quando desejado.
- Toda prévia é render dos próprios modelos e não uma imagem conceitual substitutiva.

## Validação
9 GLBs reimportados no Blender 4.3, estrutura binária, pivôs e dimensões verificados. Total 14.284 triângulos e 894.752 bytes (uma unidade de cada modelo), sem dependências externas. Não testado ainda no jogo ou dispositivo móvel.
Reprodução: `blender -b -P gerar_kit.py`, `python validar_glb.py`, `blender -b --python-exit-code 1 -P testar_importacao.py`.
