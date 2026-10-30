# Protótipo

`painel_v3.html` é o painel estático feito antes do SaaS (arquivo único, abre no navegador, sem servidor).

Use como **referência de telas e de linguagem** para a Sprint 3 (mapa e ficha da região): grade das seções por local, métricas selecionáveis, ficha da região com veredito, "quem disputa o mesmo quintal", "por onde começar".

Cuidados:
- O login é só demonstração; não protege nada.
- Os dados embutidos (`const D = {...}`) tratam PV e PT como partidos separados e dão cadeira à UNIÃO. Isso foi corrigido em `docs/dados/iracemapolis_consolidado.md` e em `seed/iracemapolis/cadeiras_2024_oficial.csv`. **Não use os números do painel como fonte**; use os CSVs de `seed/`.
- Não copie o código direto para o app: reconstrua em componentes Next.js seguindo o CLAUDE.md.
