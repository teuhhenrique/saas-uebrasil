# saas-uebrasil

App de inteligência e gestão eleitoral para diretórios municipais e candidatos a vereador. O app já começa com a cidade inteira mapeada a partir dos dados públicos do TSE por seção eleitoral, mostra onde está o voto que falta, organiza a equipe da campanha e protege a chapa das regras eleitorais.

> Status: planejamento concluído. Próxima etapa: **Sprint 1 — Fundação**.

## Estrutura do repositório

```
saas-uebrasil/
├── CLAUDE.md                        Instruções do agente (lidas automaticamente pelo Claude Code)
├── README.md                        Este arquivo
├── docs/
│   ├── 02_documento_de_produto.md   O que construir, para quem e em que ordem
│   ├── 03_roteiro_de_sprints.md     As 8 sprints do MVP, com pedido e teste de cada uma
│   ├── 04_base_de_conhecimento.md   Formatos da urna, conta de cadeiras, fórmulas e limites
│   ├── 05_fontes_de_dados.md        O que já temos em seed/ e o que baixar do TSE
│   ├── progresso.md                 Diário do projeto: entregas, decisões e pendências
│   └── dados/
│       └── iracemapolis_consolidado.md  Análise completa de Iracemápolis (2024 e 2026)
├── seed/
│   ├── iracemapolis/                CSVs de carga inicial e de teste (cidade piloto)
│   └── referencia/                  Tabelas de apoio (federações)
├── scripts/
│   └── extrair_seed_do_consolidado.py  Regera os CSVs a partir do documento consolidado
├── prototipo/
│   └── painel_v3.html               Painel estático anterior: referência de telas
└── dados_tse/                       (criar quando precisar) Arquivos brutos do TSE — fora do git
```

O código do app (Next.js) e a esteira de dados (Python) serão criados pelo agente a partir da Sprint 1.

## Stack

Next.js + TypeScript + Tailwind · Supabase (Postgres, Auth, RLS) · Vercel · Asaas (pagamentos) · Python para a esteira do TSE. Detalhes e regras em `CLAUDE.md`.

## Antes de começar (uma vez)

1. Crie as contas no **Supabase** e na **Vercel** (o pagamento via Asaas fica para a Sprint 7).
2. Os dados de Iracemápolis já estão em `seed/iracemapolis/`. Para outras cidades, veja `docs/05_fontes_de_dados.md`.
3. Abra o Claude Code dentro deste repositório.

## Prompts para o Claude Code

Cole um destes prompts no Claude Code, aberto neste repositório.

### 1. Começar o projeto (primeira vez)

```text
Leia o CLAUDE.md e todos os arquivos da pasta docs/. Depois:

1. Me diga em até 10 linhas o que entendeu do produto, da stack e das regras
   legais, para eu confirmar que estamos alinhados.
2. Liste o que você precisa de mim antes de começar a Sprint 1 (contas, chaves,
   decisões).
3. Proponha o plano da Sprint 1 — Fundação, conforme docs/03_roteiro_de_sprints.md:
   arquivos que vai criar, tabelas, políticas de RLS e testes.

Não escreva código ainda. Espere eu aprovar o plano.
```

### 2. Continuar de onde parou (toda nova sessão)

```text
Leia o CLAUDE.md e docs/progresso.md. Me diga em qual sprint estamos, o que
falta para concluí-la e quais pendências dependem de mim. Depois proponha o
próximo passo e espere meu ok antes de codar.
```

### 3. Iniciar uma sprint específica

```text
Vamos iniciar a Sprint N do docs/03_roteiro_de_sprints.md. Leia o pedido dessa
sprint, confira o docs/progresso.md e me mostre o plano antes de codar. Ao
terminar, rode os testes, me passe o passo a passo de como testar e atualize o
docs/progresso.md.
```

### 4. Fechar uma sprint

```text
Antes de encerrar esta sprint, confira a "Definição de pronto" do CLAUDE.md
item por item e me diga o que está cumprido e o que não está. Atualize o
docs/progresso.md e faça o commit com mensagem em português.
```

### 5. Mudar o produto

```text
Quero mudar o produto: [descreva a ideia]. Analise o impacto no
docs/02_documento_de_produto.md e no roteiro de sprints, aponte riscos legais
(LGPD, TSE) se houver e proponha a alteração nos documentos. Não mude código
até eu aprovar.
```

## Regras de ouro

- Uma sprint por vez. Só avance depois de testar a atual.
- Ideia nova entra primeiro no documento de produto, depois vira sprint.
- O app não guarda dado pessoal de eleitor. Qualquer CRM ou disparo de mensagens precisa de validação de um advogado eleitoral antes.
- Arquivos `.env` e dados brutos do TSE nunca vão para o git.
