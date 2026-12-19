# STATUS.md — Estado atual do projeto (dinâmico)

## 19/12/2026 (3) — TRANSFERÊNCIA PARA O CODEX (Claude, última sessão)
**Correções finais:** (1) destaque amarelo de recrutamento agora só no botão **Gestão** (`data-b="construir"` na HUD; o `data-b="estoque"` é o Construir); (2) anúncio de campanha concluída (`#anuncioRecrutamento`, `verificarAnuncioRecrutamento` em `3d.html`, D-709); (3) relatório diário: "Estoque ao fechar" filtrado a estoque > 0 ou marcas com contrato ativo (`secoes-comercio.js`, D-710). Teste: `testes/correcoes-19-12b.py` (pulso, anúncio). O filtro do relatório foi só implementado; sem teste de UI. Nota: o anúncio mostra N candidatos no momento da conclusão (0 se o teste avançar além da validade das ofertas).
**Branch de código:** `feat/kit17-pisos-condensadora` (commit mais recente: ver `git log -1`; a última mensagem é "Correções finais (D-709/D-710) + transferência Codex"). **Branch do GDD:** `gdd/d-646-horizontal` (commit `527f0bb`, arquivo `gdd/GDD_v1.1.md`; `GDD_v1.0.md` NÃO alterar). Nada foi mesclado na `main` (proibido).
**Funcionalidades aprovadas e implementadas (rodadas 3.14, Kit 17, 18/12 e 19/12):** economia D-694..D-699 (saldo R$ 6.000, preços, campanhas 750/1.800/4.500, TV no departamento Eletrônicos e Portáteis, taxa de 20% do lote inaugural no mês 1); skins 3D em qualquer zoom (D-700); pulso Gestão (D-701); tutorial Setores reposicionado (D-702); bônus e visual dos setores por raridade (D-704..D-708); câmera com ímã entre pisos e zoom 3,6x no superior (D-692/693); turno automático, relógio analógico, setorista, estoque físico, tutorial de 13 passos (D-683..D-691); pisos e condensadora Kit 17.
**Bugs/limites conhecidos:** `ondas-2-8` e `grupos-3-8` falham desde antes; `partida-nova-3-11c.py` falha em "Entendi (campanhas)" (botão fora da tela em 844x390; anterior às últimas rodadas); `personagens-glb-3-12a.py` estourou o tempo ao abrir o navegador na última tentativa (ambiente); desempenho dos GLBs sem corte por distância (`maxGLB 80`, `pxMin 0`) não medido em celular real; legibilidade do brilho/contorno dos setores no celular não validada; valores de bônus/preços sujeitos a balanceamento; custos/requisitos de evolução de setor NÃO definidos.
**Testes já executados (todos passando, salvo o acima):** `node --test testes/*.test.mjs` (416/416); Playwright: `rodada-19-12.py`, `bonus-setores-3-20.py`, `correcoes-18-12.py`, `kit17-pisos-condensadora.py`, `bloco3-3-14.py`, `tutorial-lima-3-11c.py`, `catalogo-expositores-3-11c.py`, `correcoes-19-12b.py`.
**Executar localmente:** na raiz do repositório, `python3 -m http.server 8000` e abrir `http://localhost:8000/amostra2/3d.html` (módulos ES exigem HTTP, não `file://`). Parâmetros: `?semtutorial` (pula o tutorial), `?autoabrir` (turno abre sozinho, usado nos testes). Entrada principal: `amostra2/3d.html` (código em `amostra2/js3d/`, dados em `amostra2/dados/`, CSS em `amostra2/css/`). `amostra2/index.html`, `amostra2/js/`, `amostra2/css/estilo.css`, `amostra/` e `planos/estudo-camera-3d/` são protegidos (não editar).
**Testes Playwright:** precisam de `chromium` (`playwright` Python) e de `touch favicon.ico` na raiz (remover antes de commitar); relógio e `requestAnimationFrame` são substituídos por um passo de 50 ms (ver o início de `testes/bonus-setores-3-20.py`); eventos de toque/roda CDP são assíncronos, então esperar ~150 ms antes de avançar quadros.
**Gerar versão jogável (prévia sem servidor de .glb):** `ferramentas/gerar-previa.sh DESTINO` (converte `.glb` em `.glb.b64.txt`, injeta `ferramentas/previa-shim-glb.txt` antes do primeiro `<script` e grava `DESTINO/index.html`). Para o Artifact do Claude: publicar essa pasta; slug `87c19b4d-aceb-412c-a16e-218cf944451a`; atualizar com edições pontuais para preservar alterações feitas dentro do Artifact.
**Assets:** kits 3D, modelos, animações e GLBs originais estão versionados em `amostra2/modelos/` (≈352 `.glb`); não renomear, converter nem apagar. Não há arquivo não versionado indispensável (o shim e o script de prévia agora estão em `ferramentas/`). O `.gitignore` só exclui `.claude/worktrees/` e `.claude/settings.local.json`.
**Regras permanentes:** ler AGENTS.md → STATUS.md → HANDOFF.md → GDD; sem merge na main; push direto na main é bloqueado; GitHub GraphQL bloqueado (usar `gh api repos/...`); valores de jogo vêm do GDD ou ficam marcados TESTE; não mexer em sistemas não pedidos; commit/push só em branch de desenvolvimento e quando autorizado.

## 19/12/2026 (2) — Bônus funcionais e visuais dos setores (Claude)
**Branch:** `feat/kit17-pisos-condensadora`. GDD D-704..D-708. Testes: `testes/bonus-setores-3-20.test.mjs`, `testes/bonus-setores-3-20.py`.
- **Dados:** `dados/setores.js` `PARAMETROS_SETORISTA_POR_RARIDADE` (tabela por `nivel`) e `VISUAL_RARIDADE`. `setores.js`: `bonusSetorista` lê a raridade do setor; `definirNivel` (uso futuro, sem custos). Negociação: `negociacao.js` (`fatorSetorista`, limite 10) + `rotina-clientes.js` (`fatorNegociacao`).
- **Visual:** `setores-3d.js` (contorno, brilho, partículas, `definirAtivos`, `setorDaPlaca`), `setores-bonus.js` (indicador DOM + setores ativos, chamado a cada quadro em 3d.html), `pisos-kit17.js` (cinza 18% mais claro).
- **Painel:** `setores-ui.js` `abrirInfo/fecharInfo`; toque curto na placa/piso livre em 3d.html; CSS em `hud3d.css`.
- Teste antigo ajustado: `setores-3-14.test.mjs`. Pendente: validar visual e legibilidade no celular; balancear valores.

## 19/12/2026 — D-694..D-699 + skins, pulso Gestão, tutorial Setores (Claude)
**Branch:** `feat/kit17-pisos-condensadora`. GDD: D-694..D-703. Testes novos: `testes/rodada-19-12.py`, `testes/taxa-lote-inaugural-3-19.test.mjs`.
- **Economia:** saldo 6.000; preços D-695 (`balanceamento-teste.js`); campanhas 750/1.800/4.500; TV no departamento `portateis` ("Eletrônicos e Portáteis"); taxa 20% do lote inaugural (`comercio.cobrarTaxaLoteInaugural`, chamada no `aoFecharMes` do mês 1).
- **Skins:** `personagens-glb.js` `pxMin 0` e `maxGLB 80` (antes 20 px/14): skin não some no zoom-out. Valores a calibrar no celular real.
- **Gestão:** classe `.rec-disponivel` no botão `data-b=estoque` (`campanhaDisponivel()` em 3d.html); CSS em `hud3d.css`.
- **Tutorial:** `#tutorialLima[data-passo^=setores]` vai para o alto à esquerda (`tutorial3d.css`).
- Testes atualizados: `catalogo-expositores-3-11c.py`, `partida-nova-3-11c.py` (saldo; falha pré-existente no "Entendi (campanhas)" fora da tela em 844x390), 3 testes node.

## 18/12/2026 — Rodada de correções (turno automático, relógio, câmera, estoque, setores, UI) (Claude)
**Branch:** `feat/kit17-pisos-condensadora`. GDD: D-683..D-691 (`gdd/GDD_v1.1.md`, branch `gdd/d-646-horizontal`). Teste novo: `testes/correcoes-18-12.py`.
- **Estoque:** chapinha no expositor de portáteis variados (modelo procedural provisório); vendedor entra no estoque (porta livre em `bloqueiosNavegacaoSuperior`), fica 4 s de simulação (`pegarSeg`) e sai com a caixa; mostruário (`exposicaoDireta`) é reposto sozinho por `comercio.reporMostruario()` — sem tarefa física; some só na última venda.
- **Setores/tutorial:** passos `setores-abrir` e `setores-criar` antes de `expositores` (13 passos); causa da falha do setorista: `setores-ui.js` redesenhava o painel a cada 0,25 s e fechava o `<select>` (agora só redesenha se o HTML mudar e sem foco); setorista prioriza o setor (área +1 tile).
- **Turno:** abre sozinho (`autoAbrirTurno`, só em partida normal; `?semtutorial&autoabrir` nos testes), fecha sozinho; contingência `garantirLojaVazia` força saída se restarem clientes 6 s após os 270 s. Medido: clientes saem por volta de 241 s sem a contingência.
- **Relógio analógico:** `hud-status.js` (`.hs-analogico`, `--grau`), ponteiro atualizado por quadro (`hudStatus.quadro()`); pausa abaixo, » à direita.
- **Câmera:** 1 dedo não gira (nem mouse); só torção de 2 dedos; superior usa o zoom até 2,2× e só nesse limite desce ao térreo (`limiteSuperiorPorZoom`).
- **Câmera (19/12, D-692):** ímã entre pisos nos dois sentidos com fade: zoom-out máximo no térreo → superior em zoom-in máximo; zoom-in máximo no superior → térreo em zoom-out máximo; zoom atraído em 450 ms (`iniciarTransicaoPav`, trava até soltar o gesto).
- **UI:** balão do Sr. Lima deslocado para fora da coluna Setores/Pavimentos (`tutorial3d.css`).
- Testes atualizados: `bloco1-3-14.py` (limite do superior), `equipe-inicial-3-11c.test.mjs` (13 passos), 3 testes de mostruário. Pendente: validar no celular; `ondas-2-8` e `grupos-3-8` já falhavam antes.

## 18/12/2026 — Kit 17: pisos e condensadora externa (Issue #33) (Claude)
- Importada a pasta `assets/models/estrutura_visual/` (branch `art/kit17-pisos-condensadora`, commit `b3c7a6c`); GLBs copiados para `amostra2/modelos/estrutura_visual/`.
- Novo `js3d/pisos-kit17.js` (só visual): piso branco 1×1 em todo o piso/laje, piso cinza nas células dos setores (sem sobrepor o branco: nada de z-fighting), condensadoras nas paredes externas.
- Piso cinza substitui a plataforma elevada dos setores (altura do piso inalterada); friso e placa seguem. Caixas de piso antigas ficam ocultas só após o carregamento (fallback preservado).
- Condensadoras: pivô na face externa, frente +Z girada para a normal exterior, altura 1,15 (parede visual = 2), 1 por segmento de parede ≥3 (2 se ≥9), longe das pontas; fora da fachada frontal do térreo e da face oeste do superior (encostada no refeitório). Sem colisão/tile/toque; herdam a opacidade da parede.
- Pedido posterior (18/12): balcão em U de portáteis removido do meio do térreo (`balcaoPortateis: null`; sem obstáculo nem render; `BALCAO_PORTATEIS` fica só como dado). Teste `bloco2-3-14` adaptado.
- Teste: `testes/kit17-pisos-condensadora.py`. Pendente: avaliação no celular (brilho do branco sob a luz da cena, posições/quantidade das condensadoras). Sem merge na main.

## 18/12/2026 — Rodada 3.14: velocidade 2×, reposição física, portáteis, setores, fluxo dinâmico, efeitos (Claude)

**Branch:** `feat/integracao-kits-3d` (sem merge na main). Decisões D-671 a D-682 no GDD (`gdd/GDD_v1.1.md`, seção 17) na branch `gdd/d-646-horizontal`. Valores marcados TESTE/indefinidos não são regras definitivas.

### Bloco 1 — Correções e usabilidade
- **2×:** `alternarVelocidade` alterna 1 ↔ 2; relógio e simulação avançam o mesmo passo (`dtSim = fluxoTeste.avancar(dt)` em `3d.html`); turno segue 270 s.
- **Reposição física (bug):** vendedores repunham direto na prateleira e nunca iam ao estoque. `reposicao-fisica.js` agora faz estoque_ida → pegando (1,5 s) → indo → repondo (3 unidades por viagem, TESTE); o estoque é a porta do andar superior (`acessos` na linha y=3). Sem `estoque` configurado, o fluxo antigo permanece. Caixa visível nas mãos (`func3d.carregar`).
- **Câmera/andares:** sem troca por zoom; botões Térreo/Superior (`#pavsel`); `zoom-magnetico.js` ganhou modo `livre`; mesmo alcance nos dois andares.
- **Decoração:** categoria vazia no catálogo.

### Bloco 2 — Portáteis
- Pilar central removido (`pilar: null` no térreo; `js/mundo.js` protegido continua com o legado 2D). Balcão em U (`BALCAO_PORTATEIS` em `dados-loja-3d.js`): caixa x5 y15 5×3 (~4 tiles acima da entrada), 3 postos internos (6,17) (7,17) (8,17); partes são obstáculos de navegação.
- Expositores novos: Chapinhas, Notebooks (Comum/Premium), Caixas de som premium (só Premium, marca fictícia VIBRAX). Prateleira variada aceita celular/chapinha/cafeteira/aspirador ao mesmo tempo. Modelos, preços e capacidades: provisórios/TESTE (`provisorio:true`).

### Bloco 3 — Setores
- `js3d/setores.js` (lógica pura), `setores-3d.js` (plataforma + placa suspensa), `setores-ui.js` (botão **Setores** na HUD), dados em `dados/setores.js`.
- Manual: escolher departamento, tocar dois cantos no piso, confirmar. Automático: 3 móveis compatíveis próximos geram sugestão com confirmação (não move móveis). Validações: limites, sobreposição, móveis de outro departamento, entrada/escada/estrutura fixa.
- Setorista: designado no painel; bônus parametrizáveis (`PARAMETROS_SETORISTA` = tudo `null` → neutro; consumo de estamina, perda de humor e reposição já ligados; **negociação só tem a estrutura**, sem semântica definida). Patrulha prefere o próprio setor quando ocioso. Organização do setor: `PARAMETROS_ORGANIZACAO.valor = null`.

### Bloco 4 — Fluxo dinâmico
- `js3d/fluxo-dinamico.js` + `dados/fluxo-dinamico-teste.js`: Média = 16 + 12×loja + 12×móveis + 14×equipe. Loja = reputação relativa à base do protótipo (2 fixo hoje → 0 até existir o sistema); móveis = bônus de variedade D-443 / 55; equipe = (ativos−3)/7. Variação ±2→±4. Limites simultâneos 8→24 (TESTE), `clientes.definirLimites`.
- Ondas: 14 faixas com picos em horários sorteados, calmos irregulares e pausas reais; `cenario-fluxo-teste` aceita `pesos`/`plano`, e `resumo().monitor` separa agendados/admitidos/não admitidos e bloqueios (entrada, lotação, circulação).
- Verificado no jogo real: início 16 (14–18); fim de jogo (10 vendedores, parâmetros máximos via `__fluxoEntradasTeste`): 54 agendados, 54 admitidos, pico de 20 simultâneos.

### Bloco 5 — Feedback visual
- `js3d/efeitos-3d.js` (camada DOM): venda (+valor verde e partículas até o saldo; em outro andar, valor junto ao saldo), estrelas na negociação, coração do cliente satisfeito, reposição azul, estamina verde, brilho de setor (só com bônus real ≠ neutro), meta contratual (barra de progresso; detecta linha de contrato recém-desbloqueada). Efeitos só no andar em foco.

### Testes desta rodada
- Node: 410/410 (`node --test testes/*.test.mjs`); novos `portateis-3-14`, `setores-3-14`, `fluxo-dinamico-3-14`.
- Navegador novos: `bloco1-3-14`, `bloco2-3-14`, `bloco3-3-14`, `bloco4-3-14`, `bloco5-3-14` (844x390; bloco1/2/3 também em 1280x800). Regressão final (844x390, 40 testes de navegador): todos OK, exceto `ondas-2-8` e `grupos-3-8`, que já falhavam antes da rodada (`grupos-3-8` falha em `grade cama` já na base 3.13; não investigado).
- Testes antigos adaptados à nova loja (sem pilar, balcão em U em x5–9 y15–17, lote inaugural com +6 chapinhas TESTE, depósito da prateleira variada com celular/chapinha): colisoes-1-3, espontaneas-2-9, estamina-3-2, grupos-3-8, patrulha-exposicoes-2-7, partida-nova-3-11c, expositor-info-3-11d, zoom-d647-3-11c.
- `testes/ondas-2-8.py` continua falhando (já falhava; `reading 'rotina'`).

### Pendências
- Validar no celular: FPS com ~20 clientes, botões de andar e Setores, duração da viagem de reposição (a 1ª TV chega em ~38–63 s no teste), legibilidade dos efeitos.
- Bônus numéricos de setor/setorista, semântica da negociação do setorista, modelos finais dos portáteis e preços/cotas VIBRAX: indefinidos.
- Sugestão automática só cobre sofás, refrigeradores e portáteis; setor não é removido sozinho se os móveis saem. Setorista só atua sobre postos que existam dentro do setor.
- Efeitos não cobrem vendas feitas por caixas em andar diferente do foco além do valor junto ao saldo.

## 18/12/2026 — Rodada 3.13: Marcas/Gestão/tutorial, turno de 270 s, HUD, câmera (Claude)

**Branch:** `feat/integracao-kits-3d` (sem merge na main). Decisões D-663 a D-670 registradas no GDD (`gdd/GDD_v1.1.md`, seção 17) na branch `gdd/d-646-horizontal` (worktree separada; o GDD desta branch ainda não traz D-646+).

### Bloco 1 — Marcas, Gestão, expositores, tutorial
- **Gestão (HUD):** o botão Gestão abre 3 categorias: Funcionários, Estoque, Relatórios (`3d.html` filtra com `SECOES_NA_GESTAO`; Ajustes só com dev/`?ajustes`). Marcas e contratos = card dentro de Estoque; Contratar funcionários = card dentro de Funcionários (`painel.empilhar(...)` mantém o Voltar). O botão `data-b=estoque` da HUD foi rotulado **Construir** (abre o catálogo) e `data-b=construir` virou **Gestão** (ids inalterados; em `?debug` nada muda).
- **Marcas:** seleção de marca por cards; a marca abre aba própria (planos); "Linhas de produtos" abre a lista de ofertas (sem rolagem vertical para contratar).
- **Expositor:** o painel mostra "Marcas neste expositor" com as marcas reais expostas no objeto (`comercio.painel(id).marcas`).
- **Tutorial:** 11 passos; novos `contratar-menu` e `contratar-campanha` (Gestão → Funcionários → Contratar funcionários); `contratos-pagos` agora abre Marcas.

### Bloco 2 — HUD, relógio e tempo
- **Turno de 270 s:** preparação 30 s (sem clientes), loja aberta 210 s (agenda de chegadas deslocada +30 s), encerramento 30 s; aviso **LOJA ABERTA**; ao chegar em 270 s com a loja vazia o turno fecha sozinho e abre o relatório (`expediente.autoEncerrar`, flag `autoAtivo`; testes antigos que conferem `pronto_finalizar` desligam a flag). Valores em `dados/ondas-clientes-teste.js` (`JANELA_EXPEDIENTE`).
- **Relógio/pausa/1,5×:** pílula abaixo da barra de status (`hs-tempoctl`): tempo restante · fase, ⏸/▶ e »; a velocidade multiplica o tempo de simulação (`fluxoTeste.alternarVelocidade`) e volta a 1× ao fechar. Pausa vale na preparação e na loja aberta.
- **HUD (investigação):** a imagem da HUD do ChatGPT existe só como estudo parcial `add/referencias/hud_gameplay_estudo.webp` (AR-024: "consultar HUD vigente"); a HUD oficial (`js/hud.js`, protegido) nunca foi substituída. Recuperados os elementos do Kit 15 que correspondem à referência: ícones nos 5 botões da barra inferior e calendário/caixa na barra de status. **Pendência:** o estudo traz contadores de categorias (TVs, geladeiras…) e corações na barra superior — não implementados (não há sistema/decisão para eles).

### Bloco 3 — Câmera
- **Dois dedos:** `gestos2.js` decide giro (torção) ou zoom (pinça) pelo primeiro movimento relevante (9 px; arco > 1,25× variação da distância) e trava até soltar; giro não dispara a troca magnética de pavimento (`onFimPinca(modo)`).
- **Superior:** descida ao térreo agora entre 2,0× e 2,2× (antes 1,45–1,60); `iniciaNoTerreo` e `definirZoom(z, pavimento)` em `zoom-magnetico.js`; o enquadramento do térreo (1,7×; `ENQUADRA_FIM_3D = 1,60`) não mudou. Limite é TESTE: refinar em aparelho real.

### Testes desta rodada
- Novos: `testes/bloco1-3-13.py`, `bloco2-3-13.py`, `bloco3-3-13.py` (OK).
- Adaptados e OK: tutorial-lima-3-11c, partida-nova-3-11c, secoes-comercio-3-11, secoes-equipe-3-11, expositor-info-3-11d, catalogo-expositores-3-11c, rotacao-estoque-qa4-3-11, comercio-integracao-3-10, zoom-d647-3-11c, ui-kit15-3-12a, usabilidade, modo-funcionarios, ajustes-3-12c, toque-estoque-qa4-3-11, jogo-real-qa4-3-11.
- **Falha não investigada:** `testes/ondas-2-8.py` (`Cannot read properties of undefined (reading 'rotina')`); não confirmado se já falhava antes desta rodada.
- Cenários TESTE em JS (`analise-*`, `simulacao-*`) assumem 210 s e não foram rodados.

## 18/12/2026 — Ajustes 3.12c e fechamento da sessão (Claude)

**Branch:** `feat/integracao-kits-3d` · **commit dos ajustes:** `53f27a8` (anterior: `fa0534a`) · commit de documentação logo acima na mesma branch (`git log -3`). Não mesclada à main; push direto à main foi bloqueado e não deve ser repetido sem autorização explícita. Prévia mais recente (artefato): https://claude.ai/artifact/L1nWKXbG2RbD4JLNrSxhN9

### Alterações implementadas em 3.12c
- **Marcador de especialidade (parecia um "livro" na cabeça):** no modo GLB virou uma pedrinha pequena flutuando acima da cabeça (`funcionarios-3d.js`); o bloco antigo continua como fallback/área de toque.
- **Tutorial travava o modo funcionário:** `tutorial-lima.js` agora sempre libera `#modoFuncionarioFechar`, `#modoFuncionarioBarra` e `#modoFuncionarioPainel`.
- **Abertura no térreo:** a partida normal começa no térreo (`INICIA_NO_TERREO` em `3d.html`; `?debug`, `?semequipeinicial` e `?inicio=superior` mantêm o superior). Zoom de abertura e do botão Térreo = `ZOOM_TERREO` (1,7).
- **Câmera:** `ESCALA_CAMERA` 18 → 18/1,4 (padrão ~40% mais próximo); `zoomMin` = 1/1,4 (Ver loja ainda mostra a planta inteira); zoom máximo `FATOR_ZOOM_MAX` 2 → 3 (7,8); descida ao térreo em 1,45–1,60 (antes 1,85–2,10); retorno ao superior mantém 1,25 → zoomMin.
- **Testes antigos adaptados** ao novo enquadramento (zoom 1 virou 0 = mínimo, limites e constantes novos, `&inicio=superior`, pontos de toque filtrados por `elementFromPoint`). Novo: `testes/ajustes-3-12c.py`.

### Concluído (Issue #33, fases 1–3)
Kits 03/04/05/07, 08/09/14 (só modelos e idle/walk), 15 + Sr. Lima (retrato e GIFs), 10 e 11 integrados; ajustes 3.12c acima. Detalhes por kit na seção seguinte.

### Pendente
- **Validação no celular real** (FPS, memória, draw calls, enquadramento do térreo inicial): nada disso foi medido; só renderizador por software.
- Decisões do usuário: push do GDD (`gdd/d-646-horizontal`, D-646–D-662) à main; valores TESTE dos contratos (LV exige 10 sofás); proposta de balanceamento; manter ou não "Pular tutorial"; mapeamento passo→GIF; vínculo carta↔personagem; escala de lavadora/refrigerador; status da validação da 3.11 no celular.
- Não integrados por falta de sistema no jogo (a Issue proíbe criar mecânica): kit 12 fachada, 13 decoração/promoções/balões, 16 objetos animados, escritório/gerente; kit 01 estrutura (parede 2,7 vs 2; pilar 0,53; piso perde tom por zona); Sr. Lima 3D, funcionária de limpeza e rotinas do kit 09 (fábricas existem, não ligadas).
- Pedidos à arte: TVs quase escondidas no expositor Simples; expositor Comum mais escuro que a prévia; lavadora limitada a 1,5×; organizador de fila pesado (18k triângulos); armários do refeitório sem modelo.

### Bugs conhecidos / observações
- Suítes antigas dependem de `/favicon.ico`: no Chromium do Playwright o 404 vira erro (ambiental, idêntico à base). Contorno: criar `favicon.ico` vazio na raiz durante o teste e removê-lo depois (não commitar).
- Com o zoom em faixa (0,71–1,25) o térreo "gruda" até o mínimo: o retorno ao superior só ocorre abaixo de 1,25 (histerese herdada). Testes que querem o superior devem usar `__definirZoom(0)`.
- `assets-ui` pesa 14,8 MB (≈11 MB sem uso); 40 NPCs em GLB ≈ 950 draw calls (por isso o limite de 14).
- O servidor de artefatos não serve `.glb`; a prévia usa `.glb.b64.txt` e um shim de `fetch`.

### Testes realizados (não repetir sem alteração que os invalide)
- `node --test testes/*.test.mjs`: 394/394.
- Suítes de navegador, todas passando após 3.12c: modo-funcionarios, jogo-real-qa4-3-11, baloes-caixas, caixas, gestao-caixas, melhorias-caixas, rotacao-estoque-qa4-3-11, toque-estoque-qa4-3-11, usabilidade, cena-glb-3-12b, personagens-glb-3-12a, objetos-glb-3-12a, ui-kit15-3-12a, glb-expositores-3-11c, catalogo-expositores-3-11c, partida-nova-3-11c, tutorial-lima-3-11c, expositor-info-3-11d, economia, recrutamento-financeiro, troca-funcionarios, pos-negociacao, secoes-equipe-3-11, secoes-comercio-3-11, zoom-d647-3-11c, ajustes-3-12c. Não reexecutadas nesta rodada: as demais (~28) suítes antigas, que não dependem de zoom/enquadramento conhecido.

### Como continuar em uma nova conversa
1. Clonar `Vulguinho/Lojas1000` e `git checkout feat/integracao-kits-3d`; ler este arquivo, `HANDOFF.md` e a Issue #33 (`gh api repos/Vulguinho/Lojas1000/issues/33`; `gh issue view` é bloqueado).
2. Regras: sem merge na main; não alterar o GDD, `amostra2/js/*.js`, `css/estilo.css`, `gdd/GDD_v1.0.md`, `index.html` sem autorização; commit/push só em branches de desenvolvimento; não avançar de etapa sem validação do usuário no celular; respostas breves em português.
3. Testes: Chromium em `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (o `google-chrome` do sistema é um wrapper quebrado), um navegador por vez (2 núcleos); `PATH=/tmp/bin2:$PATH` com symlink `chromium`.
4. Prévia: copiar o build para `/home/claude/previa-NN` (último: 20), converter GLBs para `.glb.b64.txt`, injetar o shim de `fetch` no `index.html`, `publish_files` com lista explícita (máx. 256 arquivos; podar `assets-ui` não usado), ícone "game", artefato novo por entrega; dizer "criei", não "publiquei".
5. Próximos passos sugeridos: levar a prévia ao celular e medir FPS/memória; ajustar `ZOOM_TERREO`/escala conforme o feedback; só então avaliar as pendências de decisão acima.

---

## 17/12/2026 — Integração dos Kits 3D 01–16 (Issue #33) — fase 1 e 2 (3.12a/b) (Claude, equipe de agentes)

**Branch:** `feat/integracao-kits-3d` (derivada de `feat/complementacao-3-11`; os assets vieram da main só como arquivos, sem merge). Não mesclada à main. GDD, economia, regras, timings e layout funcional intocados. Validação no celular PENDENTE (a Issue diz que desempenho e encaixes ainda não foram validados no aparelho).

### Integrado (GLB original, com cache, materiais/instâncias compartilhados, fallback ao visual anterior)
- **Kits 03/04/05/07 (objetos de loja):** sofá, cama, lavadora, setor de refrigeradores e prateleira de portáteis nas 3 raridades, encaixe uniforme à pegada, frente pelo manifesto, caixa lógica oculta mas selecionável. `modelos-glb.js` agora é um registro por kit.
- **Kits 08/09/14 (personagens):** `personagens-glb.js`; idle/walk; LOD (GLB só com ≥20 px de altura e no máx. 14 por vez; fora disso, bloco). Rotinas do kit 09, Sr. Lima 3D e limpeza: fábricas prontas, NÃO ligadas a regra/cenário.
- **Kit 15 (UI) e Sr. Lima:** retrato oficial e 4 GIFs originais no tutorial (mapeamento passo→GIF proposto, revisável); ícones nas telas existentes (catálogo, Gestão, HUD) com fallback; fiação dormente de carta original (`cartaOriginal`).
- **Kit 10 (refeitório):** mesa, 4 cadeiras, pia, bebedouro, geladeira e micro-ondas, nível `inicial` (o jogo só tem o equipamento base).
- **Kit 11 (operação):** 4 postos de caixa (simples), escada modular, parapeito de vidro (opacidade 0,38 no motor), organizador de fila, porta do estoque.

### NÃO integrado (motivo)
- **Kit 01 estrutura:** parede 2,7 vs ALT_PAREDE 2; pilar 0,53 vs 2×2×4; piso +38 mil tris e perde tint por zona; sem luminárias no cenário.
- **Kit 12 fachada, 13 decoração/promoções/bexigas, 16 objetos animados, escritório/gerente:** o jogo não tem sistema correspondente; a Issue proíbe criar mecânica. Pontos possíveis: fachada na parede sul do térreo (entrada).
- Expositores de celular e de ar-condicionado (sem modelo coerente), 2 armários do refeitório, 9 produtos portáteis sem item no catálogo, cartas originais (sem vínculo no manifesto), molduras de raridade, banners, fundo de menu, corações, 7 expressões.

### Medidas (motor de software, sem celular)
- Personagens (40 NPCs): só blocos 162 draw calls/1,9 mil tris; 14 GLB 450/86 mil; 40 GLB ~930–990/230–245 mil. Cada personagem GLB: 5,3–7 mil tris.
- Cena (A/B superior, estática): draw calls 148→96, tris 1,8 mil→31,6 mil (+31 mil: 18 mil são do organizador de fila, 404 tris/módulo).
- Pesos: GLBs de cena ~400 KB; `assets-ui` publicado 14,8 MB (≈11,3 MB não usados hoje).

### Pedidos à direção artística
escada modular maciça/proporcional; organizador de fila leve; vidro com transparência real; modelo de armário do refeitório; padronizar manifestos (`arquivo` com prefixo, kit 01 sem `frente_glb`); vínculo carta→personagem; aprovar mapeamento passo→GIF; lavadora (escala limitada a 1,5×) e refrigerador (1,8–2,0 de altura).

### Testes
`node --test`: 394/394. Suítes de navegador novas: objetos-glb-3-12a, personagens-glb-3-12a, ui-kit15-3-12a, cena-glb-3-12b. Observação de ambiente: com o Chromium do Playwright o primeiro carregamento pede `/favicon.ico` (404) e várias suítes antigas tratam erro de console como falha; igual na base, não é regressão (com `favicon.ico` vazio temporário passam).

## 17/12/2026 — Ajustes 2 da Etapa 3.11 (3.11d) (Claude, equipe de agentes)

**Branch:** `feat/complementacao-3-11` (continua). Não mesclada à main; Etapa 3.12 não iniciada; aguarda validação no celular.
**GDD:** D-657 a D-662 na branch `gdd/d-646-horizontal`, com notas 🔄 em D-648, D-651, D-655, D-251, D-352, D-382, D-385, D-504.

### Implementado
- **Tutorial guiado (D-657):** destaque pulsante no próximo toque; tudo fora da etapa fica bloqueado (o destacado, fechar janelas, rolar e, nas obras, a cena continuam livres); não há "pular passo", só avança com a ação; ao terminar, o bloqueio sai. "Pular tutorial" continua, com confirmação em dois toques.
- **Painel do expositor (D-658):** toque curto em prateleira, expositor ou área direta abre nome/categoria, raridade, depósito, expostas, capacidade, próxima raridade, custo e requisitos, com "Evoluir". Evolução custa o valor de construção da raridade de destino (catálogo, barra de edição e painel).
- **Marcas por fabricante (D-659):** uma aba por fabricante (Casa Básica, Panaflash, TGL, Filcons, KING, Samzurb, Mimdia, LV, Pamponic), cada uma só com seus contratos e linhas.
- **Progressão de contratos (D-660):** requisitos por plano (reputação, vendas, vendas por produto, faturamento acumulado, marcos, plano anterior) com estatísticas acumuladas no comércio; bloqueados com 🔒, "Falta: …" e tela de requisitos. No início: Casa Básica (garantida) e Panaflash Simples. Valores TESTE em `dados/contratos-teste.js`.
- **Salários (D-661):** equipe inicial com contratação grátis e salário normal de R$ 300/mês (vendedores pela folha do recrutamento; 1º caixa pela folha dos caixas).
- **Indicador de frente (D-662):** seta no piso durante construção/edição de expositores e áreas, gira junto, some ao confirmar.

### Validação
- Node: 394/394. Navegador: ver entrega (matriz de 7 resoluções).
- Revisão independente: sem bloqueadores; importantes corrigidos (bloqueio por etapa mais estreito, painel não prende no tutorial, histórico de D-661).

### Pendências
- Valores de fabricantes, requisitos e preços: proposta TESTE aguardando aprovação.
- Confirmar se "Pular tutorial" (2 toques) deve existir.

## 17/12/2026 — Complementação da Etapa 3.11 (Claude, equipe de agentes)

**Branch:** `feat/complementacao-3-11` (a partir de `feat/hud-gestao-3-11` `360a6d3`). Não mesclada à main. Etapa 3.12 não iniciada. Aguarda validação do responsável no celular.
**GDD:** D-647 a D-656 registradas na branch `gdd/d-646-horizontal` (rebaseada sobre a main atual), com notas 🔄 nas decisões afetadas e nas regras vigentes; histórico preservado. Aplicar na main depende de autorização.

### Implementado
- **Zoom (D-647):** máximo 2,6 → 5,2 (TESTE, 2×); troca magnética de pavimento, pinça, arraste e "Ver loja" preservados; HUD e botões flutuantes não crescem.
- **Equipe inicial (D-648):** causa dos vendedores ausentes: `recrutamento.js` começava vazio e nada concedia a equipe. Agora `concederEquipeInicial()` dá 3 vendedores Simples 2-1-1-1 (taxa 0, salário 0, uma vez por partida, idempotente); a operadora do 1º caixa (D-503) não paga salário (`economia.fecharMes` cobra só os postos além do 1º).
- **Marca inaugural (D-649):** "Casa Básica" (nome provisório) com TV, sofá, cafeteira e aspirador Simples (margem ~8–9%) e Comum liberáveis (~15%); contrato do mês 1 garantido e gratuito; lote grátis no dia 1, uma vez (unidades grátis vendidas primeiro, CMV 0). Confirmado o mês 1, o dia comercial 1 começa na preparação (lote no depósito antes do 1º expediente).
- **Contratos pagos desde o dia 1 (D-650):** Marcas → Contratar fabricante: valor = mensalidade × dias com entrega / 10, cobrado uma vez; 1ª entrega no dia seguinte; sem entrega antecipada nem duplicada.
- **Expositores (D-651):** categoria Expositores no catálogo (prateleira de TVs, de portáteis, expositor de celulares 1×1 e de ar-condicionado 1×2 — tamanhos TESTE); áreas de exposição direta (sofá, cama, lavadora, refrigerador) com custo maior; compra e evolução cobradas do saldo; construção recusada sem saldo ou sem fabricante que venda o produto. GLBs do kit 02 (D-656) na prateleira de TV e nas TVs.
- **Movimentação real (D-652), compatibilidade progressiva (D-653) e evolução sem liquidação (D-654)** no `estoque.js`/`comercio.js`; liquidações preservadas intactas.
- **Tutorial do Sr. Lima (D-655):** 9 passos no jogo real (`tutorial-lima.js`), com ações que abrem as telas certas; "Pular passo"/"Pular tutorial"; passo de contratos pagos é manual (não obriga a gastar).
- **Modo legado:** `?debug` e `?semequipeinicial` mantêm o cenário da 3.10 (sem equipe/tutorial, construção sem cobrança, comércio só de TV com as marcas TESTE) para as suítes antigas. O jogo normal é o que o jogador vê sem parâmetros.

### Validação
- Node: 383/383.
- Navegador, 7 resoluções horizontais: 33 suítes exit=0 (regressão anterior + zoom-d647, catalogo-expositores, glb-expositores, tutorial-lima e **partida-nova-3-11c**: partida sem debug com equipe, tutorial completo, lote, compra de expositor e área, conservação depósito/exposto, contrato pago com entrega no dia 2 e cobrança única, evolução sem liquidação).
- Revisão independente (revisor-gdd): sem bloqueadores; importantes corrigidos (dia da entrega, passo manual, construção sem fabricante, regras vigentes do GDD).

### Pendências / limites
- Balanceamento (dados/balanceamento-teste.js) é proposta TESTE aguardando aprovação.
- Reposição continua sem viagem ao depósito (como na 3.10). Liquidificador e micro-ondas ainda não existem no catálogo.
- Nomes das cartas iniciais vêm do elenco de exemplo (não há elenco oficial).
- Celular e ar-condicionado: expositores existem, mas nenhuma fabricante vende ainda (construção recusada com aviso).

## 17/12/2026 — Etapa 3.11 · jogo normal, HUD de Gestão, D-357 e D-646 (Claude, equipe de agentes)

**Branch:** `feat/hud-gestao-3-11` (a partir de `feat/comercio-tvs-3-10` `13fb5df`). Não mesclada à main. GDD: D-646 registrada na branch `gdd/d-646-horizontal` (aplicar na main depende de autorização do responsável).

### Implementado
- **D-357 (mecanicas-npcs):** `js3d/validacao-acessos.js` (`verificarAcessos`) + gancho `validarExtra` em `construcao.js`: na construção, arraste, giro, edição e troca de pavimento, a posição que deixa um expositor sem nenhum tile de acesso (o próprio candidato — TV só pela frente — ou outro expositor do pavimento que tinha acesso) fica inválida, os tiles afetados aparecem em vermelho e Confirmar mostra o motivo. Objetos que não são expositores não exigem acesso, mas não podem tapar o de um expositor. Limite: verifica existência de tile de acesso, não um caminho até a entrada (P-43).
- **Experiência normal de jogo (coordenador):** botões "Cartas (teste)", "Campanhas (teste)" e "MARCAS" e os painéis técnicos saem da interface do jogador; ficam em **Ajustes → Ferramentas de desenvolvimento** (aparecem com `?debug` ou 5 toques rápidos em "Lojas 1000" em Ajustes; escolha salva no aparelho). Textos técnicos/TESTE removidos da gestão dos caixas. Comum/Premium do catálogo seguem bloqueados; nada de eventos/reputação simulados.
- **Painel de Gestão (núcleo do coordenador + seções dos agentes):** `painel-gestao.js` (telas que se substituem, Voltar/Fechar padronizados — D-130; cards no estilo do catálogo). Seções: Expediente, Construir (abre o catálogo), Funcionários, Campanhas, Marcas, Estoque (Depósito/Prateleiras), Relatórios, Ajustes. **Construir** abre o painel (D-321); **Estoque** → Estoque; **+ Vendedor** → Campanhas; **+ Caixa** → gestão dos caixas; toque na sala do estoque → Estoque/Depósito.
- **Barra superior (`hud-status.js`):** Dia/Mês, saldo, equipe e um botão principal: Abrir loja / Encerrar dia / Contratos do mês.
- **Expediente (`expediente.js`):** um dia = turno de 210 s (TESTE; D-203 prevê 5 min) com 12 compradores (referência 3.7). Abrir exige os contratos do mês (D-520); Encerrar só após a saída dos clientes; fecha o dia comercial, abre o relatório e avança o calendário da equipe **junto** (mês de 10 dias, D-211). Todo turno com contratos confirmados é um dia comercial (antes: só com TV).
- **Cobrança (autorizada em 17/12):** no jogo, campanhas e contratações descontam do saldo com os valores provisórios atuais (modo "jogo" do recrutamento); o laboratório mantém o modo "TESTE sem cobrança". Valores continuam provisórios.
- **D-646 — só horizontal:** `aviso-orientacao.js` + `orientacao3d.css` (tela "Gire o aparelho" na vertical, bloqueia toques; tenta travar a orientação). Matriz de regressão trocada para 7 resoluções horizontais: 844×390, 640×360, 932×430, 740×360, 1280×800, 1024×768, 1180×820 (AGENTS.md atualizado). Adaptação das janelas à horizontal: ver entrega.

### Validação (commit final da etapa)
- Node: 343/343 (inclui `expediente-3-11`, `validacao-acessos-3-11`, `validacao-acessos-gancho-3-11`).
- Navegador, matriz horizontal (844×390, 640×360, 932×430, 740×360, 1280×800, 1024×768, 1180×820): 30/30 suítes exit=0 — regressão de 18 + grupos-3-8, estamina-3-2, comercio-integracao-3-10, marcas-ui-3-10, estoque-fisico-ui-3-10, rotacao-estoque-qa4-3-11, secoes-comercio-3-11, secoes-equipe-3-11, modo-funcionarios, gestao-caixas, jogo-real-qa4-3-11 (jogador sem ?debug: sem TESTE, aviso na vertical, fluxo completo com cobranças exatas, calendários juntos, D-357 nos dois pavimentos e na edição) e toque-estoque-qa4-3-11.
- Revisões independentes (revisor-gdd, 2 rodadas): sem bloqueadores pendentes. Correções em `6934b37` e `99c9d66` (pausa do expediente na vertical; Lendária sem salário/taxa fictícios no jogo; alvos de 40 px; textos). QA final: defeito do toque na sala do estoque corrigido em `063373b`.
- `rotacao-estoque-qa2-3-10` removido: a D-357 agora impede construir a TV com a frente contra a parede; substituído por `rotacao-estoque-qa4-3-11`.

### Pendências
- Aplicar D-646 na main (branch `gdd/d-646-horizontal`, 2 commits; push direto na main exige autorização do responsável).
- Decidir se D-351 (painel com 1/3 da largura, sem rolagem) e D-236 (botões ≤ 1/4) precisam de ajuste na horizontal: hoje o painel de Gestão ocupa 34% a 50% da largura (50% em 640×360) e rola por dentro em telas baixas.
- D-357 sem verificação de caminho até a entrada.
- Seção Ajustes e o expediente manual são decisões de interface do protótipo (registrar no GDD se aprovadas).

## 17/12/2026 — Etapa 3.10 · comércio TESTE de televisores integrado à Amostra 2 3D (Claude, equipe de agentes)

**Branch:** `feat/comercio-tvs-3-10` (a partir de `config/equipe-agentes` `c09a136` = 3.9 `3053ae2` + configuração dos agentes). Não mesclada à main. GDD oficial: main, até D-645 (não alterado).

**Equipe:** os agentes de `.claude/agents/` não foram carregados como tipos nesta sessão (sessão iniciada fora do repositório, sem `isolation: worktree`). Seguiu-se o plano B da ORQUESTRACAO: cada especialista rodou como agente genérico (Sonnet; revisor em Opus) com sua definição no prompt, em clone isolado (`/tmp/w-*`), um dono por arquivo; o coordenador integrou por cherry-pick e foi o único editor de `3d.html`.

### Implementado (TESTE)
- `js3d/comercio.js` + `dados/comercio-teste.js` (economia-comercial): integrador sobre `contratos.js`/`estoque.js`/`economia.js`. Calendário por chamadas: turno de 210 s = 1 dia, mês de 10 dias (D-211); confirmação explícita dos contratos no dia 1 de cada mês (D-520), fechando o mês anterior; mensalidade debitada da economia (saldo insuficiente → contrato suspenso). Expositores comerciais = prateleiras de TV construídas (capacidades D-581/582 15/25/35; hoje só a versão Simples é construível). Venda: oferta de maior lucro bruto (D-593), reserva de 1 unidade ao iniciar a negociação (D-595), pagamento no caixa baixa a unidade e lança receita (`venda-<id>`) e CMV (`cmv-<id>`) uma única vez (D-524), idempotente. Relatório diário do Sr. Lima: unidades, faturamento, CMV, lucro bruto por marca/raridade, mensalidades, saldo e estoque final. Reputação fixa TESTE = 2 corações.
- `js3d/reposicao-fisica.js` + `rotina-clientes.js`/`patrulha-vendedores.js`/`rotinas-funcionarios.js` (mecanicas-npcs): vendedor ocioso vai à prateleira e repõe 1 unidade a cada 2 s (TESTE); só altera o estoque ao concluir; atendimento e descanso urgente têm precedência; vários vendedores em prateleiras diferentes (nunca a mesma). Cliente só escolhe prateleira de TV com unidade livre; reserva liberada em falha, desistência, saída, fim de turno, expositor removido e cliente ausente.
- `js3d/marcas-ui.js` + `css/marcas3d.css` (interface-3d): botão MARCAS (pisca quando há contratos a confirmar); abas Contratos (desbloquear linhas, um plano por marca, confirmação em dois toques), Estoque e Relatório. Somente leitura do comércio.
- `js3d/estoque-visual-3d.js` + `3d.html` (coordenador): estágios visuais simples de TVs na prateleira (0–6, sem 1:1; D-575); o turno exige confirmar os contratos quando há TV na loja; abertura/fechamento do dia ligados ao turno; `aoPagar` roteia compra comercial → `comercio.pagar`, demais → legado sem receita. Ganchos: `__comercioRef`, `__reposicaoRef`, `__marcasUIRef`, `__estoqueVisualRef`.

### Mudança de comportamento (documentada)
- Prateleiras de TV só vendem com o dia comercial aberto (turno TESTE iniciado com contratos confirmados). No modo legado automático e na organização fora do turno, clientes não escolhem TVs (não há estoque real fora do dia). Lojas sem TV: tudo igual à 3.8.
- Estoque não vendido permanece; a entrega diária só completa até a cota (D-522), inclusive na virada do mês.

### Validação
- Node: 314/314 (259 da base + 20 comercio + 16 reposição/reservas + 17 QA + 2 da revisão).
- Navegador (Chromium/Playwright, 7 resoluções AGENTS): regressão de 18 suítes + grupos-3-8, estamina-3-2, comercio-integracao-3-10 (2 dias: vendas, saldo = inicial − mensalidades + faturamento − CMV, conservação de unidades, reposição paralela) e marcas-ui-3-10 — ver resultado na entrega.
- Revisão independente (revisor-gdd, Opus): sem bloqueadores; 3 itens importantes corrigidos em `f71a915` (prateleira removida com reserva, reserva de cliente ausente, conferência do lançamento financeiro).

### 17/12/2026 — Etapa 3.10 · rodada de correções (feedback do teste no celular)

- **Frente e rotação da prateleira de TV** (`estoque-visual-3d.js`, `postos-trabalho.js`): a frente é a face longa em +x local da malha e gira com `rotacaoGraus` — 0° leste, 90° norte, 180° oeste, 270° sul (`FRENTE_POR_ROTACAO`, `tilesDaFrente`). TVs e um painel indicador de frente são filhos da malha (acompanham mover/girar/trocar de andar e aparecem na prévia de construção). Clientes esperam e vendedores atendem/repõem **só pelos 2 tiles da frente**; frente contra parede/móvel → posto sem acesso (não recebe clientes nem reposição e não trava a loja). Demais estruturas inalteradas.
- **Estoque físico** (`comercio.estoqueFisico()`, `estoque-fisico-ui.js`, `estoque-fisico3d.css`, `hud-ponte.js`, `toque-estoque.js`): painel próprio "Estoque físico" com o saldo do depósito (não exposto) por categoria → marca → raridade → quantidade, lendo o estoque real do comércio (sem segundo inventário), separado do MARCAS e das prateleiras. Abre pelo botão **Estoque** do HUD oficial (habilitado pela ponte; `js/hud.js` intocado) ou tocando na **sala do estoque** no pavimento superior (o funcionário tocado tem prioridade).
- **Correções da revisão:** prateleira sem acesso não trava a fila de reposição das demais (`reposicao-fisica.js` exclui postos sem acesso); toque em funcionário tem prioridade sobre a sala do estoque; indicador de frente em toda prateleira de TV.
- **Correção anterior detectada pelo QA (3.8):** acompanhante oscilava durante a negociação quando encostado em parede/canto (separação mínima × parede); agora fica parado ao chegar ou ao começar a oscilar (`clientes-loja.js`). A suíte `grupos-3-8` passava só pela semente fixa; agora passa com várias sementes.
- **Exceção de escopo registrada:** `construcao.js` recebeu só um getter de leitura `malha` (indicador de frente na prévia).
- **Pendente para decisão:** avisar/impedir na construção quando a frente da TV ficar bloqueada (GDD D-357 prevê tile vermelho para acesso tapado; exige mudar a validação de `construcao.js`). Edição de prateleira já construída, rotação no superior e paredes norte/sul/leste cobertas só por testes lógicos/inspeção, não no teste de navegador.
- **Validação (commit 37ddfa6):** Node 323/323; navegador nas 7 resoluções: 24/24 suítes exit=0 (regressão de 18 + grupos-3-8, estamina-3-2, comercio-integracao-3-10, marcas-ui-3-10, estoque-fisico-ui-3-10, rotacao-estoque-qa2-3-10). Revisão independente (revisor-gdd) sem bloqueadores pendentes.

### Pendências / limitações
- Catálogo oficial de marcas vazio (D-539): dados TESTE Panaflash/TGL/Filcons. Versões Comum/Premium da prateleira de TV seguem bloqueadas no catálogo (ofertas comum/premium sem expositor compatível).
- Fora do escopo: reputação real, metas mensais, preferência de marca (D-585+), espera por reposição D-597/598 com penalidades, liquidação/descarte, ícones D-571+ e painel D-573, persistência, custo de estamina da reposição (P-19 é proposta).
- Textos do painel Campanhas ("calendário não avançou/preservado") ficaram imprecisos: o dia comercial avança nos turnos com TV. Contador "Dia N" do sorteio de clientes é independente do dia comercial.
- Tiles de acesso usados pelo repositor não são reservados contra pontos de espera de clientes (pode gerar nova tentativa curta).

## 17/12/2026 — Etapa 3.9 · núcleo comercial isolado (Codex → Claude)

**Base funcional preservada:** `feat/estamina-maxima-humor-3-8`, commit `78cffb9c422377c29acd2f166aded484c253bad6`. Branch desta entrega: `feat/nucleo-contratos-estoque-3-9`. Não mesclar à main nem substituir a versão do Claude sem validar. O **GDD oficial é [main/gdd/GDD_v1.1.md](https://github.com/Vulguinho/Lojas1000/blob/main/gdd/GDD_v1.1.md)**, até D-645 (commit documental `28f6ea8dfe05d90065ca0b6aae4cdad8ee5538b2` nesta entrega). A cópia histórica do GDD da branch de código não é fonte vigente.

### Implementado neste núcleo (sem ligação à página 3D)

- `amostra2/js3d/contratos.js`: catálogo injetável e oferta identificada por fabricante/produto/raridade; requisitos e desbloqueio permanente, confirmação mensal explícita, uma mensalidade da maior categoria por marca, suspensão por saldo insuficiente, cancelamento sem cobrança, bloqueio e elegibilidade contínua da linha. A cobrança usa a porta `cobrar` compatível com `economia.registrar` (centavos, IDs idempotentes); o fechamento mensal e a avaliação das metas são responsabilidade da integração futura.
- `amostra2/js3d/estoque.js`: entrega no início do dia até a cota considerando saldo geral + exposto; sem duplicação ou compra de unidades na entrega. Capacidades de TVs aprovadas (15/25/35), compatibilidade por produto/raridade, divisão equilibrada, remanejamento e prioridade gradual de reposição; unidade é movida ao expositor somente na conclusão da tarefa física. Reserva exclusiva sem baixa antecipada, liberação sem venda; pagamento concluído confirma baixa e recibo de faturamento, CMV e lucro bruto uma única vez. Ganchos de carência e descarte (D-549/D-553/D-555) são isolados; não constituem o motor completo de liquidação. Bônus premium de 15% (D-533), arredondamento ao centavo marcado TESTE.
- `amostra2/dados/contratos-teste.js`: fixture Panaflash/TGL/Filcons, valores explicitamente TESTE. Catálogo oficial ainda vazio; não reutilizar preços antigos ou exemplos como definitivos. `testes/contratos-estoque.test.mjs`: 22 casos novos, incluindo teste de conservação de unidades em dez dias.
- **Validação real local:** Node 24: 22/22 novos, 259/259 na suíte completa (baseline 237/237); `git diff --check` passou antes do envio. Regressão Chromium das suítes colisoes-1-3, modo-funcionarios, ondas-2-8, grupos-3-8 e patrulha-exposicoes-2-7 tentada, mas todas falharam antes de abrir a página: launcher `/usr/bin/chromium` existe, binário `/usr/lib/chromium/chromium` ausente; Playwright sem browser instalado. Portanto, **nenhuma validação visual nas sete resoluções nem no Android físico nesta sessão**. Não atribuir falha de app à ausência de binário.
- **Não implementado nesta etapa:** integrar à página, UI MARCAS e HUD, fluxo financeiro real de vendas (o recibo não altera `economia.js`), regras automáticas de metas, motor completo de liquidação e seus efeitos reputacionais, persistência/restauração, relatório completo Sr. Lima, calendário oficial ou visual de reposição. O estoque deve receber dados de exposição reais; não simular recebimento, pagamento ou vendas por construção. A Amostra 2 permanece visual/funcionalmente igual ao commit de base.

### Próximo passo para o Claude (integração incremental)

1. Abrir esta branch, ler AGENTS.md e GDD **da main**; não reverter D-639 a D-645 nem sobrescrever trabalho de 3.8. Rodar `node --test --test-isolation=none testes/*.test.mjs` e regressões Chromium/Playwright nas sete telas AGENTS, em ambiente com browser.
2. Conectar os módulos comerciais à economia existente e ao relógio/intervalo, inicialmente num modo explícito TESTE. A confirmação mensal deve suceder fechamento de metas; o adaptador único de pagamento deve registrar receita e CMV atomicamente/idempotentemente, inclusive despesas de descarte, sem disparar a antiga receita fictícia. O núcleo atual **somente emite recibo** de venda confirmada. Definir integração financeira antes de permitir vendas reais.
3. `criarContratos({marcas,cobrar: economia.registrar,temMarco})` → `desbloquear(chaveOferta(marcaId, produtoId, raridade), reputacao)` → `confirmarMes({mes,escolhas,reputacao})`. `criarEstoque({contratos})` → `registrarExpositor({id:objetoId,produtoId,raridade})` → `iniciarDia({dia,reputacao})` (dia absoluto, mes de 10 dias). `proximaReposicao()` apenas sugere tarefa; chamar `repor` quando o funcionário concluir, revalidando. `reservar` ao iniciar negociação, `liberar` após falha definitiva/desistência; manter até `confirmarPagamento({id,clienteId,reservaIds,concluido:true})` real. `painelExpositor` e `resumoOferta` dão saldos e restrições; `fecharDia()` exige nenhuma reserva ativa. Em fim de mês, o integrador avalia metas, chama `contratos.bloquear` se aplicável e só então `contratos.fecharMes(mes)`. Revogação de exposição é reconciliada no próximo início de dia; integrar também o intervalo após fechamento quando reputação mudar.
4. Não ligar ganchos `suspenderReposicao`/`descartar` à UI até criar a máquina de liquidação (D-548 a D-570): confirmação irreversível, lote, prazos, desconto, contagem global e penalidades. Não usar `descartar` como ação direta do jogador.
5. Preservar toda construção, circulação, grupos acompanhados, negociação, caixa, refeitório e estamina de 3.8. Valores de fabricantes restantes pendentes; manter dados TESTE isolados. O responsável delegou as pequenas decisões de balanceamento, mas mudanças técnicas continuam por etapa. Não publicar ou mesclar antes de validação. O Claude está aguardando a continuidade; este handoff evita trabalho simultâneo na mesma branch.


**Transferência para o Codex · 15/12/2026 UTC**
Branch funcional [feat/ondas-clientes-2-8](https://github.com/Vulguinho/Lojas1000/tree/feat/ondas-clientes-2-8) · código [0726d2a](https://github.com/Vulguinho/Lojas1000/commit/0726d2a506f672c27bf33076414b1eca89cfdf09) · base [PR #29](https://github.com/Vulguinho/Lojas1000/pull/29) em `d1c19e9`. O commit de transferência posterior altera somente os três documentos de continuidade. Consulte a ponta da branch para ler esses documentos. Os registros anteriores permanecem como histórico.

**Atenção à origem das regras.** A cópia do GDD nesta branch termina em D-502. Consultar o [GDD oficial na main](https://github.com/Vulguinho/Lojas1000/blob/main/gdd/GDD_v1.1.md), seção 17. Na conferência, `main` estava em `7834f81090ee126e505e045f8f46b8193c1f3aa8`, até D-517. Não substituir esse documento pela cópia local. A main sozinha não reproduz a versão jogável.

## Etapa 3.0 — Refeitório e descanso dos vendedores (15/12/2026) — implementada, aguardando validação no celular

Branch `feat/refeitorio-3-0`, criada a partir de `d3734b2` (Etapa 2.9 aprovada). Sem merge, GDD intacto.
- **Só visual**: sem estamina, humor ou produtividade. A compra do refeitório (D-393, R$ 3.000) fica FORA; para testes ele é considerado disponível.
- Atividades: **beber água** (💧, no bebedouro), **usar o micro-ondas** (🍽️, em (-2,6) ou (-3,7)) e **pausa ao lado da mesa** (💭). Sentar nas cadeiras NÃO foi implementado.
- Sorteio **à parte** da 2.9: só ocorre quando a rotina da 2.9 não iniciou. Chances/pesos/recarga da 2.9 inalterados (`dados/rotinas-espontaneas-teste.js` e `rotinas-espontaneas.js` não foram tocados).
- **Restrição temporária de TESTE:** só vendedores que estão no piso superior vão ao refeitório. A versão definitiva deve incluir o térreo pela escada (NÃO implementado). Como a patrulha também visita o térreo, vendedores lá embaixo não vão.
- Pontos derivados dos móveis de `dados.superior.refeitorioMoveis`; nunca na porta nem a 2 tiles dela (circulação); pontos reservados; máx. 2 vendedores simultâneos (2 lugares, D-393); rota de até 45 passos (TESTE).
- Atendimento interrompe na hora. Valores de TESTE em `dados/refeitorio-teste.js` (chance 0,12; recarga 45–90 s; durações 4–9 s). Interruptor em Campanhas → "Idas ao refeitório · TESTE".
- Arquivos: novos `dados/refeitorio-teste.js`, `js3d/rotinas-refeitorio.js`, `testes/refeitorio-3-0.{test.mjs,js,py}`; alterados `3d.html`, `js3d/patrulha-vendedores.js`, `rotinas-funcionarios.js`, `modo-funcionarios.js`, `recrutamento-ui.js`.
- Testes: Node 181/181; Chromium nas sete resoluções: novo `refeitorio-3-0.py` + 18 suítes de regressão (inclui `espontaneas-2-9`) com `exit=0`; `git diff --check` limpo.
- Observação: a probabilidade por decisão da 2.9 não mudou, mas o vendedor passa tempo no refeitório; no teste lógico (3 vendedores, 2000 s) as rotinas 2.9 caíram de 141 para 114 por esse tempo ausente. Android físico não verificado. Geladeira sem acesso (coluna x=-1 é parede).

## Etapa 2.9 — Rotinas espontâneas dos vendedores (15/12/2026) — APROVADA funcionalmente (15/12/2026)

**Aprovação (15/12/2026):** Etapa 2.9 **aprovada funcionalmente** pelo responsável após teste no celular. Observados: patrulha, observação de produtos, pausas e conversas, em especial antes e depois do expediente, e algumas durante o expediente. **Manter exatamente a frequência atual** (chance 0,35; pesos 3/2/2; recarga 15–30 s): não aumentar nem diminuir. Dançar e sentar continuam não implementados. GDD e `main` intactos; sem merge.

Branch `feat/rotinas-espontaneas-2-9`, criada a partir de `fff05ba` (ponta de `feat/ondas-clientes-2-8`). **Código commitado na branch; sem merge; GDD intacto.**
- Só **visual**: sem bônus de humor/estamina e sem efeito em economia, paciência, fila, negociação ou movimento.
- Atividades: **observar produto** (👀, olha para a exposição vizinha), **pausa natural** (💭) e **conversa breve** entre dois colegas (💬 alternado, frente a frente, um ao lado do outro).
- Entram só quando o vendedor está livre e a pausa da patrulha termina (`patrulha-vendedores.js` chama `espontaneas.tentar`). A observação ocorre no ponto de patrulha (especialidade na maior parte; outras exposições pela incursão da D-515).
- Interrupção imediata (defasagem de um quadro) por atendimento, reposição/serviço, ordem alheia, trânsito de escada, perda do colega ou tile reservado por cliente.
- Não ocupam tiles reservados de clientes (`tilesEsperando`), exigem local aberto (≥5 de 8 vizinhos andáveis) e usam só tiles livres.
- Sem repetir o mesmo tipo ao mesmo tempo; no máximo 2 vendedores em rotina (conversa conta 2); recarga por vendedor.
- Valores de TESTE (chance 0,35; pesos 3/2/2; durações 3–6/3–6/4–7 s; recarga 15–30 s) em `dados/rotinas-espontaneas-teste.js`. Interruptor em Campanhas → "Rotinas espontâneas · TESTE".
- Arquivos: novos `dados/rotinas-espontaneas-teste.js`, `js3d/rotinas-espontaneas.js`, `testes/espontaneas-2-9.{test.mjs,js,py}`; alterados `3d.html`, `js3d/patrulha-vendedores.js`, `rotinas-funcionarios.js`, `funcionarios-3d.js` (balão), `modo-funcionarios.js` (rótulos), `recrutamento-ui.js`.
- Testes: Node 174/174 (8 novos); Chromium nas sete resoluções do AGENTS: novo `espontaneas-2-9.py` e 17 suítes de regressão (patrulha/exposições, A/B/C, abordagens, Modo Funcionários, usabilidade, colisões, caixas, pós-negociação, balões, gestão, ativação, melhorias, economia, recrutamento, troca, ondas/D-517, caminhada) com `exit=0`. `git diff --check` limpo.
- Limites: dançar e sentar NÃO implementados. Android físico não verificado.

## Aprovação funcional da Etapa 2.8 (15/12/2026)

Validada no celular pelo responsável sobre o commit `0b4a157` (prévia privada no Artifact). **Aprovada funcionalmente.**
- Caminhada `dinamico145475` (×1,45475): aprovada, manter.
- Paciência: parece um pouco alta; valor atual (45 s de TESTE) preservado para balanceamento futuro.
- 25 clientes: referência de TESTE agradável, não quantidade fixa do jogo.
- Ondas: satisfatórias, manter por ora. Expediente de 210 s, encerramento e saída física: funcionaram.
- Patrulha de vendedores observada; exposições compartilhadas devem ser preservadas.
- **Ideia futura (NÃO implementar):** testar breve redução de chegadas após o pico, para observar os funcionários em rotina.
- GDD e `main` não alterados. Branch de continuidade: `feat/ondas-clientes-2-8`.

**Próxima etapa: 2.9 — Rotinas Espontâneas dos Funcionários** (proposta de implementação aguardando aprovação; nada implementado).

## Situação para decisão

- **IMPLEMENTADO** — laboratório isolado da Etapa 2.8. Caminhada ×1,45475 aplicada uma vez ao deslocamento no piso. Paciência de TESTE ×0,75 na inicialização (60 → 45 s). D-443 com dados manuais e dados de sorteio por semente. Ondas de sete faixas em 210 s, primeira chegada imediata. Presets de 20 (inicial) e 25 (referência 2/3/4/6/5/3/2). Os fatores e pesos são de TESTE. A duração e o início imediato seguem D-516/517.
- **TESTADO** — na transferência, 166/166 casos Node e 14 turnos completos via `python3 testes/ondas-2-8.py --variavel`. Nos sete tamanhos do AGENTS, 12/12 entraram no cenário menor e de 21 a 25 dos 56 previstos no evento. Regressão complementar local em Chromium verificou construção, edição, obstáculos, troca de pisos, visibilidade, câmera, equipe, clientes e fila nas sete telas. Sem falha observada. A bateria anterior de 28 cenários físicos e 84 turnos está registrada abaixo, separada desta reexecução.
- **APROVADO PELO RESPONSÁVEL** — entre os marcos registrados, operadoras fixas, ativação e bônus, gestão pelo caixa, estrutura de melhorias e ajustes de usabilidade, câmera e economia básica (#22), troca por toque e integração financeira (#23), atendimento dinâmico (2.5) e patrulha com compartilhamento (2.7). A seleção A/B/C de 2.6 foi testada pelo responsável e os problemas reportados motivaram 2.7. Aprovação funcional não significa merge.
- **PENDENTE** — validação do último balanceamento no celular. Comparar ×1,3225 e ×1,45475 no mesmo cenário, observar desistências, fila, espera, duplas e saída física. Registrar previstos, admitidos e pagos separadamente. Aguardar decisão antes de modificar os valores. A simulação não substitui reputação, eventos, progressão, calendário nem fila externa reais.
- **PLANEJADO** — sequência no [HANDOFF](HANDOFF.md). Ver mapa técnico e divergências em [ESTADO_ATUAL](ESTADO_ATUAL.md). Não iniciar outra etapa nesta transferência.

### GitHub e dependências na conferência

Dos 31 PRs, 12 integrados (#1–4, #13, #15, #16, #24, #26, #28, #30 e #31) e 19 abertos. Nesta cadeia cada PR tem como base a branch do item à esquerda.

- `main` → #10 Modo Funcionários → #11 pós-negociação → #12 caixas → #14 operadoras fixas → #17 ativação e bônus → #18 gestão → #19 melhorias → #20 balões → #21 usabilidade → #22 câmera e economia → #23 troca por toque e recrutamento → #25 abordagens → #27 A/B/C → #29 patrulha e exposições → branch 2.8 (sem PR próprio).
- Também abertos sobre `main`, #5 colisões, #6 negociação, #7 segunda chance e #9 alternativa do Modo Funcionários. #8 balões e zoom tem como base #7. Esses cinco históricos não são ancestrais diretos de #29. O commit `286dd1b` de #10 integra funcionalidades anteriores. Comparar alterações antes de qualquer decisão sobre esses PRs para evitar duplicação.
- As novidades de `main` desde a base comum concentram-se no GDD e em quatro planos. Nenhuma integração, exclusão ou reescrita faz parte da transferência.

---

## Balanceamento de TESTE · caminhada, paciência e D-443 (15/12/2026 UTC)

Em **Campanhas**, a caminhada inicial agora é ×1,45475 sobre a base. Mantidas as comparações ×1, ×1,15 e ×1,3225. Cliente a 2,182125 tiles/s e vendedor a 2,9095 tiles/s no piso. O bônus de chamado permanece separado (×1,15 uma vez). Escada, relógio, dupla e tempos comerciais preservados. A paciência inicial do único tipo ativo usa a base de TESTE do código, 60 × 0,75 = 45 s. O limite alimenta também a fração, a prioridade e os 50% da especialidade. Congelamento D-484 e última tentativa de 10 s intactos. D-280 prevê 1,5× no caixa, mas o cronômetro de desistência no caixa ainda não existe. Não foram criados tempos por tipo.

**Fluxo por expediente → Total de clientes → Variável · D-443** permite simular corações completos, produtos diferentes, tipos comuns e premium distintos, estágio e evento. As contagens são explícitas. Mesma semente e mesmos dados reproduzem o sorteio. Novo turno incrementa a semente do painel, sem alterar o calendário. Fórmula D-443 com D-408, conversão de 1 em 2 a partir de três corações e teto apenas no bônus. Arredondamento do total ao inteiro mais próximo é provisório. Os cenários fixos 20 (inicial) e 25 permanecem para comparação. Sem ligação automática à reputação, variedade real, progressão, calendário ou eventos da loja. A fila externa permanece pendente.

Sete faixas de 30 s recebem os pesos de TESTE 2/3/4/6/5/3/2. Distribuição pelos maiores restos, desempate pelo maior peso e primeira vaga garantida no início para totais positivos. Horários variam dentro das faixas. A agenda é uma previsão. A entrada física pode atrasar ou não ocorrer por lotação (8), acesso ocupado e encerramento aos 210 s. Não compensar com chegadas extras ou créditos.

Prévia privada [Lojas 1000](https://lojas1000-ondas28-avaliacao.cloudyessay16.chatgpt.site) publicada no Sites (versão `appgver_7901c583778c819184adb170d565b168`). Exige a conta do proprietário. Nenhuma alteração no GDD, commit do jogo ou merge. Aguardar validação no celular.

### Validação do balanceamento

- `node --test --test-isolation=none testes/*.test.mjs` passou em 166 casos. Inclui D-443, dados comuns e de evento, tetos, estágios, prioridade, desistência, congelamento a dois tiles e atendimento a um. A primeira execução encontrou testes de não especialista com 29 s fixos (agora acima de 50%) e lacunas em cenários pequenos. Os testes usam o limiar relativo e o agendador reduz a oscilação em faixas esparsas.
- Chromium com toque em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. `python3 testes/caminhada.py` passou em 28 combinações, com atendimento simultâneo, patrulha, escada, dupla sem negociação antecipada e tempos comerciais verificados. O teste específico de colisão em 950×840 mediu 2.276 amostras por piso. Cruzamento híbrido em deslocamento permanece permitido.
- `python3 testes/ondas-2-8.py` executou 70 turnos de comparação. Com `--variavel`, mais 14 turnos completos com entradas manuais de TESTE, incluindo conferência dos 45 s na entrada. Total de 2.051 agendados, 1.548 admitidos e 503 sem admissão até o fechamento. Sem extrapolar quantidade, lotação nem 210 s. Todos os admitidos saíram antes da consolidação. O calendário e o saldo foram preservados.
- Distribuição prevista para 20 clientes de 2/2/3/5/4/2/2 e para 25 de 2/3/4/6/5/3/2. Em mil sementes de cada cenário, maior intervalo entre chegadas planejadas de 28,36 s e 24,86 s, respectivamente.

Amostras em ondas com ×1,45475 (mínimo–máximo por turno). Última tentativa indica paciência esgotada, sem contar como desistência toda saída de fim de turno.

| Previstos | Admitidos | Iniciaram atendimento | Pagaram | Pico da fila | Última tentativa |
|---|---|---|---|---|---|
| 12 (D-443) | 12 | 12 | 6–9 | 1–2 | 0 |
| 20 | 17–20 | 16–18 | 9–11 | 2–3 | 0–1 |
| 25 | 19–21 | 17–20 | 10–13 | 2–3 | 0 |
| 56 (evento D-443) | 21–23 | 19–21 | 10–13 | 2–3 | 0–1 |

A prévia interna do Sites não abriu por timeout do serviço de conexão. A publicação HTTPS privada retornou `succeeded` e os 71 módulos do pacote foram vinculados localmente. A regressão usa o código do jogo servido localmente. Acesso autenticado à publicação e teste em Android físico dependem do responsável.

Regressões adicionais passaram em construção, edição, câmera e visibilidade, seleção e troca de funcionários, usabilidade, abordagens, A/B/C, patrulha, pós-negociação, caixas, gestão, melhorias, bônus, balões, recrutamento e economia.

## Balanceamento TESTE: caminhada ×1,3225 e 20/25 clientes (15/12/2026 UTC)

Publicação privada confirmada `succeeded` no Sites: https://lojas1000-ondas28-avaliacao.cloudyessay16.chatgpt.site . Versão `appgver_712afa618b648191a60222e259595901`, fonte da hospedagem `d7cfecbf59f4e6e6c4986e2d79b24d9f1011ca7f` (repositório separado do GitHub do jogo). Exige login do proprietário; não se alterou audiência.

Base mais recente preservada em `feat/ondas-clientes-2-8`, sobre `d1c19e9`/PR #29, incluindo D-517 e comparação anterior. Esta seção substitui somente os padrões de TESTE de marcha e quantidade descritos no histórico abaixo. Não há aprovação definitiva de balanceamento.

Em **Campanhas → Caminhada · TESTE**: Original ×1,00, Dinâmico anterior ×1,15 e Dinâmico novo ×1,3225. O modo inicial agora é o novo ×1,3225. O fator é um valor absoluto sobre as bases intactas (cliente 1,5 → 1,98375 tiles/s; vendedor 2 → 2,645 tiles/s), não multiplicação repetida sobre um valor já aumentado. O chamado mantém seu bônus específico de ×1,15 uma única vez: 3,04175 tiles/s no novo modo. Dupla coordenada, fatores especiais e escada de três segundos preservados. Não houve nova mudança no A*, corpo/câmera, patrulha, atributos ou métodos comerciais; o callback de caminhada existente foi reutilizado.

Em **Fluxo por expediente · TESTE**: presets 20 e 25 clientes; **20 inicialmente selecionado**, sem substituir D-443. As ondas e a curva não precisaram ser alteradas; primeira tentativa em zero, intensidade baixa → crescimento → pico → diminuição até os 210 s, sem preparação ou intervalo de saída reservado. O relógio continua único, pausável e sem 2x. Nenhuma aceleração global, de paciência, negociação, caixa ou pausa de Organização. Chamadas manuais extras são bloqueadas enquanto o laboratório controla o turno; o bloqueio não impede as admissões legítimas do agendador. O modo legado continua separado para comparação depois de finalizar.

Lotação global existente de oito clientes preservada. Eventos que não conseguem entrar são adiados até o limite e contabilizados como “Não entraram” em 210 s; não viram clientes fictícios de uma fila externa. Agendados = futuros + adiados + entraram + não entraram. Nenhum evento extra é criado para compensar lotação, nem o expediente é estendido para admitir todos. Fila externa, calendário/reputação oficial e integração D-443 permanecem pendentes conforme D-517. Encerramento físico e Finalizar após a saída dos presentes preservados.

Economia: sem novos preços, receitas ou compras fictícias. Saldo e calendário preservados nos testes completos; os pagamentos sem preços comerciais reais continuam como registros, sem gerar faturamento inventado. Nenhuma regra econômica foi alterada para compensar o aumento do fluxo.

**Testes executados:** 160 testes lógicos aprovados (`node --test --test-isolation=none testes/*.test.mjs`). Incluem razão exata de 1,15 entre a marcha nova e a anterior, fator final 1,3225 sem acúmulo após seleções repetidas, bônus específico único e restauração, duração comercial, escada e 100 dias de agendas 20/25 (total exato, primeira oportunidade em zero e intervalos abaixo de 30 s nestas amostras). O teto de 30 s é uma tolerância de QA para os cenários amostrados, não regra nova do gerador.

Chromium/Playwright com toque nas sete resoluções AGENTS: **21 cenários de comparação física** (três marchas × sete telas), cada um com 24 clientes no fluxo legado controlado da fixture, para patrulha, compartilhamento, dupla, chamados, negociações, escada, pagamento e saída. Distância lógica máxima amostrada da dupla: um tile. Posições finais de atendimento distintas; cruzamentos temporários da circulação híbrida aprovada permanecem permitidos. Negociação avançou no máximo 0,05 s por quadro de teste e os pagamentos mantiveram a duração esperada por tipo/unidades.

**56 cenários completos de turno**: ondas 20/25 nas três marchas, mais regular 20/25 na marcha nova, todos nas sete telas. Foram 1.260 eventos agendados, 1.052 entradas e 208 não admissões por lotação/entrada indisponível; nenhum evento perdido ou extra. Sem personagens presos no fechamento: todos os presentes alcançaram fisicamente a entrada antes de Finalizar. Saldo/calendário preservados. Faixas observadas nas ondas, por cenário, ao longo das sete telas:

| Marcha | Previsto | Entraram | Iniciaram atendimento | Pagamentos concluídos | Máximo na fila |
|---|---:|---:|---:|---:|---:|
| ×1,00 | 20 | 16–18 | 14–17 | 8–10 | 2–3 |
| ×1,00 | 25 | 17–21 | 15–18 | 5–12 | 2–3 |
| ×1,15 | 20 | 16–20 | 14–18 | 8–11 | 2 |
| ×1,15 | 25 | 18–20 | 15–19 | 9–12 | 2–3 |
| ×1,3225 | 20 | 18–20 | 14–18 | 9–12 | 2–3 |
| ×1,3225 | 25 | 18–21 | 16–19 | 10–13 | 2–3 |

Houve até um cliente com paciência esgotada em um cenário ×1,15/20; os demais cenários de ondas amostrados não registraram esgotamento. O encerramento retirou fisicamente cinco a oito clientes ainda presentes, conforme cenário, pelas regras D-517. Dias/sementes e estados iniciais variam entre os testes; as faixas NÃO provam ganho de conversão ou lucro por velocidade e não são novos valores econômicos. “Iniciaram atendimento” conta clientes vistos no estado comercial, inclusive se interrompidos no fechamento; pagamentos são transações efetivamente concluídas.

Regressão nas sete telas: A/B/C, abordagens, câmera/Modo Funcionários/troca por toque, usabilidade, colisões, construção/edição/visibilidade, escadas, fila, caixas/balões/pós-negociação, gestão/ativação/melhorias, economia/recrutamento. Duas fixtures exigiram estabilização: abordagens falhou inicialmente em “escada real” pelo sorteio de destinos; agora o RNG de TESTE é determinístico e o mesmo teste passou nas sete telas. Modo Funcionários apresentou dois timeouts após gesto CDP; a reexecução instrumentada e a versão com espera nativa de 500 ms (antes 180 ms) passaram nas sete telas. Essa espera não avança a simulação. Nenhuma asserção foi retirada ou relaxada e nenhum controle de produção foi alterado para passar nos testes. As demais suítes passaram na primeira execução.

Arquivos desta tarefa: `amostra2/dados/caminhada-teste.js`, `amostra2/js3d/caminhada-teste.js`, `amostra2/dados/ondas-clientes-teste.js`, `amostra2/js3d/recrutamento-ui.js`, `amostra2/3d.html`; testes `caminhada.{test.mjs,py}`, `ondas-2-8.{test.mjs,js,py}`, `abordagens-2-5.py` e `modo-funcionarios.py`. Relatórios atualizados. GDD, Amostra 1, planta e alterações locais anteriores preservados. Sem commit/push no GitHub ou merge na main.

Prévia portátil final testada em 412×860: 20 eventos, 20 entradas, modo ×1,3225, loja vazia em `pronto_finalizar`, sem alteração do saldo/calendário. Cópia `/workspace/shared/downloads/Lojas1000-fluxo20-13225.html`, também em `amostra2/previa-fluxo20-mobile.html`; capturas `fluxo20-13225-{pausa,loja,painel}.png`. A prévia HTTPS permanece privada, exigindo sessão do proprietário; não foi recebida autorização para alterar a audiência. A validação em Android físico e a aprovação do novo balanceamento seguem pendentes.

## Caminhada Normal/Dinâmico — TESTE (15/12/2026 UTC)

Regressão final concluída sem falhas nas sete resoluções: D-517/ondas (42 cenários), A/B/C/abordagens, Modo Funcionários/troca por toque, câmera/usabilidade, colisões, construção/edição/visibilidade, escadas, caixas, balões, pós-negociação, gestão/ativação/melhorias e economia/recrutamento. Normal/Dinâmico passaram em 14 cenários adicionais. `git diff --check` aprovado. A cópia privada no Sites foi atualizada e confirmada como `succeeded`, versão `appgver_81ec524c2af08191aa84ddd46e7261f0`, fonte da hospedagem `4dec33cba1e7fd5bd9852b89a2e4c099b47edb50`, no mesmo endereço https://lojas1000-ondas28-avaliacao.cloudyessay16.chatgpt.site . Não houve mudança de audiência: continua exigindo login do proprietário. A autorização opcional para tornar pública a cópia de testes não foi recebida. Nenhum commit/push no repositório GitHub do jogo ou merge na main.

Pedido: comparar a caminhada atual com clientes e vendedores a ×1,15, sem acelerar a simulação ou mudar regras comerciais. Base local mais recente preservada em `feat/ondas-clientes-2-8`, incluindo D-517, sobre `d1c19e9`/PR #29. Backups em `/tmp/backup-caminhada115`. Não é aprovação de balanceamento definitivo.

Implementação mínima: `dados/caminhada-teste.js` centraliza Normal=1 e Dinâmico=1,15; `js3d/caminhada-teste.js` guarda a seleção. O cálculo de velocidade no movimento existente recebe um callback opcional (padrão 1); só clientes e vendedores recebem o fator. A* e seus custos, rotas, posições, colisões e reservas não foram alterados. `3d.html` compartilha a mesma configuração entre as duas instâncias de movimento e a interface.

Comparação em **Campanhas → Caminhada · TESTE → Normal / Dinâmico**. Normal é o modo inicial para preservar a referência aprovada; escolher Dinâmico aplica o teste imediatamente sem reiniciar rotas ou multiplicar atributos persistidos. Não há novo botão no HUD, nova animação ou persistência de um bônus definitivo. Para alterar o balanceamento futuro, editar o fator centralizado, sem modificar velocidades base.

Valores físicos em piso livre: cliente 1,5 → 1,725 tiles/s; vendedor 2 → 2,3 tiles/s. O bônus existente de chamado continua ×1,15 uma única vez, relativo à marcha selecionada: no modo Dinâmico, vendedor chamado caminha a 2×1,15×1,15=2,645 tiles/s. A função de chamado continua restaurando o fator anterior, sem acumular a cada quadro ou alternância do teste. Circulação lenta e outros fatores físicos existentes permanecem proporcionais. Operadoras fixas não recebem fator nem passam a caminhar. A escada conserva seu trecho especial de três segundos, incluindo espera/retorno técnico; o fator novo é aplicado somente ao deslocamento pelos tiles.

Caminhada em dupla preservada sem mudança em abordagens.js: o bônus de chamado já é retirado antes de acompanhar e a dupla avança uma etapa por vez, esperando ambos terminarem. Como os dois recebem o mesmo fator de TESTE, a proporção de velocidades é mantida. Não há teletransporte para aproximar os parceiros nem antecipação de negociação.

Nada foi multiplicado em dt, relógio, paciência, conversa inicial, negociação/segunda chance, pagamentos, pausa de Organização, economia ou salários. O expediente permanece 210 s, com a agenda e o total D-517 inalterados. O usuário pode continuar pausando o turno e usando a câmera/Modo Funcionários normalmente.

Arquivos desta alteração: novos `amostra2/dados/caminhada-teste.js`, `amostra2/js3d/caminhada-teste.js`; alterações em `amostra2/js3d/movimento-loja.js`, `amostra2/js3d/recrutamento-ui.js`, `amostra2/3d.html`. Novos testes `testes/caminhada.test.mjs`, `testes/caminhada.js`, `testes/caminhada.py`. Documentos STATUS/HANDOFF/ESTADO_ATUAL atualizados. GDD, Amostra 1, layout e implementações anteriores preservados. Nenhum commit/push no GitHub ou merge nesta tarefa.

Testes lógicos: **157 aprovados** (`node --test --test-isolation=none testes/*.test.mjs`), seis novos para incremento de distância, alternância sem alterar ordens/posições, bônus sem acúmulo, fatores especiais, escada com tempo fixo e negociação com duração preservada enquanto outro ator caminha.

Integração Chromium/Playwright: **14 cenários** (Normal/Dinâmico × sete resoluções AGENTS), 24 clientes por cenário, três camas/três sofás, dois vendedores Geral e um Portáteis. Validou patrulha, incursão, exposições compartilhadas, atendimentos simultâneos, posições finais distintas, dupla sem negociação antecipada, obstáculos, escadas e saída física. Nos dois modos, a maior distância lógica amostrada da dupla foi de um tile; não se adicionou colisão entre personagens, preservando a circulação híbrida aprovada. Em cada cenário houve 8.476 amostras de tempo de negociação sem avanço superior a 0,05 s por quadro; pagamentos seguiram a duração real esperada por tipo/unidades, sem aceleração. Na sequência determinística usada, Normal terminou com 20 pagamentos e Dinâmico com 18: a ordem de eventos e sorteios muda com a circulação, mas nenhuma fórmula/probabilidade de venda foi alterada.

Prévia portátil gerada em `/workspace/shared/downloads/Lojas1000-caminhada115.html`, servida também em `amostra2/previa-caminhada-mobile.html`. Executada em 412×860 no modo Dinâmico com turno D-517 completo: 12 entradas contabilizadas, saída física final, loja vazia antes de Finalizar e saldo/calendário preservados. Capturas `caminhada115-{pausa,loja,painel}.png` em downloads. Android físico ainda requer validação do responsável. A prévia permanece privada enquanto não houver autorização para mudar a audiência; o diagnóstico anterior confirmou tela de login do ChatGPT para visitantes sem sessão.

Pendentes: aprovação visual da caminhada e balanceamento do fator, calendário/D-443/fila externa/reputação oficial conforme D-517. Não iniciar outra etapa nem tornar o aumento definitivo sem aprovação.

## Etapa 2.8 — D-517: início imediato e encerramento físico (14/12/2026)

D-517 conferida no GDD oficial da main via GitHub; GDD local preservado. A base continua `feat/ondas-clientes-2-8`, sobre `d1c19e9`/PR #29, com todo o trabalho anterior e backups preservados. Esta seção substitui os horários de preparo e de saída antecipada das seções históricas D-516/2.8 abaixo.

**Início:** o controle agora é “Iniciar turno · TESTE”. O relógio começa em zero e a primeira tentativa de entrada ocorre no próprio toque, se houver disponibilidade física. Não há janela de preparação, atraso fixo ou adiantamento do calendário. Agendas Regular/Ondas recebem explicitamente 8/10/12 clientes, de 0 até antes de 210 s, sem cálculo ou compressão da D-443. Pico intermediário mantido em 105–126 s. Para não deixar um intervalo excessivo após a entrada imediata nos cenários pequenos, foram ajustados somente os parâmetros TESTE da curva: intensidade mínima 0,35 e expoente 1, com variação estratificada e micro-ondas já existentes. Não são probabilidades definitivas. Testes de 100 dias verificam intervalos inferiores a duas vezes o intervalo médio em cenários 8/10/12, além de maior densidade no pico.

**Encerramento:** em 210 s o controlador desativa admissões, contabiliza eventos não admitidos e chama a rotina de encerramento uma única vez. Clientes em observação/fila saem neutros, sem penalidade de fim de turno. Clientes em conversa, caminhada em dupla ou atendimento comercial/caixa saem tristes, com evento de menor penalidade −0,1 ponto, conforme D-287/D-441. Quem já estava saindo não recebe novo motivo/penalidade. Não se inventa fracasso comercial para uma negociação interrompida. Vínculos, posições e operadoras são liberados; um processamento incompleto não vira pagamento/crédito. Pagamentos anteriormente concluídos permanecem registrados uma única vez.

A saída reutiliza `iniciarSaida`/`sair`, o A* e a escada existentes. Correção pontual comprovada pelos testes: `sair` agora passa o cliente à consulta de rota; o contexto de compra é necessário para atravessar o restante da fila de sentido único antes de deixá-la. Não foi criado um segundo caminho ou removida sua restrição de direção. Travessias em andamento são preservadas. Não há remoção por tempo-limite nem teletransporte no encerramento; se a saída estiver bloqueada, o cliente fica presente e tenta novamente pelo mecanismo existente. A interface permanece utilizável para corrigir o obstáculo. O limite técnico definitivo da transição, citado em D-517, permanece a validar, sem expulsão arbitrária.

**Finalização e organização:** estados explícitos `executando → encerrando → pronto_finalizar → organizando`, com `pausado` durante o turno. “Finalizar turno · TESTE” só é habilitado depois dos 210 s e de todos os clientes saírem. O relatório de TESTE é então consolidado uma única vez, separando negociações, pagamentos reais e eventos de encerramento. Reinício, retorno ao legado e Finalizar não podem pular um turno ativo ou com saída pendente. Em organização, o relógio fica parado, não há chegadas e a construção continua livre sem prazo; o próximo cenário exige novo Iniciar. O modo legado permanece uma comparação explicitamente de TESTE após a finalização.

**Dependência real de reputação:** a base NÃO possui módulo/saldo de reputação integrado. Os eventos armazenam motivo, estado anterior, reação e `reputacaoPontos`, com `reputacaoAplicada:false`; o relatório e o painel identificam a dependência. Não foi criado saldo fictício nem aplicada a penalidade sobre outro sistema. As regras atuais de paciência continuam até o encerramento; a integração completa das penalidades de todas as saídas exige a futura etapa de reputação. Calendário oficial, D-443, fila externa e fechamento mensal automático também continuam pendentes.

**Arquivos:** módulos/configurações do laboratório (`dados/ondas-clientes-teste.js`, `js3d/agendamento-ondas.js`, `js3d/cenario-fluxo-teste.js`), integração em `3d.html`, controles em `js3d/recrutamento-ui.js`; ganchos mínimos em `js3d/rotina-clientes.js`, `js3d/caixas.js`, `js3d/clientes-3d.js`. A apresentação triste reutiliza os balões existentes. Testes atualizados `testes/ondas-2-8.{test.mjs,js,py}` e novo `testes/encerramento-2-8.test.mjs`. Documentos STATUS/HANDOFF/ESTADO_ATUAL atualizados. Fórmulas comerciais, câmera, planta, navegação estrutural, construção, GDD e Amostra 1 preservados.

**Testes reais:** `node --test --test-isolation=none testes/*.test.mjs`: **151 aprovados**. Incluem início imediato nos dois modos, ausência de rajada inicial, 100 dias de cenários pequenos, pausa, 210 s, impossibilidade de pular o turno, consolidação única após saída, filas, pagamento interrompido sem crédito, pagamento já concluído preservado, saída física nos dois pavimentos e durante trânsito da escada, bloqueio de saída por 90 s e recuperação sem duplicar penalidades.

Chromium/Playwright com toques nas sete resoluções AGENTS: **42 cenários finais** (Regular/Ondas × 8/10/12 × sete telas), 420 eventos previstos, 420 entradas nesta sequência, todos os clientes removidos somente após chegar à entrada do térreo. Conferiu pausa/retomada, Finalizar desabilitado antes do prazo, liberação após saída, relatório estável, organização sem novas chegadas por mais 120 s simulados, saldo/calendário preservados. Esses números não garantem admissão universal com outra construção/lotação. Regressão nas sete telas de patrulha/exposições, A/B/C, abordagens, Modo Funcionários/troca por toque, câmera/usabilidade, colisões, escadas, construção/edição/visibilidade, pós-negociação, fila/caixas/pagamentos, balões, gestão/ativação/melhorias, economia/recrutamento. Houve um timeout inicial na troca do carrossel em `modo-funcionarios.py` (segunda resolução); a repetição isolada passou nas sete, sem alterar ou relaxar o teste. As demais suítes passaram na primeira execução. `git diff --check` aprovado.

**Prévia:** publicação privada no Sites confirmada `succeeded`, versão `appgver_49e762b31f908191abd5567ed12e8c56`, fonte da hospedagem `5632da7090da53e4545824a91388efc4a8e8b569` (repositório separado do GitHub). Mesmo endereço: https://lojas1000-ondas28-avaliacao.cloudyessay16.chatgpt.site . Cópia portátil testada em 412×860; cenário ondas/12/semente12 admitiu os 12, atingiu máximo sete simultâneos e chegou a `pronto_finalizar` com loja vazia antes de consolidar. Capturas `/workspace/shared/downloads/ondas517-{pausa,loja,painel}.png`. Validação em Android físico ainda depende do responsável.

Sem commit/push no GitHub ou merge na main nesta adaptação. Aguardar validação visual e autorização antes do calendário oficial ou de novas mecânicas.

## Etapa 2.8 — Adaptação D-516 (14/12/2026)

Publicação D-516 confirmada como `succeeded` no Sites, mantendo acesso privado e o endereço https://lojas1000-ondas28-avaliacao.cloudyessay16.chatgpt.site . Versão `appgver_7d2f65609e4c8191bf0671143653d475`, fonte da hospedagem `1339d82cbc62814778bd69260697ffc30ee8793e` (repositório separado do GitHub do jogo). Nos 42 cenários Chromium, 420 eventos previstos: 418 admitidos e dois não admitidos por lotação até o encerramento, todos contabilizados. `git diff --check` aprovado.

D-516 consultada no GDD oficial da main pelo GitHub: 210 segundos reais, velocidade única e pausa, organização ilimitada entre turnos preservada como planejamento. A cópia local do GDD não foi substituída nem editada. Trabalho preservado na branch `feat/ondas-clientes-2-8`, sobre `d1c19e9` do PR #29, com backups anteriores mantidos. Esta seção substitui os parâmetros antigos do laboratório de 300 s/2x descritos abaixo, que permanecem somente como histórico.

Laboratório de TESTE adaptado: 3min30s de tempo ativo, sem opção 2x (também rejeitada pela API). Chegadas de 0:21 a antes de 3:09; pico da curva entre 1:45 e 2:06, reescala proporcional das referências anteriores. O relógio usa o tempo real decorrido entre quadros, sem acelerar ou recalcular os tempos comerciais. Pausa explícita congela o relógio, emissão/retentativas de entradas, rotinas, caminhada, paciência, negociação, pagamentos e orientação corporal. Câmera e interface continuam disponíveis. Retomar não acumula o intervalo pausado; cancelar/voltar ao legado também funciona durante pausa.

Em Campanhas, o total é escolhido explicitamente entre **8, 10 e 12 clientes — Early Game TESTE**. Cada cenário pode usar Regular normalizado ou Ondas e outro dia/semente. Nenhum total D-443 é calculado ou comprimido automaticamente. O modo legado continua disponível separadamente, sem ser apresentado como turno oficial. Permanecem o limite real de oito clientes presentes e a contabilização de eventos não admitidos até 3:09; não se simulou fila externa. Encerrar o cenário não remove clientes, bloqueia construção nem inicia outro turno/calendário; quem já está na loja termina suas rotinas normalmente.

Arquivos desta adaptação: `amostra2/dados/ondas-clientes-teste.js`, `amostra2/js3d/agendamento-ondas.js`, `amostra2/js3d/cenario-fluxo-teste.js`, `amostra2/js3d/recrutamento-ui.js`, `amostra2/3d.html`; testes `testes/ondas-2-8.test.mjs`, `.js`, `.py`; documentos STATUS/HANDOFF/ESTADO_ATUAL. Nenhuma mudança nos módulos comerciais, IA, layout, navegação, construção, GDD ou Amostra 1.

Validação: **142 testes lógicos aprovados** (`node --test --test-isolation=none testes/*.test.mjs`), incluindo 11 do laboratório. Cobrem múltiplos dias/totais, janela proporcional, pico agregado, orçamento, pausas e retomada, rejeição de 2x, lotação, cancelamento, retorno ao legado e quadros lentos. Chromium com toques: **42 cenários** (Regular/Ondas × 8/10/12 × sete resoluções AGENTS), todos passaram; pausa de 60 s simulados no meio de cada cenário preservou relógio e estados dos personagens e negociação. Orçamento, calendário e saldo preservados. Entradas impedidas por lotação permanecem contabilizadas, sem forçar ingresso.

Regressão executada nas sete telas: patrulha/exposições, A/B/C, Modo Funcionários/troca por toque, câmera/usabilidade, colisões, escadas, construção/edição/visibilidade, pós-negociação, fila, caixas/pagamentos, balões, gestão/ativação/melhorias, economia/recrutamento. Abordagens 2.5 falhou inicialmente após quatro telas em “escada real”, fragilidade já conhecida da fixture com destinos aleatórios; a repetição isolada passou nas sete telas. A asserção e o código do jogo não foram relaxados. As demais suítes passaram na primeira execução. Cópia portátil atualizada validada em 412×860: cenário ondas/12/semente12 admitiu 12, sem perdas, máximo oito simultâneos, saída física final e saldo/calendário preservados. Capturas em `/workspace/shared/downloads/ondas516-{pausa,loja,painel}.png`.

Pendências: validação visual do responsável no Android; integração D-443, calendário/relógio oficial, fila externa e planejamento operacional completo entre turnos dependem de etapas autorizadas futuras. Nenhuma fórmula econômica, preço ou quantidade diária definitiva foi criada. Nenhum commit/push no GitHub ou merge na main nesta adaptação.

### Prévia com hospedagem independente (14/12/2026)

O servidor temporário da porta 3000 estava desligado no retorno do responsável; foi reiniciado e respondeu HTTP 200. Para retirar essa dependência, publicou-se uma cópia privada, sem alterar o repositório GitHub, no Sites: https://lojas1000-ondas28-avaliacao.cloudyessay16.chatgpt.site . Publicação confirmada como `succeeded`, projeto `appgprj_6b1f9439c3a88191a29ab2592b35a0c0`, versão `appgver_b986af6fe7508191b9684e9caf9e464d`. A cópia estática é a prévia portátil da Etapa 2.8 já testada; somente o proprietário tem acesso, mediante sua sessão ChatGPT. Não depende da instância de desenvolvimento ativa. Validação Android físico continua pendente. Nenhuma alteração nas mecânicas ou merge na main.


## Etapa 2.8 — Laboratório isolado de ondas (14/12/2026)

Etapa 2.7 aprovada funcionalmente pelo responsável. Base preservada: PR #29, commit `d1c19e9`, branch de trabalho `feat/ondas-clientes-2-8`. Sem merge na main. O responsável autorizou explicitamente o laboratório isolado porque esta base ainda não implementa relógio oficial de expediente, orçamento D-443 ou fila externa.

Implementado: gerador puro de agenda que recebe um total explícito, concentra o pico em 150–180 s e modula a intensidade com micro-ondas e variação por dia/semente. Todos os parâmetros de ondas são TESTE, centralizados em `amostra2/dados/ondas-clientes-teste.js`. Agenda mantém exatamente N eventos, de 30 até antes de 270 s. RNG próprio por semente não consome os sorteios comerciais. Não altera comportamento A/B/C, desejo, paciência, reservas ou inteligência dos personagens.

Controle em **Campanhas → Fluxo por expediente · TESTE isolado**: informar o total; escolher Ondas ou Regular normalizado, dia/semente e 1x/2x; iniciar. Relógio independente de 300 s (300 s reais em 1x, 150 s em 2x, com a simulação ativa). Regular normalizado reparte o mesmo total na mesma janela para comparação; não é a implementação de uma curva oficial anterior. O botão legado de chegada automática a cada 8 s foi mantido, suspendido durante o cenário e restaurado somente por retorno explícito. Não há reset de personagens, saldo ou calendário ao iniciar outro dia de teste.

O controlador chama a entrada existente e preserva a lotação real da base (oito clientes). Eventos adiados pelo agendador NÃO são personagens nem fila externa D-444. Há retentativa espaçada até 4:30, sem criar rajadas simultâneas; no encerramento, eventos não admitidos são contabilizados como “Não entraram”. Invariante: previstos = futuros + adiados + entraram + não entraram + cancelados. Portanto, conservar N eventos NÃO garante N entradas efetivas numa loja lotada. Nenhuma entrada automática do cenário após 4:30. Ao terminar 5:00, os clientes presentes continuam normalmente e não são expulsos; não se implementou encerramento oficial de expediente.

Arquivos: `amostra2/3d.html` conecta o adaptador e o delta de simulação de TESTE; `amostra2/js3d/recrutamento-ui.js` contém controles, contadores e histograma; novos `js3d/agendamento-ondas.js`, `js3d/cenario-fluxo-teste.js`, `dados/ondas-clientes-teste.js`; testes `testes/ondas-2-8.test.mjs`, `.js` e `.py`. Câmera continua no tempo real; somente durante o cenário explícito os ticks existentes de personagens/rotinas/porta recebem o delta 1x/2x. Retornar ao legado restaura 1x sem alterar calendário.

Testes lógicos: `node --test --test-isolation=none testes/*.test.mjs` — **140 aprovados**, incluindo nove testes novos. Cobrem 30 dias × seis totais, pico agregado em 100 dias, repetibilidade/variação, 1x/2x, lotação persistente/transitória, encerramento, cancelamento e restauração do legado. `node --test testes/*.test.mjs` também passou (22 arquivos).

Chromium/Playwright com toques nas sete resoluções do AGENTS: laboratório aprovado em quatro cenários por resolução — regular 24/1x; ondas 24/1x; ondas 24/2x; estresse 60/2x. Conferiu orçamento, janela, lotação ≤8, suspensão/restauração do legado, atividades reais, calendário/saldo preservados e saída física posterior. Na prévia portátil 412×860, cenário ondas 24/2x/semente 12: 18 entraram e seis não entraram por indisponibilidade até o limite, máximo oito presentes; nenhum evento perdido ou ingresso após 4:30.

Regressão concluída no Chromium nas sete resoluções: patrulha/exposições 2.7, comportamentos A/B/C 2.6, abordagens 2.5, Modo Funcionários, troca por toque, usabilidade, colisões, caixas, balões dos caixas, pós-negociação, gestão, recrutamento financeiro, economia, melhorias e ativação dos caixas. Regressão adicional de construção/edição, reservas, escadas, zoom e visibilidade também concluída nas sete telas. Uma execução inicial de abordagens 2.5 falhou em “escada real”: a fixture usa destinos aleatórios e exige pelo menos uma travessia. A repetição isolada passou nas sete telas, sem alterar produção nem relaxar a asserção; registrar a fragilidade estocástica da fixture, sem afirmar que a primeira execução passou. Nenhuma outra falha nas suítes executadas. `git diff --check` aprovado.

Prévia portátil gerada e executada no Chromium: `/amostra2/previa-28-mobile.html`, porta 3000, resposta HTTP 200; portal pessoal HTTPS autenticado do proprietário. Cópia `/workspace/shared/downloads/Lojas1000-ondas28.html`; capturas `ondas28-loja.png` e `ondas28-painel.png`. Arquivos gerados fora do versionamento. O portal depende da instância ativa e da sessão ChatGPT; não é hospedagem pública permanente. Android físico ainda depende da validação do responsável.

Pendências explícitas: integrar cálculo real de D-443 (reputação/variedade/estágio/eventos), relógio/calendário oficial e fila externa/lotação aprovadas. Não inventou fórmulas econômicas, preços ou orçamento diário. GDD, Amostra 1, planta, câmera, modelos e arquivos compartilhados preservados. Nenhuma nova etapa iniciada.

## Etapa 2.7 — Tarefa C e validação final (14/12/2026)

Causas corrigidas: vínculo permanente de vendedor em rotinas-funcionarios.js; primeira ocorrência de produto em abordagens.js; ausência de reserva explícita da posição do vendedor. As três tarefas estão separadas: A em bf7d942, B em 2333f08, C neste commit. Base PR #27 / 794116b preservada, sem merge.

posicoes-interacao.js centraliza reservas dos pontos de cliente e vendedor e do ponto de chegada da dupla. Exposições não têm proprietário; apenas posições finais ficam exclusivas durante um vínculo. A* precisa comprovar uma aresta física entre os interlocutores, com ambos fora dos obstáculos e sem posição final de outra dupla. O vendedor procura outras faces e a seleção considera outra exposição equivalente antes de esperar. Reservas são liberadas ao terminar, desistir, perder equipe ou falhar rota. Circulação híbrida continua permitida durante deslocamentos; não se criou colisão física adicional entre personagens.

Tarefa A final: memória das últimas três posições e duas exposições, com alternativas, para não apenas trocar de tile ao redor da mesma cama. Preferência pela especialidade, incursão ocasional e retorno, pausas naturais e raio suave 8–12. Não limita atendimento. Velocidade 115% somente na aproximação; restaura na conversa/negociação/dupla. Não multiplica transporte ou reposição. Patrulha não emite ordens em tarefas protegidas nem cancela uma ordem externa usando destino antigo. Sorteios de pausa não são feitos a cada quadro de negociação. Pausas 2–5 s e incursão 20% são parâmetros TESTE centralizados, não regras finais. Não implementou novas rotinas espontâneas ou reposição física.

Tarefa B final: A/B/C usam a mesma escolha ponderada por produto real, acessibilidade, distância e concentração. Produto desejado fica estável; cama não vira sofá para conseguir caminho menor. Todas as exposições compatíveis são consideradas, inclusive distantes. Postos vazios não ganham produto fictício. Heurística provisória documentada na Tarefa B; permanece para balanceamento do responsável.

Validação lógica: 131 testes Node aprovados. Inclui patrulha/pausas/Portáteis, memória de exposições, tarefas externas preservadas, fator de velocidade e restauração, exposição distante selecionável, concentração, caminhos inválidos, duas negociações simultâneas na mesma cama com quatro posições distintas, parede entre interlocutores e liberação final.

Cenário obrigatório no Chromium, sete resoluções: três camas e três sofás reais construídos no térreo, dois vendedores Geral e um Portáteis para a verificação adicional de incursão. Patrulha por 150 s simulados, com 18/18/17 destinos distintos na sequência final. Clientes com intenções reais alternadas de cama/sofá, mantendo os comportamentos A/B/C. Foram atendidas as três camas e os três sofás; todos os seis objetos foram usados pelos dois vendedores Geral em momentos diferentes. Houve atendimentos simultâneos, posições finais distintas, nenhuma travessia de móveis ou reserva duplicada, 24 clientes com saída física e 20 pagamentos concluídos. Portáteis fez incursão e retornou à sua área. Sem preços, receitas ou produtos inventados.

Regressão nas sete telas: A/B/C, chegada automática 50/25/25, negociação/segunda chance, pós-negociação, fila/caixas/pagamentos, balões, economia/recrutamento, gestão/ativação/melhorias, câmera/gestos/Modo Funcionários, seleção ampliada, construção/edição, circulação e escadas. Na regressão de 20 entradas automáticas: 13 A / 6 B / 1 C, 19 pagamentos e 20 saídas. Colisões: 2.310 poses por piso, folga mínima aproximadamente 0,25. Fixtures específicas de pose/câmera desativam apenas a patrulha para controlar suas posições; o cenário novo a testa ativa. Expectativas legadas de posto fixo e de todos os oito clientes ficarem esperando foram substituídas por ausência de território e circulação/reservas válidas, sem obrigar espera artificial.

Prévia: /amostra2/previa-27-mobile.html na porta 3000, portal HTTPS autenticado do proprietário, resposta 200. Arquivo portátil gerado fora do Git e capturado em 412×860; cenário completo validou as seis exposições, compartilhamento, simultaneidade, incursão e 24 saídas, com 18 pagamentos nessa sequência distinta de RNG. Cópia baixável em /workspace/shared/downloads/Lojas1000-patrulha-exposicoes-27.html. Navegação file:// foi bloqueada por política administrativa do Chromium gerenciado; não declarar abertura local/offline ou Android físico como testados. Versão HTTPS foi carregada e executada.

GDD, Amostra 1, layout, modelos, câmera e fórmulas econômicas preservados. Backups e prévias anteriores mantidos. Pendentes: validação do responsável no celular, balanceamento dos parâmetros provisórios e limitações econômicas/persistência já documentadas. Não avançar para ondas, rotinas espontâneas ou merge sem autorização.


## Etapa 2.7 — Tarefa B: exposições equivalentes (14/12/2026)

Seleção central em escolha-exposicoes.js para A/B/C. Com intenção definida, só aceita produtoId correspondente; não troca cama por sofá para obter rota menor. Sem intenção prévia, preserva a escolha inicial dentre opções disponíveis e fixa o produto. Descarta exposições sem acesso/rota e compara todas as restantes por sorteio ponderado, sem privilegiar sempre a primeira. Heurística TESTE: peso = 1/(1+passos/10)/(1+clientes próximos), raio de proximidade 3 tiles, centralizada em dados/escolha-exposicoes-teste.js. Uma exposição distante ou ocupada continua com peso positivo se houver posição válida. Não são preferências ou probabilidades comerciais definitivas.

B/C passam pela mesma seleção no encontro e na escolha do destino após a conversa, podendo usar outra exposição equivalente. Procura pontos válidos sem recalcular desnecessariamente todas as rotas de uma exposição. Testes lógicos: 127 aprovados, incluindo exposição distante selecionável, concentração, opções inacessíveis e desejo preservado. Tarefa C e regressão visual completa ainda pendentes neste commit. GDD e main intactos.


## Etapa 2.7 — Tarefa A: patrulha (14/12/2026)

Base PR #27, commit 794116b, conferida como aberta. O responsável identificou problemas na Etapa 2.6; este registro não presume aprovação sem ressalvas. D-481–D-486, D-514, D-515 e o plano de patrulha da main foram consultados pelo conector GitHub, sem sobrescrever GDD ou documentação posterior.

Vendedores livres deixam de receber postos fixos de exposição. Patrulha usa A*, destinos temporários próximos de exposições e corredores, memória de pontos recentes, pausas e preferência pela especialidade com incursões e retorno. Raio 8–12 é referência suave, não limite para atender ou alcançar setor grande. Parâmetros em dados/patrulha-teste.js: pausas 2–5 s e incursões 20% são heurísticas TESTE, não decisões definitivas. Negociação, acompanhamento, transporte, reposição e descanso não recebem ordens ociosas novas. Nenhuma rotina espontânea elaborada foi criada.

Aproximação para atendimento usa fator provisório 1,15 uma única vez, restaurado na conversa, negociação, dupla ou liberação. Fatores de transporte/reposição são preservados. Testes lógicos: 124 aprovados, incluindo destinos variados, pausas, Portáteis com incursão/retorno, interrupção e velocidade. As Tarefas B/C e regressão visual completa ainda estão pendentes neste commit. GDD, Amostra 1 e main intactos.


## Etapa 2.6 — seleção automática de comportamentos (14/12/2026)

Etapa 2.5 / PR #25 APROVADA funcionalmente pelo responsável. Base preservada: 3e92a74, branch feat/atendimento-dinamico-2-5, PR aberto. Trabalho atual em feat/comportamentos-automaticos-2-6. D-481 a D-486 e D-514 consultadas no GDD da main pelo conector GitHub. Os pesos abaixo foram autorizados pelo responsável exclusivamente como TESTE; o GDD não foi alterado.

dados/comportamentos-clientes-teste.js centraliza A/produto 50%, B/aguardar 25%, C/vendedor 25%, explicitamente provisórios. comportamento-entrada.js faz um único sorteio independente por cliente, registra a origem automática/forçada e não utiliza cotas nem repete a escolha em atualizações, câmera, retentativas ou negociação. O RNG de comportamento pode ser injetado nos testes, separado dos sorteios de venda. O seletor não modifica produto desejado, tipo, paciência ou dinheiro. O início de B/C agora também conserva um desejo prévio em vez de substituí-lo pela primeira peça disponível.

rotina-clientes.js usa esse caminho tanto em chamar() sem argumento quanto na chegada automática existente; entrada recusada não sorteia. Clientes criados diretamente pela fábrica são classificados no primeiro processamento do estado chegando. Forçar A/B/C continua disponível sem consumir sorteio. Painel Campanhas → Clientes inicia com Comportamento: Automático (TESTE); a seleção manual vale para o próximo Chamar cliente, sem mudar clientes já presentes. As chegadas normais usam os pesos provisórios. O botão Chegada automática continua independente: seu estado inicial, intervalo existente de 8 s, limite de 8 clientes e demais regras não foram alterados. Não há ondas, novo calendário nem rotinas espontâneas de vendedor.

Fluxos A/B/C, reservas, especialidades, paciência e recuperação da Etapa 2.5 permanecem. Falta de produto/vendedor/rota usa os estados e a recuperação anteriores, sem novo sorteio ou teletransporte. Contratações, salários, caixa, pagamentos, negociação/segunda chance, câmera, construção e geometria não foram alterados. Fixtures antigas de câmera/construção que verificam especificamente o fluxo A passaram a forçá-lo explicitamente; os novos testes cobrem o padrão automático.

Validação real: 120 testes Node aprovados, incluindo fronteiras 0,5/0,75, sequência determinística 10/5/5, sequência que pode gerar 20 A (sem quota), escolha única, entradas recusadas, intervalo e preservação do desejo. Chromium nas sete resoluções: 20 chegadas automáticas por cenário, com semente reproduzível; distribuição observada 12 A / 2 B / 6 C, 18 pagamentos concluídos e 20 saídas físicas. Foram vistos espera, busca de vendedor, conversa, dupla, negociação, caixa e saída, sem reserva duplicada nem mudança de comportamento durante a câmera. Os percentuais não exigem 10/5/5 em uma amostra real.

Regressão nas sete telas de A/B/C forçados, Modo Funcionários/gestos/carrossel/troca por toque, seleção/registradora, fila, pagamentos, balões, pós-negociação, economia/recrutamento, gestão/ativação/melhorias, construção/edição, circulação e escadas. Colisões: 2.324 poses por piso, folga mínima aproximadamente 0,25. Houve falha intermitente da suíte nativa de câmera no toque de carrossel após gestos durante execução concorrente; instrumentação e repetição limpa isolada passaram nas sete telas. O teste aguarda a seleção efetiva; nenhum código de câmera foi modificado.

Prévia portátil própria em /amostra2/previa-26-mobile.html, porta 3000, portal HTTPS autenticado do proprietário. Teste do arquivo portátil em 412×860 observou 11 A / 4 B / 5 C, 12 pagamentos e 20 saídas; seletor automático e quatro opções conferidos por toque, screenshot salvo fora do Git. Não interpretar essa outra sequência de consumo do RNG como quotas ou probabilidade definitiva. Prévia, snapshots anteriores e backups preservados, sem versionar arquivos gerados. Android físico desta etapa ainda pendente. Aguarde avaliação antes de novos balanceamentos; sem merge na main, GDD e Amostra 1 intactos.


## Etapa 2.5 — atendimento dinâmico (14/12/2026)

PR #23 APROVADO funcionalmente pelo responsável no celular: integração financeira e troca de funcionário preservadas. Base desta etapa: 4f6710b, branch feat/troca-funcionarios-e-recrutamento-financeiro, PR ainda aberto. Implementação isolada em feat/atendimento-dinamico-2-5. D-514 e docs/PLANO_FUTURO_ABORDAGENS_CLIENTES_2026-12-14.md lidos na main pelo conector GitHub: são posteriores à cópia Git da base e não foram sobrescritos. O pedido explícito desta etapa autoriza a implementação antes reservada como direção futura.

Fluxo normal/automático permanece A (procurar produto), sem pesos nem probabilidades novos. Em Campanhas → Clientes, o seletor Abordagem · TESTE permite chamar A, B (aguardar perto da entrada, liberando o acesso) ou C (procurar vendedor). B utiliza a opção de espera; não foi criada outra rotina de passeio. Permanecem as rotinas de trabalho/ociosidade e reposição anteriores.

abordagens.js usa a MESMA reserva e seleção de rotina-clientes.js, preservando especialidades, limiar de 50%, tolerância de 10 pontos e tempo de espera. O produto desejado vem de produtoId real no registro da exposição/peça; postos-trabalho.js apenas repassa essa identidade. Sofá e cama construídos pelo catálogo permitem testar. Estrutura vazia com produtoId=null, inclusive prateleira de portáteis ainda sem produto instalado, não gera desejo ou celular fictício. Se faltar a exposição correspondente, o cliente aguarda sob a paciência existente; remoção/mudança da exposição libera a dupla e revalida, sem vender no ponto antigo.

A aproximação congela a paciência somente pela regra de até 2 tiles no mesmo pavimento. A orientação reutiliza a interpolação existente. Conversa inicial de 3,6 segundos é parâmetro TESTE, não decisão definitiva: cliente mostra o símbolo do desejo, pausa, vendedor responde ..., pausa. Usa o mesmo sprite/texturas/tamanhos do sistema de negociação; não cria animação ou arte nova. O indicador de espera é ocultado nessa conversa para não cobrir a fala, sem alterar a paciência. Ainda não existe cálculo/sorteio comercial.

Em seguida a dupla percorre etapas físicas coordenadas: cliente segue o A* existente até um acesso válido da exposição e vendedor acompanha o trajeto anterior, aguardando os passos de ambos, inclusive a escada normal. Não há outro A*, teletransporte ou velocidades novas. Os pontos finais de cliente/vendedor entram nas reservas; circulação híbrida continua permitida. A negociação só começa após chegada real à exposição, com os dois parados e ortogonalmente adjacentes a 1 tile. Usa marcarAtendimento/iniciarNegociacao existentes; segunda chance, resultado, fila, pagamento, saída e economia não mudam.

Sem rota, produto ou vendedor, libera vínculo/falas/pontos e retoma paciência; usa retentativas/cooldowns existentes. A última tentativa/desistência continua no fluxo anterior. Um caso de reserva duplicada de vendedor enquanto C caminhava foi detectado pelo navegador e corrigido na seleção compartilhada; há regressão lógica por quadro. No teste de três clientes com dois vendedores, um cliente podia desistir legitimamente; não foi aumentada sua paciência. O cenário de chegada dos três usa três vendedores para testar separadamente a conclusão dos três caminhos.

Resultados: 111 testes Node aprovados. Chromium nas sete resoluções: A/B/C, conversa sem negociação antecipada, símbolo real e sprite, orientação frente a frente, dupla, escada, chegada, atendimento simultâneo e reservas exclusivas; regressão de Modo Funcionários/gestos/troca por toque, seleção/registradora, negociação/segunda chance, fila/pagamentos/saída, recrutamento/economia, gestão, melhorias, ativação, construção/edição, rotinas, circulação e visibilidade. Colisões: 2.324 poses por pavimento, folga mínima aproximadamente 0,25. Remoção/movimentação de exposição, obstáculos, desistência, vendedor removido, especialidade e produto ausente também cobertos nos testes lógicos com o movimento existente.

Prévia portátil em /amostra2/previa-25-mobile.html, porta 3000 pelo portal HTTPS autenticado do proprietário. Renderização em 412×860 capturada com cliente indicando sofá e painel Orientando cliente. Arquivos portáteis/capturas não versionados. Android físico ainda depende da validação do responsável. GDD, Amostra 1, layout, modelos, câmera e fórmulas econômicas intactos; sem merge na main. Pesos dos comportamentos, duração definitiva da conversa, produtos em estruturas vazias e regras futuras adicionais permanecem pendentes; não avançar sem aprovação.


## Tarefa B — integração financeira do recrutamento (14/12/2026)

Implementada após o commit separado da Tarefa A (bc2a950), sobre a base aprovada do PR #22. A aprovação do PR #22 NÃO aprova antecipadamente esta entrega.

economia.js mantém o livro central e agora registra obrigações programadas, pagas ou pendentes por saldo. recrutamento.js valida oferta, vaga, duplicatas e valores antes de qualquer débito oficial; usa IDs de contexto/candidato/campanha/mês para impedir cobranças repetidas. Panfletagem/jornal debitam imediatamente e TV programa obrigação para o fechamento existente. Sem saldo no vencimento, a obrigação fica pendente, sem falso pagamento nem saldo negativo; não há multas, juros ou nova política de quitação. Nenhum segundo saldo foi criado.

Pendências oficiais conferidas no GDD da main (D-467 a D-469/D-474/D-475): custos das três campanhas e taxas de contratação de todas as raridades seguem A definir. Portanto nenhuma dessas compras financeiras definitivas está habilitada em produção. A estrutura foi validada com valores concretos SOMENTE em fixtures isoladas, sem modificar dados oficiais. Custos, taxa e salário aparecem no painel, e compras com preço aprovado exigirão confirmação e saldo suficiente. As simulações já existentes continuam disponíveis, explicitamente marcadas TESTE sem desconto de taxas/campanhas fictícias no saldo.

Salários cadastrados iguais aos valores oficiais existentes (Simples R$ 800, Comum R$ 1.200, Épica R$ 2.200) entram no fechamento de 10 dias, por contratado, sem duplicação. Nenhuma fórmula salarial nova foi introduzida. O salário fictício de Lendária das fixtures não é cobrado: valor oficial ainda indefinido. Vendedores contratados em simulações com salário oficial também geram essa despesa real, conforme aviso. Salários das operadoras e desbloqueios pagos dos caixas permanecem integrados. Receitas dos pagamentos continuam sem valor inventado.

Interface preservada: saldo real, lançamentos reais recentes, taxa, salário e obrigações mensais. Livro legado identificado como registros que incluem simulações, separado da informação de saldo real. Alternar TESTE/oficial conserva contratados, equipe, campanhas e contexto financeiro; campanhas iniciadas guardam seus pesos/validade para não mudar probabilidades ou perder ofertas ao alternar dados. Reiniciar explicitamente o cadastro de TESTE não apaga obrigações do livro central. Não foi criado salvamento global: a sessão ainda reinicia ao recarregar, limitação herdada do PR #22.

Validação final: 95 testes Node aprovados. Chromium nas sete resoluções para nova troca por toque, zoom/rotação/carrossel, escada e negociação; recrutamento com confirmação/insuficiência/preservação do cadastro; gestão e compras de caixas; economia; melhorias; ativação; pagamentos/saída e balões. Regressão de construção/edição, rotinas, clientes, paciência, circulação simultânea, escadas, câmera e visibilidade executada. Colisões: 2.324 poses por pavimento, folga mínima aproximadamente 0,25. Um teste de carrossel falhou por tocar antes da estabilidade do elemento após gesto nativo; o helper passou a usar locator.tap(), que aguarda estabilidade, e a suíte passou nas sete telas. Não foi adicionado atraso ao jogo.

Prévia portátil em /amostra2/previa-23-mobile.html, HTTP 200 na porta 3000, pelo portal HTTPS autenticado da mesma conta ChatGPT. Carregamento por toque em 412×860 validou campanha TESTE sem débito fictício, cadastro preservado, salário real de vendedor + operadora, painel e câmera. Arquivo gerado não versionado. Avaliação Android pelo responsável pendente; aguardar validação das Tarefas A/B. Sem alterações no GDD, Amostra 1, layout, navegação, fórmulas de negociação ou pagamentos; sem merge na main.


## Tarefa A — troca por toque no acompanhamento (14/12/2026)

PR #22 APROVADO funcionalmente pelo responsável no celular; permanece aberto, head ecef23f. Base preservada nesta branch de desenvolvimento. A troca usa a mesma seleção ampliada e selecionar() do carrossel. Pequenos movimentos dentro da tolerância de 9 pixels não cancelam mais o toque ao girar; arrastes maiores, pinça, cancelamento e toque longo não selecionam. Conferência de deslocamento também no pointerup. Zoom relativo e azimute continuam preservados ao trocar. Painel/categoria/cartas se atualizam e a rotina dos personagens não recebe ordens novas.

Testes Chromium nas sete resoluções: troca de vendedores, toque com pequeno movimento, arraste sem selecionar, personagem caminhando sem cancelar sua ordem, troca entre vendedor e operadora, painel/carrossel, zoom e azimute preservados, pavimento automático e X. Suíte completa do Modo Funcionários aprovada nas sete telas, incluindo caminhada/escada/negociação/segunda chance. A Tarefa B ainda não foi implementada neste commit e não está aprovada antecipadamente. GDD, Amostra 1 e mecânicas preservados.


## Câmera do Modo Funcionários e economia básica (14/12/2026)

Usabilidade anterior APROVADA pelo responsável. Base preservada: 37b4524, branch feat/usabilidade-registradora-selecao (PR #21 aberto). Trabalho atual em feat/camera-funcionarios-economia-basica, sem merge. A referência main foi consultada por Git e o GDD oficial foi consultado também pelo conector GitHub: blob 1528d9f1af45c971053262236ff1a5227fc376e9, incluindo D-503 a D-513. A referência Git local de main continua em 29cabb2 e não contém essas decisões posteriores; NÃO usá-la para sobrescrever o GDD. Nenhuma cópia do GDD foi alterada.

Câmera: pinça ajusta entre 65% e 160% do enquadramento automático aprovado, limites técnicos de acompanhamento. Arraste de um dedo gira suavemente pelo menor arco angular; o alvo acompanha o funcionário e conserva o enquadramento de conversa existente. A pinça não muda o andar: a troca acompanha o personagem na escada. Trocar de carta conserva os ajustes durante a sessão do modo. X restaura zoom e azimute normais. Seleção ampliada, painel, bônus e carrossel preservados. Sem botões novos.

Economia: economia.js centraliza saldo em centavos, livro com origem/ID e lançamentos idempotentes. Capital inicial R$ 15.000 conforme D-327. Gestão pela registradora mostra saldo, confirmação, custos e projeção mensal. Caixas 2, 3 e 4 podem ser comprados sequencialmente por R$ 1.000, R$ 2.500 e R$ 5.000; desconta uma vez e ativa o posto. Falta de saldo impede compra; confirmação antiga não compra o nível seguinte. Reativação não cobra desbloqueio novamente. Os controles de liberação gratuita TESTE ficam restritos a ?debug, sem aparecer no jogo normal.

Pagamentos: o callback ocorre somente após concluir o processamento real. A compra atual ainda usa unidade TESTE e não carrega itens/versões/quantidades comerciais reais; por isso cada pagamento é registrado como sem_valor_definido, sem crédito fictício. O adaptador aceita receita futura somente a partir de itens e preços consultados em uma fonte oficial; essa fonte permanece sem ligação enquanto faltar a identificação real da compra. Pagamentos, fila e saída continuam funcionando.

Salários: R$ 300 por operadora ativa no fechamento do calendário existente de 10 dias (D-211/D-504). Integração ao avanço de dias/mês do painel de campanhas, ainda de TESTE; não foi criado relógio paralelo nem implementado o fluxo de turnos D-511 a D-513. Um mês cobra uma única vez e postos inativos não entram na folha. Sem saldo, registra obrigação pendente, sem tornar o saldo negativo; recuperação de inadimplência e eventual quitação futura aguardam regra própria. Reiniciar apenas o painel de campanhas não reinicia o livro financeiro nem permite cobrar novamente um mesmo mês.

Limitações: saldo/desbloqueios são da sessão e reiniciam ao recarregar, conforme aviso no painel; ainda falta um salvamento conjunto de toda a simulação. Campanhas/contratações e construção continuam nos sistemas anteriores, sem integração financeira nesta entrega. Melhorias permanecem indisponíveis por falta de níveis/preços/efeitos aprovados. Não há receita creditada a partir dos pagamentos atuais, estoque comercial real, dívidas automáticas ou novos valores inventados.

Validação real: 85 testes Node aprovados. Chromium nas sete resoluções do AGENTS.md para câmera (pinça nativa, limites, giro nos dois sentidos, troca de carta, caminhada, negociação, escada e X), seleção/registradora, gestão, compras, calendário/folha, ativação, pagamentos, balões e melhorias. Regressão de construção/edição, rotinas, clientes, paciência, circulação simultânea e transições executada. Colisões: 2.324 poses por pavimento, folga mínima aproximadamente 0,25. O teste de carrossel passou após aguardar 180 ms pelo encerramento do gesto nativo do Chromium; nenhum atraso foi adicionado ao jogo. Correção do identificador do botão de confirmação validada por compras reais na interface. Versão portátil carregada em 412×860, com screenshot, seleção de operadora, zoom, giro e saída sem erros. Android físico e validação do responsável ainda pendentes.

Prévia: servidor em 0.0.0.0:3000, /amostra2/previa-23-mobile.html. Arquivo portátil gerado para avaliação, não versionar. Portal HTTPS autenticado do proprietário; requisição externa sem sessão retorna 401 (esperado), servidor local responde 200. Usar a mesma conta ChatGPT no celular. Próximo trabalho depende da avaliação do responsável; não avançar automaticamente.


## Usabilidade — registradora administrativa e seleção dos funcionários (14/12/2026)

Base no commit e4ed2a7 do PR #20, com a Tarefa 6 concluída. A registradora branca ocupa o quinto espaço visual, em x=12, sobre o balcão do superior. É maior que os terminais comuns e tem grupo próprio registradora-administrativa. Apenas quatro postos continuam existindo na operação; o objeto administrativo não gera pessoa, fila, transação ou colisão de navegação.

O toque na registradora e em sua margem abre a gestão existente. A área administrativa tem margem de 10 pixels CSS e alvo mínimo de 48 pixels. Um clique de compatibilidade gerado pelo toque de abertura não aciona os botões do painel. Arraste, pinça, construção e Modo Funcionários preservam suas prioridades. O clique legado no balcão permanece disponível quando não disputa a seleção ampliada de um funcionário.

selecao-tela.js projeta a geometria do corpo, cabeça e pés. Funcionários usam margem de 12 pixels CSS e alvo mínimo de 44 pixels, independentemente da densidade de pixels do aparelho. Sprites e balões não aumentam essa área. A seleção acompanha a posição no momento do toque e ignora grupos ocultos. Quando áreas se sobrepõem, prioriza proximidade à representação projetada, depois ao seu centro e, no empate, profundidade. Modelos e colisões não aumentam.

Referência visual futura aprovada pelo criador: a árvore de melhorias deverá lembrar uma árvore de habilidades de RPG, com quadradinhos conectados e desbloqueios sequenciais. A estrutura funcional atual está aprovada. Essa representação gráfica NÃO foi implementada neste ajuste; manter os pré-requisitos existentes quando chegar a etapa visual.

Validação com 78 testes Node aprovados. Chromium nas sete resoluções para cabeça, corpo, pés e margem, vendedores em três níveis de zoom, operadoras em dois, personagens caminhando, áreas sobrepostas, registradora e margem, abertura/fechamento, arraste e construção. Regressões de gestão, melhorias/persistência, Modo Funcionários, balões positivos, pagamentos, ativação, saída, câmera, circulação, escadas e visibilidade executadas. Colisões em 2.324 poses por piso. Prévia portátil testada por toque em 412×860, com quatro operadoras e objeto administrativo separado. Avaliação deste ajuste em Android físico pendente. GDD e backups preservados.


## Tarefa 6 — balões de interação nos caixas (14/12/2026)

Tarefa 5 APROVADA explicitamente pelo responsável após solicitação de confirmação. Base desta tarefa no commit 6a0aef1, PR #19. GDD, backups e funcionalidades anteriores preservados.

interacao-caixa.js mantém somente estado visual, com variação própria por dupla e relógio de apresentação. Apenas clientes em no_caixa, sem passo/escada e com vínculo ativo, podem produzir fala. São usados exclusivamente ..., $, ❤️, 😍 e 😊. Cada dupla alterna os interlocutores e evita os dois símbolos anteriores, com balões breves e pausas. Os tempos de apresentação são provisórios e independentes do tempo financeiro.

clientes-3d.js reutiliza as texturas, sprites, posição acima da cabeça e tamanhos aprovados dos balões de negociação. O mesmo sprite alterna de parent entre cliente e operadora e herda a transformação e a visibilidade do pavimento. Balões são removidos no pagamento, saída, perda de vínculo ou remoção do personagem. A sequência da negociação continua intacta.

A operadora também usa a interpolação angular existente para olhar o cliente do vínculo durante o processamento. Não muda posições nem trajetos. A desativação com cliente reservado continua concluindo o atendimento e conserva os balões até o fim real. Não há balão de pagamento na fila e não se apresenta confirmação de transação antes do registro. Nenhuma fórmula, pagamento ou bônus foi alterado.

Validação em 14/12/2026 com 76 testes Node aprovados. Chromium nas sete resoluções para símbolos, alternância, pausas, caixas simultâneos, fila sem fala de pagamento, quatro ângulos, pavimentos, Modo Funcionários, tamanhos, desativação e saída com oito pagamentos únicos. Regressões de pagamentos, ativação, gestão, melhorias/persistência, pós-negociação, construção, câmera, circulação, escadas e visibilidade concluídas. Colisões em 2.324 poses por piso. Um timeout de carregamento durante as suítes concorrentes foi resolvido repetindo a suíte de pagamentos, que passou nas sete telas. Captura renderizada da versão portátil em 412×860. Avaliação em Android físico da Tarefa 6 pendente.


## Tarefa 5 — estrutura das melhorias dos caixas (14/12/2026)

Tarefa 4 APROVADA pelo responsável após teste no celular. Base desta tarefa no commit 71e41f2 do PR #18, confirmado como aberto. Implementação, backups e GDD preservados.

melhorias-caixas.js separa Agilidade e Organização, com um catálogo sequencial por caminho e estado versionado de IDs adquiridos. A posição no catálogo define o pré-requisito anterior. Estados possíveis são bloqueada, disponível e adquirida. A consulta de disponibilidade não realiza aquisição e todas as compras permanecem indisponíveis nesta etapa.

D-507 ainda não define quantidade de níveis, preços ou efeitos. Portanto o catálogo de produção está vazio, e o painel Melhorias mostra cada caminho bloqueado por falta de definições, explica os três estados e indica zero aquisições. Não há níveis ou valores inventados. Catálogos com níveis concretos são utilizados somente em fixtures isoladas dos testes para validar a sequência e a apresentação.

O estado tem versão 1 e lista de IDs. serializar/restaurar validam versão, duplicatas e pré-requisitos dos níveis conhecidos, sem substituir o estado atual em caso de erro. IDs de catálogo futuro são preservados, mas não concedem efeitos. O adaptador persistenciaMelhorias carrega localStorage pela chave lojas1000.melhorias-caixas.v1. Está preparado para salvar após uma futura transação aprovada, sem gravar aquisições ou sobrescrever dados ao iniciar a sessão. Falha ou ausência de armazenamento não interrompe o jogo. A persistência é local ao navegador/origem, sem sincronização de conta.

operadoras-fixas.js usa uma única fonte para o estado das melhorias. A consulta melhoriasAdquiridas continua disponível em modo de leitura. Desativar caixas não apaga o estado, e bonus() continua calculando somente as faixas coletivas por postos ativos, sem somar efeitos futuros de equipamentos.

Validação com 74 testes Node. Painel, estados e persistência testados nas sete resoluções do AGENTS.md. Fixtures de estado adquirido ficaram restritas aos testes. Regressões de gestão, ativação, pagamentos, Modo Funcionários, pós-negociação, construção, câmera, circulação, escadas e visibilidade executadas. Colisões em 2.324 poses por piso. Versão portátil aberta por toque em 393×820 sem erros, mostrando dois caminhos bloqueados, zero aquisições e compras indisponíveis. Avaliação em Android físico desta tarefa pendente.


## Tarefa 4 — gestão pelo caixa físico (14/12/2026)

Aprovação da Tarefa 3 e de sua base funcional registrada conforme orientação do responsável. Base desta tarefa no commit 2d5565b, PR #17. Backups e prévia anterior preservados.

Um toque curto no balcão ou terminal do piso superior abre Administração dos caixas. Arraste, pinça, toque longo, construção, outros modais e Modo Funcionários não abrem o painel. O raycast usa as malhas reais, sem modificar geometria. O painel fecha pelo X, pela área externa ou Escape; a simulação continua normalmente.

Contratar caixas mostra desbloqueados (1–4), ativos, próximo nível, custo único, despesa mensal projetada atual e após a próxima contratação. Custos D-504 exibidos em R$ 1.000/2.500/5.000 e R$ 300 mensais por posto ativo. A pesquisa no código identificou apenas livro de lançamentos de TESTE em contratacao.js, sem saldo real. Portanto a compra permanece desabilitada, com aviso explícito. Não se cria saldo nem débito fictício. Ativar/desativar postos já desbloqueados funciona e atualiza os bônus e a projeção mensal.

Melhorias abre uma estrutura provisória de Agilidade e Organização e informa a dependência da melhoria anterior. Preços, efeitos e níveis indefinidos não são inventados. Equipamentos e balões do caixa não são implementados nesta tarefa. A interface provisória respeita a referência de gestão D-511, sem antecipar a apresentação gráfica futura.

Os controles recolhíveis de TESTE da Tarefa 3 foram preservados separadamente para validar mais postos. Uma liberação de TESTE não representa compra financeira. O painel administrativo não utiliza esse caminho para desbloquear caixas.

Validação com 70 testes Node. Gestão por toque, caixas, ativação, Modo Funcionários e pós-negociação verificados no Chromium nas sete resoluções do AGENTS.md. Regressão de construção, edição, câmera, circulação, escadas e visibilidade executada. Colisões em 2.324 poses por piso. A versão portátil foi aberta com toque em 393×820 sem erros JavaScript, exibindo o botão de compra desabilitado e as projeções corretas. Avaliação da Tarefa 4 em Android físico pendente.


## Ajustes após aprovação funcional da Tarefa 3 — 14/12/2026

Tarefa 3 APROVADA funcionalmente pelo responsável após teste no celular. Fila, pagamentos e pausa de Organização aprovados. Este ajuste preserva a base aa9e9ac do PR #17.

O comprador em estado no_caixa usa o vínculo real de caixas.atendimentos() para girar suavemente em direção à operadora reservada. A orientação só afeta o modelo, sem modificar posição, grade, rota ou reserva. Ao sair do atendimento, a movimentação volta a orientar o personagem.

A ficha de uma operadora fixa mostra “Bônus coletivos ativos”, consultando operadorasFixas.bonus(). Os percentuais são atualizados na rotina existente do painel, inclusive durante ativação/desativação. Não são atributos individuais, cartas ou dados de raridade.

Validação com 69 testes Node. Chromium nas sete resoluções para orientação durante pagamento, ficha com as quatro faixas, ativação/desativação, Modo Funcionários e pós-negociação. Colisões verificadas em 2.324 poses por piso. Captura da prévia em 412×860. A validação em Android físico destes dois ajustes permanece pendente. Os balões positivos D-509 não foram implementados nesta tarefa.


## Etapa 2.4 — Tarefa 3 em avaliação (14/12/2026)

Tarefa 2 APROVADA pelo responsável após teste no celular, conforme autorização recebida em 14/12/2026. Base desta etapa em b3bfae4, PR #14. Backups anteriores preservados. A fonte oficial consultada foi a main com decisões até D-513, incluindo D-503 a D-505 e as referências de UX futuras.

Cada um dos quatro postos distingue bloqueado, desbloqueado/inativo e ativo. O painel recolhível “Caixas · TESTE” permite liberação sequencial de teste e ativação/desativação. Não há compra, salário, saldo, menu de contratação ou árvore de melhorias. O padrão continua um ativo. Estados são de sessão, sem persistência após recarregar.

Agilidade por 1/2/3/4 ativos vale 0/4/8/12%; Organização vale 0/3/6/9%, sem somar as faixas. Zero ativos retorna ambos a zero. Agilidade reduz o tempo-base uma vez. O processamento guarda progresso normalizado, conservando o trabalho já realizado ao mudar de faixa. Não há atributo individual.

Intervalo-base de 2 segundos, TESTE aprovado pelo responsável em 14/12/2026 e sujeito a balanceamento futuro. Organização resulta em 2,00/1,94/1,88/1,82 segundos. A pausa é por posto, começa na conclusão do pagamento e controla a próxima chamada. Não acrescenta espera na chegada física do próximo cliente. A constante única está em caixas.js. A pausa também preserva o progresso ao mudar a faixa.

Desativar retira imediatamente o posto da contagem de bônus e impede novas chamadas. Uma operadora com cliente reservado permanece até concluir o vínculo. Depois é removida visualmente. A fila e os pagamentos são mantidos, inclusive ao desativar todos os postos. Reativação não apaga o registro reservado para melhorias adquiridas, cuja compra ainda não foi implementada.

Validação executada com 68 testes Node aprovados. Ativação, caixas, pós-negociação e Modo Funcionários testados no Chromium em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Cenário com oito clientes, desativação durante processamento, zero ativos, reativação e oito pagamentos únicos seguidos de saída física. Testados os quatro tempos e intervalos, preservação do progresso e dos dados de melhorias. Regressão de construção, edição, câmera, visibilidade, circulação e escada concluída. Colisões em 2.324 poses por piso. Controles por toque verificados em 393×820 na versão portátil. A avaliação desta Tarefa 3 em Android físico permanece pendente.


## Tarefa 2 — operadoras fixas (D-503/D-510)

O PR #13 foi confirmado como integrado à main no commit 36d8f4c. Esta implementação parte da Etapa 2.4 em 171f829, preservada na branch de backup backup/caixas-2-4-171f829 e na cópia /workspace/backups/Lojas1000-antes-operadoras-fixas.html. O GDD é consultado na main, sem alterações nesta branch.

O novo módulo js3d/operadoras-fixas.js mantém quatro descritores de postos e uma operadora ativa no primeiro. Postos adicionais permanecem inativos e bloqueados, sem menu ou desbloqueio nesta tarefa. A planta e os modelos continuam iguais. A operadora inicial usa a mesma posição e cores anteriores, sem carta, raridade, XP ou Agilidade individual.

funcionarios-loja.js preserva as identidades fixas ao sincronizar vendedores e impede sua geração por contratos antigos. recrutamento.js remove operadoras do cadastro ao restaurar um estado legado. A seleção e o acompanhamento usam o ocupante do posto. Reiniciar campanhas não recria nem dispensa a operadora. Nenhuma cobrança ou economia foi implementada.

O tempo-base permanece (3 + 2 × unidades) × tipo de cliente. O multiplicador de Agilidade individual foi retirado conforme D-503/D-505. Assim, uma unidade simples leva 5 s, antes dos futuros bônus coletivos. Os bônus não foram implementados nesta tarefa. A fila, reservas, chegada física, registro único e saída reutilizam caixas.js e a navegação anterior.

Validação em 13/12/2026 com 64 testes Node, caixas, pós-negociação e Modo Funcionários nas sete resoluções de AGENTS.md. Testes cobrem independência do recrutamento, migração de contratos antigos, estrutura de quatro postos e impedimento de deslocar a operadora. Colisões verificadas em 2.324 poses por piso. Android físico pendente.

Permanecem pendentes bônus coletivos, menus, cobrança, árvore de melhorias e balões do caixa. A quantidade de uma unidade continua marcada como teste quando não existe quantidade real da compra. Nenhuma receita é inventada. Registros anteriores abaixo descrevem etapas históricas.


## Etapa 2.4 — operadoras e pagamentos em avaliação

Validação executada em 13/12/2026. 62 testes Node aprovados. Chromium com sete telas de AGENTS.md para caixas, pós-negociação e Modo Funcionários. Cenários com cinco pagamentos em dois caixas, retirada durante processamento, seis pagamentos únicos no total e saída física pela escada. Fórmula testada nas vinte combinações de tipo e Agilidade. Construção, edição, visibilidade, gestos, corredores e escada passaram na regressão. Colisões conferidas em 2.324 poses por piso. Captura da prévia em 412×860. Android físico pendente.

D-383/D-385 criam uma operadora gratuita no estado real de recrutamento ao iniciar a sessão. Usa a representação e o personagem de teste existentes, salário cadastrado de R$ 300 e Agilidade 1 marcada como TESTE, pois a Agilidade inicial ainda não está confirmada. Operadoras escaladas ocupam os postos já desenhados em x=8 a 12, y=2, atrás do balcão superior. Só vendedores recebem postos comerciais.

A fila registra a chegada física em (1,14), avança célula a célula entre as fitas e preserva reservas exclusivas. Não há limite de seis. O percurso suporta 18 posições, com espera no acesso se estiver cheio. O limite geral da sessão continua em oito clientes. Clientes chamados caminham até y=4, diante do posto da operadora. Só então começa o tempo D-446. Se uma operadora sair, o comprador mantém a reserva, aguarda substituição e não volta atravessando a fila.

O registro de unidades da compra ainda não existe. O módulo usa provisoriamente uma unidade com `teste:true`, origem `teste-2.4`, somente se não houver quantidade real. O tempo preserva os decimais e usa o tipo real do cliente e Agilidade da operadora. Pagamentos concluídos aparecem em `__rotinaCliRef.caixas.pagamentos()`. Não há preços nem receita calculada. Depois do pagamento, a saída física e a escada reutilizam a etapa 2.3.

O Modo Funcionários exibe Agilidade e atividade de caixa reais. Economia completa, impaciência na fila e inventário da compra permanecem pendentes. Alterações locais aprovadas de câmera, balões e fila central foram preservadas como pré-requisito em commit próprio.


## 13/12/2026 — Etapa 2.3, parte 1

Base do PR #10 em `33cc756`, com orientação concluída. D-447 aplicada aos destinos. Sem compra, saída física pela porta do térreo. Com compra, espera entre as fitas, a partir do extremo junto ao balcão. O emoji permanece por 4 s. Vendedores são liberados no resultado definitivo. Fila funcional e pagamento pendentes.

- 59 testes Node na branch e 61 na prévia com os ajustes locais anteriores da câmera. Os novos testes cobrem saída bloqueada por 45 s, retomada após lotação, segunda tentativa e revalidação de obra.
- Chromium em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Quatro resultados simultâneos controlados, caminhos nos dois pisos, escada nos dois sentidos, desvio após obra, chegada e espera sem receita. Modo Funcionários testado nas mesmas telas.
- Na prévia, regressão de construção, edição, visibilidade, circulação, escadas, gestos e colisões (2.324 poses por piso, folga mínima de 0,25 tile). Não houve teste em Android físico.
- A espera ocupa capacidade até a implementação seguinte. Não há processamento da fila nem pagamento. Registros abaixo são históricos.


## Ajuste local da câmera — 13/12/2026

- Vista frontal do térreo ajustada para 575/591 da largura em celular. Cruzar o limite de 1,25× ativa a subida imediatamente. Teste de pinça de 200 para 199 px e 55 testes Node aprovados. Capturas em 591×1066, 412×860, 360×740 e 844×390.

### Validação anterior
- Zoom do térreo até 1,50× antes da subida. Fundo desfocado no superior. Verificados 54 testes Node, Modo Funcionários em sete resoluções e 2.324 poses de colisão por piso. Capturas em 412×860 e 844×390. Falta avaliar desempenho em Android físico.

## 13/12/2026 — PR #10, Etapa extra 2.2.1 em avaliação

- Base main 29cabb2 e ponta inicial do PR 3331373. A base continha atendimento até a 1.2. Recuperados o alinhamento das colisões da 1.3, negociação, segunda chance e ritmo de balões do trabalho anterior. Mantida a câmera por zoom do PR #10. GDD intacto.
- A pinça continuada podia perder incrementos durante a atração e a roda podia deixar a câmera entre os pisos. Ambas completam a transição. O foco vertical acompanha o piso visível. No acompanhamento, o zoom é automático, o painel usa dados da sessão e o X restaura a navegação.
- Node passou em 53 testes, com 13 de seleção, 12 de aproximação, 22 de negociação e integração e 6 de zoom e balões. Colisões no Chromium em 2.324 poses por piso, folga mínima de 0,25 tile.
- Playwright em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180, com renderização reduzida nos quadros intermediários. Testados construção, edição, visibilidade, trânsito simultâneo, seleção, troca de carta e categoria, zoom de acompanhamento, bloqueio dos gestos de zoom, escada, negociação com retomada controlada, saída pelo X, pinça nos dois sentidos e rotação após fechar. Operadora somente em cenário de teste. Contratação pela interface conferida em 360×740.
- Aguardando avaliação em Android físico. O acesso HTTPS temporário é autenticado. Estamina não disponível. Sem pagamento nem trajeto posterior. Os registros seguintes são históricos.

## 13/12/2026 — Etapa 2.2

- Base `main` bd45c95 com o código da 2.1 (PR #6, inclui #5). GDD preservado. Após falha inicial, Objeções e Humor efetivos determinam a aceitação. Se houver retomada, a dupla permanece reservada e só há mais um sorteio de venda. Ver HANDOFF §6.
- Node passou em 47 testes (13 de seleção, 12 de aproximação, 12 de negociação e integração e 10 específicos da segunda chance e ritmo). Cobertura de recusa, sucesso, falha, interrupção, piso de 5%, penalidade e limite de duas tentativas nos dois pisos.
- Em 1.000 conversas de 20 s por versão, a média de balões intermediários passou de 9,539 para 7,342 (passo de 50 ms, semente 22). Em Chromium móvel 412×860, tempo acelerado e sorteios controlados, foram observados pausa, retomada sem reação final antecipada, sucesso e fracasso definitivos. Colisões passaram com 2.324 poses em cada piso e folga mínima de 0,25 tile.
- Regressão Playwright sem falhas observadas em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Incluiu circulação, escada, lotação, construção, edição, câmera, espera e reservas. Sem aparelho físico.
- Encerramento provisório da 2.1 preservado. Sem novos destinos ou pagamento.

## 13/12/2026 — Etapa 2.1

- Base `main` d5490b8 com a correção de colisões 407432a do PR #5 incorporada na branch da etapa. GDD preservado.
- Atendimento adjacente inicia conversa com pausas. O sorteio único ao final libera o vendedor. Histórico local em `__rotinaCliRef.resultados()`. Ver HANDOFF §6. Sem segunda oportunidade, caixa ou deslocamento posterior.
- Node passou em 34 testes (13 de seleção, 12 de aproximação e 9 de negociação). Playwright/Chromium verificou 2.324 poses por piso no teste de colisões, folga mínima de 0,25 tile.
- Regressão local em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180 sem falhas observadas em construção, edição, circulação, lotação, escada, reserva, paciência e câmera. O cenário com oito clientes e dois vendedores foi observado antes do primeiro desfecho. Em 412×860 foram inspecionados os balões de conversa e os dois resultados, com tempo acelerado e fracasso induzido. Sem teste em aparelho físico.

## 13/12/2026 — Etapa 1.3

- Base main 9f38f96. O encaixe em coordenadas da cena e o attach mantinham o móvel deslocado e com escala inversa no grupo do piso. Um sofá de centro local esperado (3,5; 5) ficou em (4,04; 5,94) com escala local 0,865. Agora o toque é convertido para a grade do piso e a escala local confirmada é 1.
- Chromium com Playwright, 950 × 840, dois andares e quatro ângulos por piso (35°, 125°, 215°, 305°). Em cada piso foram medidas 2.324 poses durante o teste, sem interseções, com folga mínima observada de 0,25 tile. Sofás e prateleiras contíguos, camas junto à parede e giradas, quatro rotações, corredor de um tile, edição, construção e remoção em movimento, espera e atendimento. Ver HANDOFF §3 para reproduzir.
- Passaram 13 testes Node da seleção e 12 da aproximação. Regressão externa nas sete telas de AGENTS.md passou com projeção dos toques da grade local para a cena, incluindo transferências, cancelamento, dois atendimentos simultâneos e escada nos dois sentidos. Sem teste em Android físico. Objetos altos ainda podem ocultar personagens atrás deles conforme a perspectiva.

## 13/12/2026 — Etapa 1.2

- Base main 4ac2f00. Aproximação da dupla da 1.1, suspensão do posto, congelamento até dois tiles no mesmo piso e início de atendimento a um tile ortogonal. Correção de troca de rota no meio de um passo. Sem negociação ou término automático do atendimento.
- Node 24 passou nos 13 testes da seleção e nos 12 da aproximação. O teste anterior do gancho agora posiciona o vendedor na célula adjacente exigida por D-484. A simulação de obras usa a revalidação de posição do jogo antes de recalcular a rota.
- Chromium e Playwright passaram nas sete resoluções de AGENTS.md. Oito clientes, duas duplas em atendimento, chegada junto ao expositor no superior, construção, edição, câmera, visibilidade, última tentativa e escada simultânea com cinco e seis personagens. Scripts externos e quadros controlados. Android físico pendente.
- GDD preservado. Para reproduzir, ver HANDOFF §6. As anotações abaixo são históricas.

## 13/12/2026 — Etapa 1.1

- Base main 4d4bc8e. Seleção automática e reserva exclusiva entre clientes em espera e vendedores ativos. Ver critérios e diagnóstico em HANDOFF §6. Sem novas ordens, mudança visual, pausa da paciência ou início de atendimento.
- Node 24 passou nos 13 testes de `node testes/atendimento-1-1.test.mjs`, incluindo 50%, tolerância inclusiva de 10 pontos, espera, proximidade, exclusividade, troca de equipe, dois pisos, desistência, saída e bloqueios.
- Chromium com Playwright nas sete telas de AGENTS.md passou com oito clientes e duas reservas exclusivas, reserva no superior e retorno pela entrada, travessias com cinco e seis personagens, construção, edição, câmera, visibilidade e paciência. Scripts externos com quadros simulados. Sem validação em aparelho físico.
- D-484 parcial por escopo. A busca usa a posição atual do cliente para seleção. Aproximação, congelamento, posição adjacente e correção de rota durante a aproximação ficam para autorização posterior. GDD intacto.

## Piso superior e fila visual — revisão local

- Porta de correr do refeitório acionada na travessia de vendedores e vidro esquerdo inclinado no vão. Chromium 412 × 860 passou na regressão curta e nos dois ciclos da porta com os 120 grids comerciais ocupados.
- Escada superior com três degraus de espessura uniforme, sem base prolongada. Captura verificada e regressão curta em 412 × 860 aprovada, incluindo travessias com 5 e 6 personagens.
- Ajuste visual posterior em cena-loja-3d.js. Impressora junto aos equipamentos e balcão fechado com portinhola cenográfica. Regressão curta em Chromium 412 × 860 passou em construção, circulação, escada, câmera e rotinas.

- Refeitório lateral 8 × 8, piso principal 14 × 18, 120 células comerciais, estoque fechado, vidro frontal, balcão e equipamentos provisórios. Fila cenográfica com passagem transversal em (10,4). Sem pagamentos.
- Chromium e Playwright nas sete resoluções do AGENTS.md passaram na validação dos 252 grids principais, passagem independente, acesso restrito, construção e edição, visibilidade, pinça, escada simultânea (5 e 6 personagens), rotinas, paciência e saída. Scripts externos com quadros simulados.
- Teste adicional em 412 × 860 ocupou os 120 grids. Capacidade de 191 para 71, rotas públicas mantidas, vendedor entrou e saiu do refeitório, chegou à porta do estoque e desceu. Validação visual no Android físico pendente.

## Layout 3D — revisão local

- Escada de seis degraus nos fundos à esquerda, corrimãos de vidro, vão 2 × 3 com parapeito à direita. Dimensões preservadas. Coordenadas no HANDOFF §4.
- Chromium com Playwright em sete resoluções passou nos cenários de visibilidade, câmera, construção, acessos, trânsito simultâneo, capacidade e rotinas. Scripts externos. Android físico pendente.
- Divergência D-449. Da chegada (1,14) à porta do estoque (1,2) há 12 células de diferença vertical, acima das quatro previstas. GDD intacto.

## Circulação híbrida — revisão local

- O A* e os passos ignoram a posição dos demais personagens, inclusive no desembarque. Obstáculos, acesso ao refeitório e capacidade por pessoa continuam ativos. As reservas lógicas separam postos, pontos de espera e vínculos exclusivos. Nenhum atendimento é iniciado pelo jogo.
- A projeção de fila ordena por chegada sem duplicar IDs. O espaçamento visual provisório de meio tile é configurável. Sem fila ativa, caixa ou venda.
- Node passou em corredores de um tile com 2, 4, 8 e 12 personagens. Chromium e Playwright passaram nas sete telas do AGENTS.md. Oito clientes no mesmo expositor, reservas distintas, rejeição de vínculo duplicado no gancho, construção durante cruzamento, escada simultânea com 5 e 6 personagens, lotação, refeitório, rotinas, saída pela entrada, visibilidade e câmera. Operadora simulada. Scripts externos, Android físico pendente.
- O histórico abaixo inclui verificações de exclusividade física substituídas por esta decisão.

## Complemento local — passagem livre e lotação do superior

- Substitui o recuo anterior. Durante o trânsito não há reserva de tiles. O desembarque verifica obstáculos, próximo passo e ocupantes. Se a saída continuar bloqueada, há retorno pela escada quando a origem está livre.
- Capacidade calculada a partir das chegadas pela área comum alcançável (103 tiles na planta inicial). Construir, editar e remover recalculam o limite. Contam clientes e vendedores presentes, mais vagas para subidas em curso. Refeitório exclusivo de vendedores. Operadora representada em teste por `funcao: 'operadora_caixa'`, sem implementar caixa.
- Sete telas do AGENTS.md passaram em Chromium com Playwright. Testados cruzamento na mesma coluna, 5 e 6 personagens, reservas fora da escada, patamar temporariamente ocupado, construção, transferência, remoção, setores, entrada e saída, câmera, visibilidade e acesso ao refeitório. Obras reduziram a capacidade de 2 para 1 com dois presentes sem expulsão. Node passou em 16 cenários de tráfego e retorno com saída bloqueada.
- Limites: se ambos os extremos estiverem indisponíveis é preciso liberar um acesso. Sem tile físico válido, a realocação depende de liberar espaço e revalidar. Testes externos ao repositório. Validação em Android físico pendente.

## Escada e câmera — revisão local sobre cd483cb

- A geometria provisória gira 180° no eixo vertical, com 6 degraus e largura de 2,7 tiles. Planta e acessos inalterados. A máscara da parede impede usar x=0 nos acessos. O fluxo real utiliza x=1 e x=2.
- Recuo para ceder passagem e espera durante o trânsito. A* e reservas por andar mantidos. Térreo completo a partir de 1,22×, transição desde 1,04× e resistência proporcional à pinça.
- Playwright Chromium nas sete telas do AGENTS.md, sem falha nos cenários testados. Subida até sofá construído, funcionário no posto e descida, cliente da entrada até o setor e de volta à entrada, destino bloqueado, reservas, filas mistas com 5 e 6 ocupantes, construção, edição, transferência, remoção, visibilidade, câmera e pinça simulada via CDP. Lógica acelerada com os ganchos da página.
- Node passou em 16 cenários de fluxo em grade isolada e 120 gestos de zoom simulados. Scripts externos ao repositório. Pendente validação física no Android e aprovação. Não há garantia para acessos totalmente obstruídos. As seções seguintes são históricas.

## Visibilidade — revisão local sobre handoff/codex-migracao (050dbfa)

- O mesmo limiar de foco controla o piso ativo e a visibilidade dos dois grupos. Móveis e subgrupos de personagens seguem o andar. Cancelar edição restaura também a escala local.
- Chromium com Playwright Python, relógio controlado e ganchos da página. Os dois cenários de visibilidade descritos pelo `cl_ui` passaram nas sete telas (14/14, sem erros de página) em 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768 e 820×1180. Verificados os quadros da transição, a hierarquia e a transformação do sofá, e os grupos de clientes e funcionários.
- Regressão direcionada passou nas sete telas. Construção, sobreposição, giro, cancelamento, transferência, remoção, registro, máscara de navegação, câmera, atribuição de posto e temporizador da última tentativa. Personagens posicionados no superior pelo teste, sem validar o trajeto.
- Os scripts originais de /tmp não vieram com a branch. As verificações foram recriadas, sem executar a suíte histórica completa ou validar gestos em aparelho físico. Permanecem pendentes a validação do responsável, a escada lotada e os testes de navegação da escada. Sem publicação.
- Os resultados abaixo são o histórico anterior à revisão.

## Versão e branch
- Branch: `main`. Último commit: `f87617c` (feat: rotinas de trabalho dos funcionários M5.0). `origin/main` = `f87617c`.
- Artifact publicado (cópia): versão `1797069903-eb39` (M5.1 ajustes). **Não reflete** o trabalho de escada e visibilidade, que está só na working tree.

## Alterações não sincronizadas (não commitadas, não aprovadas)
Modificados: `amostra2/3d.html`, `amostra2/dados/movimento-loja.js`, `amostra2/js3d/construcao.js`, `amostra2/js3d/funcionarios-3d.js`, `amostra2/js3d/funcionarios-loja.js`, `amostra2/js3d/movimento-loja.js`, `amostra2/js3d/recrutamento-ui.js`, `amostra2/js3d/rotinas-funcionarios.js`.
Novos: `amostra2/dados/clientes.js`, `amostra2/js3d/clientes-3d.js`, `amostra2/js3d/clientes-loja.js`, `amostra2/js3d/rotina-clientes.js`, `amostra2/js3d/tiles-andar.js`.
Documentação de handoff (novos): `AGENTS.md`, `CLAUDE.md`, `HANDOFF.md`, `STATUS.md`.

## Estado das funcionalidades

### Aprovado
- M4.x e M5.0 (commitados até `f87617c`).
- M5.1 clientes: circulação e sistema de paciência aprovados pelo responsável ("ficaram muito bons e estão APROVADOS"). Inclui: multi-cliente por expositor, anel de paciência (verde ≥ 60%, amarelo 59–30%, vermelho 29–10%, vermelho piscando 9–0%), estado "última tentativa" com "?" tremendo, desistência, entrada livre com loja cheia.
- **Pendente de commit:** aguarda autorização explícita (arquivos acima).

### Aguardando aprovação (em desenvolvimento, não aprovado)
- **Visibilidade dos objetos ao trocar de pavimento** (móveis construídos anexados ao grupo do andar; ocultação por grupo). **Falha nos testes de navegador** (ver abaixo).
- **Navegação entre pavimentos pela escada** (movimento A* com ligação pé ↔ chegada; trânsito de `escadaSegundos` = 3 s TESTE; clientes podem visitar expositor superior; funcionários podem assumir postos no superior). Testes lógicos Node passaram; **testes de navegador ainda não executados para esta etapa.**
- Limitação conhecida: escada lotada (3 tiles de pé + 2 de chegada ocupados por 5 personagens querendo atravessar) trava; não há mecanismo de cessão de passagem.

### Pendentes (não implementados)
- Atendimento, vendas, caixa, economia (fora de escopo atual).
- Gancho `sendo_atendido` existe, não é acionado.
- Parâmetro `caminhoAte` em `rotinas-funcionarios.js` ficou sem uso pela página.

## Resultados de testes (reais, desta preparação)
- **Node (lógica):** suíte `cc, mv, fl, eq, contr, recr, ger, rt, cli` — "FALHAS: nenhuma" em todas as suítes que concluíram. Os scripts estão em `/tmp` (fora do repositório). Execução de `esc` (escada) passou no cenário realista; cenário lotado é a limitação acima.
- **Navegador — `cl_ui` (clientes M5.1 + visibilidade):** 175 OK, 12 FALHA. As falhas são sempre as mesmas duas verificações de visibilidade:
  - "superior: móveis, funcionários e clientes do térreo ocultos" — o móvel/objeto do térreo continua visível com o superior em foco.
  - "térreo: móveis do superior ocultos, térreo restaurado" — com o térreo em foco, os grupos do superior continuam com visibilidade incorreta.
  - **Conclusão: a correção de visibilidade NÃO está validada.**
- **Navegador — demais suítes** (`cm_ui`, `rt_ui`, `cam_ui`, `mv_ui`, `fl_ui`, `rec_eq`, `cc_ui`, `sk8`, `ras`, `teste_regressao_rapida`, `teste_etapa5_dbg`): **não concluídas** no momento deste relatório. A regressão nas sete telas não foi finalizada.
- Smoke test do navegador após a mudança da escada: página carrega, ganchos presentes, sem erro no console (executado antes da suíte completa).

## Próxima tarefa
1. Corrigir a visibilidade por andar até `cl_ui` passar nas verificações de superior e térreo (sem alterar a planta aprovada nem o GDD).
2. Escrever e executar os testes de navegador da escada (ambos os sentidos, funcionário no posto superior, cliente pela escada, saída, vários personagens, remoção durante trajeto).
3. Regressão completa nas sete telas: 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768, 820×1180.
4. Atualizar o Artifact para validação em celular.
5. Aguardar autorização antes de commit/push.

## Problemas de documentação conhecidos
- O texto de handoff menciona o repositório como "Vulquinho/Lojas1000"; o remoto real é `Vulguinho/lojas1000` (usado aqui).
- `memoria/*.md` cita `/mnt/project-files/` (caminho do Claude).
- Scripts de teste estão em `/tmp`, fora do repositório: não são reproduzíveis a partir do repo.

## Aprovações pendentes do responsável
- Commit/push da M5.1 (clientes) e dos ajustes — aguardando.
- Validação da visibilidade e da escada — aguardando testes e Artifact.

## Transferência para o Codex (14/12/2026)
- Branch de transferência: `handoff/codex-migracao`, criada a partir de `f87617c` com todas as alterações locais acima.
- Funcionando (validado em Node): movimento A* por andar, ligação pela escada na lógica, rotinas de funcionários, clientes com circulação e paciência.
- Incompleto: visibilidade por andar (falha no `cl_ui`: 12 verificações); testes de navegador da escada não escritos; regressão nas sete telas não concluída.
- Não mesclar na `main` antes da validação.

## Etapa 3.0 — feedback e Etapa 3.2 Estamina (15/12/2026)
- 3.0: validada pelo responsável ("funcionários utilizando corretamente o refeitório e respeitando seu limite de ocupação").
- 3.2 (branch `feat/estamina-3-2`, a partir de `feat/refeitorio-3-0`): estamina individual dos vendedores. Valores de TESTE em `amostra2/dados/estamina-teste.js` (máx. 100; início 100; −8 por atendimento concluído; −4 por reposição, gancho sem uso pois não há sistema de reposição; −0,03/s só em expediente; descanso prioritário < 40; capacidade 2; cliente crítico ≤ 50% de paciência adia o descanso).
- Vendedores dos dois andares descansam (pela escada); atendimento/negociação em curso nunca é abandonado e chama o funcionário de volta mesmo durante a viagem; atividades do refeitório recuperam estamina; configuração da 2.9 inalterada.
- Fora do escopo (não implementado): lentidão, exaustão, demissão, botão de bloqueio, cafeteira, efeitos econômicos.
- Testes: `testes/estamina-3-2.test.mjs`, `testes/estamina-3-2.{js,py}` (sete resoluções); `modo-funcionarios.py` atualizado (estamina agora disponível).

### Revisão da 3.2 (15/12/2026, 22:48): recuperação completa
- CANCELADA a recuperação gradual (+1/s) e o retorno em 80. Nova regra: uma única atividade de descanso (5–7 s) restaura a estamina a 100% somente ao ser concluída; interrompida, não restaura. Vale de qualquer valor inicial (inclusive 0).
- Viagem de descanso com +20% de caminhada (×1,45475 × 1,2 = 1,7457), só no vendedor (`o.bonusVelocidade`, aplicado em `movimento-loja.js`, inclusive na escada); removido ao chegar, ao concluir e em qualquer cancelamento. Não altera a velocidade global nem tempos de negociação.
- Visitas espontâneas da 3.0 (sem motivo de estamina) não restauram estamina. Estamina cheia não inicia novo ciclo (limite < 40).

## Etapa 3.3 — Integração Estamina × Humor × Raridade (15/12/2026) — IMPLEMENTADA, aguardando validação no celular
Branch `feat/humor-estamina-3-3` (a partir de `feat/estamina-3-2`). **Todos os números abaixo são de TESTE; nada foi consolidado no GDD.** Relatório de simulação: `docs/SIMULACAO_ESTAMINA_HUMOR_3-3.md`.
- **Raridades reais** (GDD D-381/D-472 e código): simples, comum, épica, lendária. A tabela de 5 raridades do pedido não existe no jogo; foi mapeada às 4 oficiais, sem criar raridade nova.
- **Estamina inteira** (0–100). Desgaste natural por contador de tempo em milissegundos inteiros: 1 ponto a cada N s, só em expediente e não durante a atividade de descanso. Proposta A (2/3/5/6 s) esgota a barra só com o desgaste passivo (simples ≈ −105 em 210 s): rejeitada na simulação. **Adotada como TESTE a alternativa B: 4/5/7/9 s** (simples/comum/épica/lendária). C (3/4/6/8) fica como alternativa.
- **Custo por atendimento** pelo estado emocional no INÍCIO do atendimento (gancho `aoAtendimentoIniciado`): 🥰 4, ☺️ 5, 🫩 7, 😤 10, 😡 12. Reposição: gancho `registrarReposicao` (−4), sem sistema de reposição.
- **Humor momentâneo** (`humorBase` 0–100, reinicia em 100 a cada expediente): perda por atendimento = 15 − atributo Humor da carta (mínimo 0). O atributo da carta nunca muda. Buffs separados (`humorBuffs`), efetivo = base + buffs; 🥰 só acima de 100. Faixas: >100 🥰; 70–100 ☺️; 40–69 🫩; 30–39 😤; 0–29 😡.
- **Interface:** carta e ficha mostram o emoji em cima e `x/10` embaixo; o número do humor momentâneo não aparece. Emoji breve (2 s) acima do personagem ao mudar de estado, só se não houver outro balão em uso. Opção de TESTE "Buff de humor +20" no painel de recrutamento (nenhum evento real implementado).
- **Refeitório:** atividade concluída restaura estamina e humor base a 100 (buffs permanecem); interrompida não restaura; bônus ×1,2 só na ida. Cliente crítico adia o descanso apenas se estiver no mesmo andar do vendedor.
- **Conflito GDD registrado (não alterado):** o GDD (linha ~1171) prevê "pedir as contas" com humor zerado; isso pertence ao sistema de permanência e NÃO foi ligado ao humor momentâneo. O atributo Humor segue com as funções do GDD (D-374/D-276).
- **Futuro (não implementado):** recuperação parcial em TVs/caixas de som (ocasional, com intervalo, menor que o refeitório, sem recuperação infinita), reposição consumindo estamina, eventos de buff.

## Planejamento futuro registrado (16/12/2026) — NÃO implementado
- **Recuperação em televisores e caixas de som:** só funcionários com atributo Humor da carta ≥ 5 podem usar essas atividades para recuperar estamina e humor. Probabilidade por oportunidade válida (TESTE, proposta): Humor 1–4: 0%; 5: 5%; 6: 10%; 7: 15%; 8: 20%; 9: 25%; 10: 30%. Recuperação pequena e ocasional, verificada nas oportunidades de patrulha e com intervalo entre atividades (nunca por quadro); sem obrigar o vendedor a atravessar a loja; o refeitório segue como principal fonte de recuperação completa. Implementar junto dos departamentos respectivos.
- **Diagnóstico do balanceamento (16/12):** ver relatório do chat; scripts em `testes/diagnostico-estamina.{js,py}` (não commitados).

## Etapa 3.4 — Humor aleatório (opt-in), fracasso e descanso mais cedo (16/12/2026) — IMPLEMENTADA, aguardando validação no celular
Branch `feat/humor-aleatorio-3-4` (a partir de `feat/humor-estamina-3-3`). Valores de TESTE; GDD intocado. Simulação: `docs/SIMULACAO_HUMOR_ESTAMINA_3-4.md`.
- **Conflito com o GDD (Humor aleatório):** D-282/D-472 definem faixas por raridade (Simples 1–3, Comum 2–5, Épica 5–9, Lendária 10/9/9/9) e D-251 define os 3 vendedores iniciais. Sorteio 1–10 independente da raridade substitui essas faixas só para o Humor. Por isso foi implementado como opção de TESTE **desligada por padrão** ("Humor aleatório 1–10", painel de recrutamento) até o responsável confirmar; a carta gerada guarda `humorAleatorio:true` e o valor fixo (persistência verificada em salvar/carregar/contratar). Lendária mantém um 10 e dois 9 nos outros três atributos. Vendedores iniciais fixos não são alterados.
- **Fracasso:** perda de humor = 45 − H (substitui 15 − H); custo de estamina uma vez por negociação, pelo estado do início; ordem: custo → humor → emoji. Cliente que sai sem atendimento não aciona nada.
- **Limite de descanso:** 40 com cliente esperando no andar do vendedor; 50 sem cliente esperando (`limiteDescansoLivre`).
- **Prioridade nas vagas:** descanso por estamina cede-se vaga de visita espontânea ainda a caminho (nunca expulsa quem já faz a atividade) e visitas espontâneas não tomam a última vaga de quem precisa descansar (`prioridadeDescanso`).
- Futuro (não implementado): TVs/caixas de som conforme registrado acima.

## Etapa 3.5 — balanceamento de estamina e humor (TESTE)
Branch `feat/balanceamento-estamina-3-5`. Desgaste 2/2,5/3,5/4,5 s; custo 4/6/10/15/20; modificador de venda +5/0/−10/−20/−30 pp; recuperação de humor 20+5×H no refeitório. Detalhes e simulações: `docs/SIMULACAO_BALANCEAMENTO_3-5.md`.

## Etapa 3.6 — desgaste 1/s e prioridade real de descanso (TESTE)
Branch `feat/estamina-prioridade-3-6`. Ver `docs/SIMULACAO_ESTAMINA_PRIORIDADE_3-6.md`.

## Etapa 3.7 — desgaste 1,5 s e referência de 12 clientes (TESTE)
Branch `feat/balanceamento-clientes-3-7` (a partir de `46d1078`). Desgaste natural 1 ponto a cada 1,5 s (acréscimos de humor ×1,5); laboratório de fluxo com referência de 12 clientes (12/16/20/25), sem limite definitivo por vendedores; ondas e pausas inalteradas (sem pausa artificial). Detalhes: `docs/SIMULACAO_CLIENTES_ESTAMINA_3-7.md`.

## Etapa 3.8 — estamina máxima pelo atributo Humor da carta (TESTE)

- Capacidade individual (`dados/estamina-teste.js` → `maximoPorHumor`): Humor da carta 1–3 → 80; 4–7 → 90; 8–10 → 100. Deriva só do atributo da carta (nem humor momentâneo nem buffs). Calculada em `estamina.js` (`maximoDe`/`garantir`); `estaminaMax` é recalculado a cada uso, então não há campo novo a persistir e nunca há estamina acima da capacidade.
- Início do expediente e refeitório (`restaurar`) levam à capacidade individual (Humor 2 → 80/80, 6 → 90/90, 9 → 100/100). Recuperação parcial de humor (20+5×H), prioridades de descanso e demais regras de 3.6/3.7 inalteradas (limites 40/20/0 em pontos absolutos).
- Interface (Modo Funcionários): removido o texto numérico; só a barra, em % da capacidade individual (80/80 → 100%, 40/80 → 50%, 45/90 → 50%, 50/100 → 50%), com role=progressbar, aria-valuenow (%) e aria-valuetext. Emoji e Humor da carta mantidos.
- Fechamento (verificação, sem alteração): o código usa `duração = 20 − Fechamento efetivo`, que é a fórmula de teste vigente da D-492 (GDD), a qual substitui expressamente o +2% de velocidade por ponto da D-270 enquanto incompatível. Sem divergência de código; a decisão definitiva entre D-270 e D-492 fica para etapa futura. Sistema de negociação não alterado.
- Humor aleatório das cartas existentes não foi alterado. GDD intocado.

### Etapa 3.8 — parte 2: clientes acompanhados (TESTE)

- Dados em `dados/grupos-clientes-teste.js` (configuráveis, não registrados no GDD): composições A sozinho 70% · B +1 acompanhante 18% · C +2 acompanhantes 8% · D +1 acompanhante e 1 criança 4%; influência 50% positiva / 50% negativa, ±15 pp; teto de 16 personagens simultâneos; espaçamento 0,85 tile; separação mínima 0,6 tile.
- Geração (`clientes-loja.js`): a composição e a influência são sorteadas na geração do comprador, com RNG próprio (`rngGrupo`), sem consumir o RNG do fluxo. Sem `grupos` na configuração o comportamento é o anterior. Nunca nasce grupo parcial: sem espaço no teto de personagens, o comprador entra sozinho (composição A).
- Movimento: acompanhantes NÃO são ocupantes/clientes (não entram na fila, no orçamento diário, em negociação ou pagamento). Seguem a trilha do comprador (mesmo percurso, inclusive escadas), sem A* próprio e sem teletransporte (velocidade máxima 3 tiles/s). Entram juntos pela porta, param atrás do comprador, vão ao caixa e saem com ele. Quando o comprador é removido na saída, o grupo termina o percurso e some junto (sem órfãos). Se o comprador cruza o próprio percurso, o acompanhante abre espaço de lado (separação mínima).
- Venda: `modGrupo` (+15/−15) entra uma única vez na chance da 1ª tentativa, somado ao humor momentâneo; não multiplica pelo número de acompanhantes; a segunda chance parte da chance já modificada −20 (não soma de novo); limites 5–100 mantidos. O campo `modGrupo` só existe no resultado interno e não é exibido.
- Balões (`clientes-3d.js`): a quantidade, a duração (20 − Fechamento) e a estrutura da segunda chance não mudaram. Em cada fala do lado do cliente o balão vai para o integrante com menos falas (sorteio no empate), apenas entre os presentes, no mesmo andar e a até 3 tiles; senão fala o comprador. Nada revela o modificador sorteado.
- Visual: acompanhantes são bonecos simples de cor própria; a criança tem escala 0,68.
- Limitações conhecidas: acompanhantes não são considerados nas reservas de tile dos vendedores (podem sobrepor visualmente um vendedor/posição de atendimento por instantes); o grupo parado fica na trilha atrás do comprador, podendo ocupar corredor enquanto ele negocia; sem save de clientes (grupos não persistem, como os compradores).
- Testes: `testes/grupos-clientes-3-8.test.mjs`, `testes/grupos-3-8.py/.js` (7 resoluções), `testes/simulacao-grupos-3-8.mjs` (200 mil amostras: composição 69,9/18,1/8,0/3,9; influência 50,1/49,9; venda com Negociação 3: 80,3% sozinho, 94,5% grupo +15, 65,8% grupo −15).

### Etapa 3.8 — revisão do briefing completo (formação, atendimento, caixa, custo de grupo)

- Formação (`clientes-loja.js`): em circulação os integrantes andam LADO A LADO, perpendiculares ao rumo do comprador (dupla adulto–adulto; trio acompanhante–comprador–acompanhante; com criança: comprador–criança–adulto, criança sempre entre os adultos). O lado é escolhido pelo menor deslocamento dos acompanhantes. Sem espaço (corredor de 1 tile, objeto, escada, área proibida, fila do caixa) o grupo vira fila indiana pela trilha do comprador e retoma o lado a lado quando há espaço. Acompanhantes nunca atravessam objeto (passo inválido volta ao percurso; a separação mínima de 0,6 tile também respeita objetos). Sem teletransporte (≤3 tiles/s).
- Atendimento: o grupo para ao lado do comprador, perpendicular à linha comprador→vendedor (sem espaço: pontos livres fixos ao redor, longe do vendedor); TODOS os acompanhantes olham para o vendedor e ficam parados durante a negociação e a segunda chance; o vendedor continua olhando para o comprador. A circulação retoma ao fim.
- Caixa: um único comprador na posição lógica da fila; acompanhantes em fila indiana atrás dele (comprador ← criança ← adulto; comprador ← acomp. 1 ← acomp. 2). Não pagam, não geram posição, não acionam caixas. Ao sair voltam ao lado a lado quando há espaço.
- Custo de grupo (`estamina.js`, `acrescimoGrupoPct: 15`): negociação RESOLVIDA com acompanhantes custa teto(custo×1,15) de estamina (4→5, 6→7, 10→12, 15→18, 20→23) e teto(perda de humor×1,15) (Humor 5: venda 10→12, fracasso 40→46). Aritmética inteira (sem erro de ponto flutuante), uma vez por atendimento resolvido, independente de 1 ou 2 acompanhantes ou criança; sem cobrança por balão; cliente sozinho inalterado.
- Medição no jogo (4 cenários, 7 resoluções): acompanhantes voltados ao vendedor em 100% das amostras, 0 movimento durante o atendimento, criança entre os adultos em ~90% das amostras medidas, trio lado a lado em ~21–31% dos quadros de marcha (restante em fila indiana por corredores estreitos/móveis no cenário de teste), pagamentos ≤ vendas, 0 acompanhantes órfãos.
- Limitações: formação de 3 pessoas exige ~2 tiles de largura (nas lojas densas fica em fila com frequência); acompanhantes não entram nas reservas de tile dos vendedores; grupos não persistem.
