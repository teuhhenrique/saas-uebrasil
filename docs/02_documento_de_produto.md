# Documento de produto — SaaS Eleitoral (nome provisório)

Versão 0.2 · 30/10/2026 · Dono: Matheus Honorio

## 1. Problema
Diretórios municipais e candidatos a vereador montam chapa e campanha no improviso. Em Iracemápolis, 2024, cadeiras foram decididas por dezenas de votos (o Podemos ficou a 39 votos da 2ª cadeira; a União fez 967 votos e não elegeu ninguém). Os dados para trabalhar melhor existem (TSE publica tudo por seção), mas são brutos e ninguém da política local consegue usá-los.

## 2. Solução
Um app onde a campanha inteira trabalha junto, guiada pelo mapa de votos de cada seção:
- o presidente vê se a chapa fecha a conta da cadeira;
- o chefe de campanha distribui tarefas por território;
- o candidato sabe onde ir esta semana;
- o designer e outros prestadores recebem pedidos com briefing;
- depois da eleição, o eleito continua no app, na versão de mandato.

## 3. Diferenciais (nunca perder)
1. Começa cheio: a cidade inteira mapeada no dia 1, com dado público do TSE por seção.
2. Enxerga os adversários, não só a própria base.
3. Conta de cadeiras e simulador de chapa (quociente, sobras, barreiras, federação).
4. Dado auditável (boletim de urna, registro do voto, log e totalização conferidos).
5. Sem dado pessoal de eleitor no núcleo do produto: risco LGPD baixo para o cliente.
6. Guarda-costas jurídico: prazos, cota de gênero, limite de gastos, propaganda antecipada.

## 4. Perfis de usuário
| Perfil | Quem é | O que precisa |
|---|---|---|
| Presidente do diretório | Comanda o partido na cidade | Ver a chapa como um todo, metas, riscos, quem está entregando |
| Chefe de campanha | Coordena uma campanha ou a chapa | Distribuir tarefas, agenda de rua, acompanhar equipe |
| Candidato | Pré-candidato ou candidato | Saber onde ir, o que fazer, pedir material, ver a própria meta |
| Prestador | Designer, social media, fotógrafo, consultor de imagem, etc. | Receber pedidos com briefing, entregar, ser pago |
| Equipe de rua | Voluntário, cabo eleitoral, fiscal | Tarefas simples no celular, registro de visita, escala do dia D |
| Administrador | Matheus | Cadastrar cidades, organizações, planos, suporte |
| Parlamentar eleito (fase 4) | Vereador eleito e assessores | Ofícios, requerimentos, demandas de cidadão, agenda do mandato |

## 5. Escopo por fase

### Fase 1 — MVP (pronto até jun/2027)
**Organizações e equipe**
- Organização = diretório municipal ou campanha. Uma pessoa pode estar em mais de uma.
- Convite por link ou e-mail, com papel definido (presidente, chefe de campanha, candidato, prestador, equipe).
- "Conexões": o presidente vê todas as campanhas da chapa; cada campanha vê só o que é dela, salvo o que for compartilhado.

**Mapa eleitoral**
- Município, 8+ locais de votação, todas as seções.
- Métricas por seção: votos do partido (última municipal), abstenção, idade média, ensino superior, eleitores novos, força do partido na última eleição geral, tamanho.
- Ficha da região: selecionar seções ou um local e ver veredito em linguagem simples, barras região × cidade, quem vota ali (índice de território) e detalhe técnico recolhível.
- Território de qualquer candidato da última municipal (clicar e pintar o mapa).

**Conta de cadeiras e chapa**
- Simulador: votos válidos, nº de cadeiras, quociente, quociente partidário, sobras por maior média, barreiras de 80% e 20%, federação.
- Painel da chapa: metas de cada pré-candidato somadas contra o quociente, semáforo por território (coberto, fraco, vazio), vagas abertas, cota de gênero.
- Banco de talentos: candidatos da última municipal com voto concentrado e sem mandato.

**Tarefas e agenda**
- Tarefas com responsável, prazo, prioridade, status e recorrência (diária, semanal, mensal).
- Toda tarefa pode ser ligada a uma seção ou local de votação, aparecendo no mapa.
- Agenda de rua semanal sugerida a partir do score de prioridade (60% ausentes + 40% força do partido).
- Registro de visita feita (sem dados de eleitor: só local, data, quem foi, observação).

**Conta e cobrança**
- Planos, teste grátis, cobrança recorrente (Pix, boleto, cartão).

### Fase 2 — 2º semestre de 2027
- **Guarda-costas jurídico:** calendário legal com alertas; checklist de propaganda antecipada antes de publicar; controle de gastos contra o limite do TSE; exportação para prestação de contas.
- **Monitor de cota de gênero:** cada candidata com agenda, gasto e material; alerta quando uma candidatura parece inativa.
- **Pedidos de serviço:** catálogo inicial com serviços próprios (Amanda Design, consultoria) e parceiros escolhidos. Pedido com briefing, prazo, aprovação, entrega de arquivos e registro do gasto para prestação de contas.
- **Assistente de conteúdo:** pautas e textos a partir dos dados da seção, com aviso de conteúdo gerado por IA.

### Fase 3 — 2028
- **Dia da eleição:** escala de fiscais por local e seção, checklist de abertura e encerramento.
- **Apuração ao vivo:** leitura dos boletins de urna publicados, simulação de cadeiras em tempo real.
- **Integração com CRM existente** (exportar/importar listas de lideranças com consentimento).

### Fase 4 — 2029 em diante (planejar até lá)
- **Versão de mandato:** 6 meses grátis para candidatos eleitos que usaram o app. IA para ofícios, requerimentos, indicações e projetos; atendimento ao cidadão; agenda; prestação de contas do mandato.
- **Marketplace aberto** de prestadores credenciados (designers, estilistas, psicólogos, fotógrafos), com avaliação e pagamento intermediado.
- **CRM próprio** de lideranças e apoiadores — só após parecer jurídico sobre LGPD.

### Fora de escopo (até decisão explícita do Matheus)
- Cadastro de eleitores individuais e perfil político de pessoas.
- Disparo em massa de mensagens.
- Qualquer tentativa de inferir voto individual.

## 6. Matriz de permissões (Fase 1)
| Ação | Presidente | Chefe de campanha | Candidato | Prestador | Equipe |
|---|---|---|---|---|---|
| Ver mapa e ficha da região | Sim | Sim | Sim | Não | Só seções das suas tarefas |
| Ver painel da chapa inteira | Sim | Só a sua campanha | Só a própria meta | Não | Não |
| Editar metas | Sim | Da sua campanha | Não | Não | Não |
| Criar e atribuir tarefas | Sim | Sim | Para a própria equipe | Não | Não |
| Concluir tarefa atribuída | Sim | Sim | Sim | Sim | Sim |
| Convidar pessoas | Sim | Para a sua campanha | Para a própria equipe | Não | Não |
| Gerenciar plano e pagamento | Sim | Não | Não | Não | Não |

## 7. Modelo de dados (rascunho)
- `municipios` (código TSE, nome, UF, nº de cadeiras)
- `locais_votacao` (município, código, nome, endereço, latitude/longitude se disponível)
- `secoes` (município, zona, nº, local)
- `eleicoes` (ano, turno, tipo: municipal/geral)
- `resultados_secao` (eleição, seção, cargo, nr_votavel, votos) — tabela grande, só leitura
- `perfil_secao` (seção, data de referência, aptos, idade média, % feminino, % superior, etc.)
- `metricas_secao` (pré-calculadas pela esteira: força por partido, abstenção, score, índices)
- `organizacoes` (tipo: diretório/campanha, partido, município, plano)
- `membros` (usuário, organização, papel)
- `conexoes` (organização pai/filha, o que é compartilhado)
- `pre_candidatos` (organização, nome, gênero, território = lista de seções, meta)
- `tarefas` (organização, responsável, prazo, recorrência, status, seção/local opcional)
- `visitas` (tarefa, local/seção, data, autor, observação)
- `assinaturas` (organização, plano, status, gateway)
- `log_auditoria` (quem fez o quê e quando)

## 8. Esteira de dados do TSE
1. Baixar do Portal de Dados Abertos do TSE: votação por seção (municipal e geral), perfil do eleitorado por seção, eleitorado por local de votação, candidatos.
2. Filtrar por município, validar (somas por seção batem com comparecimento) e calcular métricas.
3. Gravar no Postgres em tabelas de leitura; marcar a data de referência.
4. Para dados de urna (BU/RDV/log), reaproveitar os decodificadores já validados em Iracemápolis.
5. Ativar um município novo = rodar a esteira para ele. Meta: menos de 1 hora por cidade.

## 9. Preço (hipóteses a validar com clientes reais)
| Plano | Para quem | Preço de referência |
|---|---|---|
| Candidato | 1 campanha, até 10 membros | R$ 149/mês |
| Diretório | Chapa inteira (até 12 campanhas) + painel do presidente | R$ 397/mês |
| Consultoria | Serviço humano por cima do app | À parte (ver proposta PSB) |
| Mandato | Eleito que usou o app | 6 meses grátis, depois a definir |

Referência de mercado: O Assessor (CRM de base eleitoral) cobra R$ 249/mês. Posicionamento: complementar, não concorrente.

## 10. Métricas de sucesso
- Fase 1: 5 organizações pagando até set/2027; nova cidade ativada em menos de 1 hora.
- Uso: presidente abre o painel da chapa ao menos 1x por semana; 70% das tarefas concluídas no prazo.
- Resultado final: candidatos eleitos entre clientes em 2028 (o case de venda).

## 11. Riscos
| Risco | Mitigação |
|---|---|
| Escopo grande demais | Fases rígidas; nada da fase seguinte antes da atual estar pronta |
| Sazonalidade (cancelamento após a eleição) | Versão de mandato; plano anual até a eleição |
| LGPD e regras do TSE | Sem dado de eleitor no núcleo; revisão jurídica antes de CRM e marketplace |
| Dado do TSE atrasar ou mudar de formato | Esteira com validação e alerta; versão por data de referência |
| Depender de um piloto só (PSB) | Vender diagnóstico para 3 a 5 organizações da região em paralelo |

## 12. Decisões tomadas na construção (Sprints 1 a 6)
- **Nome provisório:** Mapa da Chapa.
- **Mapa de ruas (31/10/2026):** o mapa principal mostra as ruas da cidade pintadas pela escola provável de quem mora nelas (modelo de abrangência sobre o OpenStreetMap). A grade por seção continua como segunda visão. O app começa só em Iracemápolis.
- **GPS do aparelho:** usado só no celular, na hora, para "onde estou" e para preencher o lugar da visita. Não é gravado.
- **App instalável e offline (02/11/2026):** o app pode ser instalado na tela inicial. Sem sinal, as telas já abertas e o mapa de ruas continuam disponíveis, e visitas, tarefas e conclusões ficam guardadas no aparelho até a internet voltar. Sair da conta apaga o que foi guardado.
- **Navegação:** barra inferior Hoje · Mapa · Chapa · Tarefas · Mais; a tela Hoje é a entrada.
- **Visibilidade de tarefas:** presidente, chefe e candidato veem todas as tarefas da organização; prestador e equipe só as suas. Tarefa do diretório pode ser compartilhada com as campanhas da chapa.
- **Equipe de rua no mapa:** vê só as seções ligadas às próprias tarefas abertas (garantido no banco).
- **Visitas:** a observação recusa CPF e telefone. Nenhum dado de eleitor é guardado.
- **Sobras:** padrão pela leitura do STF de 2024, com a leitura anterior disponível no simulador. Precisa de validação de advogado eleitoral para 2028.
- **Semáforo da chapa:** meta do pré-candidato dividida pelas seções do território, proporcional ao comparecimento, comparada com o peso da seção nos votos necessários (quociente × meta de cadeiras).
