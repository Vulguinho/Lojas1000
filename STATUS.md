# STATUS.md — Estado atual do projeto (dinâmico)

Atualizado na preparação do handoff (12/12/2026). Ao alterar algo, atualize este arquivo.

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
