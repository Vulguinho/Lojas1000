# AGENTS.md — Instruções permanentes para agentes (Claude ou Codex)

Documento de referência para qualquer agente que desenvolva o **Lojas 1000**. Leia sempre na ordem:
**AGENTS.md → STATUS.md → HANDOFF.md → (seções relevantes do GDD)**.

## 1. Identidade e objetivo

- **Lojas 1000**: jogo de gestão (tycoon) de uma loja de departamentos brasileira, para celular e navegador.
- **Amostra jogável 2 (3D)** em `amostra2/3d.html` (Three.js): planta real de dois pavimentos, câmera orbital, construção por grade, funcionários, clientes e escada.
- Prioridade: **mecânicas e estabilidade antes de polimento gráfico**. Os bonecos e a arte são provisórios.

## 2. Estrutura do repositório

| Caminho | Conteúdo |
|---|---|
| `gdd/GDD_v1.1.md` | **GDD oficial atual.** Fonte de verdade = seção 17 (Registro de Decisões). |
| `gdd/GDD_v1.0.md` | Versão anterior, histórico. **Não editar.** |
| `amostra/` | Amostra jogável 1. **Não alterar.** |
| `amostra2/index.html`, `amostra2/js/`, `amostra2/css/estilo.css` | Amostra 2 em SVG (original). **Não alterar** (`js/config.js` é compartilhado com ela). |
| `amostra2/3d.html` | **Amostra 2 3D.** Página principal de desenvolvimento. |
| `amostra2/js3d/` | Módulos ES da versão 3D (lógica e visual). `vendor/three.module.min.js` é a biblioteca, local. |
| `amostra2/dados/` | Dados e configurações (valores de teste marcados como TESTE). |
| `amostra2/css/*3d.css`, `hud3d.css` | Estilos da versão 3D. |
| `amostra2/NOTAS.md`, `amostra2/DIVERGENCIAS.md` | Notas por etapa e divergências com o GDD (já existem: não duplicar). |
| `planos/` | Plano da Amostra 2 e estudos visuais. `planos/estudo-camera-3d/*` **não alterar**. |
| `docs/` | Especificação da Amostra 2 e relatório de estado de 08/12. |
| `memoria/` | Notas de trabalho copiadas do projeto no Claude (podem citar caminhos do Claude; ver CLAUDE.md). |

## 3. Arquivos autorizados e protegidos

**Autorizados para edição** (dentro de uma etapa aprovada): `amostra2/3d.html`, `amostra2/js3d/*`, `amostra2/dados/*`, `amostra2/css/*3d.css` e `amostra2/css/hud3d.css`, além dos documentos de handoff (`AGENTS.md`, `CLAUDE.md`, `STATUS.md`, `HANDOFF.md`).

**Protegidos (não alterar sem pedido explícito):**
- `gdd/GDD_v1.0.md` e `gdd/GDD_v1.1.md` (o GDD só muda pelo registro de decisões aprovadas).
- `amostra/` (Amostra 1) e os protótipos originais (`planos/estudo-camera-3d/*`, `amostra2/index.html`, `amostra2/js/*`, `amostra2/css/estilo.css`).
- `amostra2/js/config.js` e `amostra2/js/mundo.js`: compartilhados com a versão SVG; constantes exclusivas do 3D ficam em `3d.html` ou `dados/`.
- A **planta aprovada** (escada, paredes, entrada, vãos): a escada usa a geometria existente e não é redesenhada.

## 4. Regras de implementação

1. **Uma etapa por vez.** Antes de programar, apresente o que será feito, os arquivos a criar/alterar e como; **aguarde autorização**.
2. **Nada de decisão de design inventada.** Valores de jogo só vêm do GDD aprovado. Se não estiver definido, use `null` ou "A definir". Números de teste ficam marcados como `TESTE` (ex.: `pacienciaSeg: 60 // TESTE`). Nunca invente probabilidades, preços ou regras.
3. **Não implementar** atendimento, vendas, negociação, caixa, economia ou reputação sem etapa aprovada.
4. **Não refatorar** o que não é necessário para a etapa. Reutilize o A* (`movimento-loja.js`), os postos (`postos-trabalho.js`), as rotinas (`rotinas-funcionarios.js`) e o sistema de clientes.
5. **Ocultar não é remover.** Ocultação e transformação de andares são só visuais: não apagar registros, não liberar tiles da grade, não interromper tarefas.
6. Preservar o que já foi aprovado (ver `STATUS.md`, seção "Aprovado").

## 5. Padrões técnicos existentes

- Página standalone; módulos ES em `js3d/`; dados em `dados/`; scripts clássicos `js/config.js`, `js/mundo.js`, `js/hud.js` (não alterar).
- **Grade de tiles** por pavimento (`terreo`, `superior`). Chave de ocupação por andar: `kp(pav, x, y)` (`js3d/tiles-andar.js`).
- **Circulação híbrida** nos pisos e na escada. Cruzamentos são livres. Postos, pontos de espera e vínculos de atendimento têm reservas lógicas. A lotação do superior conta pessoas.
- **Escada**: pé no térreo `(x, escada.baseY)` ↔ chegada no superior `(x, chegada.y)`, coluna a coluna (`ligacaoEscada`). Subida/descida = trecho de duração fixa `escadaSegundos` (TESTE).
- **Grupos por andar** (`grupoTerreo`, `grupoSuperior`): móveis construídos, funcionários e clientes ficam dentro do grupo do seu andar e herdam a câmera e a ocultação.
- **Ganchos de teste** expostos em `window`: ver `HANDOFF.md`, seção 9.

## 6. Procedimentos de teste e regressão

- **Servidor local** (a partir da raiz do repositório): `python3 -m http.server 8781 --bind 127.0.0.1`. Abrir `http://127.0.0.1:8781/amostra2/3d.html`. Para celular na mesma rede, use `--bind 0.0.0.0` e o IP da máquina. Pare o servidor ao final (`pkill -f "http.server 8781"`), apenas se você o iniciou.
- **Sete tamanhos de tela HORIZONTAIS** (obrigatórios na regressão; o jogo é só horizontal — D-646): 844×390, 640×360, 932×430, 740×360, 1280×800, 1024×768, 1180×820. Na vertical o jogo mostra a tela "gire o aparelho".
- Testes automatizados de navegador: Playwright (Python), com toques (`has_touch`, `is_mobile`).
- Testes lógicos: Node (ES modules) sobre os módulos de `js3d/`.
- **Regra:** conte falhas reais. Se um teste não pôde ser executado, diga explicitamente. Não registre resultados que não foram obtidos.
- Após cada etapa: rodar os testes da etapa + regressão (construção, edição, câmera, rotinas dos funcionários, paciência dos clientes).

## 7. Preservação de funcionalidades aprovadas

- Não alterar comportamento aprovado sem autorização. O estado aprovado está em `STATUS.md`.
- Não sobrescrever alterações não sincronizadas de outro agente. Antes de editar, rode `git status` e `git diff --stat`.

## 8. Commit e push

- **Nunca** fazer commit nem push sem autorização explícita da etapa, indicando os arquivos.
- Antes de propor o commit: `git status --short`, `git diff --stat`, `git diff --check`, testes da etapa e regressão.
- Use mensagens no padrão do histórico (`feat:`, `fix:`, `docs:`) e o rodapé de atribuição da sessão.
- Não commite arquivos com segredos.

## 9. Prioridades, economia de tokens e leitura seletiva

- Prioridade: **mecânicas, estabilidade, portabilidade**. Polimento visual só depois.
- Leia `STATUS.md` e `HANDOFF.md` primeiro. Consulte o GDD apenas na seção relevante (use busca por título/ID "D-xxx").
- Não reanalise o projeto inteiro. Não repita análises já registradas.
- Respostas curtas e objetivas, em português, com o resultado e eventuais problemas.

## 10. Portabilidade do Artifact

- O **repositório é a fonte oficial**. O Artifact do Claude é uma cópia publicada de `amostra2/3d.html` e dos módulos (identificador e URL em `CLAUDE.md`).
- A versão 3D roda em qualquer servidor estático, sem dependência do Claude (ver `HANDOFF.md`, seção 10).

## 11. Diretrizes permanentes de desenvolvimento e economia de tokens

**Objetivo:** Acelerar o desenvolvimento e reduzir o consumo desnecessário de tokens, sem comprometer a integridade do projeto.

Estas diretrizes foram definidas pelo proprietário do projeto em 18/12/2026. Em caso de conflito com as seções anteriores, prevalecem as diretrizes abaixo quanto ao escopo de testes e auditorias, à autonomia em decisões técnicas pequenas e reversíveis e à avaliação de desempenho visual. As demais instruções permanecem em vigor, incluindo as proteções do projeto e a aprovação de mudanças de design.

1. Não leia o GDD inteiro a cada solicitação. Consulte somente as seções relevantes.
2. Não realize auditorias completas para alterações pontuais.
3. Execute somente os testes relacionados aos sistemas modificados.
4. Reserve a regressão completa para encerramentos de etapas, alterações estruturais ou mudanças de alto risco.
5. Não utilize múltiplos agentes revisores para alterações simples.
6. Evite reler arquivos cujo conteúdo já foi identificado e não sofreu alterações.
7. Não repita trabalhos ou testes anteriormente concluídos sem justificativa técnica.
8. Seja objetivo nos relatórios. Apresente alterações, resultados, problemas e pendências.
9. Não interrompa a implementação para solicitar aprovação de decisões técnicas pequenas e reversíveis.
10. Solicite aprovação quando houver mudanças nas mecânicas, na economia, no GDD ou na direção artística aprovada.
11. Priorize entregar versões jogáveis para avaliação do proprietário do projeto.
12. Não limite a qualidade visual antecipadamente por preocupações teóricas de FPS. Aguarde os testes reais no celular.
13. Não implemente funcionalidades que não foram solicitadas.
14. Mantenha o `STATUS.md` e o `HANDOFF.md` atualizados para permitir a troca de conversa ou de inteligência artificial.
15. Preserve o GitHub como fonte oficial e única do código e da documentação.
16. Não faça merge na `main` sem autorização.
17. Não utilize o consumo de tokens para produzir relatórios excessivamente detalhados quando um resumo for suficiente.
18. Utilize o histórico de desenvolvimento existente, sem reconstruir desnecessariamente o contexto.
19. Em caso de tarefa extensa, divida a implementação em entregas menores e independentes.
20. Priorize simplicidade, velocidade e funcionalidade, considerando que o projeto ainda está em fase de desenvolvimento.
