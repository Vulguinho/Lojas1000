# CLAUDE.md — Instruções específicas para o Claude

Este arquivo complementa **AGENTS.md**, que é a referência principal. Não repita o que está lá.

## Antes de começar
1. Leia `AGENTS.md`, `STATUS.md` e `HANDOFF.md`, nessa ordem.
2. Rode `git status --short` e confira `STATUS.md` ("Alterações não sincronizadas").

## Artifact do Claude (publicação)
- Artifact: "Lojas 1000 — Amostra 2 · 3D", slug `55ae570a-a991-4744-9ffa-2d6920c66dc5`, URL https://claude.ai/artifact/Baez83NcsV2o567V26eXkQ.
- Publicação: `publish_files` com `index.html` = `amostra2/3d.html` e os módulos com seus caminhos (`js3d/...`, `dados/...`). Base: a versão viva (`base_version`). **Não** passar `shared_live`.
- O Artifact é só cópia publicada. Se a working tree estiver à frente do Artifact, diga isso em `STATUS.md`.

## Caminhos do Claude nas notas
- `memoria/*.md` e alguns documentos citam `/mnt/project-files/`, caminho exclusivo do projeto no Claude. No repositório, o equivalente é a raiz do repo.

## Comportamento de trabalho
- Antes de cada etapa: diga o que fará, os arquivos e como; aguarde autorização.
- Depois: informe implementado / testado / pendente, com resultados reais.
- Commit e push só após aprovação explícita (ver AGENTS.md, seção 8).
