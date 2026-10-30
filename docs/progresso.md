# Progresso

Registro vivo do projeto. O agente atualiza este arquivo ao fim de cada sprint.

## Situação atual
- **Sprint atual:** Sprints 1 a 6 em execução numa sessão contínua (autorizado pelo Matheus em 30/10/2026)
- **Cidade de teste:** Iracemápolis-SP (código TSE 65293, 11 cadeiras)
- **Piloto comercial:** PSB de Iracemápolis

## Sprints concluídas

### Sprint 1 — Fundação (30/10/2026)
- Entregue: app Next.js 16 + TypeScript + Tailwind 4; login por e-mail e senha; organizações (diretório e campanha); membros com papéis; convites por link (uso único ou múltiplo, opcionalmente travados num e-mail, validade de 7 dias, cancelamento); campanhas ligadas ao diretório (o presidente enxerga todas); log de auditoria por organização.
- Banco: migração `supabase/migrations/20261030000100_fundacao.sql` com RLS em todas as tabelas. Funções `criar_organizacao` e `aceitar_convite` criam o vínculo inicial sem abrir brecha nas políticas.
- Testes: `tests/rls_fundacao.test.ts` (17 casos: isolamento entre organizações, matriz de convites, ninguém se promove a admin) e `e2e/fundacao.spec.ts` (fluxo completo em 390 px e no computador).
- Como testar: `npm run db:local`, `npm run dev`, abrir http://localhost:3000, criar duas contas e duas organizações, convidar pela aba Equipe e abrir o link em outra janela anônima.
- Decisões tomadas:
  - Sem projeto Supabase ainda: o app conversa com o Postgres por `pg` e roda cada consulta com o papel `authenticated` e o id do usuário no JWT, igual ao Supabase. As políticas de RLS valem igual nos dois lugares. `db/local/00_simula_supabase.sql` imita o schema `auth` só no banco local.
  - Login com dois modos (`AUTH_MODE`): `local` (senha com scrypt e cookie assinado; usado em desenvolvimento e nos testes) e `supabase` (Supabase Auth, para produção). **O modo supabase foi escrito mas não testado**, porque não há projeto criado.
  - `.npmrc` com `legacy-peer-deps=true`: contorna um defeito do npm 10.9 com dependências opcionais do Vitest.
  - Dependências novas: `pg` (acesso ao Postgres com RLS), `@supabase/ssr` e `@supabase/supabase-js` (login no modo supabase), `server-only` (impede que código de servidor vá para o navegador).
- Pendências: testar o modo supabase quando houver projeto; exclusão e exportação de conta ficam para a Sprint 8.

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
