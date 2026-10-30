# Progresso

Registro vivo do projeto. O agente atualiza este arquivo ao fim de cada sprint.

## Situação atual
- **Sprint atual:** nenhuma iniciada (próxima: Sprint 1 — Fundação)
- **Cidade de teste:** Iracemápolis-SP (código TSE 65293, 11 cadeiras)
- **Piloto comercial:** PSB de Iracemápolis

## Sprints concluídas
_(nenhuma ainda)_

<!-- Modelo para cada sprint:
### Sprint N — Nome (dd/mm/aaaa)
- Entregue:
- Como testar:
- Decisões tomadas:
- Pendências:
-->

## Decisões importantes
- 30/10/2026 — Base de conhecimento, dados consolidados de Iracemápolis e CSVs de carga (seed) adicionados ao repositório; tabela de cadeiras corrigida com a federação PT+PCdoB+PV.
- 30/10/2026 — Stack definida: Next.js + TypeScript + Supabase + Vercel; pagamentos via Asaas; esteira do TSE em Python.
- 30/10/2026 — O MVP não guarda dado pessoal de eleitor (LGPD).

## Lacunas de dados (para a esteira de qualquer cidade)
- Número de cadeiras por município.
- Federações vigentes em 2028 (`seed/referencia/federacoes.csv` está a confirmar).
- Coordenadas dos locais de votação.

## Pendências que dependem do Matheus
- Escolher o nome do produto (repositório usa "saas-uebrasil").
- Criar contas no Supabase e na Vercel.
- Os scripts originais da análise não estão no repositório. Se tiver cópia, coloque em `scripts_referencia/`; senão, a esteira é reescrita a partir de `docs/04_base_de_conhecimento.md`.
- Conferir na ata da apuração de 2024 o QE e os votos válidos oficiais (divergência da UNIÃO).
- Confirmar se o PSB estará federado em 2028 (muda a meta da chapa).
- Conta no Asaas exige CNPJ.
- Advogado eleitoral: regra das sobras para 2028, termos de uso e política de privacidade.
