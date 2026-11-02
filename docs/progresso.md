# Progresso

Registro vivo do projeto. O agente atualiza este arquivo ao fim de cada sprint.

## Situação atual
- **Sprint atual:** Sprints 1 a 6 concluídas em 30/10/2026; redesenho com mapa de ruas e GPS em 31/10/2026 (pedido do Matheus, fora do roteiro original). Próximas do roteiro: Cobrança e entrada (depende de CNPJ e Asaas) e Endurecimento.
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

### Sprint 2 — Esteira de dados (30/10/2026)
- Entregue: esteira em Python (`esteira/`) que lê uma fonte (seed ou arquivos do TSE), valida, calcula as métricas e grava tudo no Postgres numa única transação. Carga reprovada não é gravada.
- Comando único: `python3 -m esteira.ativar --municipio <código TSE> --fonte tse --pasta dados_tse --uf SP` (ou `npm run esteira:iracemapolis` para a cidade piloto).
- Tabelas novas (migração `20261030000200_dados_eleitorais.sql`): eleicoes, federacoes, locais_votacao, secoes, comparecimento_secao, resultados_secao, candidatos, perfil_secao, metricas_secao, forca_partido_secao (com o score de prioridade), concentracao_candidatos, cadeiras_oficiais e cargas (histórico com o relatório).
- Validação: 38 de 38 checagens aprovadas para Iracemápolis (relatório em `docs/relatorios/validacao_65293_seed.md`): 60 seções, 8 locais, 13.291 válidos de vereador, prefeito 8.231 × 4.995, deputados = 14.686, votos das unidades da tabela de cadeiras e soma por seção igual ao comparecimento. O escore z de concentração recalculado bate com a análise original (diferença máxima de 0,62).
- Testes: `esteira/testes/test_esteira.py` (9 casos) e `tests/rls_dados.test.ts` (prestador, equipe sem tarefa e quem não tem organização não veem o mapa; ninguém do app altera dado eleitoral).
- Como testar: `npm run db:local` e `npm run esteira:iracemapolis`; depois `psql postgres://postgres:postgres@localhost:5432/mapa_da_chapa -c "select count(*) from secoes"` (deve dar 60).
- Decisões tomadas:
  - **Leitor do TSE testado só com arquivos sintéticos.** O site do TSE está bloqueado neste ambiente. `esteira/testes/sintetico.py` gera arquivos no formato oficial (`;`, latin-1, aspas, ZIP, ruído de outro município, 2º turno e código 97) a partir do seed, e o teste prova que o leitor devolve exatamente os mesmos números. Falta rodar com os arquivos reais.
  - Score de prioridade = 60% ausentes da última municipal + 40% força do partido, ambos normalizados de 0 a 1 na cidade. Para partido que não disputou a municipal (PSB), a força usa a participação na eleição geral.
  - Os eleitos de 2024 foram derivados do resultado oficial de cadeiras (os N mais votados de cada unidade), porque o seed não traz a situação de cada candidato. Com `consulta_cand` do TSE, vale a situação oficial.
  - "% com ensino superior" conta superior completo e incompleto (ajustável em `esteira/fontes/tse.py`).
  - Idade média = ponto médio das faixas (18 anos → 18,5; 21 a 24 → 23).
  - Tabelas de referência novas: `seed/referencia/partidos.csv` (número → sigla por ano) e `seed/referencia/municipios.csv` (nome, UF, cadeiras e zona; cada cidade nova precisa de uma linha aqui).
  - Dependência Python nova: `psycopg` (grava no Postgres).
- Pendências: rodar o leitor do TSE com os arquivos reais de Iracemápolis e comparar com o relatório do seed; os números 14 (MISSÃO) e 35 (DEMOCRATA) em 2026 vieram dos dados da análise e precisam ser confirmados no TSE.

### Sprint 3 — Mapa e ficha da região (30/10/2026)
- Entregue: aba **Mapa** com a grade das seções por local de votação, colorida por 9 métricas (votos do partido, força na eleição geral, prioridade de rua, abstenção, idade média, ensino superior, eleitores novos, mudança na abstenção, tamanho). Toque numa seção ou no nome do local para montar uma região. A **ficha da região** mostra o veredito em linguagem simples, barras região × cidade, quem vota ali (índice de território por partido), os candidatos mais votados na região e o detalhe técnico recolhível com os limites de método. Dá para pintar o território de qualquer candidato a vereador de 2024.
- **Diagnóstico do partido** no topo do mapa (ficou de fora / a um passo / com bancada / mapa de entrada), com quociente e meta de votos.
- Regras puras em `lib/eleitoral/territorio.ts` com testes (`tests/territorio.test.ts`, 9 casos) e fluxo em `e2e/mapa.spec.ts` (Benedito Carlos Freire no celular).
- Como testar: entrar como presidente de um diretório do PL em Iracemápolis → Mapa → tocar em "E.M.E.F. Benedito Carlos Freire" → ver o veredito "Território em disputa" (índice 0,88). Num diretório do PSB aparece "Mapa de entrada", com o mapa colorido pelos votos de deputado de 2026.
- Decisões tomadas:
  - Não há coordenadas dos locais, então o "mapa" é a grade por local de votação, como no protótipo. Com latitude e longitude do TSE, dá para incluir um mapa geográfico depois.
  - Partido que não disputou a municipal usa a força na eleição geral em todo o mapa e no veredito, com o aviso de que voto de deputado não é voto de vereador.
  - A equipe de rua só vê as seções das suas tarefas (garantido no banco).
  - Margens do diagnóstico: se a conta não bate com o oficial (caso da UNIÃO), elas usam o menor total de válidos que reproduz o oficial (13.294 em Iracemápolis) e a tela avisa que são estimativas. A fórmula não muda.
- Pendências: mapa geográfico quando houver coordenadas.

### Sprint 4 — Conta de cadeiras e simulador (30/10/2026)
- Entregue: módulo isolado `lib/eleitoral/cadeiras.ts` (QE com o arredondamento do art. 106, QP com candidato de 10% do QE, sobras pela maior média com as barreiras de 80% e 20%, etapa final parametrizável, federação como unidade de disputa, art. 111, desempate) e a aba **Cadeiras** com o simulador: somar votos a qualquer unidade, ligar e desligar federações (inclusive a PSB + Cidadania, ainda em negociação), simular a chapa de outro partido, mudar o número de cadeiras, informar os votos válidos da ata e trocar a regra das sobras. Mostra a ordem das vagas e compara com o resultado oficial.
- Testes: `tests/cadeiras.test.ts` (17 casos com Iracemápolis 2024) e `e2e/cadeiras.spec.ts`.
- Como testar: aba Cadeiras de um diretório do PODE → em "Somar votos" do PODE, digitar 40 → a coluna Cadeiras passa de 1 para 2.
- Decisões tomadas:
  - Padrão: leitura do STF de 2024 para a etapa final das sobras (escolha do Matheus). A outra leitura fica a um clique, com o aviso de validação por advogado eleitoral.
  - Divergência da UNIÃO **não foi "corrigida"**. Com os 13.291 somados, a UNIÃO (967) passa o piso (966,4) e toma a 3ª posição nas sobras. **Quem perde a cadeira é o PL** (fica com 2), não o PP. A base de conhecimento foi anotada. Com 966 votos para a UNIÃO, ou com válidos oficiais a partir de 13.294, o resultado oficial se repete; os dois casos têm teste.
  - "Faltam para +1" refaz a conta inteira (os votos novos aumentam os válidos e o QE). O PODE fica a 39 votos, igual à análise. Para o PL dá 847, contra 899 na análise, que manteve o resto fixo.
- Pendências: conferir a ata de 2024 (QE e válidos oficiais); regra das sobras para 2028 com advogado eleitoral.

### Sprint 5 — Tarefas e agenda (30/10/2026)
- Entregue: aba **Tarefas** (responsável, prazo, prioridade, status, recorrência diária/semanal/mensal, ligação com seção ou local, tarefa do diretório compartilhada com as campanhas da chapa; filtros Minhas, Abertas, Atrasadas e Concluídas). As tarefas abertas aparecem como marcador na seção do mapa, e a ficha da região tem o botão "Criar tarefa aqui". A aba **Agenda** mostra as tarefas da semana, o **roteiro sugerido** (um local por dia, pelas seções de maior score) com o botão "Virar tarefa minha" e o **registro de visitas** (só local, data, quem foi e observação).
- Banco: migração `20261030000300_tarefas.sql`. A próxima ocorrência de uma tarefa recorrente nasce no banco quando ela é concluída, uma única vez. A equipe de rua só muda o andamento das próprias tarefas e passa a ver no mapa só as seções delas. A observação da visita recusa CPF e telefone.
- Testes: `tests/rls_tarefas.test.ts` (13 casos), `tests/agenda.test.ts` (5) e `e2e/tarefas.spec.ts` (tarefa semanal na seção 103 vista no mapa e na agenda do candidato, conclusão gerando a próxima e visita com telefone recusada).
- Como testar: como presidente, Tarefas → nova tarefa "toda semana" para o candidato na Seção 103. Entrar como o candidato: o mapa mostra o marcador na 103 e a Agenda lista a tarefa. Ao concluir, ela reaparece na semana seguinte.
- Decisões tomadas:
  - Quem vê o quê: presidente, chefe e candidato veem todas as tarefas da organização; prestador e equipe só as que são deles ou que criaram. Candidato só atribui a si ou à equipe.
  - Roteiro: um local por dia, as 3 seções de maior score; seção visitada nos 7 dias anteriores vale metade; na semana atual começa hoje. Para o candidato, fica dentro do território dele (Sprint 6).
  - `FormAcao` não apaga mais o que foi digitado quando o envio dá erro (o React 19 apagava sempre).
- Pendências: lembretes por e-mail ou notificação de tarefa vencendo (fora do pedido da sprint).

### Sprint 6 — Painel da chapa (30/10/2026)
- Entregue: aba **Chapa** com pré-candidatos (nome, gênero, meta de votos, campanha, conta no app e território escolhido seção por seção), metas somadas contra a meta de votos (quociente × meta de cadeiras), **semáforo** por seção (coberto, fraco ou vazio), **quem divide território** (sobreposição), **cota de gênero** (mínimo de 30% de cada gênero, fração para cima), **vagas abertas** (limite de cadeiras + 1) e **banco de talentos** (candidatos de 2024 sem mandato com z > 2,6). O candidato vê só a própria meta, e a agenda dele passa a sugerir locais dentro do território.
- Banco: migração `20261030000400_chapa.sql`. O presidente vê a chapa inteira, o chefe só a sua campanha e o candidato só o próprio registro; só presidente e chefe editam metas.
- Testes: `tests/chapa.test.ts` (8 casos, inclusive 12 pré-candidatos com só 3 mulheres), `tests/rls_chapa.test.ts` (5) e `e2e/chapa.spec.ts`.
- Como testar: `npm run demo` cria a conta `demo@mapadachapa.local` (senha `demonstracao123`) com o PSB de Iracemápolis, 2 campanhas, 12 pré-candidatos fictícios e tarefas. Em Chapa aparecem o semáforo e o alerta "Faltam 1 mulher(es)".
- Decisões tomadas:
  - Semáforo: a meta de cada pré-candidato é dividida pelas seções do território dele, proporcional ao comparecimento da última eleição. Cada seção é comparada com o seu peso nos votos necessários. Vazio = ninguém trabalha ali; fraco = abaixo do peso; coberto = no peso ou acima.
  - Sobreposição alta = 50% ou mais do território do menor dos dois.
  - Meta de votos da chapa = quociente da última municipal × meta de cadeiras (editável pelo presidente). É uma aproximação: o quociente de 2028 depende do comparecimento de 2028.
  - O banco de talentos mostra candidatos de qualquer partido, porque serve para recrutamento.
- Pendências: confirmar com advogado eleitoral as regras de 2028 para a cota (percentual e arredondamento) e para o número máximo de candidatos.

### Sprint extra — Redesenho, mapa de ruas e GPS (31/10/2026)
- Pedido: deixar o app mais intuitivo a partir do protótipo aprovado pelo Matheus (https://claude.ai/artifact/2xSinvVG3NufARUTsMQJMm) e incluir o mapa de abrangência por rua que ele montou.
- Entregue:
  - **Navegação:** barra fixa embaixo no celular (Hoje · Mapa · Chapa · Tarefas · Mais) e abas no topo no computador. Quem tem uma organização só entra direto nela.
  - **Tela Hoje:** roteiro de rua do dia, tarefas de hoje e atrasadas (com "concluir" num toque), resumo da chapa com alerta de cota e atalho para o mapa.
  - **Mapa de ruas** (aba padrão do Mapa): 4.936 trechos do OpenStreetMap pintados pela escola provável, com três modelos (ajustado ao eleitorado, só proximidade e onde discordam), arrastar e pinça, escolas clicáveis com lista de ruas, busca de rua sem acento ("onde vota quem mora na rua…") e "Tarefa nesta rua". A grade por seção continua na aba Seções e abre com a escola já selecionada.
  - **GPS do aparelho:** "Onde estou" mostra o ponto no mapa, a rua mais próxima e a escola da área, com "Registrar visita aqui" e "Criar tarefa aqui"; no registro de visita, "Usar minha localização" preenche o lugar.
  - **Tela Mais:** troca de organização, agenda, cadeiras, equipe e sair. Convite pelo WhatsApp.
- Banco: migração `20261031000600_mapa_ruas.sql` (`geo_municipio`, com o mesmo RLS do mapa). A esteira grava o mapa de ruas quando há `abrangencia_ruas.json` na pasta da cidade; em produção, a rota de carga grava a partir de `db/geo/65293.json` (gerado por `python3 -m esteira.geo`).
- Testes: `tests/geo.test.ts` (9 casos, inclusive "o GPS de cada escola cai a menos de 5 m do ponto dela no mapa"), RLS do mapa de ruas em `tests/rls_dados.test.ts` e `e2e/ruas.spec.ts` (busca, escola e GPS simulado em frente à Cesarino Borba). Total: 90 testes de lógica e permissões, 9 da esteira e 14 de ponta a ponta.
- Decisões tomadas:
  - **GPS só no aparelho.** A posição é usada na hora para mostrar onde a pessoa está e preencher o lugar da visita; o app não grava nem envia coordenadas. Registrar trajeto da equipe exigiria consentimento e parecer jurídico (LGPD).
  - O mapa de ruas fica no banco (`geo_municipio`), não num arquivo público, para seguir a regra "a esteira grava, o app só lê" e a mesma permissão do mapa de seções.
  - A origem do mapa (lat −22,587; lon −47,516) é recalculada das 8 escolas; elas concordam com menos de 1 m de diferença.
- Ruas em dúvida (27 km onde os modelos discordam) **ficam como estão**, por decisão do Matheus em 31/10/2026: o domicílio eleitoral é flexível e elástico, então a fronteira entre escolas é naturalmente difusa. O mapa as apresenta como zona de fronteira, não como erro.
- Publicação automática: a partir de 31/10/2026 o código entra na `main` por pull request e a Vercel publica sozinha a cada merge.
- Pendências: para outra cidade, falta o script que gera o `abrangencia_ruas.json` (projeto Análise de UE). A proteção contra senhas vazadas do Supabase só existe no plano pago (Pro).

### Sprint 8 — Velocidade e fluidez (02/11/2026)
- Pedido: deixar o app fluido "como a Apple", dinâmico, instalável e útil sem sinal na rua, sem sair do plano gratuito.
- Causa da lentidão (medida em produção pela rota `/api/saude`): o banco do Supabase está no **Oregon (us-west-2)** e as funções da Vercel rodavam em **Washington (iad1)**: 57 ms por consulta, e cada tela faz dezenas. Além disso, o login era conferido duas vezes pela internet a cada página, a organização era lida duas vezes e cada transação mandava 3 comandos de preparo separados.
- Entregue:
  - **Região:** funções em `pdx1` (Oregon), ao lado do banco (`vercel.json`). Medido na Vercel: consulta 57 ms → 3 ms; abrir conexão 370 ms → 49 ms; transação típica de tela (3 consultas) ~400 ms → 10 ms.
  - **Banco:** papel e identidade do usuário num comando só (`inicioTransacao`), conexões reaproveitadas, organização lida uma vez por requisição, 15 regras de RLS calculando o usuário uma vez por consulta e 12 índices nas ligações usadas pelas telas (migração `20261102000700_desempenho.sql`, sem mudar o sentido de nenhuma regra).
  - **Login:** `getClaims` no lugar de `getUser`: a assinatura do token é conferida no servidor, sem ir ao Supabase a cada página.
  - **App instalável:** manifesto e ícones; no celular, "Adicionar à tela inicial" abre em tela cheia.
  - **Offline na rua:** o service worker (`public/sw.js`) guarda as telas abertas, as abas principais e o mapa de ruas. Visita, tarefa nova e "concluir" sem sinal vão para a fila do aparelho e são enviadas sozinhas quando a internet volta (`/api/fila`, mesmas regras dos formulários em `lib/acoes/tarefas.ts`). Um id gerado no aparelho impede gravar duas vezes (migração `20261102000800_fila_offline.sql`). Uma faixa mostra "Sem internet" e o que está guardado, com opção de descartar.
  - **Fluidez:** concluir tarefa responde na hora (visto animado, item recolhe, vibração leve no Android), a aba tocada acende antes de a tela chegar, esqueleto de carregamento, transição curta entre telas, avisos flutuantes, toque com leve "afundar". Tudo respeita "reduzir movimento" do aparelho. Telas visitadas ficam 30 s na memória do navegador (ir e voltar entre abas é instantâneo). O mapa de ruas só é baixado de novo quando muda (304).
  - **Despertador:** a Vercel chama `/api/despertar` uma vez por dia (protegido por `CRON_SECRET`) para o Supabase gratuito não pausar após 7 dias sem uso.
- Testes: `tests/fila.test.ts` (6 casos: envio repetido não duplica, CPF recusado pela fila, outro partido barrado pelo RLS, concluir duas vezes, comando de abertura sem brecha de injeção) e `e2e/offline.spec.ts` (sem internet: abre a agenda guardada, registra visita e conclui tarefa; ao voltar o sinal, envia os dois; sair apaga o que estava guardado). Total: 96 de lógica e permissões, 9 da esteira e 18 de ponta a ponta.
- Decisões tomadas:
  - Ao **sair da conta**, o app apaga as telas, o mapa e a fila guardados no aparelho. Se houver registro não enviado, pergunta antes.
  - A fila guarda só tarefas, status e visitas da própria pessoa (nenhum dado de eleitor). A observação da visita passa pela mesma checagem de CPF e telefone quando chega ao servidor.
  - No iPhone o navegador não permite vibrar; a animação faz o papel da resposta tátil.
- Pendências: o banco ficou em Oregon porque o projeto foi criado lá. Para o usuário no Brasil, o ideal é o banco em São Paulo (sa-east-1) com as funções em `gru1`: cada tela ganharia ~150 ms. Isso exige criar um projeto novo no Supabase e migrar (decisão do Matheus).

<!-- Modelo para cada sprint:
### Sprint N — Nome (dd/mm/aaaa)
- Entregue:
- Como testar:
- Decisões tomadas:
- Pendências:
-->

## Banco no Supabase (30/10/2026)
- Projeto `pkidoeibabarsivnwppx` (https://pkidoeibabarsivnwppx.supabase.co). As 5 migrações de `supabase/migrations/` foram aplicadas pelo conector do Supabase e registradas em `public._migracoes`, então `npm run db:migrate` não refaz nada.
- 23 tabelas, todas com RLS. O gatilho que cria o perfil no cadastro foi testado no Supabase (transação desfeita).
- `20261030000500_endurecer_funcoes.sql`: o alerta de segurança do Supabase apontou funções internas chamáveis por visitantes pela API pública. Visitantes sem login e as funções de gatilho foram bloqueados. Sobram 14 avisos "usuário logado pode executar"; são intencionais, porque as políticas de RLS e o app precisam dessas funções.
- Iracemápolis carregada em 30/10/2026 pela rota `/api/admin/carregar-cidade` (SQL gerado pela esteira em `db/seed/65293.sql`): 60 seções, 8 locais, 11.764 linhas de resultado, 779 candidatos e 13.291 válidos de vereador, conferidos no Supabase.

## App publicado (30/10/2026)
- https://saas-uebrasil.vercel.app (Vercel, projeto `saas-uebrasil`, região pdx1 desde 02/11/2026, ao lado do banco em us-west-2). O deploy de produção vem da branch `claude/eloquent-ramanujan-k5e7iw`, publicada manualmente; a `main` ainda não tem o app.
- Variáveis na Vercel: `AUTH_MODE=supabase`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` (chave publishable), `DATABASE_URL` (transaction pooler, cadastrada pelo Matheus), `DATABASE_CA_CERT` (Supabase Root 2021 CA, a conexão verifica o certificado) `CARGA_TOKEN` e `CRON_SECRET` (despertador diário).
- Pendências: confirmar o cadastro e o login reais pelo Supabase Auth; URLs de redirecionamento no Supabase; SMTP próprio antes do piloto; levar o app para a `main`; avaliar mudar a região das funções para perto do banco.

## Decisões importantes
- 30/10/2026 — Base de conhecimento, dados consolidados de Iracemápolis e CSVs de carga (seed) adicionados ao repositório; tabela de cadeiras corrigida com a federação PT+PCdoB+PV.
- 30/10/2026 — Stack definida: Next.js + TypeScript + Supabase + Vercel; pagamentos via Asaas; esteira do TSE em Python.
- 30/10/2026 — O MVP não guarda dado pessoal de eleitor (LGPD).

## Lacunas de dados (para a esteira de qualquer cidade)
- Número de cadeiras por município.
- Federações vigentes em 2028 (`seed/referencia/federacoes.csv` está a confirmar).
- Coordenadas dos locais de votação.

## Pendências que dependem do Matheus
- Nome provisório escolhido: **Mapa da Chapa** (troca em `lib/config.ts`).
- Criar o projeto no Supabase e na Vercel e seguir o passo a passo do README ("Publicar"). O login pelo Supabase (`AUTH_MODE=supabase`) foi escrito, mas não testado.
- Baixar os arquivos reais do TSE de Iracemápolis para `dados_tse/` e rodar a esteira com `--fonte tse`, para comparar com o relatório do seed.
- Confirmar no TSE os partidos de número 14 (MISSÃO) e 35 (DEMOCRATA) em 2026.
- Os scripts originais da análise não estão no repositório. Se tiver cópia, coloque em `scripts_referencia/`; senão, a esteira é reescrita a partir de `docs/04_base_de_conhecimento.md`.
- Conferir na ata da apuração de 2024 o QE e os votos válidos oficiais (divergência da UNIÃO).
- Confirmar se o PSB estará federado em 2028 (muda a meta da chapa).
- Conta no Asaas exige CNPJ.
- Advogado eleitoral: regra das sobras para 2028, termos de uso e política de privacidade.
