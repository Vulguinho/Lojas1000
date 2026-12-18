# Lojas 1000 — Kit 3D 07 | Portáteis e eletrônicos

16 GLBs originais seguindo AR-007 e AR-008. 12 produtos independentes: cafeteira filtro/cápsula, liquidificador, chaleira, torradeira, sanduicheira, aspirador, aspirador robô, celular básico, smartphone, chapinha e caixa de som. Mais três expositores abertos (creme, metal cinza, grafite) e uma vitrine de eletrônicos branca/azul/laranja com vidro translúcido, portas traseiras e plataformas. Sem logotipos reais. Materiais editáveis; telas gráficas originais.

## Integração visual
- GLB 2.0 com +Y para cima, frente +X e pivô no centro da base Y=0. Prateleiras dentro de 1×2 (X×Z), conforme D-356/D-358 e catálogo atual `prateleira_portateis`. Rotação Y: 0° +X, 90° −Z, 180° −X, 270° +Z. Corrigir altura de origem se pai estiver centrado na caixa de picking.
- Três alturas de exposição: 0,17 / 0,66 / 1,27; 2 prateleiras elevadas e tampo superior, nenhum produto no chão. Manifesto traz coordenadas locais ilustrativas `slots_glb`, não são nós nem regra de capacidade, quantidade, agrupamento ou estoque.
- Os produtos não são parte das malhas do expositor. Instanciar/ocultar produtos conforme situação real; cache de modelo/material. D-259/D-359: preservar comportamento existente da reposição e disponibilidade. Não derivar estoque real da quantidade ilustrada em renders.
- O catálogo atual mapeia celular, cafeteira, aspirador para a prateleira. Subtipos e demais itens são assets visuais, não expansão automática do catálogo. Mapeamentos visuais sugeridos: cafeteira filtro/cápsula, aspirador convencional/robô, celular básico/smartphone conforme nível real. Outros produtos requerem regras já definidas no catálogo quando integrado.
- Vitrine dedicada é arte aprovada para celulares, chapinhas e pequenas caixas de som; envelope visual cabe em 1×2, mas isso não cria um tipo lógico de móvel. O mapeamento do novo expositor é responsabilidade do agente de mecânicas. Não alterar custos, capacidade, liquidação, tipos, contratos, preços, picking, visibilidade por pavimento ou navegação.
- Vidro usa alpha blend; sem refração ou reflexos em tempo real. Validar transparência e ordem de desenho no motor móvel; fallback visual atual quando GLB falhar. Se hardware exigir, ocultar vidro ou usar versão simplificada com aprovação. Sem colisão adicional criada neste pack.
- Modelos estáticos agrupados por material. Fonte Blender editável; cenas de demonstração e produto separadas apenas para prévia; não importar o showroom inteiro no jogo. 

## Validação
16 GLBs, 9.392 triângulos e 582.788 bytes somados. Reimportação real Blender 4.3; estrutura, pivôs, dimensões, envelope e alturas ilustrativas verificadas. Não testado no motor/dispositivo móvel.
Reproduzir: `blender -b -P gerar_kit.py`, `python validar_glb.py`, `blender -b --python-exit-code 1 -P testar_importacao.py`.
