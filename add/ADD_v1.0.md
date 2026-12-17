# LOJAS 1000 — Art Design Document (ADD)

**Versão:** 1.0 · **Data:** 17/12/2026 · **Escopo:** direção artística e referências de produção  
**Projeto:** Lojas 1000 — simulador de gerenciamento de loja de departamentos brasileira  
**Repositório de destino (quando autorizado):** Vulguinho/Lojas1000  
**Fonte de regras:** [GDD v1.1 — main](https://github.com/Vulguinho/Lojas1000/blob/main/gdd/GDD_v1.1.md), lido em 17/12/2026, blob `d9144cc49f82f15e8c03f091ea948e8950d71f06`, registro até D-645.  
**Complemento obrigatório:** [Referências futuras de interface e UX, 13/12/2026](https://github.com/Vulguinho/Lojas1000/blob/main/docs/REFERENCIAS_FUTURAS_INTERFACE_UX_2026-12-13.md), D-511.

![Visão artística do gameplay](referencias/gameplay_consolidado.webp)

*Visão conceitual de atmosfera; não representa uma captura do protótipo nem a planta, os números, o HUD ou os personagens definitivos.*

## 1. Como usar este documento

O ADD consolida pranchas que receberam aprovação de direção visual nesta conversa, inclusive a aprovação geral delegada pelo criador. “Referência” significa aprovação de linguagem estética, não validação da geometria, de cada detalhe incidental da imagem ou de uma mecânica. “Referência parcial” indica alguma parte a corrigir ou limitar; “Histórico” indica que a prancha está preservada apenas para rastreabilidade. O arquivo [índice visual](indice_visual.md) reúne as imagens e observações de escopo, e o [manifesto](manifesto.csv) identifica cada referência, nome original e SHA-256.

**Ordem de autoridade:** GDD vigente e implementação autorizada → decisões expressas do criador sobre arte → referência visual individual mais recente → estudo consolidado. Em conflito, não copiar o desenho literalmente. Este ADD não altera GDD, programação, regras, economia, plantas ou parâmetros de balanceamento. Não usar a aprovação de arte como autorização de implementação.

## 2. Identidade artística

- Varejo brasileiro familiar: loja organizada, acolhedora, detalhada, vibrante e reconhecível.
- **Híbrido 3D + pixel art** (D-463): ambiente, estrutura, produtos, expositores e personagens são modelos 3D estilizados; retratos/cartas de vendedores são pixel art. As pranchas em 2.5D são referências de forma e acabamento, não uma exigência de converter a cena inteira em sprites.
- Perspectiva elevada semi-isométrica, inclinação fixa, rotação horizontal contínua de 360° e zoom por pinça (D-461). Todas as faces dos objetos devem funcionar, inclusive traseiras.
- Geometria simples, bordas bem definidas, materiais legíveis, proporções cartunizadas acolhedoras, sem realismo excessivo. Detalhe seletivo em puxadores, costuras, botões e acabamentos.
- Influências de jogos de gerenciamento e móveis isométricos servem como referência conceitual; a identidade, os modelos, os ícones e a interface devem ser originais. Não copiar layouts, marcas, fontes distintivas ou assets de terceiros.

### Paleta base — valores técnicos sugeridos, não medidos como especificação final

| Uso | Cor proposta | Nota |
|---|---|---|
| Azul institucional | #174CB0 | Faixas, expositores, sinalização |
| Azul-marinho | #102A55 | Fundo de HUD e texto sobre claro |
| Laranja institucional | #F47A16 | Rodapés, destaques e CTA |
| Branco quente | #F8F5EF | Balcões, superfícies e legibilidade |
| Salmão | #ED927E | Uniformes de vendedores |
| Azul-claro | #85BAEF | Camisa do Sr. Lima |
| Grafite | #303239 | Calças, sapatos, estruturas |
| Verde | #46BA48 | Posicionamento permitido |
| Vermelho | #D83B36 | Bloqueio ou alerta |

Os hexadecimais são um ponto de partida revisável. Comparar com as pranchas e com a paleta do projeto antes de consolidar texturas. Cor de produto não deve indicar sozinha raridade ou disponibilidade.

## 3. Arquitetura, pavimentos e materiais

- Fachada com faixas azul e laranja, revestimento claro, vitrines amplas, logotipo original, calçada, vegetação e estacionamento conforme planta aprovada; ver AR-021/022.
- Interior comercial com tiles claros, corredores livres, expositores proporcionais, sinalização suspensa e pilares sem obstruir visão.
- Manter a planta oficial: térreo comercial, escada frontal/esquerda, piso superior comercial, fila protegida, caixas no fundo à direita, parapeito frontal de vidro, estoque compacto e refeitório lateral esquerdo conectado no mesmo nível (D-476–D-478). Depósito sem interior visível (D-317/D-318/D-399). Dimensões e colisões vêm do protótipo/GDD, não das pranchas.
- Paredes externas em ambos pavimentos e divisórias internas conforme D-462; transparência dinâmica de paredes que obstruem a câmera. Objetos, NPCs e sua visibilidade devem acompanhar o pavimento selecionado. Não ocultar atividades no estado da simulação por razões de renderização.
- Tapete e outros itens fixos devem respeitar o GDD e planta; a amostra azul de capacho é uma opção decorativa, não substituição automática do tapete vermelho fixo.
- Materiais: madeira clara/escura com veios discretos, tecido com costura simples, metal escovado, plástico fosco, vidro com transparência controlada, piso cerâmico ou acabamento superior conforme evolução.
- Iluminação visual em três propostas: fluorescente básica, painel LED, spots/iluminação indireta premium. Manter interiores legíveis; não atribuir bônus funcionais por tipo de luz sem decisão própria.
- Fundo externo fora dos pisos muda suavemente com relógio: amarelo suave → laranja → azul escuro → preto (D-512). Não repintar piso, produtos e paredes por efeito de fundo.

![Fachada](referencias/fachada.webp)
![Iluminação](referencias/iluminacao.webp)

## 4. Produtos, móveis e expositores

### 4.1 Famílias

Catálogo oficial D-453/D-460: Camas e Colchões; Guarda-roupas; Cozinhas; Salas; Mesas e Cadeiras; Linha Branca; TVs e Áudio; Portáteis. O catálogo não redefine por si só departamentos físicos. Usar nomes e tipos comerciais vigentes.

| Família | Referência visual |
|---|---|
| Sofás | AR-001 — estofado, variação de tecido/cor, base e almofadas |
| Camas | AR-002 — cabeceira, colchão, roupas de cama e materiais variados |
| Refrigeradores | AR-003 — configuração, volumes e acabamento distintos |
| Lavadoras | AR-004 — painel, porta e tambor |
| TVs/áudio | AR-006 — expositor de três níveis de altura e tela legível |
| Portáteis | AR-007 — três níveis, cafeteiras, aspiradores, chaleiras, torradeiras e sanduicheiras conforme catálogo |
| Celulares e pequenos eletrônicos | AR-008 — vitrine envidraçada, branca, azul e laranja; celulares, chapinhas e caixas de som pequenas |
| Mesas/cadeiras | AR-009 — variação de tamanho/material; categoria própria |
| Armários | AR-010 — módulos e guarda-roupas com acabamentos diversos |
| Fogões/eletrodomésticos | AR-011 — volumes, controles e portas |

Não atribuir fabricante, preço, dimensões, armazenamento ou função novos pela aparência. Usar variações de materiais e componentes modularmente. Todos os móveis devem alinhar à grade e girar sem perder legibilidade ou criar colisão visual.

### 4.2 Evolução funcional e skins

- Três níveis de produto/expositor: **Simples → Comum → Premium**. Conceito: de acabamento econômico a materiais melhores e maior refinamento. A quantidade de prateleiras de TV deve manter três alturas, conforme correção expressa.
- Diferenciar visualmente sem mudar a identidade geral; evitar que maior qualidade signifique apenas mais cor ou brilho.
- Skin funcional define a raridade que o móvel pode oferecer (D-534); skin cosmética altera aparência sem alterar função, capacidade ou estoque (D-535).
- Evolução funcional aguarda esgotamento do saldo antigo em liquidação antes da substituição (D-537/D-538). Efeito de troca breve e dourado da AR-047, sem antecipar a transformação.
- Representação de unidades expostas não é contagem 1:1 do estoque. Modelos visuais somem/aparecem um a um em estágios e preservam o progresso da reposição interrompida (D-571, D-575–D-577). Capacidade e saldo vêm do sistema vigente (D-579–D-582).
- Distinguir dois estados: reposição suspensa, mas venda ainda permitida; compra bloqueada. Ícones diferentes e painel tocável com todas as causas e condições/prazos reais (D-572–D-574). Não mostrar bloqueio de venda quando há oferta elegível.

![Vitrine de pequenos eletrônicos](referencias/expositores_celulares.webp)
![TVs e expositores](referencias/expositores_tv.webp)

## 5. Personagens e retratos

### 5.1 Modelos 3D

Biblioteca modular: corpo, cabeça, cabelo, roupa, acessórios e paletas. Criar variantes coerentes de adultos, idosos e crianças acompanhadas, sem tratar aparência física, gênero, idade, etnia ou roupa como atributo automático de compra. O perfil comercial vem do sistema. Adultos podem compartilhar rig-base; corpo infantil usa rig ou ajuste proporcional apropriado. Manter diversidade de tonalidade de pele, cabelos e roupas.

Vendedores: camisa social salmão, gravata azul-marinho, calça e sapatos escuros. Operadores de caixa: polo preta, gola e detalhes salmão. Variações de personagens não alteram o uniforme funcional. Clientes: vestuário cotidiano diversificado. VIP (rascunho de D-511): roupas coloridas/extravagantes e óculos escuros, com diversidade de avatares; não inferir vantagem comercial pelo look.

Sr. Lima: personagem fixo, não recrutável; caricatura original, homem negro maduro, cabelo curto preto, expressão e traços do retrato aprovado, barba por fazer conforme referência, camisa social azul-clara de manga longa, **sem gravata**. Não reinventar cabelo, rosto ou sorriso por aproximação automática. Ver AR-015 e retrato prioritário AR-049. Corrigir qualquer divergência de cor/rosto na visão consolidada.

Funcionária da limpeza: personagem cosmética prevista no GDD D-631–D-633, desbloqueio permanente aos 60 pontos estruturais; ainda falta prancha de modelo e movimentos própria. Não criar sistema de sujeira, penalidade ou benefício operacional.

![Personagens modulares](referencias/personagens_modulares.webp)
![Sr. Lima 3D](referencias/sr_lima_modelo.webp)
![Retrato oficial do Sr. Lima](referencias/sr_lima_retrato_oficial.webp)

### 5.2 Cartas de vendedores

Preservar os desenhos originais do criador e retratos pixelados aprovados; remover apenas resíduos de esboço ou aplicar ajustes explicitamente solicitados. Não redesenhar fisionomias sem aprovação. Não confundir retrato de evento com carta de recrutamento.

| Raridade | Referência visual |
|---|---|
| Simples | Moldura creme/neutra |
| Comum | Moldura azul/prateada |
| Épica | Moldura dourada |
| Lendária | Moldura laranja, rótulo claro |

Quatro níveis conforme D-381/D-466. Rótulo textual torna a raridade identificável sem depender exclusivamente da cor. Não inventar números, valores ou alterar atributos. Cartas estáticas mostram nome, retrato, raridade, especialidade e dados vigentes de Negociação, Fechamento, Objeções e Humor. D-503 substitui cartas de operadoras: retrato operacional permitido, **sem raridade ou XP individual**. Sr. Lima nunca é carta recrutável.

![Molduras](referencias/cartas_raridades.webp)

## 6. Animações e feedback

As pranchas são poses-chave. Não são GIFs ou clips executáveis. Produzir curvas interpoladas naturais no rig; reutilizar ciclos por rig compatível.

| Ator | Biblioteca visual |
|---|---|
| Vendedor | Idle, andar, gestos de atendimento, apontar, pegar/carregar/organizar caixas, sentar e beber |
| Cliente | Caminhar, observar produto, dialogar, pensar, agradecer, reagir ao resultado e sair; famílias mantêm acompanhamento |
| Caixa | Digitar, consultar monitor, pagamento/comprovante e saudação; só representar meios e ações existentes |
| Sr. Lima | Caminhada pausada, cumprimentos com sorriso, inspeção e balão cômico de símbolos no expositor vazio; escrever, alinhar papéis, voltar a escrever |
| Objetos | Dobradiças de portas, gavetas lineares, alteração de textura do televisor e pequenos movimentos ambientais |

Para o Sr. Lima, os GIFs aprovados anteriores são a referência de continuidade: olhar em sincronia, escrita, largar a caneta, levantar o maço, **duas batidinhas** para alinhar, devolver os papéis e retomar a escrita. Não gerar nova combinação em substituição à sequência original sem autorização.

Feedback:
- Sete emoções: bravo, triste (sem choro), insatisfeito, neutro, satisfeito, feliz, gargalhada; símbolos simples, contraste e forma.
- **D-464/D-494/D-495 substituem os quatro duelos antigos por uma negociação simplificada:** não mostrar barra de progresso ou timer de negociação, nem 55% como meta, apesar do desenho AR-039. Usar troca alternada e pausada de balões, último do cliente representa resultado definitivo. Ícones de desejo de produto na abordagem (D-514).
- Reposição: balão de pontos alternando e círculo de progresso (D-488), preservando o estado em interrupções. Não usar esse círculo para revelar probabilidade de negociação.
- Caixa: símbolos breves de compra, dinheiro, coração e sorrisos (D-509), sem repetição contínua.
- Reputação: cinco corações em meios níveis, distinguir pontuação interna, teto estrutural e teto temporário quando necessário. Somar e animar mudança no fechamento diário apresentado pelo Sr. Lima, não premiar automaticamente a reputação a cada venda (D-545/D-547/D-610/D-611/D-641–D-643).
- Efeitos breves de evolução por brilho e confirmação discreta; sem partículas permanentes.

![Poses de vendedor](referencias/anim_vendedor.webp)
![Poses do Sr. Lima](referencias/anim_sr_lima.webp)
![Ícones emocionais — excluir a barra antiga](referencias/feedback.webp)

## 7. Marcas, promoções e sinalização

- Marcas fictícias: manter logos e cores já documentados, incluindo KING, Samzurb, Mimdia, LV, Pamponic, Panaflash, TGL e Filcons quando previstos no catálogo. Revisar originalidade e não copiar símbolo, lettering, layout ou cores distintivas de marcas reais. Usar catálogo vigente para nomes e disponibilidade.
- Banners, faixas em pilares, cartazes de ofertas e etiquetas de prateleira; respeitar área de passagem e acessos. Preços das imagens são ilustrativos, nunca dado de economia. Renderizar o valor real dinâmico quando existir.
- Liquidação: bexiga unitária azul, branca ou laranja e trio azul/branco/laranja, com cordão preso diretamente ao produto ou expositor, não colocado como obstáculo no chão. Pequena oscilação opcional. Faixa de desconto usa valor vindo do estado da promoção. Distinguir liquidação de evolução (D-538) e liquidação forçada de oferta (D-543 em diante); remover imediatamente a sinalização da liquidação forçada ao esgotar o lote, inclusive durante carência (D-578). Não estender promoção por efeito visual.
- Arcos e arranjos sazonais são decoração; Natal, Black Friday, Dia das Mães e aniversário são estudos temáticos, não aprovações de calendário ou bônus.
- Placas modulares em azul, contorno laranja, letra e pictograma brancos; suspensas ou fixadas nos pilares/parede. Departamentos conforme catálogo oficial; áreas funcionais conforme planta. Não obstruir camera/rotas. Evitar usar “Crediário” como autorização para uma mecânica.

![Bexigas de liquidação](referencias/promocao_bexigas.webp)
![Sinalização](referencias/sinalizacao_departamentos.webp)

## 8. Ambientação e evolução da loja

Vasos, lixeiras, relógio, ventiladores, ar-condicionado, extintores, bebedouro, carrinho de limpeza e tapetes compõem o kit conceitual. Separar props permanentes elegíveis de sinalizações temporárias/eventos. D-634–D-640 definem cinco pontos de variedade + cinco de qualidade, sem repetição de pontuação por objetos da mesma categoria; catálogo e classificação ainda precisam ser definidos. Não presumir que toda peça ilustrada conte para a pontuação. A existência da funcionária da limpeza não concede pontos.

Refeitório: conforto/descanso, hidratação e alimentação; cada categoria tem Inicial, Comum e Premium (D-624–D-629), com evolução visual correspondente a melhorias efetivamente adquiridas. A prancha atual define estilo, não todos os modelos de melhoria. Respeitar conexão e planta oficial. Próximas pranchas: evolução de três famílias de equipamentos do refeitório e animação cosmética da limpeza.

Expansão física: AR-047 é apenas estudo de transição, não aprovação de ampliar área. Prioridade atual é evolução de uma loja; qualquer mudança de planta ou expansão física exige decisão específica. Desbloqueio visual de item deve distinguir desbloqueio permanente de autorização comercial temporária, conforme D-540–D-546.

![Ambientes e decorações](referencias/decoracao.webp)

## 9. Interface e UX

Conservar azul-marinho, laranja e branco; fonte legível com peso médio/forte, ícones de silhueta reconhecível, contraste adequado e área de toque confortável. Evitar texto redundante, badges decorativos, números falsos e botões sem função. Não reproduzir interface de terceiros. Utilizar componentes de UI compartilhados.

- HUD: consultar implementação existente e D-455/D-498–D-502/D-513/D-516–D-517/D-643. Não acrescentar botões de zoom, mão ou velocidade 2x; definir hierarquia de recursos, relógio circular, ações de turno, corações e catálogo de acordo com regras. Os mockups não autorizam remover/renomear controles de forma arbitrária.
- Modo funcionários: seleção, zoom suave, câmera segue personagem, X fecha; retrato, nome, raridade (só cartas válidas), especialidade, atributos, estamina, atividade, métricas quando existentes e buffs/debuffs. Carrossel horizontal categorizado Vendedores/Operacional, troca de foco para o piso correto.
- Caixa: painel contextual ao tocar posto; gestão de postos e melhorias, Agilidade/Organização, estado ativo e custos reais. Não oferecer cartas de caixa. Consultar rascunhos do criador antes de redesenhar o painel (D-511).
- Catálogo e marcas: navegação em carrossel, cards com miniaturas consistentes, oito categorias oficiais, estados indisponível/desbloqueado sem sugerir que desbloqueio permanente é autorização de venda.
- Relógio e fundo: início/fim de turno, preparação livre entre dias, relógio vermelho ao finalizar conforme D-513; fundo sincronizado ao relógio real, sem timer independente.
- Construção: prévia semitransparente; piso verde/check quando permitido, vermelho/X quando bloqueado, seleção em azul, giro de objetos de 90° (não confundir com giro livre da câmera), ação mover/remover e confirmação visual. Respeitar área de escadas, passagem/fila, paredes, portas, colisões e validação atual. Não inferir atalhos, tempo de toque ou tamanho da grade pela arte.
- Menu e carregamento: fachada em destaque, opções realmente implementadas, carregamento com uma imagem estática ou animação econômica. Dados, nome e botões são revisáveis. Sem telas extra desnecessárias.
- Relatório diário/mensal: Sr. Lima como comunicador, visual de progresso de corações e pontos, limites e causas, diferenciar faturamento, despesas, lucro e fluxo de caixa, preservar as regras vigentes.

![Carrossel de marcas](referencias/ui_marcas_carrossel.webp)
![Modo construção](referencias/modo_construcao.webp)
![Menu e carregamento](referencias/menu_carregamento.webp)

## 10. Especificações técnicas de produção — propostas revisáveis

Estas especificações são recomendações iniciais, não decisão de motor ou orçamento fixo. Medir no protótipo e dispositivo de referência (Galaxy A56 no GDD), revisando com o agente de implementação antes de promover a produção.

- **Escala:** adotar 1 unidade de cena por tile lógico como convenção técnica se compatível com o projeto. Pivot da base no centro da ocupação; portas/dobradiças e gavetas com pivots próprios. Usar bounding boxes/colisores aprovados, não a sombra.
- **Formato:** GLB/glTF 2.0 como candidato para distribuição 3D, fonte editável preservada (ex.: .blend se usado Blender). Não escolher motor novo por este documento. PNG transparente para retratos e ícones finais; pranchas WebP lossless para consulta.
- **Modelos:** preferir malha de baixa complexidade com detalhes de materiais/normal/textura só quando necessários. Começar com protótipos de 100–800 triângulos por prop simples, 500–2500 por móvel e 1000–3000 por NPC como alvos de teste, não limites obrigatórios. Rigs e componentes compartilhados; reavaliar com profiling.
- **Texturas:** paletas e atlas compartilhados, resolução inicial candidata 256/512 px para props e 512/1024 px para atlas de personagens; verificar leitura real em zoom e resolução mobile. Não usar pranchas inteiras como textura de runtime. Preservar fontes em alta resolução e exportar conforme necessidade. Para pixel art, filtrar por nearest e usar escala inteira onde viável, sem distorção/antialiasing indesejado.
- **Iluminação:** luz ambiente/direcional global controlada, sombras simplificadas e emissividade de luminárias; evitar uma luz dinâmica com sombra para cada lâmpada. Evitar transparência sobreposta excessiva no vidro. Testar material semitransparente em paredes conforme D-462.
- **Renderização:** instancing de props idênticos quando suportado; compartilhar materiais, agrupar por atlas; culling por pavimento/visibilidade, LOD ou simplificação de distância se necessário. Não afetar simulação quando asset está fora de vista.
- **Animações:** rigs compatíveis, nomes consistentes (idle/walk/talk/carry/place/sit/drink), ciclos de movimento sincronizados com deslocamento real, transições sem teleporte. Separar posição de personagem da animação. Reduzir frequência de atualização distante se medição justificar.
- **UI:** layout responsivo, área de toque alvo sugerida de 44–48 dp, margem segura, texto escalável. Checar diferentes proporções e zoom. Não mascarar rota, área bloqueada ou indicador de estoque.
- **Qualidade:** medir FPS, tempo de quadro, memória, draw calls, temperatura/estabilidade e legibilidade no cenário real com múltiplos NPCs e expositores; não prometer resultado antes de testes. Configuração inicial de desempenho pode priorizar 30 FPS estáveis; 60 FPS quando hardware suportar, como meta de avaliação e não garantia.

### Convenção de nomes sugerida

`environment/architecture`, `environment/props`, `furniture/{familia}/{nivel}`, `products/{tipo}/{nivel}`, `characters/base`, `characters/accessories`, `characters/animations`, `ui/icons`, `ui/cards`, `ui/brand`, `vfx`. Separar fonte editável, exportações runtime e referências. Exemplos: `furn_tv_display_common_v01.glb`, `char_vendor_base_v01.glb`, `anim_vendor_carry_v01`, `ui_restock_suspended_v01.png`. Nomes de pastas definitivos devem seguir convenção existente no repositório.

## 11. Checklist de aceitação do asset

1. Conferir prancha prioritária e decisão expressa; não copiar divergências de estudos.
2. Verificar identidade, silhueta, escala, cores, todas as faces e pivot.
3. Validar alinhamento na grade e não bloquear corredor/escada indevidamente.
4. Verificar no zoom distante e próximo, rotação de câmera, trocar andar, mover/girar objetos.
5. Testar estados visualmente distinguíveis sem depender apenas de cor.
6. Confirmar que animação não altera tempos, regras ou resultados de simulação.
7. Medir custo gráfico em dispositivo-alvo e cenário real.
8. Apresentar prévia ao responsável conforme etapa; registrar aprovação e versão.
9. Só integrar mediante autorização e testes; não sobrescrever implementações em andamento.

## 12. Conflitos e ressalvas detectados durante a consolidação

| Prancha/tema | Diretriz vigente |
|---|---|
| Perspectiva fixa dos desenhos | D-461: rotação horizontal livre 360° em 3D; inclinação fixa. |
| Aparência pixelada do mundo | D-463: mundo e personagens 3D; pixel art em cartas. |
| Barra de 55% e quatro etapas | D-464/D-494/D-495: remover barra/timer; emojis pausados, resultado ao final. |
| Cartas/raridades de caixa em estudos anteriores | D-503: postos fixos e operadoras sem cartas. |
| Layout consolidado da loja | D-476–D-478: planta superior, fila, refeitório e acesso oficiais; não aplicar posição ilustrada. |
| HUD antigo | D-455, D-498–D-502, D-513, D-516/517, D-643: consultar HUD e fluxos reais. |
| Expansão da loja | Fora do escopo inicial conforme cabeçalho do GDD; imagem é referência artística de transição. |
| Estoque histórico | D-518 restaura estoque quantitativo, com regras de exposição e reposição mais recentes D-571–D-581. |
| Promoções | D-538 e D-578: sinais acompanham estado real, não calendário inventado. |
| Ambientação “só decorativa” | D-634–D-640: decorações elegíveis afetam avaliação estrutural segundo regras vigentes; não inventar elegibilidade. |
| Corações flutuantes durante venda | Feedback emocional é visual; alteração efetiva de reputação no fechamento diário conforme D-545/D-643. |
| Sr. Lima em visão geral | Retrato individual aprovado prevalece; preservar aparência e camisa sem gravata. |
| Logos e preços ilustrativos | D-411/D-456/D-458: marcas originais e paleta oficial, dados reais ou “A definir”. |

## 13. Pipeline e próximos passos

Priorizar mecanismos existentes e regressão (D-645). Depois que a implementação autorizar polimento visual:
1. Validar documento, referências e divergências com responsável.
2. Criar uma pequena fatia 3D representativa: um expositor, um produto, um personagem modular e iluminação; verificar estética e custo.
3. Consolidar kit modular e materiais da loja, respeitando grade e planta.
4. Produzir famílias de produtos e expositores por nível, ambientes, props e sinalização.
5. Produzir modelos/rigs de personagens e animações compartilhadas, incluindo funcionária cosmética da limpeza.
6. Adaptar UI/HUD, estados de estoque, painel de caixa, operação diária e refeitório progressivo, usando rascunhos D-511 antes de redesenhar.
7. QA visual e desempenho no celular, com câmera rotativa, ambos pavimentos, circulação e múltiplos produtos visíveis.
8. Autorizar integração por etapa; manter ADD, manifesto e referências versionados junto do projeto.

## 14. Inventário e fontes históricas

Este pacote contém as 48 pranchas geradas disponíveis nesta sessão e uma cópia do retrato oficial do Sr. Lima. Os estudos substituídos estão explicitamente marcados no manifesto. Esta edição para GitHub contém cópias de consulta em WebP com tamanho máximo de 1400 px e compressão de alta qualidade. O pacote ADD completo preserva as referências originais em resolução integral e WebP sem perdas (retrato oficial PNG). O manifesto registra hashes da edição GitHub e da edição original. Não são malhas, sprites finais, arquivos de animação ou texturas prontas para uso.

Arquivos históricos previamente nomeados pelo criador, não incluídos integralmente neste pacote:
- `Lojas1000_cartas_aprovadas.zip`, `Lojas1000_cartas_individuais_aprovadas.zip` e `Lojas1000_cartas_eventos.zip`: conjuntos anteriores de cartas/retratos individuais e de eventos. Confirmar a versão aprovada antes de integrar. Não foi possível materializar os dois ZIPs históricos com os identificadores disponíveis (incompatibilidade de ID); nenhum conteúdo foi recriado.
- GIFs `Sr. Lima Escrevendo em Animação(1).gif`, `Animação de homem grisalho escrevendo.gif`, `Homem organizando papéis na mesa.gif`, `Animação do Sr. Lima Escrevendo(1).gif`: preservar a ordem solicitada e os arquivos originais; não tratar a prancha AR-044 como substituta de GIF.
- Rascunhos de interface e UX de 13/12/2026: descrição no documento citado na abertura, fotos originais em conversa anterior.

**Status de integração:** documento e referências preparados para revisão; nenhum arquivo do GitHub ou código alterado. O envio ao repositório depende de autorização específica do responsável.
