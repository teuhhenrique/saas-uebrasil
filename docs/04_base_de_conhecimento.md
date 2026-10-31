# Base de conhecimento — dados eleitorais e regras

Tudo o que já foi descoberto e validado na análise de Iracemápolis, para o agente não reinventar nem errar. Os números detalhados estão em `docs/dados/iracemapolis_consolidado.md` e nos CSVs de `seed/iracemapolis/`.

## 1. Fontes de dados e o que cada uma resolve

| Fonte | Formato | Resolve | Observação |
|---|---|---|---|
| Arquivos da urna (BU, RDV, log, assinatura) | Binário ASN.1 + texto | Resultado oficial por seção, operação da urna, auditoria | Só se usa para auditoria e apuração ao vivo; para o app, a votação por seção do TSE basta |
| Votação por seção (TSE, Dados Abertos) | CSV, `;`, latin-1 | Votos de cada candidato/partido em cada seção | Base principal do app. Arquivo por UF; filtrar o município |
| Perfil do eleitorado por seção | CSV | Aptos, idade, sexo, escolaridade por seção | Data de referência é anterior à eleição (aptos podem variar) |
| Eleitorado por local de votação | CSV | Nome e endereço dos locais | Verificar se traz coordenadas |
| Candidatos (consulta_cand) | CSV | Nome, partido, situação na totalização | Só necessário para 2026; o arquivo de votação municipal de 2024 já traz nomes |
| Correspondência esperada (CESP) | CSV | Qual urna deveria estar em cada seção | Auditoria |

Links e formatos: `docs/05_fontes_de_dados.md`.

## 2. Arquivos da urna (resumo técnico)

- **Nome:** `[fase][pleito 5d][uf][município 5d][zona 4d][seção 4d]` + `-bu.dat`, `-rdv.dat`, `-log.jez`, `-vota.vsc`. Fase: s simulado, t treinamento, o oficial.
- **bu.dat:** ASN.1 BER. Envelope com OCTET STRING que contém o BU. Campos: nº da urna, flashcard, máquina/TPM/instalação da mídia, data e código de carga (24 dígitos), abertura/encerramento, comparecimento, identificação (sem biometria / biométrica / liberada pelo mesário) e resultados por eleição → cargo → votos.
  - Tipo de voto no BU: 1 nominal, 2 branco, 3 nulo, 4 legenda.
  - Cargos: 1 Presidente, 3 Governador, 5 Senador, 6 Dep. Federal, 7 Dep. Estadual, 11 Prefeito, 13 Vereador.
- **rdv.dat:** votos individuais embaralhados, sem eleitor e sem hora. Tipos: 1 legenda, 2 nominal, 3 branco, 4 nulo, 6 nulo por suspensão, 7 nulo por voto repetido no Senado. BU nulo = RDV 4+6+7.
- **log.jez:** ZIP com `logd.dat` (latin-1, campos por TAB: data hora, severidade, nº da urna em 8 dígitos, aplicativo, mensagem, MAC de 16 hex). Regex oficial casou 100% das 338.128 linhas.
  - O log contém **título de eleitor de mesários**: dado pessoal, nunca guardar nem exibir.
- **vota.vsc:** assinaturas; não verificáveis sem chaves do TSE.
- **Validação usada:** BU = RDV voto a voto; comparecimento do BU = votos computados no log; nº da urna igual nos três; conferência com CESP (urna, local, carga, flashcard, data, máquina, TPM, instalação). Fechou 60/60.
- O mesmo decodificador leu 2024 (software 9.30) e 2026 (10.23) sem alteração.

## 3. Votação por seção do TSE (base do app)

- `nr_votavel`: 95 = branco, 96 = nulo, 2 dígitos = legenda do partido, 5 dígitos = candidato a vereador, 2 dígitos também para prefeito.
- Conferido em Iracemápolis: os números do TSE bateram exatamente com o BU da seção 34 (nominal 212, branco 15, nulo 9, legenda 9; prefeito 22 = 151, 55 = 73).
- Totais de controle de Iracemápolis 2024 (vereador): 12.900 nominais + 391 legenda = **13.291 válidos**; 598 brancos; 474 nulos; comparecimento 14.363.

## 4. Conta de cadeiras (eleição proporcional)

Implementar como módulo isolado, puro e testado.

1. **Votos válidos** = nominais + legenda (sem brancos e nulos).
2. **Quociente eleitoral (QE)** = válidos ÷ cadeiras; fração ≤ 0,5 despreza, > 0,5 arredonda para cima (CE art. 106).
3. **Unidade de disputa** = partido isolado **ou federação** (os votos dos partidos federados se somam). Coligação proporcional é proibida desde 2020.
4. **Quociente partidário (QP)** = votos da unidade ÷ QE, desprezada a fração (CE art. 107). Candidato só ocupa vaga por QP se tiver ≥ 10% do QE.
5. **Sobras** (CE art. 109, Lei 14.211/2021): uma a uma, pela maior média = votos ÷ (cadeiras já obtidas + 1). Disputam só unidades com ≥ 80% do QE, e a vaga vai a candidato com ≥ 20% do QE.
6. **Atenção:** em 2024 o STF (ADIs 7228, 7263, 7325) alterou a regra da última etapa das sobras. A regra exata para 2028 deve ser confirmada com advogado eleitoral e ficar parametrizável no código.
7. **Número de cadeiras** vem da Lei Orgânica de cada município (limites do art. 29 da Constituição). Precisa de tabela própria por município.

**Caso de teste de Iracemápolis 2024** (`seed/iracemapolis/cadeiras_2024_oficial.csv`):
- QE 1.208; resultado oficial PL 3, PP 2, MDB 2, PODE 1, PSD 1, REPUBLICANOS 1, FE BRASIL (PT+PCdoB+PV) 1; UNIÃO e PRD sem cadeira.
- **Divergência conhecida:** com 13.291 válidos o piso de 80% é 966,4 e a UNIÃO (967) passaria, ganhando a 3ª sobra no lugar do PP. (Conferido pelo módulo de cadeiras em 30/10/2026: a UNIÃO toma a 3ª posição na fila das sobras, PP e MDB descem uma posição e **quem perde a cadeira é o PL**, que ficaria com 2.) O resultado oficial não reproduz isso. Até conferir a ata, o teste deve: (a) reproduzir o oficial quando a UNIÃO estiver abaixo do piso; (b) documentar o caso de borda. O módulo deve aceitar "votos válidos oficiais" como entrada opcional, além de somar os votos.
- Margens que viram argumento de venda: PODE precisava de 39 votos para a 2ª cadeira; separados, PV (875) e PT (266) não passariam o piso, juntos elegeram.

## 5. Métricas do painel

| Métrica | Fórmula | Leitura |
|---|---|---|
| Força do partido na seção | votos do partido ÷ votos válidos da seção | Onde o partido já tem eleitor |
| Participação em 2026 (deputados) | votos do partido ÷ (comparecimento × 2) | Cada eleitor vota em federal e estadual; é termômetro de marca, não voto municipal |
| Índice de território | % do candidato na seção ÷ % do candidato na cidade | 1,0 = média; ≥ 1,15 reduto; ≤ 0,85 território alheio |
| Concentração (z) | HHI dos votos do candidato entre seções comparado a 4.000 simulações multinomiais proporcionais ao comparecimento | z alto = rede local organizada. Iracemápolis: corte prático z > 2,6 (p < 0,01) |
| Seções efetivas | 1 ÷ HHI | Quantas seções "valem" o voto |
| Afinidade / dobradinha | correlação das contagens por seção entre dois candidatos ou partidos, **excluindo o próprio deputado do vetor do partido** | Co-localização de voto, não acordo de campanha |
| Score de prioridade | 60% ausentes da seção (normalizado) + 40% força do partido na seção | Ordem do trabalho de rua |
| Idade média da seção | ponto médio das faixas etárias do perfil | Perfil dos inscritos, não de quem votou |

Erro já cometido e corrigido: incluir o próprio deputado no vetor do partido inflava a afinidade (PSOL → Erika Hilton caiu de 0,75 para 0,47).

## 6. Vereditos da ficha de região

| Veredito | Critério |
|---|---|
| Território forte com voto parado | índice ≥ 1,15 e abstenção ≥ 1,5 ponto acima da média |
| Reduto consolidado | índice ≥ 1,15 |
| Território fraco e desmobilizado | índice baixo e abstenção alta |
| Território de outro partido | índice ≤ 0,85 |
| Território em disputa | demais casos |

Avisar quando a região tiver menos de 4 seções (leitura instável).

## 7. Diagnóstico do partido (tela de entrada)

| Estado | Quando |
|---|---|
| Ficou de fora | disputou e não elegeu |
| A um passo da próxima | falta ≤ 200 votos para a próxima cadeira |
| Partido com bancada | elegeu |
| Mapa de entrada | não lançou chapa na última municipal (ex.: PSB em Iracemápolis); usa o voto da última eleição geral como termômetro |

## 8. Limites de método (devem aparecer no app)

- Tudo é agregado por seção. Atribuir a uma pessoa o padrão da seção é falácia ecológica e violaria a LGPD.
- Perfil é do eleitorado inscrito, inclusive quem faltou.
- Voto de deputado/senador não se transfere para vereador.
- Mobilizar ausentes rende pouco sozinho (1/3 dos 3.241 ausentes daria ~80 votos a um partido médio). Não vender como estratégia isolada.
- Correlação alta entre candidatos pode ser dobradinha real ou só eleitorado parecido; confirmar em campo.

## 9. Números de controle de Iracemápolis

| Indicador | 2024 | 2026 |
|---|---|---|
| Seções / locais | 60 / 8 (idênticos nos dois anos) | 60 / 8 |
| Aptos | 17.604 | 17.627 |
| Comparecimento | 14.363 | 14.686 |
| Abstenção | 18,41% | 16,68% |
| Prefeito 2024 | Nelita (PL) 8.231 × Denise (PSD) 4.995; brancos 532; nulos 605 | — |
| Deputados 2026 | — | soma por cargo = 14.686 (DF e DE) |

Qualquer importação de Iracemápolis que não bata com estes totais está errada.
