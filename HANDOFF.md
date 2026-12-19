# HANDOFF.md — Transferência de contexto técnico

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

## 18/12/2026 — Rodada de correções (continuar daqui)
Branch `feat/kit17-pisos-condensadora`; ler STATUS.md (mesma data). GDD D-683..D-691. Pontos de código: `3d.html` (`autoAbrirTurno`, `limiteSuperiorPorZoom`, passos de tutorial `setores-*`, `forcarSaidas`), `js3d/hud-status.js` (relógio analógico), `js3d/cenario-fluxo-teste.js` (`garantirLojaVazia`, `tempoAtual`), `js3d/comercio.js` (`reporMostruario`), `js3d/setores-ui.js` (`ultimoHtml`), `js3d/reposicao-fisica.js`. Testes: `testes/correcoes-18-12.py`; Playwright precisa de `touch favicon.ico` (não commitar). Em testes antigos o turno só abre sozinho com `?autoabrir`.

## 18/12/2026 — Kit 17 (continuar daqui)
Branch `feat/kit17-pisos-condensadora` (a partir de `feat/integracao-kits-3d`). Ver STATUS.md. Arquivos: `js3d/pisos-kit17.js`, ganchos em `cena-loja-3d.js` (retangulosPiso/caixasPisoAntigas/ambientesVizinhos/paredesTerreo, `userData.parede`), `setores-3d.js` (`semPlataforma`, `aoSincronizar`, `recriar`) e wiring em `3d.html` (`__pisosKit17Ref`). Quantidades/posições das condensadoras são exemplo: ajustar em `posicoesNoSegmento`.

## 18/12/2026 — Rodada 3.14 (continuar daqui)

Ler o STATUS.md (mesma data). Branch `feat/integracao-kits-3d`; GDD D-671–D-682 na branch `gdd/d-646-horizontal` (worktree; não editar `GDD_v1.0.md`). Sem merge na main.
- **Pontos de código:** `js3d/reposicao-fisica.js` (viagem ao estoque; `aoRepor`, `fatorSetorista`), `js3d/setores*.js` + `dados/setores.js`, `js3d/fluxo-dinamico.js` + `dados/fluxo-dinamico-teste.js`, `js3d/efeitos-3d.js`, `js3d/cenario-fluxo-teste.js` (`monitor`, `pesos`, `plano`), `js3d/clientes-loja.js` (`definirLimites`), `js3d/zoom-magnetico.js` (`livre`).
- **Ganchos de teste:** `__setoresRef`, `__efeitosRef`, `__clientesRef`, `__sincronizarEquipe`, `__fluxoEntradasTeste` (força reputação/móveis/equipe no planejamento), `__ultimoPlanoFluxo`, `__definirZoom(z, pav)`, `__selecionarPavimento`.
- **Testes em Playwright:** precisam de `touch favicon.ico` na raiz (não commitar). Rodar um navegador por vez (2 núcleos); lote com `/tmp/regb.sh` em background.
- **Parâmetros indefinidos:** `PARAMETROS_SETORISTA` e `PARAMETROS_ORGANIZACAO` ficam `null`; ao definir valores no GDD, preencher só nesses arquivos (o brilho de setor passa a aparecer sozinho).
- **Pendências:** ver STATUS.md (celular, bônus numéricos, negociação do setorista, modelos provisórios dos portáteis).

## 18/12/2026 — Rodada 3.13 (continuar daqui)

Ler o STATUS.md (mesma data) para o que mudou. Para continuar numa nova conversa: clonar `Vulguinho/Lojas1000`, `git checkout feat/integracao-kits-3d`; GDD novo (D-663–D-670) na branch `gdd/d-646-horizontal`. Não mesclar na main sem validação do responsável.
- Pontos de código: `js3d/cenario-fluxo-teste.js` (turno 270 s, `faseTurno`, `alternarVelocidade`, `aoAbrirLoja`), `js3d/expediente.js` (`alternarPausa`, `alternarVelocidade`, `autoEncerrar`, `autoAtivo`), `js3d/hud-status.js` (`hs-tempoctl`), `js3d/gestos2.js` (giro/pinça), `js3d/zoom-magnetico.js` (`iniciaNoTerreo`, `definirZoom(z, pav)`), `3d.html` (`SECOES_NA_GESTAO`, rótulos da HUD, ícones da barra, hooks do tutorial, `DESCE_INI_3D`/`ENQUADRA_FIM_3D`).
- Em testes que precisam do estado `pronto_finalizar`, fazer `__expedienteRef.autoAtivo=false` (senão o dia fecha sozinho).
- Pendências: validar no celular (giro por dois dedos, limite 2,0× do superior, tamanho dos botões ⏸/»); `testes/ondas-2-8.py` falhando; contadores/corações da referência AR-024 não implementados; decisões antigas em aberto (ver STATUS).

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

## Comece aqui

Lojas 1000 é um tycoon brasileiro de loja de departamentos para celular. O jogador constrói setores e administra a equipe. Clientes escolhem produtos, negociam, pagam ou saem fisicamente. Priorizar a integridade da simulação e a usabilidade antes do acabamento.

1. Leia `AGENTS.md`, o topo de `STATUS.md`, este guia e o mapa de sistemas em `ESTADO_ATUAL.md`. Verifique `git status -sb` e preserve alterações locais. Se o clone estiver na main, obtenha a branch funcional antes de desenvolver.
2. Para atualizar referências em clones com fetch limitado, use `git fetch origin 'refs/heads/*:refs/remotes/origin/*'`. Leia o GDD com `git show origin/main:gdd/GDD_v1.1.md`. Para reproduzir a referência desta transferência, substitua `origin/main` por `7834f81`.
3. Leia os [planos em docs](https://github.com/Vulguinho/Lojas1000/tree/7834f81090ee126e505e045f8f46b8193c1f3aa8/docs). Abordagens e patrulha já têm código. A proposta de ritmo, economia e rotinas e as referências futuras de interface são planejamento. D-516/517 prevalecem sobre sugestões antigas de cinco minutos e 2x.
4. Na raiz, execute `python3 -m http.server 8781 --bind 127.0.0.1` e abra [a Amostra 2 3D](http://127.0.0.1:8781/amostra2/3d.html). Three.js é local. Não usar uma prévia HTML antiga como fonte. Os scripts Python de teste iniciam servidor próprio. Ambiente conferido com Node 24, Python 3.12, Playwright 1.62 e Chromium no PATH.

### Recuperação

Backup [backup/etapa-2-8-0726d2a](https://github.com/Vulguinho/Lojas1000/tree/backup/etapa-2-8-0726d2a) preserva código, testes e documentos desta transferência. Para recuperar sem sobrescrever a árvore de trabalho, após o fetch execute:

```sh
git worktree add -b recuperacao/etapa-2-8 ../Lojas1000-recuperado origin/backup/etapa-2-8-0726d2a
cd ../Lojas1000-recuperado
git diff --exit-code 0726d2a -- amostra2 testes gdd
node --test --test-isolation=none testes/*.test.mjs
```

### GitHub e dependências na conferência

Dos 31 PRs, 12 integrados (#1–4, #13, #15, #16, #24, #26, #28, #30 e #31) e 19 abertos. Nesta cadeia cada PR tem como base a branch do item à esquerda.

- `main` → #10 Modo Funcionários → #11 pós-negociação → #12 caixas → #14 operadoras fixas → #17 ativação e bônus → #18 gestão → #19 melhorias → #20 balões → #21 usabilidade → #22 câmera e economia → #23 troca por toque e recrutamento → #25 abordagens → #27 A/B/C → #29 patrulha e exposições → branch 2.8 (sem PR próprio).
- Também abertos sobre `main`, #5 colisões, #6 negociação, #7 segunda chance e #9 alternativa do Modo Funcionários. #8 balões e zoom tem como base #7. Esses cinco históricos não são ancestrais diretos de #29. O commit `286dd1b` de #10 integra funcionalidades anteriores. Comparar alterações antes de qualquer decisão sobre esses PRs para evitar duplicação.
- As novidades de `main` desde a base comum concentram-se no GDD e em quatro planos. Nenhuma integração, exclusão ou reescrita faz parte da transferência.

### Sequência proposta, sujeita a autorização

1. Validar a marcha, a paciência e as ondas no celular. Registrar a avaliação antes de ajustar valores.
2. Integrar turno e calendário quando reputação, progressão, eventos, lotação e políticas de fechamento estiverem prontos.
3. Prototipar as primeiras rotinas espontâneas de funcionários.
4. Explorar personalidades com humor e estamina.
5. Balancear a economia e ligar valores comerciais aprovados aos produtos.

Trabalhar em etapas pequenas, manter as funcionalidades aprovadas, oferecer prévia móvel, executar testes e regressão nas sete telas e atualizar os três documentos. Consultar o responsável antes de rever decisões. Não inventar valores econômicos, iniciar a lista automaticamente nem fazer merge na main sem autorização expressa.

---

## Balanceamento de TESTE · caminhada, paciência e D-443 (15/12/2026 UTC)

Em **Campanhas**, a caminhada inicial agora é ×1,45475 sobre a base. Mantidas as comparações ×1, ×1,15 e ×1,3225. Cliente a 2,182125 tiles/s e vendedor a 2,9095 tiles/s no piso. O bônus de chamado permanece separado (×1,15 uma vez). Escada, relógio, dupla e tempos comerciais preservados. A paciência inicial do único tipo ativo usa a base de TESTE do código, 60 × 0,75 = 45 s. O limite alimenta também a fração, a prioridade e os 50% da especialidade. Congelamento D-484 e última tentativa de 10 s intactos. D-280 prevê 1,5× no caixa, mas o cronômetro de desistência no caixa ainda não existe. Não foram criados tempos por tipo.

**Fluxo por expediente → Total de clientes → Variável · D-443** permite simular corações completos, produtos diferentes, tipos comuns e premium distintos, estágio e evento. As contagens são explícitas. Mesma semente e mesmos dados reproduzem o sorteio. Novo turno incrementa a semente do painel, sem alterar o calendário. Fórmula D-443 com D-408, conversão de 1 em 2 a partir de três corações e teto apenas no bônus. Arredondamento do total ao inteiro mais próximo é provisório. Os cenários fixos 20 (inicial) e 25 permanecem para comparação. Sem ligação automática à reputação, variedade real, progressão, calendário ou eventos da loja. A fila externa permanece pendente.

Sete faixas de 30 s recebem os pesos de TESTE 2/3/4/6/5/3/2. Distribuição pelos maiores restos, desempate pelo maior peso e primeira vaga garantida no início para totais positivos. Horários variam dentro das faixas. A agenda é uma previsão. A entrada física pode atrasar ou não ocorrer por lotação (8), acesso ocupado e encerramento aos 210 s. Não compensar com chegadas extras ou créditos.

Prévia privada [Lojas 1000](https://lojas1000-ondas28-avaliacao.cloudyessay16.chatgpt.site) publicada no Sites (versão `appgver_7901c583778c819184adb170d565b168`). Exige a conta do proprietário. Nenhuma alteração no GDD, commit do jogo ou merge. Aguardar validação no celular.

Validação detalhada em STATUS.md. Passaram 166 casos Node, 28 cenários de caminhada e 84 turnos em sete resoluções. Conexão interna de prévia do Sites indisponível. Abertura no Android físico ainda não verificada.

## Caminhada ×1,3225 e fluxo 20/25 — TESTE (15/12/2026 UTC)

Publicação privada confirmada `succeeded` no Sites: https://lojas1000-ondas28-avaliacao.cloudyessay16.chatgpt.site . Versão `appgver_712afa618b648191a60222e259595901`, fonte da hospedagem `d7cfecbf59f4e6e6c4986e2d79b24d9f1011ca7f` (repositório separado do GitHub do jogo). Exige login do proprietário; não se alterou audiência.

Padrões atuais: marcha `dinamico13225` (valor absoluto 1,3225) e 20 clientes; comparações ×1,00/×1,15 preservadas, com preset alternativo 25. Somente configurações e integração de UI foram ajustadas; não acelerar dt nem processos comerciais. Bônus de chamado continua separado e único; dupla e escada preservadas. Chamadas manuais extras bloqueadas durante o turno de TESTE. D-517, lotação oito e economia intactos; fila externa/D-443/calendário/reputação continuam pendentes. Não registrar esses valores no GDD como definitivos.

Validação: 160 testes lógicos, 21 comparações físicas e 56 turnos nas sete telas. 1.260 agendados = 1.052 entradas + 208 não admitidos, sem ultrapassar o total ou lotação e sem clientes removidos antes da saída física. Atendimentos, filas, pagamentos e desistências amostrados; faixas reais e limitações em STATUS.md. Fixtures de abordagens e carrossel estabilizadas sem relaxar asserções ou mudar controles. GDD, main e trabalho local preservados; nenhum commit/push no GitHub. Prévia privada requer login. Aguardar validação no celular e aprovação antes de consolidar ou avançar.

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

D-383/D-385 criam uma operadora gratuita no estado real de recrutamento ao iniciar a sessão. Usa a representação e o personagem de teste existentes, salário cadastrado de R$ 300 e Agilidade 1 marcada como TESTE, pois a Agilidade inicial ainda não está confirmada. Operadoras escaladas ocupam os postos já desenhados em x=8 a 12, y=2, atrás do balcão superior. Só vendedores recebem postos comerciais.

A fila registra a chegada física em (1,14), avança célula a célula entre as fitas e preserva reservas exclusivas. Não há limite de seis. O percurso suporta 18 posições, com espera no acesso se estiver cheio. O limite geral da sessão continua em oito clientes. Clientes chamados caminham até y=4, diante do posto da operadora. Só então começa o tempo D-446. Se uma operadora sair, o comprador mantém a reserva, aguarda substituição e não volta atravessando a fila.

O registro de unidades da compra ainda não existe. O módulo usa provisoriamente uma unidade com `teste:true`, origem `teste-2.4`, somente se não houver quantidade real. O tempo preserva os decimais e usa o tipo real do cliente e Agilidade da operadora. Pagamentos concluídos aparecem em `__rotinaCliRef.caixas.pagamentos()`. Não há preços nem receita calculada. Depois do pagamento, a saída física e a escada reutilizam a etapa 2.3.

O Modo Funcionários exibe Agilidade e atividade de caixa reais. Economia completa, impaciência na fila e inventário da compra permanecem pendentes. Alterações locais aprovadas de câmera, balões e fila central foram preservadas como pré-requisito em commit próprio.


Para outro agente continuar o desenvolvimento **sem acessar as conversas**. Leia `AGENTS.md` (regras) e `STATUS.md` (estado) antes deste arquivo.

## 1. Arquitetura em uma frase

Página estática `amostra2/3d.html` (Three.js, local) que monta a planta real de dois andares a partir de `js/mundo.js` e `dados/`, e liga: câmera e zoom, construção por grade, catálogo, funcionários (contratação, equipe, postos e rotinas) e clientes (chegada, procura de expositor, espera, saída), todos sobre o mesmo A* por andar com ligação pela escada.

## 2. Sistemas e responsabilidades

| Sistema | Arquivos | Responsabilidade |
|---|---|---|
| Dados da planta | `js/config.js`, `js/mundo.js` (clássicos), `js3d/dados-loja-3d.js` | Medidas, escada, entrada, vãos, paredes. `ALTURA_PAV = 4`. `dados.terreo.escada` (com `topoY`, `baseY`) e `dados.superior.chegada`. |
| Cena 3D | `js3d/cena-loja-3d.js` | Cria `grupoTerreo` e `grupoSuperior`, piso, paredes, pilar, degraus, laje com vão, obstáculos fixos (`objetosTerreo`). |
| Câmera e zoom | `3d.html`, `js3d/camera-3d.js`, `zoom-magnetico.js`, `gestos2.js` | Pinça e roda alternam os pavimentos. O selo indica o andar. Ver §7. |
| Visibilidade de andares | `3d.html` (`grupoTerreo.visible`, `grupoSuperior.visible`) | Térreo some com o superior em foco; superior some quando o mix passa de 0.995. Móveis, funcionários e clientes herdam pelo grupo. |
| Construção | `js3d/construcao.js`, `construcao-catalogo.js`, `loja-construida.js` | Prévia, mover, girar, confirmar, cancelar; edição de objeto já construído (toque longo de 1800 ms, `editar`, `confirmarEdicao`, `removerEditando`); registro `lojaConstruida` (`registrar/atualizar/remover/obter/lista`). Validade por grade (sobreposição e áreas proibidas). |
| Catálogo | `js3d/catalogo-ui.js`, `catalogo-produtos.js` | Janela de produtos; ao construir, gera a estrutura física. |
| Navegação (máscara) | `js3d/navegacao.js` | Máscara andável por andar (`criarGrafoNavegacao`): paredes, pilar, móveis construídos (`marcarConstruido`/`desmarcarConstruido`), vão. `livre(pav,x,y)` é o critério de andabilidade. |
| Ocupantes da loja | `js3d/funcionarios-loja.js` | `andavelEstatico`, `tileLivre`, `sincronizar`, `revalidar`, `poses`. Usado pelo movimento. Quando um ocupante está subindo/descendo, `revalidar` o ignora. |
| Movimento (A*) | `js3d/movimento-loja.js` | `planejar` (A* 4 direções, um andar), `planejarRota` (andar A ↔ B pela escada, custo mínimo), `ordenar`, `tick`, `replanejarTodos`, `parar`, passeio. Config em `dados/movimento-loja.js`. |
| Utilitários de andar | `js3d/tiles-andar.js` | `kp` (chave por andar), `reservasDe` (posição física para criação e realocação), `visualAndar` (andar e altura visuais), `ligacaoEscada`. |
| Postos de trabalho | `js3d/postos-trabalho.js` | Posto = objeto construído com categoria (`geral`/`portatil`) e `acessos` (tiles andáveis adjacentes, frente primeiro). |
| Rotinas dos funcionários | `js3d/rotinas-funcionarios.js`, `dados/rotinas-trabalho.js` | Atribui postos (compatíveis primeiro), mantém quem está no posto, bloqueio temporário de posto inalcançável ou falho. `distancia` usa `planejarRota` (escada incluída). |
| Funcionários (contratação e equipe) | `recrutamento.js`, `recrutamento-ui.js`, `equipe-ativa.js`, `contratacao.js`, `cartas-funcionarios.js`, `carta-ui.js`, `gerador-cartas.js` | Campanhas e candidatos de teste, contratação, equipe ativa. Painel de teste da página (`recrutamento-ui.js`). |
| Bonecos dos funcionários | `js3d/funcionarios-3d.js` | Um subgrupo por andar; `posar` troca de grupo no meio da subida. |
| Clientes (dados) | `dados/clientes.js` | `TIPOS_CLIENTE` (só `simples` ativo; `chance: null`), `ESTADOS_CLIENTE`, `CLIENTES` (valores TESTE). |
| Clientes (lógica) | `js3d/clientes-loja.js` | Ocupantes-clientes; `criar` (sempre na entrada, térreo); `revalidar`; `reservados` (funcionários + clientes). |
| Clientes (rotina) | `js3d/rotina-clientes.js` | Máquina de estados (ver seção 6). `indicador(c)` dá a fração de paciência. `tilesEsperando` alimenta o `tilesExtras` dos funcionários. |
| Clientes (visual) | `js3d/clientes-3d.js` | Boneco de caixas, balão "?" com anel de paciência (verde/amarelo/vermelho; vermelho piscando no fim). Na última tentativa só o "?" treme. |

## 3. Funcionamento da construção por grade

- Um móvel é uma grade `{x, y, w, h}` + rotação (0/90/180/270; `pegadaEfetiva` troca w/h). Tiles da grade são verdes (válido) ou vermelhos (inválido).
- Ao confirmar: o móvel entra em `pisos[nome].objetos` e é **anexado ao grupo do andar** (`anexar` → `add`, escala local 1 e centro da grade local). Depois chamam-se `funcLoja.revalidar()`, `reavaliarRotinas()`, `movLoja.replanejarTodos()`, `movCli.replanejarTodos()`.
- Edição (`editar`): a prévia vai para o mundo (`scene.attach`). Durante a edição, a posição original continua ocupada para a navegação. Ao confirmar, as células antigas são liberadas e as novas bloqueadas (`aoEditar`); ao cancelar, o móvel volta ao grupo original com a posição de repouso guardada.
- Remoção (`removerEditando`): remove da lista, do grupo e da cena, e libera as células (`aoRemover`).
- O raio toca o plano na altura visual `pisos[nome].y`. Converter o ponto com `worldToLocal` antes de arredondar. A grade local é a única fonte para registro, validação e obstáculos. Na prévia, `gradeMundo` aplica a escala uniforme e a translação do piso para a malha, os tiles, os botões e as medidas de inspeção. Não gravar essa projeção na grade. Ao testar toques, projetar os pontos locais por `grupo.localToWorld` antes de usar coordenadas de tela.
- Regressão dos volumes em `python3 testes/colisoes-1-3.py /tmp/lojas-capturas` com Playwright e Chromium. A pasta de imagens é opcional. O teste usa o navegador real com relógio controlado, verifica as caixas 3D em coordenadas de mundo, exclui os sprites de paciência e mede a folga em tiles. A garantia depende dos modelos atuais centralizados e menores que uma célula e da interpolação ortogonal. Repetir ao mudar modelos ou escala.

## 4. Pavimentos e escada

- Piso superior 3D de 14 × 18 com extensão do refeitório (x −8 a −1, y 0 a 7). Vendedores passam por (0,4) ↔ (−1,4). A máscara de navegação aceita x negativo e exclui o vazio abaixo da extensão.
- Construção superior em x 2–13, y 8–17. A fila visual reserva (1,13) → (1,7) → (10,7) → (10,5). Manter (10,4) livre para cruzamento diante do balcão, x=0 para circulação e (1,3) para acesso à porta do estoque. Sem atendimento de caixa.

- Na Amostra 2 3D, o corpo ocupa x 0–1, y 0–5 no térreo. O vão ocupa x 0–1, y 15–17 no superior. Ambos bloqueiam construção e caminhada comum.
- A ligação por coluna conecta (x, 6) no térreo a (x, 14) no superior. Os dois patamares permitem circulação e proíbem construção.
- **Subida/descida**: `planejarRota` monta o caminho `pé → (troca) → chegada → destino`. O passo de troca tem `pav` do outro andar. `avancar` inicia `o.transito = {para, destino, progresso}`; `avancarEscada` anda em plano (interpolado) e a altura visual sobe/desce em `escadaSegundos` (TESTE, 3 s). Ao final, `o.pavimento` muda.
- O trânsito na escada é livre nos dois sentidos. Cada subida de cliente ou vendedor reserva uma vaga no superior. Obras recalculam o limite pela área comum alcançável. O desembarque verifica obstáculos e lotação.
- Visual (`visualAndar`): o boneco troca de grupo de andar na metade da subida; a altura é linear (0 → `ALTURA_PAV`).
- Decisão de design: o corpo é obstáculo e o trânsito é por trecho cronometrado. Se a escada vier a ser andável no futuro, revisar `ligacaoEscada` e `obstaculos`.

## 5. Navegação A*

- `planejar(pav, ini, fim, ocupante)`: A* 4 direções dentro de um andar. Usa `loja.andavelEstatico` (paredes, pilar, móveis construídos, escada) e `config.bloquearAreasProibidas` (funcionários não passam pela entrada). Só vendedores entram no refeitório.
- `planejarRota(pavO, ini, pavD, fim, ocupante)`: se os andares são iguais, usa `planejar`; senão testa cada ligação e escolhe a de menor `c1 + c2 + CUSTO_ESCADA` (4).
- `ordenar(id, {x, y, pav?})`: recusa destino não andável ou subida sem vaga; se o ocupante está subindo, a rota parte da chegada e marca `transito.replanejado` (o passo da escada não é consumido).
- `avancar` verifica obstáculos físicos. Cruzar outro personagem não causa espera nem replanejamento. As rotinas reservam postos e pontos de espera por andar. A chamada `marcarAtendimento(clienteId, vendedorId)` exige um par exclusivo e adjacente. `posicoesFila` apenas projeta a ordem e o espaçamento de registros fornecidos.

## 6. Rotinas dos funcionários e clientes

### Etapa 2.3, parte 1 — destino físico (D-447)

A decisão vem de `rotina.resultado.sucesso` após o último sorteio. O vendedor é liberado e o histórico é atualizado uma vez. A inspeção dura 4 s. O cliente sem compra usa `saindo` até a entrada do térreo. Só a chegada incrementa `saidas()`. Não há limite de tempo para remoção.

O comprador passa por `indo_ao_caixa` até `aguardando_caixa`. O comprador chega à abertura (1,14) e reserva a posição livre mais próxima do balcão, começando por (10,5). O A* segue o centro dos três trechos de `dados.superior.fila`, sem cruzar as fitas. Apenas compradores entram nessa faixa reservada. Não existe ordem de atendimento nem avanço da fila nesta parte.

A* e lotação permanecem em `movimento-loja.js`. Uma ordem ativa não é reemitida. Sem rota ou vaga, a rotina aguarda o intervalo de retentativa. As compras ficam em memória no cliente, sem pagamento ou receita. Para inspecionar, compare `__rotinaCliRef.resumo()` com `__rotinaCliRef.resultados()`.

Execute `node testes/pos-negociacao.test.mjs` e `python3 testes/pos-negociacao.py`. O segundo usa Chromium e Playwright com quatro desfechos simultâneos controlados e movimento real na planta. O obstáculo de teste entra pelo registro de ocupação. A edição via interface é coberta pela regressão separada.

### Negociação 2.2 — D-464 e D-490 a D-497

- Ao entrar em `sendo_atendido`, `rotina-clientes.js` passa o perfil, os atributos da carta ativa e a comparação entre especialidade e categoria do posto para `negociacao.js`. Fora da especialidade, cada atributo utilizado vale 80% do original, arredondado para baixo. A carta fica intacta.
- Os segundos são os da simulação. Fechamento determina a duração de 10 a 20 s. Ao fim da primeira tentativa, um sorteio usa a base 70/55/40/25% (simples/comum/premium/VIP) mais 3 p.p. por ponto de Negociação até 5 e 1,5 p.p. por ponto restante. Os balões de `clientes-3d.js` acompanham o personagem que fala. A perda do vínculo ou da adjacência interrompe a conversa sem sortear.
- Se a primeira venda falhar, um sorteio separado usa `(2 × Objeções + Humor) / 100` com atributos efetivos. Se aceito, `avancarNegociacao` reinicia o tempo, preserva o próximo interlocutor e não devolve resultado até o fim da segunda tentativa. A chance passa a `max(5, chance original − 20)` em pontos percentuais. A duração por tentativa continua em 20 − Fechamento segundos.
- `rotina.chanceSegunda` guarda a probabilidade da segunda venda no próprio cliente. Se a dupla for desfeita por obra ou mudança de equipe, uma nova aproximação reinicia a conversa com essa probabilidade e sem nova oportunidade. A primeira sequência tem cinco falas com pausas ajustadas à duração. Uma eventual retomada acrescenta duas falas. A reação final do cliente completa seis ou oito balões. Teste com `node testes/baloes-zoom.test.mjs`.
- `__rotinaCliRef.resultados()` devolve cópias dos últimos 50 desfechos da sessão, com IDs, piso, perfil, atributos efetivos, duração por tentativa, chance percentual da tentativa decisiva, número de tentativas, sucesso e emoji. A reserva é liberada no desfecho definitivo.
- Execute `node testes/negociacao-2-1.test.mjs` e `node testes/negociacao-2-2.test.mjs`. Para inspeção visual, construa um sofá, ative um vendedor geral, chame um cliente e aguarde a aproximação e a conversa. Confira o último balão com `__rotinaCliRef.resultados().at(-1)`.

### Aproximação 1.2 — D-484

- A página passa o movimento dos vendedores para a rotina de clientes. `js3d/aproximacao.js` lê o vínculo da 1.1 após a seleção e após o movimento para reconhecer a chegada no próprio quadro. O campo `atendimento` no vendedor guarda apenas a fase. O posto fica suspenso e o passeio desativado. A saída do cliente libera a rotina normal.
- O cliente conclui o passo de circulação já encomendado e aguarda sem solicitar novo passeio durante a reserva. O A* existente compara as quatro células vizinhas. Uma ordem dada no meio do passo preserva esse passo no início do caminho para que a próxima célula não seja pulada.
- Distância de Manhattan entre células ocupadas, infinita durante a escada ou em pisos distintos. A paciência congela até duas células inclusive enquanto há aproximação válida. Na mesma célula, o vendedor procura um vizinho. Exatamente a uma célula, parados, o par entra em atendimento.
- Obras revalidam posições e rotas. O movimento tenta novo trajeto, depois a aproximação examina as demais faces. Sem alternativa, desfaz o vínculo, descongela a paciência e a seleção existente pode chamar outro. Pares cuja ordem de aproximação falhou ficam excluídos até revalidação ou nova espera. O relógio de desistência continua valendo.
- Testes em Node 24 na raiz com `node testes/atendimento-1-1.test.mjs` e `node testes/atendimento-1-2.test.mjs`.

### Reserva automática 1.1 — D-481 a D-485

Ao final de cada ciclo de clientes, `rotina-clientes.js` consulta a equipe ativa de `funcLoja.ocupantesRef` ligada em `3d.html`. Só vendedores participam. O vínculo exclusivo fica em `c.rotina.vendedorId`. O conjunto de livres é temporário e exclui os vínculos existentes, inclusive no gancho de atendimento. A reserva não emite ordem, não toma o posto de outro funcionário e não pausa a paciência.

- Compare a especialidade da carta com a categoria do posto em `dados/rotinas-trabalho.js`. Acima de 50% só especialistas são elegíveis. Em 50% ou menos mantemos preferência pelo especialista alcançável, depois pelo vendedor mais próximo.
- Entre clientes com candidato alcançável, forme uma faixa da menor paciência até mais 10 pontos percentuais inclusive. Dentro dela vence quem espera há mais tempo, depois a menor distância ao melhor candidato. Em empate total vale a ordem atual de clientes e equipe. Retire o par e recalcule a faixa. A espera acumula apenas em `aguardando_atendimento`, inclusive ao circular.
- A distância reutiliza `rotinas.distancia` com A* e escada até a célula atual do cliente. Obras e trocas de equipe revalidam os vínculos. Perda do ponto, rota impossível na revalidação, saída do vendedor e desistência liberam o par. Um especialista recém-disponível não toma uma reserva válida.
- A consulta `__rotinaCliRef.resumo()` expõe o ID. A 1.2 utiliza o mesmo par para iniciar o atendimento.
- Teste reproduzível na raiz com Node 24 e `node testes/atendimento-1-1.test.mjs`. Os scripts históricos de navegador continuam externos.

**Funcionários** (`rotinas-funcionarios.js`): `asg` (contratadoId → `{postoId, tile, pav, tentativas}`). `reavaliar()` valida atribuições, distribui (compatíveis → troca de especialidade → qualquer alcançável). `tick` reenvia ordem a quem parou longe do posto (até `maxTentativasPorPosto`, depois bloqueia o posto por `bloqueioPostoSeg`). `o.fixo` impede o passeio de quem tem posto.

**Clientes** (`rotina-clientes.js`), estados:
- `chegando` → `procurando` (escolhe expositor de **qualquer andar**, sorteado, e um tile livre na região, até `raioCirculacao` dos acessos; fora da zona da entrada, fora do tile do vendedor e de outros pontos de espera).
- `indo_ao_setor` → `aguardando_atendimento` ao chegar no ponto (balão "?" + anel).
- `aguardando_atendimento`: circula devagar (`fatorVelocidadeCirculacao`, pausas `circulacaoIntervaloSeg`) na região do produto; a paciência cai (`pacienciaSeg`).
- Paciência zerada → `ultima_tentativa` (tenta outro expositor sem reiniciar a paciência; período `ultimaTentativaSeg`).
- Acabou o período → `saindo` (vai à entrada, desce a escada se estiver em cima; só é removido ao alcançar a entrada).
- `sendo_atendido` é acionado por `marcarAtendimento` e evolui para `resultado` na Etapa 2.1.
- Sem expositor nenhum → sai. Sem lugar agora → `afastarDaEntrada` (não fica parado na entrada).

## 7. Câmera e Modo Funcionários — PR #10

- `3d.html` usa o módulo `zoom-magnetico.js`. Valores de teste da câmera normal de 1× a 1,85× no superior, transição até 2,10× e térreo até 2,60×. Ao afastar a partir do térreo, a troca começa em 1,25× e termina em 1,00×. `fundo-terreo.js` renderiza o térreo desfocado a um quarto da resolução por eixo, separado do piso interativo. Para automatizar, use `__definirZoom(1)` ou `__definirZoom(2.35)` e espere o mix suavizado estabilizar. A altura do alvo coincide com o piso que está visível.
- `js3d/modo-funcionarios.js` identifica o toque com o raycast de `funcionarios-3d.js`. Arraste, segundo dedo e toque longo cancelam a seleção. A ficha reutiliza a carta do contratado ativo e os resultados disponíveis entre as 50 últimas negociações. O acompanhamento usa o grupo visual real na escada e centraliza a dupla na área livre do painel. Zoom travado em 2,3125× no superior ou 2,5625× no térreo. O X restaura a pose normal. Sem mudanças de atributo ou de escala de trabalho.
- Execute `python3 testes/modo-funcionarios.py` com Chromium e Playwright. Um diretório opcional recebe as capturas. A suíte verifica a seleção, o foco, a atividade, a segunda tentativa com sorteios controlados e os gestos antes e depois do X. O cargo operacional é testado com uma instância isolada. Execute também `python3 testes/colisoes-1-3.py` e `for t in testes/*.test.mjs; do node "$t"; done`.

## 8. Procedimentos de execução e validação

- Iniciar servidor (raiz do repo): `python3 -m http.server 8781 --bind 127.0.0.1`; abrir `/amostra2/3d.html`.
- Testes lógicos Node: módulos ES importados direto de `js3d/` e `dados/` (`movimento-loja`, `rotinas-funcionarios`, `postos-trabalho`, `clientes-loja`, `rotina-clientes`, `tiles-andar`). **Os scripts de teste usados estão fora do repositório** (ver `STATUS.md`, "Limitações").
- Testes de navegador: Playwright (Python) com dispositivo móvel e toques. Padrões de teste: `construir` (catálogo → confirmar), `sel` (toque longo), `mover_para` (prévia → `__ndcDeMundo`), `CHK` (consistência de funcionários).
- Sete tamanhos de tela: 412×860, 360×740, 844×390, 740×360, 768×1024, 1024×768, 820×1180.

## 9. Ganchos de teste (`window`)

`__amostra2_3d` = `{scene, cam, dados, renderer, cenaLoja, funcLoja, func3d, movLoja, lojaConstruida}`; `__construcaoRef` (`gradeAtual`, `valido`, `rotacaoGraus`, `editando`, `pisoAtivoNome`, `mover`, `girar`, `confirmar`, `cancelar`, `removerEditando`); `__grafoRef` (`livre`, `marcarConstruido`); `__pisosRef`; `__postosRef` (`lista`, `obter`, `sincronizar`); `__rotinasRef` (`resumo`, `tileDoPosto`, `reavaliar`); `__clientesRef` (`ocupantesRef`, `naEntrada`, `criar`, `remover`, `revalidar`); `__rotinaCliRef` (`resumo`, `chamar`, `indicador`, `automatico`, `definirAutomatico`, `saidas`); `__movCliRef`; `__clientes3dRef` (`info`, `balaoVisivel`); `__ndcDeMundo(x,y,z)`; `__definirZoom(z)`; `__camEstado`; `__panCamera`; `__zoomMag`; `__pinca`; `__inspecao`; `__CATALOGO_LOJA`.

## 10. Portabilidade (executar sem o Claude)

- Dependências: somente `js3d/vendor/three.module.min.js` (local) e os arquivos do repositório. Não há URL externa no código da página nem nos módulos.
- O Artifact não repassa query string: `?debug` (paleta experimental) só funciona com servidor próprio.
- Em celular na mesma rede: `python3 -m http.server 8781 --bind 0.0.0.0` e abrir `http://<IP-da-máquina>:8781/amostra2/3d.html`. Testar toque, pinça e rotação.
- `<meta name="claude:search">` em `3d.html` é inofensivo fora do Claude.

## 11. Decisões técnicas não registradas no GDD (provisórias)

- Todos os números de teste estão em `dados/clientes.js`, `dados/movimento-loja.js` e `dados/rotinas-trabalho.js`, marcados `TESTE`: paciência 60 s, última tentativa 10 s, chegada automática desligada por padrão (intervalo 8 s), velocidade 1.5 tiles/s, duração da escada 3 s, raio de circulação 2, pausas 3–6 s, bloqueio de posto 15 s, saída máxima 30 s.
- Clientes: só o tipo `simples` é gerado; `comum`, `premium`, `vip` existem como dado, inativos, com `chance: null`.
- Penalidade de funcionário fora da especialidade: 0.2 como dado (D-237/D-247), sem efeito em jogo.
- Escada: planta mantida; ligação por coluna pé ↔ chegada; corpo da escada é obstáculo (não andável).
- Balão "?" e anel: representação provisória, não é a interface final.

## Etapa 3.2 — Estamina (15/12/2026)
Ver seção "Etapa 3.2" em STATUS.md. Código: js3d/estamina.js, js3d/rotinas-refeitorio.js (tentarDescanso), dados/estamina-teste.js. Valores de TESTE; aguardando validação no celular.

## Etapa 3.3 — Estamina × Humor × Raridade (15/12/2026)
Ver "Etapa 3.3" em STATUS.md e docs/SIMULACAO_ESTAMINA_HUMOR_3-3.md. Código: js3d/estamina.js, dados/estamina-teste.js, rotinas-refeitorio.js. Valores de TESTE; aguardando validação no celular.

## Etapa 3.4 — Humor aleatório (opt-in), fracasso, limite 50 e prioridade de vagas (16/12/2026)
Ver "Etapa 3.4" em STATUS.md e docs/SIMULACAO_HUMOR_ESTAMINA_3-4.md. Valores de TESTE; Humor aleatório desligado por padrão por conflito com D-282/D-472/D-251.

## Etapa 3.5
Ver `STATUS.md` e `docs/SIMULACAO_BALANCEAMENTO_3-5.md`. Alternativas contra humor baixo (`pisoPosDescanso`, `regeneracaoHumorSeg`, `limiteHumorDescanso`) existem desligadas em `dados/estamina-teste.js`.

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
