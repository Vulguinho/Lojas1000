# Kit 3D 09 — Biblioteca de animações de rotina

Extensão exclusivamente visual do Kit 08, baseada na seção 6 do ADD. Não altera modelos anteriores, GDD, lógica de NPC, economia, estados, caminhos, colisões ou atribuição de cartas. Sr. Lima e GIFs oficiais preservados.

## Integração
- Carregar `rotinas.glb` **uma vez**. Ele contém apenas a hierarquia canônica de nós e 20 AnimationClips glTF; não contém malhas, texturas nem personagem de exibição. Em Three.js, aproveitar somente `gltf.animations` e aplicar os clips ao mixer do personagem Kit 08 por nome; não adicionar a hierarquia da biblioteca à cena. Os nomes de nós são idênticos nos 12 GLBs do Kit 08. Outros motores devem vincular os tracks aos mesmos nós e respeitar o espaço local. Não duplicar o rig.
- `character_root` não é animado: posição, direção e escala são externas. `motion_root` recebe movimento vertical visual; não usar root motion para navegação. Transformações de juntas são quaternions; canais cobrem todas as juntas móveis para transições estáveis. Não alterar a escala das crianças nem aplicar interações de funcionários a elas.
- `manifesto.json`: duração e indicação de loop/once; **tempo meramente artístico**, não determina tempo de atendimento, compra, reposição, estamina ou qualquer outro estado lógico. `poses.json`: chaves editáveis em graus XYZ, mais drop (Y glTF); `gerar_animacoes.py` reconstitui a biblioteca usando o Kit 08.
- Fazer crossfade leve (sugestão 0,12–0,20 s) e ajustar playback à velocidade simulada; pausar quando jogo pausado. Estados existentes comandam o visual; jamais usar fim do clip como gatilho de venda ou reposição. Interrupções devem funcionar a qualquer instante. Em câmera distante manter fallback simplificado; testar custo real dos mixers antes de multiplicar NPCs.
- Loop `carry` e `push_cart` dependem de deslocamento real. `pickup` termina na pose de transporte; `place` começa em carregamento e termina neutro. `sit` termina em assento, `stand` reverte; `sit_idle`, `drink`, `eat`, `sit_talk` usam a mesma base sentada. `type` e `payment` compartilham pose de balcão.
- Interações de objeto são aproximadas para rig rígido. Orientar ator para alvo externamente; usar posição dos dois hand_* para centralizar caixa em frente ao tronco, e hand_R para copo/lanche, com offsets ajustáveis por modelo. Carrinho permanece no chão e à frente (frente glTF +Z, pegador -Z, altura 0,68 tile). Assento de referência 0,22 tile; balcão/teclado cerca de 0,63 tile. Ajustar ao mobiliário real, sem mudar grade. Não existe IK automática, dedos articulados, animação facial, encaixe garantido em todo mobiliário ou sincronização de objetos incorporada no GLB. Adereços são independentes; mostrar somente quando evento lógico vigente autorizar.
- Reposição premium usa carrinho conforme GDD D-398; não criar regra nova. Balões/feedback existentes continuam responsáveis pelas emoções e negociação; não usar os clips como indicador de probabilidade ou progresso.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| rotinas.glb | 20 clips, biblioteca compartilhada |
| manifesto.json | catálogos de clips, loops e instruções |
| poses.json | chaves-fonte editáveis |
| aderecos/*.glb | caixa de papelão, carrinho, copo, lanche |
| previa_rotinas.webp | oito poses reais reimportadas, props e mobiliário ilustrativos |
| gerar_animacoes.py / gerar_aderecos.py | geração reproduzível |
| testar_e_prever.py | validação Blender 4.3 com Kit08 em pasta irmã |

## Validação
12 rigs tiveram as mesmas coordenadas dos pivôs verificadas; 20 animações foram reimportadas no Blender 4.3 e vinculadas ao vendedor, com amostragem em cinco instantes e root externo inalterado. A transição `sit` foi testada nos 12 modelos. Todos os loops têm poses inicial/final idênticas. A prancha usa poses reais desses arquivos. **Ainda não testado no jogo, em celulares, nem em cada combinação clip × modelo × prop**. Props da prancha são representações ilustrativas, não prova de encaixe no cenário do jogo.
