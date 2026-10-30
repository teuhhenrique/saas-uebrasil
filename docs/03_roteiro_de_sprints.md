# Roteiro de sprints — MVP do SaaS Eleitoral

Cada sprint dura cerca de 2 semanas. Ao começar uma sprint, cole o pedido indicado para o agente. Ao terminar, teste o que ele pedir e só então passe para a próxima.

## Antes da sprint 1 (você faz, uma vez)
1. Escolha um nome provisório para o produto (pode mudar depois).
2. Crie as contas: GitHub, Supabase, Vercel. Pagamento (Asaas) fica para a sprint 7.
3. Crie um repositório vazio no GitHub (privado).
4. ~~Organizar o repositório~~ (feito: `CLAUDE.md` na raiz, documentos em `docs/`).
5. ~~Dados de Iracemápolis~~ (feito: CSVs em `seed/iracemapolis/`). Para a esteira genérica, baixe os arquivos do TSE listados em `docs/05_fontes_de_dados.md`.

## Sprint 1 — Fundação
**Entrega:** app no ar com login, organizações, papéis e convites.
> Pedido: "Leia CLAUDE.md e docs/. Monte a fundação do app: Next.js + Supabase, login por e-mail, organizações (diretório e campanha), membros com papéis e convite por link. Aplique RLS em todas as tabelas e escreva um teste provando que uma organização não vê dados de outra. Antes de codar, me mostre o plano."

**Teste você:** criar 2 contas, 2 organizações, convidar uma pessoa e confirmar que cada uma só vê a sua.

## Sprint 2 — Esteira de dados
**Entrega:** Iracemápolis carregada no banco.
> Pedido: "Crie a esteira em Python que lê os arquivos do TSE de um município, valida e grava municipios, locais_votacao, secoes, resultados_secao, perfil_secao e metricas_secao. Primeiro carregue Iracemápolis a partir de seed/iracemapolis/ e confira os números de controle de docs/04_base_de_conhecimento.md. Depois faça a leitura direta dos arquivos do TSE (docs/05_fontes_de_dados.md) e prove que ela gera os mesmos números. Inclua um relatório de validação e um comando único para ativar uma nova cidade."

**Teste você:** conferir no painel do Supabase se aparecem 60 seções e 8 locais, e se os totais de 2024 batem (13.291 votos válidos de vereador).

## Sprint 3 — Mapa e ficha da região
**Entrega:** o mapa do painel atual, agora dentro do app.
> Pedido: "Leve para o app o mapa de seções e a ficha da região do painel HTML existente (vou anexar o arquivo). Métricas selecionáveis, seleção de seções ou local, veredito, barras região × cidade e detalhe técnico recolhível. Mobile primeiro."

**Teste você:** no celular, selecionar a escola Benedito Carlos Freire e ver se o veredito faz sentido.

## Sprint 4 — Conta de cadeiras e simulador
**Entrega:** simulador de chapa confiável.
> Pedido: "Implemente o cálculo de cadeiras (QE, QP, sobras por maior média, barreiras de 80% e 20%, federação) como módulo isolado e testado. O teste com Iracemápolis 2024 precisa dar PL 3, PP 2, MDB 2, PODEMOS 1, PSD 1, REPUBLICANOS 1, FE BRASIL 1. Depois crie a tela de simulação: o usuário altera votos de um partido e vê as cadeiras mudarem."

**Teste você:** somar 40 votos ao Podemos no simulador e ver se ele leva a 2ª cadeira.

## Sprint 5 — Tarefas e agenda
**Entrega:** a equipe trabalhando no app.
> Pedido: "Crie tarefas com responsável, prazo, prioridade, status e recorrência (diária, semanal, mensal), ligáveis a uma seção ou local. Mostre as tarefas no mapa. Crie a agenda de rua semanal sugerida pelo score de prioridade e o registro de visita (sem dado de eleitor)."

**Teste você:** criar uma tarefa semanal para a seção 103 e vê-la no mapa e na agenda do candidato.

## Sprint 6 — Painel da chapa
**Entrega:** a tela do presidente.
> Pedido: "Crie pré-candidatos com território (lista de seções), gênero e meta. Monte o painel da chapa: soma das metas contra o quociente, semáforo por território, sobreposição entre pré-candidatos, cota de gênero e vagas abertas. Inclua o banco de talentos com candidatos da última municipal com voto concentrado."

**Teste você:** cadastrar 12 pré-candidatos fictícios e ver o semáforo e o alerta de cota.

## Sprint 7 — Cobrança e entrada
**Entrega:** dá para vender.
> Pedido: "Integre o Asaas com os planos Candidato e Diretório, teste grátis de 14 dias, bloqueio suave quando o pagamento falhar e tela de primeiro acesso que leva o usuário ao mapa da cidade dele."

**Teste você:** fazer uma assinatura em modo de teste do Asaas e cancelar.

## Sprint 8 — Endurecimento e piloto
**Entrega:** versão para o PSB usar.
> Pedido: "Faça uma revisão de segurança (RLS, permissões por papel, segredos, limites de requisição), testes de ponta a ponta dos fluxos principais, política de privacidade e termos de uso em rascunho para revisão de advogado, e exclusão/exportação de conta."

**Teste você:** usar o app por uma semana com o PSB e anotar o que confundiu.

## Depois do MVP
Volte ao documento de produto, seção 5, Fase 2. Antes de começar cada fase, peça ao agente: "Revise o documento de produto com o que aprendemos no piloto e proponha a ordem das próximas sprints."
