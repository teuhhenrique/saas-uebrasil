# Dados de urna — Iracemápolis-SP (consolidado)

Arquivo único com todos os dados de urna processados no projeto **Análise de UE**: eleição geral de 2026 (1º turno, 04/10/2026, 60 urnas, arquivos BU/RDV/log) e eleição municipal de 2024 (1º turno, votação por seção do TSE). Gerado em 30/10/2026 a partir dos CSVs da pasta `dados/` (01 a 24).

Município TSE 65293 · Zona 243 · Pleito 2026 nº 3220 · 60 seções em 8 locais de votação.

## Sumário
1. Fontes e validações
2. Como os arquivos foram lidos
3. Números gerais
4. Locais de votação
5. Seções 2026: identificação da urna e carga
6. Seções 2026: comparecimento, abstenção e identificação
7. Seções 2026: calendário e operação (logs)
8. Ocorrências dos logs (alertas e erros)
9. Ritmo de votação
10. Resultado 2026: Presidente, Governador e Senador
11. Resultado 2026: votos por seção (majoritários)
12. Resultado 2026: Deputado Federal e Estadual
13. Resultado 2026: partidos por seção (proporcionais)
14. Perfil do eleitorado
15. Território: concentração e dobradinhas
16. Eleição municipal 2024
17. Limitações e cuidados
18. Apêndice A: votos de deputado por seção (2026)
19. Apêndice B: votos de vereador por seção (2024)

## 1. Fontes e validações

Fontes usadas:
- **Arquivos das 60 urnas de 2026** (`bu.dat`, `rdv.dat`, `vota.vsc`, `log.jez`), com o guia oficial do TSE "log do ecossistema" para interpretar os logs.
- **Correspondência esperada do TSE** (CESP_1t_SP_041020261259, com conferência SHA-512).
- **Eleitorado por seção** (eleitorado_eleicao) e **perfil do eleitor** de Iracemápolis.
- **Candidatos 2026** (consulta_cand_2026): nomes, partidos, situação.
- **Votação por seção 2024** (prefeito e vereador, 1º turno, SP).

Validações (todas aprovadas em 60 de 60 seções):

| Verificação | Resultado |
|---|---|
| Totais do BU = contagem do RDV (voto a voto) | 60/60 |
| Comparecimento do BU = votos computados no log | 60/60 |
| Nº da urna no BU = nº da urna no log | 60/60 |
| CESP: urna confere | 60/60 |
| CESP: local confere | 60/60 |
| CESP: cod carga confere | 60/60 |
| CESP: flashcard confere | 60/60 |
| CESP: data carga confere | 60/60 |
| CESP: maquina confere | 60/60 |
| CESP: tpm confere | 60/60 |
| CESP: instalacao confere | 60/60 |
| CESP: ST_CORRESP_ALTERADA = N (nenhuma urna substituída) | 60/60 |

Não houve urna de contingência, votação por cédula nem reimpressão de BU. A assinatura digital (`vota.vsc`) não foi verificada criptograficamente.

## 2. Como os arquivos foram lidos

- **bu.dat**: ASN.1 BER (envelope com OCTET STRING contendo o BU). Campos: versão do software, nº da urna, flashcard de carga, máquina/TPM/instalação que geraram a mídia, data e código de carga (24 dígitos), horários de abertura/encerramento/emissão, comparecimento, eleitores identificados sem biometria / por biometria / liberados manualmente pelo mesário, e resultados por eleição (6257 = Presidente; 6259 = demais cargos).
- Tipos de voto no BU: 1 nominal, 2 branco, 3 nulo, 4 legenda. Códigos de cargo: 1 Presidente, 3 Governador, 5 Senador (2 votos por eleitor em 2026), 6 Deputado Federal, 7 Deputado Estadual; no municipal, 11 Prefeito e 13 Vereador.
- **rdv.dat**: registro digital do voto, embaralhado (não identifica eleitor). Tipos: 1 legenda, 2 nominal, 3 branco, 4 nulo, 6 nulo por suspensão, 7 nulo por voto repetido.
- **log.jez**: ZIP com `logd.dat` (ISO-8859-1, campos separados por TAB, encadeados por MAC SipHash-4-6). Total de 338.128 linhas de log nas 60 urnas.
- 2024: arquivos de votação por seção do TSE (nr_votavel 95 = branco, 96 = nulo, 2 dígitos = legenda, ≥ 1000 = nominal).

## 3. Números gerais

| Indicador | 2024 (municipal) | 2026 (geral) |
|---|---|---|
| Eleitores aptos | 17.604 | 17.627 |
| Comparecimento | 14.363 | 14.686 |
| Abstenção | 3.241 | 2.941 |
| % abstenção | 18,41% | 16,68% |

2026 — identificação: 13.719 por biometria, 700 liberados pelo mesário, 267 sem biometria cadastrada. Modelos: UE2022: 35, UE2020: 25. Software: 10.23.0.0 - Praia da Barra do Cahy.

Logs: 338.128 linhas; 906 alertas e 6 erros (nenhum impediu a votação).

## 4. Locais de votação

| local | nome | nº seções | aptos 2026 | comp. 2026 | abst. 2026 | obrigatórios | % comp. 2026 | % abst. 2026 | aptos 2024 | comp. 2024 | % abst. 2024 | seções |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1112 | CRECHE MUNICIPAL VEREADOR LÁZARO MENDES DE LIMA | 3 | 819 | 698 | 121 | 773 | 85,23% | 14,77% | 804 | 668 | 16,92% | 107, 165, 179 |
| 1120 | CRECHE MUNICIPAL PREFEITO LUIZ ALVES DE OLIVEIRA | 5 | 1.443 | 1.219 | 224 | 1.396 | 84,48% | 15,52% | 1.449 | 1.170 | 19,25% | 45, 57, 64, 68, 85 |
| 1040 | E.M.E.F. BENEDITO CARLOS FREIRE | 10 | 3.274 | 2.743 | 531 | 3.123 | 83,78% | 16,22% | 3.262 | 2.703 | 17,14% | 47, 59, 66, 72, 78, 86, 96, 103, 173, 182 |
| 1023 | E.M.E.F. DR ANTONIO CANDIDO CAMARGO | 11 | 2.962 | 2.473 | 489 | 2.611 | 83,49% | 16,51% | 3.010 | 2.479 | 17,64% | 25, 26, 27, 34, 36, 39, 40, 89, 100, 164, 172 |
| 1031 | E.E. JOÃO OMETTO | 8 | 2.577 | 2.150 | 427 | 2.316 | 83,43% | 16,57% | 2.494 | 2.049 | 17,84% | 28, 29, 33, 41, 55, 56, 61, 185 |
| 1058 | E.M.E.F. DULCIDIA COSTA RIVABEN | 8 | 2.348 | 1.956 | 392 | 2.209 | 83,30% | 16,70% | 2.395 | 1.925 | 19,62% | 46, 73, 79, 91, 101, 109, 167, 181 |
| 1082 | E.M.E.F. DONA LEONTINA DE OLIVEIRA | 4 | 1.169 | 967 | 202 | 1.100 | 82,72% | 17,28% | 1.160 | 936 | 19,31% | 75, 76, 88, 108 |
| 1015 | E.E. CESARINO BORBA | 11 | 3.035 | 2.480 | 555 | 2.435 | 81,71% | 18,29% | 3.030 | 2.433 | 19,70% | 16, 17, 18, 19, 20, 21, 22, 23, 24, 32, 90 |

## 5. Seções 2026: identificação da urna e carga

Dados do BU conferidos com a correspondência esperada do TSE (CESP). Carga em 26–27/09/2026.

| secao | local | urna | modelo | flashcard | máquina mídia | TPM | instalação | carga | código de carga | impressora |
|---|---|---|---|---|---|---|---|---|---|---|
| 16 | 1015 | 2215198 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 08:10 | 631442362949381497620592 | 30193005 |
| 17 | 1015 | 2214968 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 08:17 | 591038433945830190704558 | 30194716 |
| 18 | 1015 | 2214680 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 08:23 | 489927435734536230073612 | 30192487 |
| 19 | 1015 | 2214580 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 08:28 | 863765928872263441420047 | 30192317 |
| 20 | 1015 | 2215070 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 08:34 | 96088237495309007007080 | 30193010 |
| 21 | 1015 | 2214168 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 08:45 | 298008545315665497843186 | 30189802 |
| 22 | 1015 | 2213755 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 09:06 | 803159169966997625300251 | 30189747 |
| 23 | 1015 | 2212606 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 09:11 | 298008768615226650251687 | 30192452 |
| 24 | 1015 | 2216094 | UE2020 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:10 | 793058371165737752894674 | 30194507 |
| 25 | 1023 | 2300704 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:44 | 459624146931947558974794 | 30525701 |
| 26 | 1023 | 2363652 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:48 | 96088895695868866861954 | 30511104 |
| 27 | 1023 | 2363259 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:52 | 217200120307653062420281 | 30508100 |
| 28 | 1031 | 2347774 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 14:00 | 702149727856993642796326 | 30642200 |
| 29 | 1031 | 2384982 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 15:59 | 843563971670328247084548 | 30654273 |
| 32 | 1015 | 2370321 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:35 | 55684487391523972181990 | 30507660 |
| 33 | 1031 | 2298113 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 16:07 | 813260352967812438776406 | 30584298 |
| 34 | 1023 | 2308148 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:58 | 964775613082827033911534 | 30572344 |
| 36 | 1023 | 2287992 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 11:04 | 944573815780185755466069 | 30564762 |
| 39 | 1023 | 2348004 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:26 | 338412532419111299974627 | 30642872 |
| 40 | 1023 | 2400533 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:30 | 237402516409686357938882 | 30653089 |
| 41 | 1031 | 2387963 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 16:10 | 197098586505799214570435 | 30655709 |
| 45 | 1120 | 2347905 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:45 | 85987916289979350134544 | 30642248 |
| 46 | 1058 | 2214274 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:39 | 399018334520607502601976 | 30190411 |
| 47 | 1040 | 2209400 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:06 | 318210367212049685229408 | 30242141 |
| 55 | 1031 | 2397693 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 16:13 | 247503149310054875542945 | 30529104 |
| 56 | 1031 | 2363238 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 16:18 | 883967893974045374894311 | 30528099 |
| 57 | 1120 | 2298006 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:49 | 914270034872080097651165 | 30583074 |
| 59 | 1040 | 2214666 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:11 | 924371263373390198280178 | 30192475 |
| 61 | 1031 | 2397675 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 16:21 | 651644183051411682185936 | 30528714 |
| 64 | 1120 | 2364292 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:55 | 550634412736530754612973 | 30508441 |
| 66 | 1040 | 2214181 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:14 | 257604330806936946579746 | 30189844 |
| 68 | 1120 | 2400546 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 14:00 | 924371227173211334888544 | 30642098 |
| 72 | 1040 | 2064973 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:17 | 540533254135432333088857 | 30063046 |
| 73 | 1058 | 2216059 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:43 | 833462651664716511166986 | 30194659 |
| 75 | 1082 | 2364394 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:43 | 227301261903642722401609 | 30644798 |
| 76 | 1082 | 2297992 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:48 | 409119551421175065323868 | 30562416 |
| 78 | 1040 | 2215107 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:20 | 510230880932007537647803 | 30194229 |
| 79 | 1058 | 2216025 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 08:35 | 429321900623703424600616 | 30194457 |
| 85 | 1120 | 2282568 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 16:00 | 469725575727970742626497 | 30582627 |
| 86 | 1040 | 2215651 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:24 | 217200431502986772153152 | 30194319 |
| 88 | 1082 | 2387607 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:52 | 126391560793561550338479 | 30653134 |
| 89 | 1023 | 2308186 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:38 | 449523990430453202583141 | 30583051 |
| 90 | 1015 | 2374221 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:40 | 156694781201364590708773 | 30511705 |
| 91 | 1058 | 2215346 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 08:48 | 419220154822995448630528 | 30193150 |
| 96 | 1040 | 2214808 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:27 | 954674240276937725411221 | 30189840 |
| 100 | 1023 | 2374019 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:45 | 540533639840430431760297 | 30508335 |
| 101 | 1058 | 2215552 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 09:06 | 560735765237755908496279 | 30194359 |
| 103 | 1040 | 2214966 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:30 | 328311749413901998210448 | 30188720 |
| 107 | 1112 | 2363218 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:26 | 813260671062597506712582 | 30642881 |
| 108 | 1082 | 2287162 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:59 | 813260785562744290958513 | 30556616 |
| 109 | 1058 | 2214682 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 09:11 | 25381102983951494228884 | 30192477 |
| 164 | 1023 | 2392567 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:49 | 621341578248798537870683 | 30528337 |
| 165 | 1112 | 2297184 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:31 | 651644719046174230600040 | 30552772 |
| 167 | 1058 | 2364316 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:35 | 540533828135017302183132 | 30643060 |
| 172 | 1023 | 2298410 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:55 | 65785864892049161949149 | 30582678 |
| 173 | 1040 | 2215008 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:34 | 409119310021268532931169 | 30189750 |
| 179 | 1112 | 2298562 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 13:39 | 116290683392190074548436 | 30574555 |
| 181 | 1058 | 2260700 | UE2022 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 10:39 | 762755522357511839856002 | 30562349 |
| 182 | 1040 | 2215208 | UE2020 | 73FA0CDF | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 26/09 15:37 | 752654624956823365569225 | 30193161 |
| 185 | 1031 | 2282408 | UE2022 | 714BA322 | ZSP243STD01 | 457D681E51CC02A433D5 | DFBFBE87 | 27/09 16:25 | 924371123078960754306433 | 30547529 |

## 6. Seções 2026: comparecimento, abstenção e identificação

| secao | local | aptos | comp. | abst. | % abst. | aptos c/ bio | biometria | liberado mesário | sem bio | facult. idade | aptos 2024 | comp. 2024 | % abst. 2024 | Δ abst. (p.p.) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 16 | 1015 | 271 | 228 | 43 | 15,87% | 263 | 206 | 19 | 3 | 53 | 271 | 218 | 19,56% | -3,69 |
| 17 | 1015 | 271 | 217 | 54 | 19,93% | 255 | 198 | 16 | 3 | 42 | 271 | 218 | 19,56% | 0,37 |
| 18 | 1015 | 275 | 206 | 69 | 25,09% | 257 | 176 | 24 | 6 | 61 | 272 | 205 | 24,63% | 0,46 |
| 19 | 1015 | 271 | 211 | 60 | 22,14% | 262 | 185 | 25 | 1 | 62 | 271 | 210 | 22,51% | -0,37 |
| 20 | 1015 | 276 | 225 | 51 | 18,48% | 264 | 205 | 17 | 3 | 68 | 273 | 214 | 21,61% | -3,13 |
| 21 | 1015 | 275 | 216 | 59 | 21,45% | 260 | 194 | 18 | 4 | 80 | 273 | 206 | 24,54% | -3,09 |
| 22 | 1015 | 273 | 225 | 48 | 17,58% | 263 | 208 | 16 | 1 | 56 | 272 | 224 | 17,65% | -0,07 |
| 23 | 1015 | 276 | 234 | 42 | 15,22% | 264 | 211 | 20 | 3 | 60 | 272 | 230 | 15,44% | -0,22 |
| 24 | 1015 | 300 | 248 | 52 | 17,33% | 292 | 222 | 21 | 5 | 81 | 306 | 255 | 16,67% | 0,66 |
| 25 | 1023 | 268 | 219 | 49 | 18,28% | 259 | 196 | 18 | 5 | 64 | 268 | 217 | 19,03% | -0,75 |
| 26 | 1023 | 267 | 208 | 59 | 22,10% | 261 | 190 | 14 | 4 | 78 | 265 | 210 | 20,75% | 1,35 |
| 27 | 1023 | 269 | 198 | 71 | 26,39% | 256 | 172 | 18 | 8 | 99 | 265 | 213 | 19,62% | 6,77 |
| 28 | 1031 | 321 | 253 | 68 | 21,18% | 292 | 226 | 20 | 7 | 92 | 314 | 241 | 23,25% | -2,07 |
| 29 | 1031 | 323 | 270 | 53 | 16,41% | 306 | 252 | 10 | 8 | 43 | 311 | 265 | 14,79% | 1,62 |
| 32 | 1015 | 274 | 246 | 28 | 10,22% | 266 | 232 | 10 | 4 | 7 | 282 | 244 | 13,48% | -3,26 |
| 33 | 1031 | 322 | 286 | 36 | 11,18% | 304 | 270 | 10 | 6 | 16 | 322 | 282 | 12,42% | -1,24 |
| 34 | 1023 | 269 | 232 | 37 | 13,75% | 259 | 218 | 6 | 8 | 10 | 275 | 245 | 10,91% | 2,84 |
| 36 | 1023 | 264 | 233 | 31 | 11,74% | 257 | 219 | 8 | 6 | 15 | 262 | 231 | 11,83% | -0,09 |
| 39 | 1023 | 263 | 227 | 36 | 13,69% | 255 | 216 | 8 | 3 | 11 | 264 | 232 | 12,12% | 1,57 |
| 40 | 1023 | 266 | 222 | 44 | 16,54% | 262 | 210 | 11 | 1 | 37 | 271 | 217 | 19,93% | -3,39 |
| 41 | 1031 | 322 | 277 | 45 | 13,98% | 302 | 261 | 11 | 5 | 19 | 332 | 278 | 16,27% | -2,29 |
| 45 | 1120 | 293 | 256 | 37 | 12,63% | 280 | 242 | 7 | 7 | 11 | 291 | 241 | 17,18% | -4,55 |
| 46 | 1058 | 283 | 244 | 39 | 13,78% | 274 | 235 | 8 | 1 | 18 | 280 | 239 | 14,64% | -0,86 |
| 47 | 1040 | 330 | 271 | 59 | 17,88% | 309 | 258 | 7 | 6 | 18 | 326 | 269 | 17,48% | 0,40 |
| 55 | 1031 | 324 | 263 | 61 | 18,83% | 307 | 241 | 16 | 6 | 25 | 336 | 274 | 18,45% | 0,38 |
| 56 | 1031 | 324 | 284 | 40 | 12,35% | 300 | 258 | 19 | 7 | 17 | 330 | 275 | 16,67% | -4,32 |
| 57 | 1120 | 286 | 249 | 37 | 12,94% | 270 | 231 | 11 | 7 | 12 | 289 | 235 | 18,69% | -5,75 |
| 59 | 1040 | 328 | 282 | 46 | 14,02% | 318 | 269 | 10 | 3 | 10 | 326 | 294 | 9,82% | 4,20 |
| 61 | 1031 | 318 | 261 | 57 | 17,92% | 302 | 248 | 8 | 5 | 22 | 314 | 252 | 19,75% | -1,83 |
| 64 | 1120 | 287 | 245 | 42 | 14,63% | 272 | 233 | 5 | 7 | 8 | 290 | 235 | 18,97% | -4,34 |
| 66 | 1040 | 326 | 287 | 39 | 11,96% | 300 | 272 | 6 | 9 | 9 | 327 | 284 | 13,15% | -1,19 |
| 68 | 1120 | 291 | 238 | 53 | 18,21% | 275 | 223 | 9 | 6 | 5 | 290 | 224 | 22,76% | -4,55 |
| 72 | 1040 | 330 | 259 | 71 | 21,52% | 322 | 250 | 7 | 2 | 28 | 328 | 263 | 19,82% | 1,70 |
| 73 | 1058 | 288 | 224 | 64 | 22,22% | 272 | 209 | 12 | 3 | 19 | 280 | 216 | 22,86% | -0,64 |
| 75 | 1082 | 293 | 234 | 59 | 20,14% | 274 | 223 | 6 | 5 | 10 | 284 | 230 | 19,01% | 1,13 |
| 76 | 1082 | 293 | 257 | 36 | 12,29% | 272 | 241 | 13 | 3 | 17 | 285 | 234 | 17,89% | -5,60 |
| 78 | 1040 | 328 | 277 | 51 | 15,55% | 307 | 264 | 8 | 5 | 18 | 326 | 276 | 15,34% | 0,21 |
| 79 | 1058 | 286 | 240 | 46 | 16,08% | 270 | 226 | 11 | 3 | 31 | 282 | 236 | 16,31% | -0,23 |
| 85 | 1120 | 286 | 231 | 55 | 19,23% | 268 | 216 | 14 | 1 | 9 | 289 | 235 | 18,69% | 0,54 |
| 86 | 1040 | 326 | 285 | 41 | 12,58% | 309 | 272 | 9 | 4 | 6 | 324 | 268 | 17,28% | -4,70 |
| 88 | 1082 | 291 | 237 | 54 | 18,56% | 277 | 218 | 13 | 6 | 11 | 285 | 234 | 17,89% | 0,67 |
| 89 | 1023 | 263 | 212 | 51 | 19,39% | 216 | 198 | 4 | 10 | 4 | 262 | 201 | 23,28% | -3,89 |
| 90 | 1015 | 273 | 224 | 49 | 17,95% | 247 | 207 | 10 | 7 | 21 | 267 | 209 | 21,72% | -3,77 |
| 91 | 1058 | 284 | 229 | 55 | 19,37% | 271 | 220 | 5 | 4 | 22 | 277 | 213 | 23,10% | -3,73 |
| 96 | 1040 | 329 | 278 | 51 | 15,50% | 304 | 265 | 7 | 6 | 12 | 327 | 277 | 15,29% | 0,21 |
| 100 | 1023 | 307 | 271 | 36 | 11,73% | 304 | 259 | 10 | 2 | 11 | 330 | 271 | 17,88% | -6,15 |
| 101 | 1058 | 299 | 248 | 51 | 17,06% | 297 | 235 | 13 | 0 | 13 | 324 | 257 | 20,68% | -3,62 |
| 103 | 1040 | 324 | 273 | 51 | 15,74% | 321 | 261 | 11 | 1 | 9 | 326 | 262 | 19,63% | -3,89 |
| 107 | 1112 | 355 | 307 | 48 | 13,52% | 355 | 297 | 9 | 1 | 29 | 372 | 316 | 15,05% | -1,53 |
| 108 | 1082 | 292 | 239 | 53 | 18,15% | 292 | 225 | 14 | 0 | 27 | 306 | 238 | 22,22% | -4,07 |
| 109 | 1058 | 334 | 294 | 40 | 11,98% | 334 | 276 | 17 | 1 | 16 | 360 | 298 | 17,22% | -5,24 |
| 164 | 1023 | 264 | 229 | 35 | 13,26% | 242 | 220 | 3 | 6 | 8 | 264 | 217 | 17,80% | -4,54 |
| 165 | 1112 | 233 | 200 | 33 | 14,16% | 233 | 184 | 16 | 0 | 11 | 215 | 181 | 15,81% | -1,65 |
| 167 | 1058 | 288 | 239 | 49 | 17,01% | 288 | 230 | 9 | 0 | 14 | 311 | 246 | 20,90% | -3,89 |
| 172 | 1023 | 262 | 222 | 40 | 15,27% | 262 | 218 | 3 | 1 | 7 | 284 | 225 | 20,77% | -5,50 |
| 173 | 1040 | 330 | 278 | 52 | 15,76% | 330 | 263 | 14 | 1 | 18 | 328 | 269 | 17,99% | -2,23 |
| 179 | 1112 | 231 | 191 | 40 | 17,32% | 210 | 169 | 8 | 14 | 3 | 217 | 171 | 21,20% | -3,88 |
| 181 | 1058 | 286 | 238 | 48 | 16,78% | 273 | 231 | 3 | 4 | 3 | 281 | 220 | 21,71% | -4,93 |
| 182 | 1040 | 323 | 253 | 70 | 21,67% | 270 | 231 | 11 | 11 | 8 | 324 | 241 | 25,62% | -3,95 |
| 185 | 1031 | 323 | 256 | 67 | 20,74% | 291 | 234 | 14 | 8 | 18 | 235 | 182 | 22,55% | -1,81 |

## 7. Seções 2026: calendário e operação (logs)

| secao | zerésima | abertura | 1º eleitor | último voto | encerramento | BU gerado | duração (min) | voto mediana (s) | voto p90 (s) | boots | linhas log | alertas | erros |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 16 | 07:27 | 08:00 | 08:04 | 16:34 | 17:00 | 17:04 | 541,6 | 51 | 103 | 5 | 5.527 | 4 | 0 |
| 17 | 07:18 | 08:00 | 08:06 | 16:33 | 17:00 | 17:04 | 541,4 | 52 | 115 | 4 | 5.255 | 14 | 0 |
| 18 | 07:18 | 08:00 | 08:07 | 16:55 | 17:01 | 17:05 | 542,4 | 56 | 107 | 4 | 5.020 | 10 | 0 |
| 19 | 07:23 | 08:00 | 08:07 | 16:50 | 17:00 | 17:05 | 541,4 | 55 | 97 | 4 | 5.224 | 18 | 0 |
| 20 | 07:52 | 08:00 | 08:05 | 16:51 | 17:01 | 17:06 | 542,1 | 61 | 109 | 4 | 5.331 | 4 | 0 |
| 21 | 07:22 | 08:00 | 08:00 | 16:50 | 17:01 | 17:04 | 542,0 | 54 | 116 | 4 | 5.151 | 11 | 0 |
| 22 | 07:16 | 08:00 | 08:07 | 16:41 | 17:00 | 17:03 | 541,2 | 57 | 114 | 4 | 5.405 | 13 | 0 |
| 23 | 07:19 | 08:00 | 08:06 | 16:35 | 17:02 | 17:04 | 542,5 | 55 | 109 | 4 | 5.674 | 16 | 0 |
| 24 | 07:28 | 08:00 | 08:06 | 16:47 | 17:01 | 17:04 | 541,6 | 54 | 98 | 4 | 5.916 | 16 | 0 |
| 25 | 07:22 | 08:00 | 08:05 | 16:55 | 17:02 | 17:06 | 542,7 | 58 | 106 | 5 | 5.499 | 8 | 1 |
| 26 | 07:42 | 08:00 | 08:08 | 16:54 | 17:01 | 17:06 | 542,6 | 62 | 118 | 4 | 5.228 | 6 | 0 |
| 27 | 07:15 | 08:00 | 08:05 | 16:43 | 17:00 | 17:06 | 541,6 | 62 | 119 | 4 | 4.968 | 7 | 0 |
| 28 | 07:42 | 08:00 | 08:02 | 16:58 | 17:00 | 17:04 | 541,7 | 59 | 118 | 4 | 6.222 | 15 | 0 |
| 29 | 07:19 | 08:00 | 08:01 | 16:53 | 17:01 | 17:05 | 542,2 | 52 | 96 | 4 | 6.179 | 10 | 0 |
| 32 | 07:50 | 08:00 | 08:09 | 17:01 | 17:02 | 17:06 | 542,6 | 50 | 80 | 4 | 5.745 | 16 | 1 |
| 33 | 07:13 | 08:00 | 08:05 | 16:48 | 17:02 | 17:05 | 543,0 | 52 | 96 | 4 | 6.513 | 19 | 0 |
| 34 | 07:13 | 08:00 | 08:02 | 16:51 | 17:00 | 17:03 | 540,6 | 48 | 85 | 4 | 5.081 | 6 | 0 |
| 36 | 07:14 | 08:00 | 08:02 | 16:41 | 17:01 | 17:05 | 541,8 | 49 | 82 | 4 | 5.147 | 17 | 0 |
| 39 | 07:17 | 08:00 | 08:01 | 16:46 | 17:00 | 17:03 | 540,6 | 52 | 100 | 4 | 5.109 | 5 | 0 |
| 40 | 07:23 | 08:00 | 08:02 | 16:46 | 17:05 | 17:08 | 545,6 | 50 | 108 | 4 | 5.304 | 10 | 0 |
| 41 | 07:40 | 08:00 | 08:03 | 16:47 | 17:01 | 17:04 | 541,4 | 52 | 85 | 4 | 6.163 | 11 | 0 |
| 45 | 07:24 | 08:00 | 08:01 | 17:00 | 17:01 | 17:05 | 541,9 | 47 | 84 | 4 | 5.709 | 13 | 0 |
| 46 | 07:23 | 08:00 | 08:02 | 16:57 | 17:05 | 17:10 | 545,7 | 48 | 92 | 4 | 5.474 | 15 | 1 |
| 47 | 07:13 | 08:00 | 08:02 | 17:21 | 17:34 | 17:38 | 575,8 | 51 | 89 | 4 | 6.306 | 58 | 0 |
| 55 | 07:28 | 08:00 | 08:07 | 16:48 | 17:01 | 17:08 | 542,4 | 48 | 97 | 4 | 5.980 | 25 | 0 |
| 56 | 07:29 | 08:00 | 08:04 | 16:51 | 17:01 | 17:06 | 542,5 | 47 | 81 | 6 | 6.408 | 9 | 0 |
| 57 | 07:14 | 08:00 | 08:02 | 16:50 | 17:00 | 17:03 | 541,0 | 49 | 78 | 4 | 5.641 | 18 | 0 |
| 59 | 07:19 | 08:00 | 08:03 | 16:54 | 17:00 | 17:04 | 541,5 | 50 | 86 | 4 | 6.497 | 14 | 0 |
| 61 | 07:27 | 08:00 | 08:02 | 16:53 | 17:00 | 17:03 | 540,7 | 52 | 92 | 4 | 5.845 | 13 | 0 |
| 64 | 07:20 | 08:00 | 08:02 | 16:51 | 17:01 | 17:06 | 541,6 | 48 | 90 | 4 | 5.491 | 18 | 0 |
| 66 | 07:29 | 08:00 | 08:04 | 16:54 | 17:02 | 17:06 | 542,9 | 51 | 100 | 4 | 6.390 | 9 | 0 |
| 68 | 07:22 | 08:00 | 08:04 | 16:48 | 17:00 | 17:04 | 540,5 | 47 | 84 | 4 | 5.261 | 13 | 0 |
| 72 | 07:26 | 08:00 | 08:03 | 17:01 | 17:04 | 17:10 | 545,4 | 53 | 96 | 4 | 5.827 | 7 | 0 |
| 73 | 07:26 | 08:00 | 08:02 | 16:52 | 17:01 | 17:04 | 542,3 | 49 | 81 | 4 | 5.199 | 7 | 0 |
| 75 | 07:28 | 08:00 | 08:00 | 16:52 | 12:28 | 17:12 | 542,8 | 50 | 82 | 4 | 5.582 | 18 | 2 |
| 76 | 07:22 | 08:00 | 08:02 | 17:02 | 17:02 | 17:05 | 543,3 | 50 | 92 | 4 | 5.867 | 8 | 0 |
| 78 | 07:37 | 08:00 | 08:05 | 16:55 | 17:01 | 17:06 | 543,3 | 52 | 88 | 4 | 6.208 | 25 | 0 |
| 79 | 07:14 | 08:01 | 08:02 | 16:52 | 17:01 | 17:05 | 540,4 | 52 | 86 | 4 | 5.382 | 7 | 0 |
| 85 | 07:22 | 08:00 | 08:01 | 16:47 | 17:01 | 17:07 | 542,7 | 50 | 86 | 4 | 5.265 | 8 | 0 |
| 86 | 07:31 | 08:00 | 08:04 | 17:02 | 17:03 | 17:07 | 543,9 | 51 | 84 | 4 | 6.202 | 7 | 0 |
| 88 | 07:29 | 08:00 | 08:04 | 16:56 | 17:01 | 17:05 | 542,6 | 52 | 99 | 4 | 5.476 | 12 | 0 |
| 89 | 07:07 | 08:00 | 08:03 | 16:52 | 17:00 | 17:06 | 541,2 | 49 | 82 | 4 | 4.982 | 38 | 0 |
| 90 | 07:45 | 08:00 | 08:01 | 16:59 | 17:04 | 17:07 | 544,9 | 50 | 85 | 4 | 5.205 | 29 | 0 |
| 91 | 07:16 | 08:00 | 08:03 | 16:57 | 17:01 | 17:06 | 543,2 | 47 | 89 | 4 | 5.008 | 6 | 0 |
| 96 | 07:27 | 08:00 | 08:03 | 17:01 | 17:05 | 17:08 | 545,4 | 52 | 87 | 4 | 6.099 | 5 | 0 |
| 100 | 07:20 | 08:00 | 08:04 | 17:03 | 17:05 | 17:12 | 546,6 | 51 | 95 | 4 | 5.909 | 10 | 0 |
| 101 | 07:11 | 08:00 | 08:01 | 16:51 | 17:00 | 17:05 | 541,6 | 50 | 86 | 4 | 5.636 | 9 | 0 |
| 103 | 07:50 | 08:00 | 08:02 | 16:57 | 17:00 | 17:04 | 541,6 | 51 | 94 | 5 | 6.118 | 17 | 0 |
| 107 | 07:50 | 08:00 | 08:03 | 17:15 | 17:18 | 17:21 | 559,2 | 53 | 101 | 4 | 7.390 | 46 | 0 |
| 108 | 07:26 | 08:00 | 08:01 | 16:51 | 17:05 | 17:09 | 546,2 | 57 | 117 | 5 | 5.691 | 9 | 0 |
| 109 | 07:20 | 08:00 | 08:01 | 16:58 | 17:00 | 17:05 | 541,5 | 48 | 101 | 4 | 6.584 | 22 | 0 |
| 164 | 07:23 | 08:00 | 08:05 | 16:52 | 17:02 | 17:07 | 543,4 | 50 | 89 | 4 | 5.191 | 15 | 0 |
| 165 | 07:45 | 08:00 | 08:05 | 16:47 | 17:00 | 17:06 | 542,5 | 56 | 101 | 4 | 4.808 | 21 | 0 |
| 167 | 07:17 | 08:00 | 08:03 | 16:59 | 17:01 | 17:09 | 542,5 | 51 | 88 | 4 | 5.405 | 19 | 0 |
| 172 | 07:34 | 08:00 | 08:05 | 17:00 | 17:01 | 17:05 | 542,6 | 49 | 81 | 4 | 5.316 | 71 | 0 |
| 173 | 07:23 | 08:00 | 08:04 | 16:51 | 17:01 | 17:06 | 542,2 | 49 | 98 | 4 | 6.195 | 9 | 0 |
| 179 | 07:38 | 08:00 | 08:04 | 16:52 | 17:02 | 17:05 | 542,5 | 54 | 91 | 4 | 4.464 | 8 | 0 |
| 181 | 07:08 | 08:00 | 08:02 | 16:52 | 17:01 | 17:05 | 542,1 | 48 | 77 | 4 | 5.062 | 7 | 0 |
| 182 | 07:27 | 08:00 | 08:06 | 17:02 | 17:05 | 17:12 | 545,9 | 51 | 84 | 4 | 5.562 | 10 | 1 |
| 185 | 07:25 | 08:00 | 08:04 | 17:01 | 17:11 | 17:15 | 552,4 | 51 | 85 | 4 | 5.832 | 15 | 0 |

Indicadores de atendimento por seção (contagens de eventos no log):

| secao | id título | id CPF | justif. | id inválido | não encontrado | já votou | já justificou | sem idade mín. | suspensões | leituras digital | timeouts digital | hab. cancelada bio | tecla indevida | corrigiu | inativ. 45s | áudio | mesários | impressora |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 16 | 227 | 1 | 0 | 3 | 0 | 0 | 0 | 0 | 0 | 357 | 19 | 0 | 704 | 14 | 5 | 0 | 8 | 0 |
| 17 | 221 | 0 | 1 | 7 | 0 | 1 | 0 | 0 | 0 | 347 | 14 | 2 | 640 | 17 | 6 | 0 | 8 | 0 |
| 18 | 218 | 1 | 10 | 7 | 1 | 1 | 0 | 0 | 0 | 320 | 4 | 1 | 500 | 15 | 3 | 0 | 8 | 0 |
| 19 | 212 | 0 | 1 | 11 | 0 | 0 | 0 | 0 | 1 | 353 | 14 | 0 | 550 | 13 | 5 | 0 | 8 | 0 |
| 20 | 231 | 1 | 3 | 2 | 1 | 1 | 0 | 0 | 0 | 355 | 8 | 0 | 544 | 20 | 4 | 0 | 8 | 0 |
| 21 | 219 | 1 | 3 | 3 | 1 | 0 | 0 | 0 | 0 | 331 | 6 | 0 | 558 | 12 | 7 | 0 | 8 | 0 |
| 22 | 230 | 2 | 3 | 8 | 1 | 0 | 0 | 0 | 0 | 333 | 3 | 0 | 620 | 20 | 4 | 0 | 8 | 0 |
| 23 | 242 | 0 | 7 | 7 | 0 | 0 | 0 | 0 | 0 | 372 | 18 | 0 | 666 | 23 | 7 | 0 | 8 | 0 |
| 24 | 260 | 0 | 8 | 4 | 0 | 0 | 0 | 0 | 0 | 388 | 14 | 2 | 592 | 27 | 6 | 1 | 8 | 0 |
| 25 | 217 | 10 | 5 | 3 | 2 | 0 | 0 | 0 | 0 | 344 | 7 | 0 | 769 | 3 | 11 | 0 | 8 | 2 |
| 26 | 207 | 5 | 0 | 3 | 3 | 0 | 0 | 0 | 0 | 327 | 12 | 1 | 722 | 12 | 5 | 0 | 8 | 0 |
| 27 | 198 | 1 | 0 | 6 | 1 | 0 | 0 | 0 | 0 | 314 | 4 | 0 | 653 | 16 | 9 | 0 | 8 | 0 |
| 28 | 261 | 0 | 2 | 10 | 0 | 0 | 0 | 0 | 0 | 416 | 25 | 3 | 712 | 11 | 7 | 0 | 8 | 0 |
| 29 | 279 | 0 | 5 | 8 | 0 | 1 | 0 | 0 | 0 | 377 | 4 | 0 | 730 | 24 | 1 | 1 | 8 | 0 |
| 32 | 284 | 2 | 31 | 5 | 1 | 0 | 5 | 0 | 0 | 340 | 13 | 1 | 575 | 16 | 4 | 0 | 8 | 0 |
| 33 | 295 | 0 | 7 | 13 | 0 | 0 | 0 | 0 | 0 | 410 | 6 | 0 | 848 | 16 | 5 | 0 | 8 | 0 |
| 34 | 236 | 1 | 2 | 5 | 0 | 0 | 0 | 0 | 0 | 291 | 5 | 0 | 538 | 10 | 1 | 0 | 8 | 0 |
| 36 | 234 | 1 | 0 | 12 | 1 | 0 | 0 | 0 | 1 | 305 | 5 | 0 | 498 | 23 | 4 | 0 | 8 | 0 |
| 39 | 230 | 1 | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 284 | 5 | 1 | 598 | 21 | 1 | 0 | 8 | 0 |
| 40 | 256 | 10 | 36 | 7 | 5 | 0 | 0 | 0 | 0 | 295 | 6 | 1 | 586 | 22 | 4 | 0 | 7 | 0 |
| 41 | 281 | 3 | 6 | 10 | 0 | 0 | 0 | 0 | 0 | 376 | 2 | 0 | 633 | 24 | 2 | 0 | 8 | 0 |
| 45 | 164 | 111 | 10 | 12 | 6 | 0 | 0 | 0 | 0 | 325 | 3 | 0 | 663 | 19 | 5 | 0 | 8 | 0 |
| 46 | 251 | 1 | 2 | 9 | 1 | 2 | 0 | 0 | 0 | 326 | 10 | 2 | 559 | 21 | 4 | 0 | 8 | 0 |
| 47 | 299 | 4 | 0 | 26 | 1 | 0 | 0 | 0 | 0 | 381 | 11 | 25 | 811 | 13 | 0 | 0 | 8 | 0 |
| 55 | 274 | 0 | 6 | 12 | 0 | 0 | 0 | 0 | 0 | 366 | 6 | 4 | 596 | 22 | 11 | 3 | 8 | 0 |
| 56 | 287 | 3 | 3 | 8 | 2 | 0 | 0 | 0 | 0 | 382 | 8 | 0 | 683 | 35 | 0 | 0 | 8 | 0 |
| 57 | 240 | 29 | 17 | 15 | 2 | 0 | 0 | 0 | 0 | 324 | 4 | 1 | 643 | 11 | 3 | 0 | 8 | 0 |
| 59 | 299 | 10 | 20 | 9 | 3 | 0 | 0 | 1 | 0 | 383 | 1 | 1 | 820 | 28 | 1 | 0 | 8 | 0 |
| 61 | 274 | 22 | 28 | 7 | 6 | 0 | 0 | 1 | 0 | 322 | 6 | 0 | 625 | 24 | 5 | 0 | 8 | 0 |
| 64 | 242 | 10 | 5 | 10 | 0 | 0 | 0 | 0 | 0 | 307 | 2 | 1 | 686 | 27 | 6 | 0 | 8 | 0 |
| 66 | 294 | 10 | 14 | 5 | 1 | 0 | 0 | 0 | 0 | 345 | 3 | 0 | 920 | 22 | 3 | 1 | 8 | 0 |
| 68 | 218 | 30 | 2 | 9 | 2 | 0 | 0 | 0 | 0 | 291 | 6 | 0 | 584 | 18 | 6 | 0 | 7 | 0 |
| 72 | 313 | 5 | 57 | 5 | 1 | 0 | 0 | 0 | 0 | 335 | 5 | 0 | 572 | 11 | 1 | 0 | 8 | 0 |
| 73 | 260 | 0 | 35 | 6 | 0 | 0 | 0 | 0 | 0 | 290 | 0 | 0 | 429 | 20 | 6 | 0 | 8 | 0 |
| 75 | 235 | 33 | 26 | 14 | 5 | 1 | 0 | 0 | 0 | 303 | 1 | 0 | 592 | 27 | 8 | 0 | 7 | 0 |
| 76 | 265 | 0 | 7 | 6 | 0 | 0 | 0 | 0 | 0 | 353 | 1 | 0 | 664 | 16 | 4 | 1 | 8 | 0 |
| 78 | 288 | 6 | 6 | 17 | 3 | 0 | 0 | 0 | 0 | 377 | 12 | 6 | 745 | 33 | 0 | 0 | 8 | 0 |
| 79 | 260 | 0 | 19 | 4 | 0 | 0 | 0 | 0 | 0 | 321 | 7 | 0 | 557 | 20 | 3 | 0 | 8 | 0 |
| 85 | 244 | 8 | 16 | 4 | 1 | 0 | 0 | 0 | 0 | 322 | 15 | 0 | 539 | 19 | 1 | 0 | 8 | 0 |
| 86 | 284 | 10 | 9 | 4 | 0 | 0 | 0 | 0 | 0 | 339 | 2 | 0 | 784 | 29 | 4 | 0 | 8 | 0 |
| 88 | 204 | 41 | 4 | 10 | 2 | 0 | 0 | 0 | 0 | 319 | 4 | 0 | 683 | 23 | 5 | 0 | 8 | 0 |
| 89 | 234 | 29 | 46 | 35 | 5 | 0 | 0 | 0 | 0 | 264 | 3 | 0 | 435 | 27 | 2 | 0 | 8 | 0 |
| 90 | 223 | 41 | 34 | 15 | 2 | 0 | 0 | 0 | 3 | 307 | 7 | 1 | 490 | 27 | 7 | 0 | 8 | 0 |
| 91 | 242 | 0 | 11 | 5 | 0 | 0 | 0 | 0 | 0 | 292 | 5 | 0 | 437 | 19 | 4 | 0 | 8 | 0 |
| 96 | 252 | 35 | 5 | 3 | 3 | 0 | 0 | 0 | 0 | 362 | 3 | 0 | 757 | 25 | 2 | 0 | 8 | 0 |
| 100 | 273 | 0 | 0 | 6 | 0 | 0 | 0 | 0 | 0 | 362 | 13 | 2 | 599 | 17 | 9 | 0 | 8 | 0 |
| 101 | 250 | 3 | 1 | 7 | 1 | 0 | 0 | 0 | 0 | 353 | 4 | 0 | 564 | 16 | 2 | 0 | 8 | 0 |
| 103 | 280 | 3 | 7 | 15 | 1 | 0 | 0 | 0 | 0 | 359 | 0 | 0 | 588 | 32 | 6 | 0 | 8 | 0 |
| 107 | 313 | 0 | 0 | 28 | 0 | 1 | 0 | 0 | 2 | 412 | 4 | 1 | 1370 | 26 | 10 | 0 | 8 | 0 |
| 108 | 210 | 34 | 2 | 5 | 0 | 1 | 0 | 0 | 0 | 324 | 3 | 0 | 768 | 14 | 6 | 0 | 8 | 0 |
| 109 | 295 | 0 | 0 | 21 | 0 | 0 | 0 | 0 | 0 | 399 | 15 | 0 | 726 | 33 | 6 | 0 | 8 | 0 |
| 164 | 244 | 0 | 1 | 9 | 0 | 0 | 0 | 0 | 0 | 330 | 6 | 3 | 491 | 17 | 3 | 0 | 8 | 0 |
| 165 | 211 | 0 | 9 | 17 | 0 | 0 | 0 | 0 | 1 | 307 | 10 | 0 | 488 | 26 | 4 | 0 | 4 | 0 |
| 167 | 240 | 0 | 0 | 12 | 0 | 0 | 0 | 0 | 0 | 335 | 8 | 1 | 595 | 26 | 4 | 0 | 8 | 0 |
| 172 | 284 | 4 | 1 | 4 | 0 | 0 | 0 | 0 | 0 | 324 | 10 | 65 | 492 | 16 | 3 | 0 | 8 | 0 |
| 173 | 274 | 5 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 383 | 3 | 0 | 694 | 20 | 4 | 2 | 8 | 0 |
| 179 | 216 | 0 | 23 | 6 | 0 | 0 | 0 | 0 | 0 | 238 | 3 | 0 | 415 | 22 | 1 | 0 | 8 | 0 |
| 181 | 230 | 10 | 0 | 5 | 0 | 0 | 0 | 0 | 0 | 275 | 5 | 0 | 477 | 24 | 4 | 0 | 8 | 1 |
| 182 | 274 | 0 | 16 | 6 | 0 | 1 | 0 | 0 | 0 | 324 | 9 | 2 | 468 | 28 | 2 | 0 | 7 | 0 |
| 185 | 275 | 8 | 26 | 10 | 0 | 0 | 0 | 0 | 0 | 344 | 12 | 0 | 567 | 23 | 3 | 1 | 7 | 0 |

Testes pós-carga (ATUE): 60/60 urnas testadas com sucesso; 5 erros de teste registrados (seções 32, 46, 75, 182), todos resolvidos antes da eleição.

## 8. Ocorrências dos logs (alertas e erros)

Total: 912 ocorrências (906 ALERTA, 6 ERRO). Números de título de mesário foram omitidos (dado pessoal).

### Os 6 erros

| secao | data/hora | módulo | mensagem |
|---|---|---|---|
| 25 | 03/10/2026 08:53:46 | GAP | Impressora desconectada |
| 32 | 27/09/2026 10:43:06 | ATUE | Teclado TM - Na tecla 8: Falha do teste: Tecla esperada 1. Tecla pressionada 8 |
| 46 | 26/09/2026 15:46:13 | ATUE | Teclado TM - Timeout no teste do terminal do mesário: Número de tentativas excedido |
| 75 | 27/09/2026 10:53:03 | ATUE | Teclado TM - Na tecla 0: Falha do teste: Tecla esperada CONFIRMA. Tecla pressionada 0 |
| 75 | 27/09/2026 10:59:04 | ATUE | Teclado TM - Na tecla CORRIGE: Falha do teste: Tecla esperada 0. Tecla pressionada CORRIGE |
| 182 | 26/09/2026 15:44:32 | ATUE | Bipe TM - Operador reprovou o teste: Bipe com problema |

### Alertas por tipo

| alerta | ocorrências | seções afetadas |
|---|---|---|
| Identificador do eleitor digitado inválido | 542 | 60 |
| Habilitação cancelada durante reconhecimento biométrico | 127 | 22 |
| Digitado título inválido para o registro de mesário | 70 | 34 |
| Mesário indagado se eleitor está votando | 63 | 22 |
| Urna não testada | 60 | 60 |
| Eleitor não está votando | 11 | 6 |
| O eleitor identificado já votou | 10 | 9 |
| Título de mesário válido para suspender a votação | 8 | 5 |
| Eleitor já justificou | 5 | 1 |
| Ano de nascimento digitado é diferente do cadastro | 4 | 3 |
| Eleitor não tem idade mínima | 2 | 2 |
| Encerramento só pode ser solicitado após as 17:00:00 horas | 1 | 1 |
| Impressora atolada. Aguardando ação do operador | 1 | 1 |
| Impressora desconectada. Aguardando ação do operador | 1 | 1 |
| Título de mesário inválido para suspender a votação | 1 | 1 |

### Alertas por seção

| secao | ALERTA | ERRO | mais frequente |
|---|---|---|---|
| 16 | 4 | 0 | Identificador do eleitor digitado inválido |
| 17 | 14 | 0 | Identificador do eleitor digitado inválido |
| 18 | 10 | 0 | Identificador do eleitor digitado inválido |
| 19 | 18 | 0 | Identificador do eleitor digitado inválido |
| 20 | 4 | 0 | Identificador do eleitor digitado inválido |
| 21 | 11 | 0 | Mesário indagado se eleitor está votando |
| 22 | 13 | 0 | Identificador do eleitor digitado inválido |
| 23 | 16 | 0 | Mesário indagado se eleitor está votando |
| 24 | 16 | 0 | Digitado título inválido para o registro de mesário |
| 25 | 8 | 1 | Identificador do eleitor digitado inválido |
| 26 | 6 | 0 | Identificador do eleitor digitado inválido |
| 27 | 7 | 0 | Identificador do eleitor digitado inválido |
| 28 | 15 | 0 | Identificador do eleitor digitado inválido |
| 29 | 10 | 0 | Identificador do eleitor digitado inválido |
| 32 | 16 | 1 | Identificador do eleitor digitado inválido |
| 33 | 19 | 0 | Identificador do eleitor digitado inválido |
| 34 | 6 | 0 | Identificador do eleitor digitado inválido |
| 36 | 17 | 0 | Identificador do eleitor digitado inválido |
| 39 | 5 | 0 | Identificador do eleitor digitado inválido |
| 40 | 10 | 0 | Identificador do eleitor digitado inválido |
| 41 | 11 | 0 | Identificador do eleitor digitado inválido |
| 45 | 13 | 0 | Identificador do eleitor digitado inválido |
| 46 | 15 | 1 | Identificador do eleitor digitado inválido |
| 47 | 58 | 0 | Identificador do eleitor digitado inválido |
| 55 | 25 | 0 | Identificador do eleitor digitado inválido |
| 56 | 9 | 0 | Identificador do eleitor digitado inválido |
| 57 | 18 | 0 | Identificador do eleitor digitado inválido |
| 59 | 14 | 0 | Identificador do eleitor digitado inválido |
| 61 | 13 | 0 | Identificador do eleitor digitado inválido |
| 64 | 18 | 0 | Identificador do eleitor digitado inválido |
| 66 | 9 | 0 | Identificador do eleitor digitado inválido |
| 68 | 13 | 0 | Identificador do eleitor digitado inválido |
| 72 | 7 | 0 | Identificador do eleitor digitado inválido |
| 73 | 7 | 0 | Identificador do eleitor digitado inválido |
| 75 | 18 | 2 | Identificador do eleitor digitado inválido |
| 76 | 8 | 0 | Identificador do eleitor digitado inválido |
| 78 | 25 | 0 | Identificador do eleitor digitado inválido |
| 79 | 7 | 0 | Identificador do eleitor digitado inválido |
| 85 | 8 | 0 | Identificador do eleitor digitado inválido |
| 86 | 7 | 0 | Identificador do eleitor digitado inválido |
| 88 | 12 | 0 | Identificador do eleitor digitado inválido |
| 89 | 38 | 0 | Identificador do eleitor digitado inválido |
| 90 | 29 | 0 | Identificador do eleitor digitado inválido |
| 91 | 6 | 0 | Identificador do eleitor digitado inválido |
| 96 | 5 | 0 | Identificador do eleitor digitado inválido |
| 100 | 10 | 0 | Identificador do eleitor digitado inválido |
| 101 | 9 | 0 | Identificador do eleitor digitado inválido |
| 103 | 17 | 0 | Identificador do eleitor digitado inválido |
| 107 | 46 | 0 | Identificador do eleitor digitado inválido |
| 108 | 9 | 0 | Identificador do eleitor digitado inválido |
| 109 | 22 | 0 | Identificador do eleitor digitado inválido |
| 164 | 15 | 0 | Identificador do eleitor digitado inválido |
| 165 | 21 | 0 | Identificador do eleitor digitado inválido |
| 167 | 19 | 0 | Identificador do eleitor digitado inválido |
| 172 | 71 | 0 | Habilitação cancelada durante reconhecimento biométrico |
| 173 | 9 | 0 | Identificador do eleitor digitado inválido |
| 179 | 8 | 0 | Identificador do eleitor digitado inválido |
| 181 | 7 | 0 | Identificador do eleitor digitado inválido |
| 182 | 10 | 1 | Identificador do eleitor digitado inválido |
| 185 | 15 | 0 | Identificador do eleitor digitado inválido |

## 9. Ritmo de votação

14.692 sessões de eleitor reconstruídas a partir dos logs (inclui sessões não concluídas).

| hora | votos | % do dia | acumulado % |
|---|---|---|---|
| 08h | 1.639 | 11,16% | 11,16% |
| 09h | 1.919 | 13,07% | 24,23% |
| 10h | 2.018 | 13,74% | 37,97% |
| 11h | 2.013 | 13,71% | 51,68% |
| 12h | 1.858 | 12,65% | 64,33% |
| 13h | 1.662 | 11,32% | 75,64% |
| 14h | 1.088 | 7,41% | 83,05% |
| 15h | 1.286 | 8,76% | 91,81% |
| 16h | 1.163 | 7,92% | 99,73% |
| 17h | 40 | 0,27% | 100,00% |

Tipo de identificação e de habilitação (sessões):

| identificação | sessões |
|---|---|
| Título | 14.221 |
| CPF | 471 |

| habilitação | sessões |
|---|---|
| biometrica | 13.725 |
| manual_mesario | 700 |
| sem_biometria | 267 |

Duração do voto (6 cargos): mediana 51 s, média 61,4 s, p90 95 s.

## 10. Resultado 2026: Presidente, Governador e Senador

### Presidente

Nº 28 = Leonardo Avalanche (assumiu a cabeça de chapa após a inelegibilidade de Pablo Marçal); não recebeu votos nas urnas de Iracemápolis. A situação de totalização dos presidenciáveis está vazia no arquivo de candidatos do TSE usado.

| nº | candidato | partido | votos | % do cargo | situação |
|---|---|---|---|---|---|
| 22 | FLAVIO BOLSONARO | PL | 9.319 | 63,45% | sem informação |
| 13 | LULA | PT | 3.687 | 25,11% | sem informação |
|  | NULO | — | 390 | 2,66% | — |
| 70 | ESCRITOR AUGUSTO CURY | AVANTE | 357 | 2,43% | sem informação |
| 14 | RENAN SANTOS | MISSÃO | 322 | 2,19% | sem informação |
|  | BRANCO | — | 289 | 1,97% | — |
| 55 | RONALDO CAIADO | PSD | 264 | 1,80% | sem informação |
| 30 | ZEMA | NOVO | 31 | 0,21% | sem informação |
| 80 | SAMARA | UP | 9 | 0,06% | sem informação |
| 16 | HERTZ DIAS | PSTU | 8 | 0,05% | sem informação |
| 27 | CLARIANA BARAO | DC | 5 | 0,03% | sem informação |
| 29 | RUI COSTA PIMENTA | PCO | 2 | 0,01% | sem informação |
| 35 | VETERINÁRIO WILSON GRASSI | DEMOCRATA | 2 | 0,01% | sem informação |
| 21 | EDMILSON COSTA | PCB | 1 | 0,01% | sem informação |

### Governador

| nº | candidato | partido | votos | % do cargo | situação |
|---|---|---|---|---|---|
| 10 | TARCÍSIO | REPUBLICANOS | 9.837 | 66,98% | ELEITO |
| 13 | FERNANDO HADDAD | PT | 3.120 | 21,25% | NÃO ELEITO |
|  | NULO | — | 980 | 6,67% | — |
|  | BRANCO | — | 681 | 4,64% | — |
| 80 | VIVIAN MENDES | UP | 25 | 0,17% | NÃO ELEITO |
| 21 | CARLOS MACHADO | PCB | 21 | 0,14% | NÃO ELEITO |
| 16 | VERA LÚCIA | PSTU | 20 | 0,14% | NÃO ELEITO |
| 29 | IZADORA DIAS | PCO | 2 | 0,01% | NÃO ELEITO |

### Senador

Cada eleitor votou em 2 senadores; o percentual é sobre o total de votos do cargo.

| nº | candidato | partido | votos | % do cargo | situação |
|---|---|---|---|---|---|
| 222 | ANDRÉ DO PRADO | PL | 9.078 | 30,91% | ELEITO |
| 111 | GUILHERME DERRITE | PP | 9.061 | 30,85% | ELEITO |
| 400 | SIMONE TEBET | PSB | 3.089 | 10,52% | NÃO ELEITO |
| 180 | MARINA SILVA | REDE | 2.890 | 9,84% | NÃO ELEITO |
|  | NULO | — | 2.385 | 8,12% | — |
|  | BRANCO | — | 2.091 | 7,12% | — |
| 200 | GERALDO RUFINO | PODE | 380 | 1,29% | NÃO ELEITO |
| 144 | GUTO SCHIAVETTO | MISSÃO | 203 | 0,69% | NÃO ELEITO |
| 300 | SALLES | NOVO | 91 | 0,31% | NÃO ELEITO |
| 232 | SONINHA FRANCINE | CIDADANIA | 32 | 0,11% | NÃO ELEITO |
| 808 | MAÍRA DE SOUZA | UP | 28 | 0,10% | NÃO ELEITO |
| 161 | DRA ELIANA FERREIRA | PSTU | 14 | 0,05% | NÃO ELEITO |
| 211 | PETTER MAAHS | PCB | 13 | 0,04% | NÃO ELEITO |
| 800 | MARCIO ALVES | UP | 8 | 0,03% | NÃO ELEITO |
| 160 | WELLER GONÇALVES | PSTU | 6 | 0,02% | NÃO ELEITO |
| 360 | WILLIAM TEIXEIRA | AGIR | 2 | 0,01% | NÃO ELEITO |
| 290 | EDNELSON CESARETTI | PCO | 1 | 0,00% | NÃO ELEITO |

## 11. Resultado 2026: votos por seção (majoritários)

### Presidente por seção

| secao | 22 Flavio Bolsonaro | 13 Lula | nulo | 70 Escritor Augusto Cury | 14 Renan Santos | branco | outros |
|---|---|---|---|---|---|---|---|
| 16 | 144 | 51 | 8 | 8 | 6 | 6 | 5 |
| 17 | 148 | 42 | 9 | 6 | 2 | 2 | 8 |
| 18 | 150 | 39 | 1 | 3 | 3 | 6 | 4 |
| 19 | 148 | 34 | 10 | 3 | 6 | 3 | 7 |
| 20 | 140 | 63 | 6 | 3 | 4 | 6 | 3 |
| 21 | 143 | 53 | 3 | 5 | 5 | 4 | 3 |
| 22 | 148 | 49 | 7 | 10 | 4 | 3 | 4 |
| 23 | 162 | 46 | 5 | 7 | 4 | 6 | 4 |
| 24 | 182 | 43 | 5 | 4 | 1 | 3 | 10 |
| 25 | 149 | 52 | 5 | 5 | 2 | 1 | 5 |
| 26 | 147 | 41 | 8 | 3 | 2 | 5 | 2 |
| 27 | 147 | 32 | 4 | 6 | 3 | 3 | 3 |
| 28 | 173 | 47 | 10 | 3 | 3 | 10 | 7 |
| 29 | 182 | 60 | 9 | 4 | 8 | 4 | 3 |
| 32 | 177 | 50 | 5 | 3 | 4 | 3 | 4 |
| 33 | 191 | 58 | 13 | 8 | 4 | 4 | 8 |
| 34 | 158 | 50 | 9 | 3 | 2 | 6 | 4 |
| 36 | 170 | 48 | 2 | 3 | 1 | 4 | 5 |
| 39 | 145 | 58 | 4 | 6 | 3 | 7 | 4 |
| 40 | 157 | 44 | 3 | 5 | 4 | 4 | 5 |
| 41 | 193 | 64 | 1 | 4 | 6 | 5 | 4 |
| 45 | 170 | 60 | 5 | 11 | 3 | 4 | 3 |
| 46 | 155 | 60 | 5 | 6 | 5 | 5 | 8 |
| 47 | 168 | 63 | 9 | 7 | 7 | 7 | 10 |
| 55 | 195 | 40 | 8 | 4 | 5 | 3 | 8 |
| 56 | 202 | 62 | 4 | 7 | 2 | 4 | 3 |
| 57 | 164 | 55 | 9 | 7 | 4 | 6 | 4 |
| 59 | 173 | 65 | 7 | 8 | 5 | 11 | 13 |
| 61 | 168 | 56 | 8 | 9 | 7 | 7 | 6 |
| 64 | 154 | 66 | 6 | 11 | 3 | 1 | 4 |
| 66 | 162 | 76 | 13 | 9 | 13 | 6 | 8 |
| 68 | 153 | 61 | 4 | 5 | 5 | 8 | 2 |
| 72 | 166 | 68 | 8 | 3 | 5 | 5 | 4 |
| 73 | 139 | 55 | 2 | 6 | 10 | 5 | 7 |
| 75 | 133 | 73 | 7 | 7 | 8 | 4 | 2 |
| 76 | 154 | 78 | 3 | 4 | 7 | 8 | 3 |
| 78 | 149 | 93 | 9 | 5 | 6 | 3 | 12 |
| 79 | 168 | 48 | 6 | 3 | 2 | 4 | 9 |
| 85 | 120 | 83 | 4 | 5 | 11 | 6 | 2 |
| 86 | 159 | 92 | 14 | 6 | 3 | 5 | 6 |
| 88 | 135 | 81 | 4 | 5 | 5 | 5 | 2 |
| 89 | 114 | 71 | 5 | 7 | 6 | 4 | 5 |
| 90 | 128 | 61 | 13 | 10 | 3 | 5 | 4 |
| 91 | 145 | 58 | 7 | 1 | 10 | 1 | 7 |
| 96 | 145 | 100 | 9 | 7 | 4 | 8 | 5 |
| 100 | 167 | 77 | 4 | 7 | 5 | 2 | 9 |
| 101 | 162 | 56 | 5 | 7 | 11 | 2 | 5 |
| 103 | 140 | 105 | 5 | 5 | 8 | 5 | 5 |
| 107 | 153 | 113 | 15 | 10 | 3 | 6 | 7 |
| 108 | 148 | 59 | 4 | 7 | 7 | 6 | 8 |
| 109 | 183 | 77 | 5 | 8 | 6 | 4 | 11 |
| 164 | 149 | 57 | 2 | 6 | 7 | 4 | 4 |
| 165 | 110 | 73 | 3 | 3 | 4 | 4 | 3 |
| 167 | 153 | 59 | 3 | 9 | 7 | 6 | 2 |
| 172 | 141 | 58 | 5 | 4 | 7 | 4 | 3 |
| 173 | 177 | 59 | 19 | 7 | 3 | 6 | 7 |
| 179 | 98 | 63 | 7 | 3 | 11 | 4 | 5 |
| 181 | 149 | 56 | 7 | 8 | 9 | 4 | 5 |
| 182 | 149 | 69 | 5 | 10 | 8 | 7 | 5 |
| 185 | 167 | 57 | 5 | 8 | 10 | 5 | 4 |

### Governador por seção

| secao | 10 Tarcísio | 13 Fernando Haddad | nulo | branco | 80 Vivian Mendes | 21 Carlos Machado | outros |
|---|---|---|---|---|---|---|---|
| 16 | 151 | 47 | 17 | 12 | 1 | 0 | 0 |
| 17 | 145 | 44 | 23 | 5 | 0 | 0 | 0 |
| 18 | 152 | 38 | 5 | 10 | 0 | 1 | 0 |
| 19 | 154 | 28 | 21 | 8 | 0 | 0 | 0 |
| 20 | 148 | 56 | 13 | 8 | 0 | 0 | 0 |
| 21 | 147 | 53 | 12 | 4 | 0 | 0 | 0 |
| 22 | 152 | 42 | 24 | 7 | 0 | 0 | 0 |
| 23 | 171 | 44 | 14 | 5 | 0 | 0 | 0 |
| 24 | 193 | 37 | 14 | 4 | 0 | 0 | 0 |
| 25 | 148 | 45 | 19 | 7 | 0 | 0 | 0 |
| 26 | 142 | 34 | 21 | 10 | 0 | 1 | 0 |
| 27 | 146 | 29 | 13 | 8 | 0 | 2 | 0 |
| 28 | 183 | 41 | 16 | 11 | 1 | 0 | 1 |
| 29 | 193 | 43 | 24 | 8 | 1 | 0 | 1 |
| 32 | 175 | 44 | 15 | 12 | 0 | 0 | 0 |
| 33 | 198 | 50 | 30 | 6 | 1 | 1 | 0 |
| 34 | 162 | 44 | 13 | 11 | 0 | 1 | 1 |
| 36 | 172 | 38 | 12 | 10 | 1 | 0 | 0 |
| 39 | 152 | 53 | 11 | 10 | 1 | 0 | 0 |
| 40 | 160 | 42 | 12 | 8 | 0 | 0 | 0 |
| 41 | 200 | 55 | 10 | 11 | 0 | 0 | 1 |
| 45 | 172 | 51 | 15 | 17 | 1 | 0 | 0 |
| 46 | 168 | 49 | 14 | 11 | 0 | 1 | 1 |
| 47 | 176 | 52 | 23 | 19 | 0 | 1 | 0 |
| 55 | 201 | 40 | 16 | 5 | 1 | 0 | 0 |
| 56 | 211 | 51 | 13 | 8 | 1 | 0 | 0 |
| 57 | 173 | 50 | 13 | 13 | 0 | 0 | 0 |
| 59 | 187 | 57 | 18 | 16 | 2 | 0 | 2 |
| 61 | 174 | 45 | 17 | 22 | 1 | 0 | 2 |
| 64 | 161 | 58 | 18 | 7 | 0 | 1 | 0 |
| 66 | 177 | 64 | 26 | 20 | 0 | 0 | 0 |
| 68 | 165 | 51 | 9 | 13 | 0 | 0 | 0 |
| 72 | 171 | 51 | 20 | 17 | 0 | 0 | 0 |
| 73 | 156 | 47 | 8 | 11 | 1 | 1 | 0 |
| 75 | 145 | 65 | 16 | 7 | 0 | 1 | 0 |
| 76 | 162 | 62 | 16 | 16 | 0 | 0 | 1 |
| 78 | 169 | 70 | 19 | 18 | 0 | 0 | 1 |
| 79 | 170 | 45 | 17 | 7 | 0 | 0 | 1 |
| 85 | 126 | 70 | 15 | 20 | 0 | 0 | 0 |
| 86 | 168 | 75 | 26 | 16 | 0 | 0 | 0 |
| 88 | 137 | 63 | 18 | 17 | 1 | 0 | 1 |
| 89 | 124 | 62 | 11 | 14 | 0 | 0 | 1 |
| 90 | 140 | 55 | 16 | 12 | 1 | 0 | 0 |
| 91 | 155 | 49 | 17 | 5 | 2 | 1 | 0 |
| 96 | 162 | 85 | 16 | 15 | 0 | 0 | 0 |
| 100 | 184 | 60 | 15 | 11 | 1 | 0 | 0 |
| 101 | 173 | 47 | 14 | 12 | 1 | 1 | 0 |
| 103 | 152 | 88 | 19 | 13 | 1 | 0 | 0 |
| 107 | 168 | 92 | 31 | 16 | 0 | 0 | 0 |
| 108 | 167 | 48 | 13 | 11 | 0 | 0 | 0 |
| 109 | 204 | 56 | 21 | 9 | 0 | 4 | 0 |
| 164 | 153 | 48 | 12 | 14 | 0 | 2 | 0 |
| 165 | 118 | 56 | 13 | 10 | 1 | 0 | 2 |
| 167 | 170 | 40 | 16 | 10 | 1 | 0 | 2 |
| 172 | 152 | 50 | 10 | 9 | 1 | 0 | 0 |
| 173 | 191 | 50 | 25 | 11 | 0 | 0 | 1 |
| 179 | 111 | 53 | 17 | 10 | 0 | 0 | 0 |
| 181 | 164 | 48 | 13 | 9 | 1 | 1 | 2 |
| 182 | 156 | 61 | 13 | 21 | 1 | 0 | 1 |
| 185 | 180 | 49 | 12 | 14 | 0 | 1 | 0 |

### Senador por seção

| secao | 222 André Do Prado | 111 Guilherme Derrite | 400 Simone Tebet | 180 Marina Silva | nulo | branco | outros |
|---|---|---|---|---|---|---|---|
| 16 | 146 | 141 | 46 | 43 | 43 | 27 | 10 |
| 17 | 148 | 143 | 40 | 38 | 42 | 15 | 8 |
| 18 | 147 | 142 | 37 | 37 | 22 | 23 | 4 |
| 19 | 147 | 144 | 32 | 30 | 40 | 17 | 12 |
| 20 | 149 | 147 | 52 | 45 | 29 | 25 | 3 |
| 21 | 140 | 140 | 49 | 48 | 31 | 17 | 7 |
| 22 | 151 | 147 | 49 | 37 | 39 | 20 | 7 |
| 23 | 156 | 152 | 46 | 40 | 40 | 28 | 6 |
| 24 | 177 | 180 | 42 | 40 | 29 | 18 | 10 |
| 25 | 147 | 137 | 44 | 38 | 45 | 24 | 3 |
| 26 | 138 | 140 | 39 | 31 | 39 | 22 | 7 |
| 27 | 144 | 132 | 20 | 19 | 42 | 28 | 11 |
| 28 | 172 | 173 | 46 | 42 | 42 | 25 | 6 |
| 29 | 175 | 183 | 46 | 46 | 47 | 31 | 12 |
| 32 | 173 | 171 | 47 | 38 | 28 | 29 | 6 |
| 33 | 198 | 192 | 40 | 39 | 67 | 26 | 10 |
| 34 | 153 | 156 | 41 | 37 | 37 | 33 | 7 |
| 36 | 163 | 174 | 35 | 29 | 27 | 29 | 9 |
| 39 | 143 | 145 | 47 | 43 | 34 | 32 | 10 |
| 40 | 151 | 148 | 43 | 38 | 28 | 25 | 11 |
| 41 | 180 | 180 | 56 | 54 | 30 | 35 | 19 |
| 45 | 152 | 160 | 48 | 52 | 39 | 46 | 15 |
| 46 | 160 | 160 | 54 | 48 | 33 | 20 | 13 |
| 47 | 162 | 166 | 48 | 48 | 38 | 61 | 19 |
| 55 | 193 | 189 | 41 | 41 | 33 | 18 | 11 |
| 56 | 184 | 182 | 51 | 47 | 38 | 45 | 21 |
| 57 | 158 | 157 | 47 | 48 | 29 | 35 | 24 |
| 59 | 168 | 165 | 55 | 59 | 55 | 44 | 18 |
| 61 | 166 | 165 | 50 | 43 | 38 | 45 | 15 |
| 64 | 147 | 151 | 57 | 52 | 44 | 30 | 9 |
| 66 | 158 | 158 | 69 | 56 | 60 | 52 | 21 |
| 68 | 151 | 152 | 49 | 48 | 28 | 34 | 14 |
| 72 | 159 | 153 | 48 | 45 | 44 | 57 | 12 |
| 73 | 136 | 142 | 49 | 49 | 30 | 30 | 12 |
| 75 | 124 | 131 | 60 | 50 | 53 | 37 | 13 |
| 76 | 135 | 148 | 58 | 54 | 46 | 52 | 21 |
| 78 | 153 | 146 | 72 | 67 | 45 | 55 | 16 |
| 79 | 168 | 166 | 39 | 38 | 28 | 29 | 12 |
| 85 | 118 | 115 | 64 | 60 | 34 | 57 | 14 |
| 86 | 148 | 149 | 74 | 71 | 65 | 47 | 16 |
| 88 | 126 | 127 | 63 | 58 | 41 | 50 | 9 |
| 89 | 111 | 115 | 61 | 58 | 31 | 36 | 12 |
| 90 | 128 | 126 | 55 | 51 | 47 | 29 | 12 |
| 91 | 144 | 147 | 52 | 52 | 26 | 26 | 11 |
| 96 | 141 | 139 | 76 | 75 | 54 | 57 | 14 |
| 100 | 168 | 166 | 60 | 54 | 45 | 37 | 12 |
| 101 | 156 | 166 | 43 | 43 | 44 | 31 | 13 |
| 103 | 130 | 131 | 97 | 98 | 40 | 37 | 13 |
| 107 | 153 | 152 | 82 | 82 | 88 | 35 | 22 |
| 108 | 150 | 144 | 48 | 41 | 37 | 38 | 20 |
| 109 | 180 | 186 | 61 | 59 | 47 | 34 | 21 |
| 164 | 135 | 138 | 49 | 44 | 31 | 41 | 20 |
| 165 | 108 | 108 | 58 | 53 | 36 | 24 | 13 |
| 167 | 152 | 147 | 43 | 37 | 41 | 40 | 18 |
| 172 | 139 | 138 | 50 | 46 | 23 | 40 | 8 |
| 173 | 171 | 170 | 54 | 45 | 68 | 35 | 13 |
| 179 | 97 | 100 | 47 | 50 | 37 | 37 | 14 |
| 181 | 150 | 151 | 53 | 45 | 31 | 31 | 15 |
| 182 | 141 | 139 | 56 | 58 | 27 | 64 | 21 |
| 185 | 160 | 149 | 51 | 53 | 30 | 46 | 23 |

## 12. Resultado 2026: Deputado Federal e Estadual

Todos os candidatos com voto em Iracemápolis, mais legenda, branco e nulo. "Situação" = resultado da totalização estadual.

### Deputado Federal

Total de votos do cargo: 14.686.

**Por partido (nominal + legenda):**

| partido | votos | % do cargo |
|---|---|---|
| PL | 7.088 | 48,26% |
| PT | 1.111 | 7,57% |
| REPUBLICANOS | 974 | 6,63% |
| PSOL | 926 | 6,31% |
| PODE | 737 | 5,02% |
| PP | 574 | 3,91% |
| MDB | 476 | 3,24% |
| PSD | 416 | 2,83% |
| PSB | 307 | 2,09% |
| MISSÃO | 239 | 1,63% |
| UNIÃO | 165 | 1,12% |
| AVANTE | 135 | 0,92% |
| NOVO | 127 | 0,86% |
| PDT | 36 | 0,25% |
| PV | 35 | 0,24% |
| PSDB | 20 | 0,14% |
| REDE | 18 | 0,12% |
| SOLIDARIEDADE | 12 | 0,08% |
| PRD | 12 | 0,08% |
| UP | 5 | 0,03% |
| DC | 5 | 0,03% |
| AGIR | 4 | 0,03% |
| CIDADANIA | 4 | 0,03% |
| DEMOCRATA | 2 | 0,01% |
| PCDOB | 2 | 0,01% |
| PSTU | 2 | 0,01% |
| PCO | 1 | 0,01% |

**Por candidato:**

| nº | candidato | partido | votos | % do cargo | situação |
|---|---|---|---|---|---|
| 2277 | MIGUEL LOMBARDI | PL | 4.135 | 28,16% | ELEITO POR QP |
| 2211 | LUCAS PAVANATO | PL | 1.294 | 8,81% | ELEITO POR QP |
|  | BRANCO | — | 803 | 5,47% | — |
| 1088 | BETINHO NEVES | REPUBLICANOS | 601 | 4,09% | SUPLENTE |
| 1319 | PEDRO TOURINHO | PT | 571 | 3,89% | SUPLENTE |
| 5070 | ERIKA HILTON | PSOL | 525 | 3,58% | ELEITO POR QP |
|  | NULO | — | 450 | 3,06% | — |
| 2274 | JEFFERSON CAMPOS | PL | 390 | 2,66% | ELEITO POR QP |
| 2209 | ROGÉRIO DE MADUREIRA | PL | 364 | 2,48% | SUPLENTE |
| 1110 | SARGENTO NANTES | PP | 339 | 2,31% | ELEITO POR QP |
| 1550 | JOÃO CURY | MDB | 313 | 2,13% | ELEITO POR QP |
| 5000 | SÂMIA BOMFIM | PSOL | 204 | 1,39% | ELEITO POR QP |
| 2044 | MARANGONI | PODE | 199 | 1,35% | SUPLENTE |
| 1414 | KIM KATAGUIRI | MISSÃO | 198 | 1,35% | ELEITO POR QP |
| 2011 | DELEGADO BRUNO LIMA | PODE | 182 | 1,24% | ELEITO POR QP |
| 2222 | RENATO BOLSONARO | PL | 170 | 1,16% | ELEITO POR QP |
| 5515 | SAULO PEDROSO | PSD | 169 | 1,15% | ELEITO POR QP |
| 1022 | MARIA ROSAS | REPUBLICANOS | 155 | 1,05% | ELEITO POR MÉDIA |
| 2225 | LUIZ PHILIPPE DE O E BRAGANÇA | PL | 129 | 0,88% | ELEITO POR QP |
| 1111 | MAURICIO NEVES | PP | 127 | 0,86% | ELEITO POR QP |
| 1000 | CELSO RUSSOMANNO | REPUBLICANOS | 125 | 0,85% | ELEITO POR QP |
| 4000 | JONAS DONIZETTE | PSB | 118 | 0,80% | ELEITO POR QP |
| 4040 | TABATA AMARAL | PSB | 93 | 0,63% | ELEITO POR QP |
| 2020 | RENATA ABREU | PODE | 92 | 0,63% | ELEITO POR QP |
| 22 | LEG 22 | — | 83 | 0,56% | — |
| 5089 | PROFESSORA LUCIENE CAVALCANTE | PSOL | 83 | 0,56% | ELEITO POR QP |
| 2233 | PAULO FREIRE | PL | 81 | 0,55% | ELEITO POR QP |
| 13 | LEG 13 | — | 79 | 0,54% | — |
| 1380 | JILMAR TATTO | PT | 78 | 0,53% | ELEITO POR QP |
| 5005 | GUILHERME CORTEZ | PSOL | 78 | 0,53% | ELEITO POR QP |
| 2026 | ANA CAROLINA OLIVEIRA | PODE | 69 | 0,47% | ELEITO POR QP |
| 7011 | TATIANE LOPES PROTETORA | AVANTE | 67 | 0,46% | NÃO ELEITO |
| 2270 | PASTOR MARCO FELICIANO | PL | 66 | 0,45% | ELEITO POR QP |
| 5555 | ELEUSES PAIVA | PSD | 62 | 0,42% | SUPLENTE |
| 3007 | MARINA HELENA | NOVO | 61 | 0,41% | ELEITO POR QP |
| 5525 | BARJAS NEGRI | PSD | 61 | 0,41% | SUPLENTE |
| 1353 | NILTO TATTO | PT | 57 | 0,39% | ELEITO POR QP |
| 2000 | DELEGADO PALUMBO | PODE | 56 | 0,38% | ELEITO POR QP |
| 2007 | FELIPE BECARI | PODE | 47 | 0,32% | ELEITO POR QP |
| 4411 | FAUSTO PINATO | UNIÃO | 47 | 0,32% | SUPLENTE |
| 1536 | ENRICO MISASI | MDB | 44 | 0,30% | ELEITO POR MÉDIA |
| 1358 | ALENCAR SANTANA | PT | 41 | 0,28% | ELEITO POR QP |
| 1399 | THIAGO DOS REIS | PT | 40 | 0,27% | ELEITO POR QP |
| 5553 | ELIEL MIRANDA | PSD | 37 | 0,25% | SUPLENTE |
| 1313 | RUI FALCÃO | PT | 36 | 0,24% | SUPLENTE |
| 2247 | DELEGADO PAULO BILYNSKYJ | PL | 36 | 0,24% | ELEITO POR QP |
| 1580 | FABIO TERUEL | MDB | 35 | 0,24% | SUPLENTE |
| 2200 | CAPITÃO AUGUSTO | PL | 33 | 0,23% | ELEITO POR QP |
| 2206 | BABI MENDES | PL | 33 | 0,23% | SUPLENTE |
| 2010 | BRUNO GANEM | PODE | 32 | 0,22% | SUPLENTE |
| 2220 | GIL DINIZ | PL | 32 | 0,22% | ELEITO POR QP |
| 7077 | GERALDO LUÍS | AVANTE | 32 | 0,22% | NÃO ELEITO |
| 2208 | MARIO FRIAS | PL | 31 | 0,21% | ELEITO POR QP |
| 1398 | PAULO TEIXEIRA | PT | 30 | 0,20% | SUPLENTE |
| 2030 | DAVID RR SOARES | PODE | 30 | 0,20% | SUPLENTE |
| 1526 | RICHARD SELVAGEM | MDB | 29 | 0,20% | SUPLENTE |
| 4343 | NANCY THAME | PV | 29 | 0,20% | SUPLENTE |
| 1199 | VITORIA SOUZA | PP | 27 | 0,18% | SUPLENTE |
| 4415 | DR. PACHECO | UNIÃO | 27 | 0,18% | SUPLENTE |
| 2251 | ADILSON BARROSO BOLSONARISTA | PL | 25 | 0,17% | SUPLENTE |
| 4004 | ANDREA WERNER | PSB | 23 | 0,16% | SUPLENTE |
| 1302 | LUNA ZARATTINI | PT | 22 | 0,15% | ELEITO POR QP |
| 5512 | CARLOS BEZERRA JR. | PSD | 20 | 0,14% | ELEITO POR MÉDIA |
| 1001 | TOME ABDUCH | REPUBLICANOS | 19 | 0,13% | SUPLENTE |
| 1100 | CORONEL TELHADA | PP | 19 | 0,13% | ELEITO POR QP |
| 2288 | MAJOR MECCA | PL | 19 | 0,13% | SUPLENTE |
| 4400 | PASTORA SANDRA ALVES | UNIÃO | 18 | 0,12% | SUPLENTE |
| 1133 | VICTOR RUIZ | PP | 17 | 0,12% | SUPLENTE |
| 1312 | ALEX MINDUIN | PT | 17 | 0,12% | SUPLENTE |
| 1400 | ANA HERING | MISSÃO | 17 | 0,12% | SUPLENTE |
| 2241 | MISSIONÁRIO JOSÉ OLIMPIO | PL | 16 | 0,11% | SUPLENTE |
| 1011 | GUILHERME PIAI | REPUBLICANOS | 15 | 0,10% | ELEITO POR QP |
| 1333 | JULIANA CARDOSO | PT | 15 | 0,10% | ELEITO POR MÉDIA |
| 1477 | GUTO ZACARIAS | MISSÃO | 15 | 0,10% | SUPLENTE |
| 4519 | GUSTAVO DO DONA MARIA | PSDB | 15 | 0,10% | SUPLENTE |
| 2202 | PADRE KELMON | PL | 14 | 0,10% | SUPLENTE |
| 2204 | DIOGO FORJAZ | PL | 14 | 0,10% | SUPLENTE |
| 11 | LEG 11 | — | 13 | 0,09% | — |
| 1033 | ALTAIR MORAES | REPUBLICANOS | 13 | 0,09% | ELEITO POR MÉDIA |
| 1316 | EDINHO SILVA | PT | 13 | 0,09% | ELEITO POR QP |
| 4010 | DATENA | PSB | 13 | 0,09% | SUPLENTE |
| 1323 | MARCIA LIA | PT | 12 | 0,08% | SUPLENTE |
| 2227 | ROSANA VALLE | PL | 12 | 0,08% | ELEITO POR QP |
| 4444 | TASSIO RENAM | UNIÃO | 12 | 0,08% | SUPLENTE |
| 18 | LEG 18 | — | 11 | 0,07% | — |
| 1368 | ZÉ DIRCEU | PT | 11 | 0,07% | SUPLENTE |
| 2201 | FAROFA | PL | 11 | 0,07% | SUPLENTE |
| 5088 | SÔNIA GUAJAJARA | PSOL | 11 | 0,07% | ELEITO POR QP |
| 12 | LEG 12 | — | 10 | 0,07% | — |
| 1566 | PROFESSOR MARCO ANTONIO VILLA | MDB | 10 | 0,07% | SUPLENTE |
| 2244 | MOTTA | PL | 10 | 0,07% | ELEITO POR QP |
| 2299 | MARCIO ALVINO | PL | 10 | 0,07% | ELEITO POR QP |
| 3030 | ADRIANA VENTURA | NOVO | 10 | 0,07% | ELEITO POR MÉDIA |
| 4410 | SIRLANGE MANGA | UNIÃO | 10 | 0,07% | ELEITO POR QP |
| 4424 | CAMILA CARDOSO | UNIÃO | 10 | 0,07% | SUPLENTE |
| 5560 | RACHEL SHEHERAZADE | PSD | 10 | 0,07% | SUPLENTE |
| 10 | LEG 10 | — | 9 | 0,06% | — |
| 1322 | ARLINDO CHINAGLIA | PT | 9 | 0,06% | ELEITO POR QP |
| 1331 | ROSAURA ALMEIDA | PT | 9 | 0,06% | SUPLENTE |
| 1363 | RAI DE ALMEIDA | PT | 9 | 0,06% | SUPLENTE |
| 3022 | PEDRO PÔNCIO - EX MST | NOVO | 9 | 0,06% | SUPLENTE |
| 5010 | NATÁLIA BOULOS | PSOL | 9 | 0,06% | ELEITO POR QP |
| 5588 | VINICIUS MARCHESE | PSD | 9 | 0,06% | SUPLENTE |
| 1117 | ESNAR RIBEIRO | PP | 8 | 0,05% | SUPLENTE |
| 1122 | DAVI SACER | PP | 8 | 0,05% | SUPLENTE |
| 1355 | MOISES SELERGES | PT | 8 | 0,05% | SUPLENTE |
| 1540 | DENIS ANDIA | MDB | 8 | 0,05% | SUPLENTE |
| 3012 | DOUTOR GEARHEAD | NOVO | 8 | 0,05% | SUPLENTE |
| 4042 | ERIK TORQUATO | PSB | 8 | 0,05% | SUPLENTE |
| 4043 | VILAR | PSB | 8 | 0,05% | SUPLENTE |
| 4488 | BAIANINHO DE MAUÁ | UNIÃO | 8 | 0,05% | SUPLENTE |
| 40 | LEG 40 | — | 7 | 0,05% | — |
| 1012 | VIVI DA RÁDIO | REPUBLICANOS | 7 | 0,05% | SUPLENTE |
| 4044 | MARINA HELOU | PSB | 7 | 0,05% | SUPLENTE |
| 4404 | SILVIO NAVARRO JORNALISTA | UNIÃO | 7 | 0,05% | SUPLENTE |
| 4407 | NINA PASSADORE | UNIÃO | 7 | 0,05% | SUPLENTE |
| 7070 | PADRE SILVIO ANDREI | AVANTE | 7 | 0,05% | NÃO ELEITO |
| 50 | LEG 50 | — | 6 | 0,04% | — |
| 1290 | TAMIR FELIPE | PDT | 6 | 0,04% | NÃO ELEITO |
| 1390 | VICENTINHO | PT | 6 | 0,04% | SUPLENTE |
| 1515 | BALEIA ROSSI | MDB | 6 | 0,04% | ELEITO POR QP |
| 1545 | PROF SERGIO | MDB | 6 | 0,04% | SUPLENTE |
| 2232 | TIEMI NEVOEIRO | PL | 6 | 0,04% | SUPLENTE |
| 4007 | SHEYLLI | PSB | 6 | 0,04% | SUPLENTE |
| 4094 | PESCADOR LUCAS DA ORLANDINA | PSB | 6 | 0,04% | SUPLENTE |
| 7090 | MADALHANO | AVANTE | 6 | 0,04% | NÃO ELEITO |
| 14 | LEG 14 | — | 5 | 0,03% | — |
| 15 | LEG 15 | — | 5 | 0,03% | — |
| 1002 | MARCO VINHOLI | REPUBLICANOS | 5 | 0,03% | SUPLENTE |
| 1070 | SIKERA JR | REPUBLICANOS | 5 | 0,03% | SUPLENTE |
| 1150 | JANAINA PASCHOAL | PP | 5 | 0,03% | SUPLENTE |
| 1888 | THIAGO ÁVILA | REDE | 5 | 0,03% | SUPLENTE |
| 2034 | DOUGLAS VIEGAS | PODE | 5 | 0,03% | SUPLENTE |
| 2077 | RODRIGO GAMBALE | PODE | 5 | 0,03% | ELEITO POR MÉDIA |
| 2203 | VITORIA REIS | PL | 5 | 0,03% | SUPLENTE |
| 2205 | ZOE MARTÍNEZ | PL | 5 | 0,03% | SUPLENTE |
| 2210 | RITA ZAMBELLI | PL | 5 | 0,03% | SUPLENTE |
| 2238 | TENENTE NASCIMENTO | PL | 5 | 0,03% | SUPLENTE |
| 3066 | MILTON DANTUNES | NOVO | 5 | 0,03% | SUPLENTE |
| 4344 | PROF JEANGRAFIA | PV | 5 | 0,03% | SUPLENTE |
| 4401 | ADRILLES JORGE | UNIÃO | 5 | 0,03% | SUPLENTE |
| 4456 | ALINE TEIXEIRA | UNIÃO | 5 | 0,03% | SUPLENTE |
| 5077 | LUCIANA GATTI | PSOL | 5 | 0,03% | SUPLENTE |
| 5500 | IGOR SOARES | PSD | 5 | 0,03% | ELEITO POR QP |
| 7788 | PROF. REGINA CORROCHEL | SOLIDARIEDADE | 5 | 0,03% | SUPLENTE |
| 70 | LEG 70 | — | 4 | 0,03% | — |
| 1010 | MARCOS PEREIRA | REPUBLICANOS | 4 | 0,03% | ELEITO POR QP |
| 1055 | MILTON VIEIRA | REPUBLICANOS | 4 | 0,03% | SUPLENTE |
| 1213 | BISPA DAMARES | PDT | 4 | 0,03% | NÃO ELEITO |
| 1219 | DANIEL MUNDURUKU | PDT | 4 | 0,03% | NÃO ELEITO |
| 1311 | DR. CASEIRO | PT | 4 | 0,03% | SUPLENTE |
| 1330 | MAYARA PROFESSORA | PT | 4 | 0,03% | SUPLENTE |
| 1370 | CARLOS ZARATTINI | PT | 4 | 0,03% | ELEITO POR QP |
| 1373 | NABIL BONDUKI | PT | 4 | 0,03% | SUPLENTE |
| 1587 | SARGENTO GERMANO | MDB | 4 | 0,03% | SUPLENTE |
| 2004 | CABO DEYCON SILVA | PODE | 4 | 0,03% | SUPLENTE |
| 2022 | GILBERTO NASCIMENTO | PODE | 4 | 0,03% | SUPLENTE |
| 2212 | EDUARDO CURY | PL | 4 | 0,03% | ELEITO POR QP |
| 2217 | PRETO DE DIREITA | PL | 4 | 0,03% | SUPLENTE |
| 2234 | LUIZ FERNANDO MACHADO | PL | 4 | 0,03% | ELEITO POR QP |
| 2240 | POLICIAL KATIA SASTRE | PL | 4 | 0,03% | SUPLENTE |
| 2290 | TATIANE COSTA | PL | 4 | 0,03% | SUPLENTE |
| 2777 | RODRIGO MORAES | DC | 4 | 0,03% | NÃO ELEITO |
| 3000 | ALEXIS FONTEYNE | NOVO | 4 | 0,03% | SUPLENTE |
| 3010 | FABIO PAGNOZZI | NOVO | 4 | 0,03% | SUPLENTE |
| 3016 | PROF. FRED DALLY | NOVO | 4 | 0,03% | SUPLENTE |
| 3036 | BISPO LÉO ASSIS | NOVO | 4 | 0,03% | SUPLENTE |
| 4001 | SAMUEL ENFERMEIRO | PSB | 4 | 0,03% | SUPLENTE |
| 4088 | MARIA AIRES | PSB | 4 | 0,03% | SUPLENTE |
| 5501 | VITOR LIPPI | PSD | 4 | 0,03% | SUPLENTE |
| 5510 | RODRIGO SPADA | PSD | 4 | 0,03% | SUPLENTE |
| 5590 | SILVIA ABRAVANEL | PSD | 4 | 0,03% | SUPLENTE |
| 7099 | SARÁ ZARÁ | AVANTE | 4 | 0,03% | NÃO ELEITO |
| 55 | LEG 55 | — | 3 | 0,02% | — |
| 1112 | ALESSANDRA GONZAGA | PP | 3 | 0,02% | SUPLENTE |
| 1234 | DR. RAPHAEL OLIVEIRA | PDT | 3 | 0,02% | NÃO ELEITO |
| 1301 | KIKO CELEGUIM | PT | 3 | 0,02% | ELEITO POR MÉDIA |
| 1303 | LUCAS PENTEADO | PT | 3 | 0,02% | SUPLENTE |
| 1315 | KERLLYN OLIVEIRA | PT | 3 | 0,02% | SUPLENTE |
| 1318 | RAQUEL AUXILIADORA | PT | 3 | 0,02% | SUPLENTE |
| 1325 | JOAO PAULO CUNHA | PT | 3 | 0,02% | ELEITO POR MÉDIA |
| 1345 | ANÍBAL MUNHOZ | PT | 3 | 0,02% | SUPLENTE |
| 1555 | ORLANDO MORANDO | MDB | 3 | 0,02% | SUPLENTE |
| 2070 | FRANK AGUIAR | PODE | 3 | 0,02% | SUPLENTE |
| 2221 | DRA. NISE YAMAGUCHI | PL | 3 | 0,02% | SUPLENTE |
| 2250 | MAJOR VITOR SANTOS | PL | 3 | 0,02% | SUPLENTE |
| 2255 | DRA. SANDRA TADEU | PL | 3 | 0,02% | ELEITO POR QP |
| 2275 | SOPHIA BARCLAY | PL | 3 | 0,02% | SUPLENTE |
| 2292 | FELIPE SANCHES | PL | 3 | 0,02% | SUPLENTE |
| 2555 | ÉRICA GORGA | PRD | 3 | 0,02% | SUPLENTE |
| 3003 | EDUARDO BORGO | NOVO | 3 | 0,02% | SUPLENTE |
| 3050 | PROFESSOR CHRISTIAN LOHBAUER | NOVO | 3 | 0,02% | SUPLENTE |
| 4422 | DELEGADO DA CUNHA | UNIÃO | 3 | 0,02% | SUPLENTE |
| 5511 | JULIE MILK | PSD | 3 | 0,02% | SUPLENTE |
| 5544 | MC GUI | PSD | 3 | 0,02% | SUPLENTE |
| 7001 | TEN. TORRES PÇA DE CARREIRA | AVANTE | 3 | 0,02% | NÃO ELEITO |
| 7722 | PAULO CAMPOS | SOLIDARIEDADE | 3 | 0,02% | SUPLENTE |
| 7777 | ALEXANDRE PEREIRA | SOLIDARIEDADE | 3 | 0,02% | SUPLENTE |
| 16 | LEG 16 | — | 2 | 0,01% | — |
| 23 | LEG 23 | — | 2 | 0,01% | — |
| 25 | LEG 25 | — | 2 | 0,01% | — |
| 30 | LEG 30 | — | 2 | 0,01% | — |
| 35 | LEG 35 | — | 2 | 0,01% | — |
| 36 | LEG 36 | — | 2 | 0,01% | — |
| 65 | LEG 65 | — | 2 | 0,01% | — |
| 1008 | ALEX GURU | REPUBLICANOS | 2 | 0,01% | SUPLENTE |
| 1020 | JOÃO GALASSI | REPUBLICANOS | 2 | 0,01% | SUPLENTE |
| 1023 | NEY SANTOS | REPUBLICANOS | 2 | 0,01% | ELEITO POR QP |
| 1077 | VAL MARCHIORI | REPUBLICANOS | 2 | 0,01% | SUPLENTE |
| 1114 | ANDRE MALDONADO | PP | 2 | 0,01% | SUPLENTE |
| 1177 | MAJOR PALUMBO | PP | 2 | 0,01% | SUPLENTE |
| 1300 | GREGORY FRANÇA | PT | 2 | 0,01% | SUPLENTE |
| 1305 | MARCELO CARTEIRO | PT | 2 | 0,01% | SUPLENTE |
| 1308 | PROFESSOR DOUGLAS IZZO | PT | 2 | 0,01% | SUPLENTE |
| 1377 | RUTH LOPES | PT | 2 | 0,01% | SUPLENTE |
| 1401 | DIEGO BENTIM | MISSÃO | 2 | 0,01% | SUPLENTE |
| 1505 | CAPITÃO SOLANO | MDB | 2 | 0,01% | SUPLENTE |
| 1509 | LUIS FABIANO | MDB | 2 | 0,01% | SUPLENTE |
| 1537 | FLAVINHO | MDB | 2 | 0,01% | SUPLENTE |
| 1800 | MARCO MARTINS | REDE | 2 | 0,01% | SUPLENTE |
| 2025 | CHRIS PEREIRA | PODE | 2 | 0,01% | SUPLENTE |
| 2080 | DRA. WANESSA BOMFIM | PODE | 2 | 0,01% | SUPLENTE |
| 2207 | DR CÉLIO, LULA DO BEM | PL | 2 | 0,01% | SUPLENTE |
| 2215 | JULIANA FABRE | PL | 2 | 0,01% | SUPLENTE |
| 2218 | ALESSANDRA DO VALLE | PL | 2 | 0,01% | SUPLENTE |
| 2253 | VAL GIRIOLI | PL | 2 | 0,01% | SUPLENTE |
| 2256 | LAIR MOURA | PL | 2 | 0,01% | SUPLENTE |
| 2260 | SARGENTO CAVALCANTI | PL | 2 | 0,01% | SUPLENTE |
| 2282 | FELIPE LINTZ | PL | 2 | 0,01% | SUPLENTE |
| 2507 | CABO RENATO ABDALA | PRD | 2 | 0,01% | SUPLENTE |
| 2525 | EDINHO ARAUJO | PRD | 2 | 0,01% | ELEITO POR QP |
| 3011 | CRIS MONTEIRO | NOVO | 2 | 0,01% | SUPLENTE |
| 3040 | LUIZ CAMARGO | NOVO | 2 | 0,01% | SUPLENTE |
| 3099 | BARBARA KOGOS | NOVO | 2 | 0,01% | SUPLENTE |
| 4011 | GILMAR ALMEIDA | PSB | 2 | 0,01% | SUPLENTE |
| 4070 | PROFESSORA MEIRE | PSB | 2 | 0,01% | SUPLENTE |
| 4077 | RICARDO GALVÃO | PSB | 2 | 0,01% | SUPLENTE |
| 4455 | RUBINHO NUNES | UNIÃO | 2 | 0,01% | SUPLENTE |
| 4477 | ELI CORRÊA FILHO | UNIÃO | 2 | 0,01% | SUPLENTE |
| 5502 | MARZAGÃO | PSD | 2 | 0,01% | SUPLENTE |
| 5513 | NATHALIA FREITAS | PSD | 2 | 0,01% | SUPLENTE |
| 5522 | GUTI | PSD | 2 | 0,01% | SUPLENTE |
| 5523 | CARLOS MOURA - MAGRÃO | PSD | 2 | 0,01% | SUPLENTE |
| 5533 | PAULO ALEXANDRE BARBOSA | PSD | 2 | 0,01% | ELEITO POR QP |
| 5550 | CASSIO NAVARRO | PSD | 2 | 0,01% | SUPLENTE |
| 5554 | DOUTOR CABOCLO | PSD | 2 | 0,01% | SUPLENTE |
| 5577 | MARCUS SOLIVA | PSD | 2 | 0,01% | SUPLENTE |
| 7000 | HAGARA DO PÃO DE QUEIJO | AVANTE | 2 | 0,01% | NÃO ELEITO |
| 7060 | DAVID CORRÊA DEFESA CONSUMIDOR | AVANTE | 2 | 0,01% | NÃO ELEITO |
| 7078 | DANIEL AUGUSTO CURY | AVANTE | 2 | 0,01% | NÃO ELEITO |
| 8008 | KARLA ALBUQUERQUE | UP | 2 | 0,01% | NÃO ELEITO |
| 27 | LEG 27 | — | 1 | 0,01% | — |
| 29 | LEG 29 | — | 1 | 0,01% | — |
| 43 | LEG 43 | — | 1 | 0,01% | — |
| 45 | LEG 45 | — | 1 | 0,01% | — |
| 77 | LEG 77 | — | 1 | 0,01% | — |
| 80 | LEG 80 | — | 1 | 0,01% | — |
| 1005 | RENATO TAROCO | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 1018 | BUG DOS INSANOS | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 1044 | ANDRÉ ROSSI | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 1067 | RAÍ DO PARAÍSO | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 1120 | SARGENTO NERES | PP | 1 | 0,01% | NÃO ELEITO |
| 1125 | MEGA | PP | 1 | 0,01% | SUPLENTE |
| 1137 | DR. DONIZETI | PP | 1 | 0,01% | SUPLENTE |
| 1140 | CRISTIANO BERALDO | PP | 1 | 0,01% | SUPLENTE |
| 1210 | PROF WILSON CABRAL | PDT | 1 | 0,01% | NÃO ELEITO |
| 1211 | EDUARDO XAROPINHO | PDT | 1 | 0,01% | NÃO ELEITO |
| 1220 | NATALINO DA POUSADA | PDT | 1 | 0,01% | NÃO ELEITO |
| 1222 | ROBERTINHO MENDONÇA | PDT | 1 | 0,01% | NÃO ELEITO |
| 1232 | WILSON VIEIRA | PDT | 1 | 0,01% | NÃO ELEITO |
| 1233 | GLAUCE LIMA | PDT | 1 | 0,01% | NÃO ELEITO |
| 1236 | JOSUÉ MACEDO | PDT | 1 | 0,01% | NÃO ELEITO |
| 1256 | NETE JARDIM | PDT | 1 | 0,01% | NÃO ELEITO |
| 1278 | ESTELA PIZA ROSSI | PDT | 1 | 0,01% | NÃO ELEITO |
| 1309 | PROFESSORA RUTH SILVA | PT | 1 | 0,01% | SUPLENTE |
| 1310 | MANU BARROS | PT | 1 | 0,01% | SUPLENTE |
| 1320 | GUIDA CALIXTO | PT | 1 | 0,01% | SUPLENTE |
| 1351 | REIS | PT | 1 | 0,01% | SUPLENTE |
| 1385 | DIEGO TURATO | PT | 1 | 0,01% | SUPLENTE |
| 1389 | ALFREDINHO | PT | 1 | 0,01% | SUPLENTE |
| 1404 | PYETRO MARTINS | MISSÃO | 1 | 0,01% | SUPLENTE |
| 1456 | CAIO MENDONÇA | MISSÃO | 1 | 0,01% | SUPLENTE |
| 1518 | SILAS FEITOSA | MDB | 1 | 0,01% | SUPLENTE |
| 1522 | MORGANA SIQUEIRA | MDB | 1 | 0,01% | SUPLENTE |
| 1530 | DR RICARDO YOSHIO | MDB | 1 | 0,01% | SUPLENTE |
| 1535 | ÍCARO DO ATAMOR | MDB | 1 | 0,01% | SUPLENTE |
| 1559 | DONA VAL | MDB | 1 | 0,01% | SUPLENTE |
| 1564 | GIULIANE NERI | MDB | 1 | 0,01% | SUPLENTE |
| 1578 | CRISTINA BARROS | MDB | 1 | 0,01% | SUPLENTE |
| 2009 | MARCELO ORTEGA | PODE | 1 | 0,01% | SUPLENTE |
| 2015 | PAULO SOARES | PODE | 1 | 0,01% | SUPLENTE |
| 2027 | LECO SOARES | PODE | 1 | 0,01% | SUPLENTE |
| 2040 | ANTONIO CARLOS RODRIGUES | PODE | 1 | 0,01% | SUPLENTE |
| 2052 | SARGENTO LÍGIA | PODE | 1 | 0,01% | SUPLENTE |
| 2214 | FHRAN MARÇAL | PL | 1 | 0,01% | SUPLENTE |
| 2223 | CEZINHA DE MADUREIRA | PL | 1 | 0,01% | SUPLENTE |
| 2235 | DR. CARLOS GOMES | PL | 1 | 0,01% | SUPLENTE |
| 2236 | TIEMI KANEKO SMOSKOVISKY | PL | 1 | 0,01% | SUPLENTE |
| 2278 | WESLEY CEZAR LELINHO | PL | 1 | 0,01% | ELEITO POR QP |
| 2323 | ALEX MANENTE | CIDADANIA | 1 | 0,01% | SUPLENTE |
| 2377 | JANAÍNA CASTRO | CIDADANIA | 1 | 0,01% | SUPLENTE |
| 2522 | CORONEL TADEU | PRD | 1 | 0,01% | SUPLENTE |
| 2559 | DR. NOEL AXCAR | PRD | 1 | 0,01% | SUPLENTE |
| 2570 | WANDERLEY PEDROSO | PRD | 1 | 0,01% | SUPLENTE |
| 3004 | ANNA DO AGRO | NOVO | 1 | 0,01% | SUPLENTE |
| 3006 | VIDAL | NOVO | 1 | 0,01% | SUPLENTE |
| 3031 | WILLIAM CASTRO | NOVO | 1 | 0,01% | SUPLENTE |
| 3062 | SÉRGIO NEVES | NOVO | 1 | 0,01% | SUPLENTE |
| 3670 | FABIANO MARTINS | AGIR | 1 | 0,01% | NÃO ELEITO |
| 3695 | ELIAS TEIXEIRA | AGIR | 1 | 0,01% | NÃO ELEITO |
| 4020 | ADVOGADO EWERTON | PSB | 1 | 0,01% | SUPLENTE |
| 4067 | DELEGADO ADOLPHO HENRIQUE | PSB | 1 | 0,01% | NÃO ELEITO |
| 4090 | LUCIANO DA LUZ | PSB | 1 | 0,01% | SUPLENTE |
| 4099 | SARGENTO NERI | PSB | 1 | 0,01% | SUPLENTE |
| 4423 | ALLAN MIRANDA | UNIÃO | 1 | 0,01% | SUPLENTE |
| 4443 | MALLU MATTOS | UNIÃO | 1 | 0,01% | SUPLENTE |
| 4510 | MAURINHO GOES | PSDB | 1 | 0,01% | SUPLENTE |
| 4522 | VANILDA BORDIERI | PSDB | 1 | 0,01% | SUPLENTE |
| 4540 | BRAGUINHA | PSDB | 1 | 0,01% | SUPLENTE |
| 4545 | PAULO SERRA | PSDB | 1 | 0,01% | ELEITO POR QP |
| 5050 | JULIANO MEDEIROS | PSOL | 1 | 0,01% | SUPLENTE |
| 5055 | RAUL MARCELO | PSOL | 1 | 0,01% | SUPLENTE |
| 5075 | MARCIO LUNA | PSOL | 1 | 0,01% | SUPLENTE |
| 5078 | ÍNDIO VIGILANTE | PSOL | 1 | 0,01% | NÃO ELEITO |
| 5080 | ADERITO DUTRA | PSOL | 1 | 0,01% | SUPLENTE |
| 5516 | FERNANDO AGUIAR | PSD | 1 | 0,01% | SUPLENTE |
| 5519 | PASTOR ALMIR ARAUJO | PSD | 1 | 0,01% | SUPLENTE |
| 5530 | CAPITÃ KAROL | PSD | 1 | 0,01% | SUPLENTE |
| 5551 | JOEL DO VÔLEI | PSD | 1 | 0,01% | SUPLENTE |
| 5559 | ÂNGELA MALUF | PSD | 1 | 0,01% | SUPLENTE |
| 5599 | WALTER IHOSHI | PSD | 1 | 0,01% | SUPLENTE |
| 7012 | LUIZ MOURA | AVANTE | 1 | 0,01% | NÃO ELEITO |
| 7022 | ANDRÉ DO VIVA | AVANTE | 1 | 0,01% | NÃO ELEITO |
| 7030 | CANETA AZUL - MANOEL GOMES | AVANTE | 1 | 0,01% | NÃO ELEITO |
| 7050 | LUIZ ESCOBAR PROTEÇÃO ANIMAL | AVANTE | 1 | 0,01% | NÃO ELEITO |
| 7081 | MILLER GOMES | AVANTE | 1 | 0,01% | NÃO ELEITO |
| 7088 | MIRIAM PETRONE | AVANTE | 1 | 0,01% | NÃO ELEITO |
| 8000 | RICARDO SENESE | UP | 1 | 0,01% | NÃO ELEITO |
| 8080 | DANY OLIVEIRA | UP | 1 | 0,01% | NÃO ELEITO |

### Deputado Estadual

Total de votos do cargo: 14.686.

**Por partido (nominal + legenda):**

| partido | votos | % do cargo |
|---|---|---|
| PL | 5.207 | 35,46% |
| UNIÃO | 1.756 | 11,96% |
| PT | 1.626 | 11,07% |
| REPUBLICANOS | 877 | 5,97% |
| PSD | 797 | 5,43% |
| PSOL | 519 | 3,53% |
| PP | 502 | 3,42% |
| PODE | 498 | 3,39% |
| MDB | 474 | 3,23% |
| PSB | 234 | 1,59% |
| MISSÃO | 177 | 1,21% |
| NOVO | 84 | 0,57% |
| REDE | 68 | 0,46% |
| PDT | 68 | 0,46% |
| PRD | 62 | 0,42% |
| PSDB | 56 | 0,38% |
| SOLIDARIEDADE | 20 | 0,14% |
| PV | 19 | 0,13% |
| AVANTE | 14 | 0,10% |
| PCDOB | 13 | 0,09% |
| CIDADANIA | 12 | 0,08% |
| UP | 4 | 0,03% |
| MOBILIZA | 3 | 0,02% |
| DC | 2 | 0,01% |
| PCO | 1 | 0,01% |
| AGIR | 1 | 0,01% |

**Por candidato:**

| nº | candidato | partido | votos | % do cargo | situação |
|---|---|---|---|---|---|
| 44000 | RAFA ZIMBALDI | UNIÃO | 1.308 | 8,91% | SUPLENTE |
| 22001 | FRANCO SARDELLI | PL | 1.207 | 8,22% | ELEITO POR QP |
|  | BRANCO | — | 1.038 | 7,07% | — |
| 22011 | EDUARDA CAMPOPIANO | PL | 955 | 6,50% | ELEITO POR QP |
| 22777 | ALEX MADUREIRA | PL | 687 | 4,68% | ELEITO POR QP |
| 13123 | PROFESSORA BEBEL | PT | 587 | 4,00% | ELEITO POR QP |
|  | NULO | — | 554 | 3,77% | — |
| 10888 | DRA. MAYRA | REPUBLICANOS | 464 | 3,16% | SUPLENTE |
| 22747 | LUCAS FLORES | PL | 435 | 2,96% | SUPLENTE |
| 22577 | ELIAS DE MADUREIRA | PL | 425 | 2,89% | SUPLENTE |
| 13121 | ANA PERUGINI | PT | 310 | 2,11% | ELEITO POR MÉDIA |
| 22 | LEG 22 | — | 292 | 1,99% | — |
| 44007 | FELIPE FRANCO | UNIÃO | 291 | 1,98% | SUPLENTE |
| 55015 | EVERTON FERREIRA | PSD | 267 | 1,82% | SUPLENTE |
| 20077 | DU CAZELLATO | PODE | 240 | 1,63% | SUPLENTE |
| 55025 | RÔMULO RIPPA | PSD | 232 | 1,58% | SUPLENTE |
| 22444 | TENENTE COIMBRA | PL | 198 | 1,35% | ELEITO POR QP |
| 11911 | SARGENTO CASTRO | PP | 194 | 1,32% | ELEITO POR QP |
| 11111 | DANILO JOAN | PP | 162 | 1,10% | ELEITO POR QP |
| 10123 | GILMACI SANTOS | REPUBLICANOS | 160 | 1,09% | ELEITO POR QP |
| 15456 | SANDRA SANTANA | MDB | 156 | 1,06% | SUPLENTE |
| 50700 | SOFIA FAVERO | PSOL | 151 | 1,03% | ELEITO POR QP |
| 13133 | EDUARDO SUPLICY | PT | 145 | 0,99% | ELEITO POR QP |
| 13 | LEG 13 | — | 121 | 0,82% | — |
| 50789 | CARLOS GIANNAZI | PSOL | 103 | 0,70% | ELEITO POR QP |
| 15300 | ITAMAR BORGES | MDB | 102 | 0,69% | ELEITO POR QP |
| 13013 | ISABELLY CARVALHO | PT | 101 | 0,69% | SUPLENTE |
| 55955 | GUSTAVO REIS | PSD | 98 | 0,67% | SUPLENTE |
| 15580 | DR MARCELO ROSSI | MDB | 97 | 0,66% | SUPLENTE |
| 10999 | MOLINA | REPUBLICANOS | 94 | 0,64% | SUPLENTE |
| 22110 | FELIPE SERTANEJO | PL | 89 | 0,61% | ELEITO POR QP |
| 14014 | RAFA MINATO | MISSÃO | 85 | 0,58% | ELEITO POR QP |
| 55400 | MARTA COSTA | PSD | 77 | 0,52% | ELEITO POR QP |
| 13310 | MARCOLINO | PT | 75 | 0,51% | ELEITO POR QP |
| 22380 | RENAN PAES | PL | 75 | 0,51% | SUPLENTE |
| 40777 | MARIANA CALSA | PSB | 75 | 0,51% | SUPLENTE |
| 50000 | PAULA DA BANCADA FEMINISTA | PSOL | 69 | 0,47% | ELEITO POR QP |
| 11 | LEG 11 | — | 67 | 0,46% | — |
| 40 | LEG 40 | — | 67 | 0,46% | — |
| 22222 | MARCOS DAMASIO | PL | 67 | 0,46% | ELEITO POR QP |
| 18 | LEG 18 | — | 66 | 0,45% | — |
| 22138 | CONTE LOPES | PL | 66 | 0,45% | ELEITO POR QP |
| 22111 | THOMAZ HENRIQUE | PL | 61 | 0,41% | ELEITO POR QP |
| 22411 | RODRIGO MORAES | PL | 60 | 0,41% | ELEITO POR QP |
| 22190 | CORONEL PAGANOTTO | PL | 57 | 0,39% | ELEITO POR QP |
| 22300 | LISBOA | PL | 57 | 0,39% | ELEITO POR QP |
| 15363 | REINALDO ALGUZ | MDB | 53 | 0,36% | ELEITO POR QP |
| 13290 | LEANDRO SOARES | PT | 49 | 0,33% | SUPLENTE |
| 25678 | ALAN LEAL | PRD | 47 | 0,32% | SUPLENTE |
| 13633 | LEONARDO GRANDINI | PT | 46 | 0,31% | ELEITO POR QP |
| 12345 | ISADORA BRIZOLA | PDT | 43 | 0,29% | NÃO ELEITO |
| 20007 | DR. EDSON DA PAIOL | PODE | 40 | 0,27% | ELEITO POR QP |
| 50100 | MARIANA CONTI | PSOL | 40 | 0,27% | ELEITO POR QP |
| 13180 | DUDA HIDALGO | PT | 37 | 0,25% | ELEITO POR QP |
| 22100 | BRUNO ZAMBELLI | PL | 35 | 0,24% | ELEITO POR QP |
| 22051 | FABIANA BOLSONARO | PL | 34 | 0,23% | ELEITO POR MÉDIA |
| 44 | LEG 44 | — | 33 | 0,23% | — |
| 14000 | RENATO BATTISTA | MISSÃO | 33 | 0,23% | SUPLENTE |
| 22999 | ROGÉRIO FRANCO | PL | 33 | 0,23% | ELEITO POR QP |
| 20200 | ROGERIO LINS | PODE | 32 | 0,22% | ELEITO POR QP |
| 22422 | PAULO MANSUR | PL | 31 | 0,21% | ELEITO POR QP |
| 10 | LEG 10 | — | 30 | 0,20% | — |
| 11190 | TELHADINHA - CAPITÃO TELHADA | PP | 30 | 0,20% | ELEITO POR QP |
| 13114 | ENIO TATTO | PT | 29 | 0,20% | ELEITO POR QP |
| 44555 | DOUGLAS GARCIA | UNIÃO | 28 | 0,19% | ELEITO POR QP |
| 50110 | EDIANE MARIA | PSOL | 27 | 0,18% | ELEITO POR QP |
| 20100 | RICARDO FRANÇA | PODE | 26 | 0,18% | ELEITO POR MÉDIA |
| 20101 | CLARICE GANEM | PODE | 26 | 0,18% | SUPLENTE |
| 20650 | IVAN SILVA | PODE | 26 | 0,18% | SUPLENTE |
| 50900 | MONICA DAS PRETAS | PSOL | 26 | 0,18% | ELEITO POR QP |
| 10200 | HIGOR DIEGO | REPUBLICANOS | 25 | 0,17% | SUPLENTE |
| 22922 | VALERIA BOLSONARO | PL | 25 | 0,17% | SUPLENTE |
| 55357 | SAMURAI CAÇADOR -DR MARDQUEU | PSD | 25 | 0,17% | SUPLENTE |
| 22221 | VAL DEMARCHI | PL | 24 | 0,16% | SUPLENTE |
| 44111 | DANIEL SOARES | UNIÃO | 24 | 0,16% | SUPLENTE |
| 20259 | DR. PAULO SERRA | PODE | 23 | 0,16% | SUPLENTE |
| 50555 | LUIZA ERUNDINA | PSOL | 23 | 0,16% | ELEITO POR QP |
| 10153 | LUCAS CARDOSO | REPUBLICANOS | 22 | 0,15% | SUPLENTE |
| 22022 | CAPITÃO MOSART | PL | 22 | 0,15% | ELEITO POR QP |
| 45000 | ANDRÉ BANDEIRA | PSDB | 22 | 0,15% | SUPLENTE |
| 50500 | DÉBORA CAMILO | PSOL | 22 | 0,15% | ELEITO POR QP |
| 30007 | CARLO CAUTI | NOVO | 21 | 0,14% | SUPLENTE |
| 45777 | DRA. DAMARIS MOURA | PSDB | 21 | 0,14% | SUPLENTE |
| 13555 | SIMÃO PEDRO | PT | 20 | 0,14% | SUPLENTE |
| 20000 | LEANDRO BASSON | PODE | 20 | 0,14% | ELEITO POR QP |
| 22038 | PAULO KOGOS | PL | 20 | 0,14% | SUPLENTE |
| 11222 | CANTOR ALISSON SANTOS | PP | 19 | 0,13% | SUPLENTE |
| 22822 | PUGINA | PL | 19 | 0,13% | SUPLENTE |
| 43043 | ESTHER MORAES | PV | 19 | 0,13% | SUPLENTE |
| 20 | LEG 20 | — | 18 | 0,12% | — |
| 50 | LEG 50 | — | 18 | 0,12% | — |
| 14777 | RAFAEL MACRIS | MISSÃO | 18 | 0,12% | SUPLENTE |
| 22220 | SONAIRA FERNANDES | PL | 18 | 0,12% | SUPLENTE |
| 44077 | RAFAEL SARAIVA | UNIÃO | 18 | 0,12% | ELEITO POR QP |
| 12 | LEG 12 | — | 17 | 0,12% | — |
| 13116 | MARIA PAULA | PT | 17 | 0,12% | SUPLENTE |
| 22000 | RODRIGO ASHIUCHI | PL | 16 | 0,11% | ELEITO POR QP |
| 22255 | FILIPE SABARÁ | PL | 16 | 0,11% | SUPLENTE |
| 40040 | VANESSA ZIOTTI | PSB | 16 | 0,11% | SUPLENTE |
| 55192 | DR AGNALDO PISCOPO | PSD | 16 | 0,11% | SUPLENTE |
| 10001 | TENENTE CELSINHO RUSSOMANNO | REPUBLICANOS | 15 | 0,10% | SUPLENTE |
| 15180 | DELEGADA OLÍVIA FONSECA | MDB | 15 | 0,10% | SUPLENTE |
| 20700 | RAPHAEL FERRIS | PODE | 15 | 0,10% | SUPLENTE |
| 22321 | NANDO PINHEIRO | PL | 15 | 0,10% | SUPLENTE |
| 22322 | DANI ALONSO | PL | 15 | 0,10% | ELEITO POR QP |
| 22500 | LUCAS BOVE | PL | 15 | 0,10% | ELEITO POR QP |
| 22700 | MARCELO AGUIAR | PL | 14 | 0,10% | SUPLENTE |
| 30123 | HENRIQUE KRIGNER | NOVO | 14 | 0,10% | ELEITO POR QP |
| 50300 | KEIT LIMA | PSOL | 13 | 0,09% | ELEITO POR QP |
| 15050 | JULINHO CASARES | MDB | 12 | 0,08% | SUPLENTE |
| 40000 | ABIDAN HENRIQUE | PSB | 12 | 0,08% | SUPLENTE |
| 40444 | MARINA BRAGANTE | PSB | 12 | 0,08% | ELEITO POR MÉDIA |
| 44011 | FUINHA ROBSON CALABIANQUI | UNIÃO | 12 | 0,08% | SUPLENTE |
| 14 | LEG 14 | — | 11 | 0,07% | — |
| 44123 | CAMILA GODOI | UNIÃO | 11 | 0,07% | ELEITO POR MÉDIA |
| 55000 | THAMMY MIRANDA | PSD | 11 | 0,07% | ELEITO POR QP |
| 11777 | DELEGADO OLIM | PP | 10 | 0,07% | ELEITO POR QP |
| 13700 | DONATO | PT | 10 | 0,07% | ELEITO POR QP |
| 13800 | JORGE DO CARMO | PT | 10 | 0,07% | SUPLENTE |
| 22223 | OSEIAS DE MADUREIRA | PL | 10 | 0,07% | SUPLENTE |
| 22343 | THIAGO AURICCHIO | PL | 10 | 0,07% | ELEITO POR MÉDIA |
| 10222 | DANILO CAMPETTI | REPUBLICANOS | 9 | 0,06% | ELEITO POR QP |
| 13913 | NEON CUNHA | PT | 9 | 0,06% | SUPLENTE |
| 15777 | PR ANDRE BUENO | MDB | 9 | 0,06% | SUPLENTE |
| 22025 | CORONEL AMÉRICO | PL | 9 | 0,06% | SUPLENTE |
| 55550 | DELEGADA RAQUEL | PSD | 9 | 0,06% | SUPLENTE |
| 55555 | ROGERIO NOGUEIRA | PSD | 9 | 0,06% | ELEITO POR QP |
| 15 | LEG 15 | — | 8 | 0,05% | — |
| 23 | LEG 23 | — | 8 | 0,05% | — |
| 30 | LEG 30 | — | 8 | 0,05% | — |
| 55 | LEG 55 | — | 8 | 0,05% | — |
| 10321 | SEBASTIÃO SANTOS | REPUBLICANOS | 8 | 0,05% | ELEITO POR QP |
| 15007 | WALLACE BRUNO | MDB | 8 | 0,05% | SUPLENTE |
| 22888 | DELEGADA GRACIELA | PL | 8 | 0,05% | ELEITO POR QP |
| 25777 | LEO RODRIGUES | PRD | 8 | 0,05% | SUPLENTE |
| 40678 | DE PAULA | PSB | 8 | 0,05% | SUPLENTE |
| 50123 | FERNANDA SOUTO | PSOL | 8 | 0,05% | SUPLENTE |
| 65035 | LECI BRANDÃO | PCDOB | 8 | 0,05% | SUPLENTE |
| 20260 | WILLIAM SANCHES | PODE | 7 | 0,05% | SUPLENTE |
| 22007 | DANILO BALAS | PL | 7 | 0,05% | ELEITO POR QP |
| 30111 | GERSON PIRES | NOVO | 7 | 0,05% | SUPLENTE |
| 30800 | ANSELMO DUARTE | NOVO | 7 | 0,05% | SUPLENTE |
| 44567 | MARLON LUZ | UNIÃO | 7 | 0,05% | SUPLENTE |
| 10000 | JORGE WILSON XERIFE CONSUMIDOR | REPUBLICANOS | 6 | 0,04% | SUPLENTE |
| 10118 | ALESSANDRA MATTOS | REPUBLICANOS | 6 | 0,04% | SUPLENTE |
| 10680 | JULINHO FUZARI | REPUBLICANOS | 6 | 0,04% | SUPLENTE |
| 22522 | LETICIA AGUIAR | PL | 6 | 0,04% | ELEITO POR QP |
| 22555 | JÉ - JEFERSON MODESTO | PL | 6 | 0,04% | SUPLENTE |
| 50888 | CHIRLEY PANKARÁ | PSOL | 6 | 0,04% | SUPLENTE |
| 11000 | DELEGADO MESQUITA | PP | 5 | 0,03% | ELEITO POR QP |
| 11010 | CABO MULLER | PP | 5 | 0,03% | SUPLENTE |
| 13110 | BARBA | PT | 5 | 0,03% | ELEITO POR QP |
| 13134 | LUIZ FERNANDO | PT | 5 | 0,03% | ELEITO POR QP |
| 14110 | ISIS DELBONI | MISSÃO | 5 | 0,03% | SUPLENTE |
| 14123 | ENGENHEIRO LEO | MISSÃO | 5 | 0,03% | SUPLENTE |
| 14400 | SOLDADO MACIEL | MISSÃO | 5 | 0,03% | SUPLENTE |
| 15017 | CAIO DO VOVÔ ANÉSIO | MDB | 5 | 0,03% | SUPLENTE |
| 20777 | KAKA DO AUTISMO | PODE | 5 | 0,03% | ELEITO POR QP |
| 22202 | MARCELO BOLSONARO | PL | 5 | 0,03% | SUPLENTE |
| 22744 | SUÉLEI GONÇALVES | PL | 5 | 0,03% | SUPLENTE |
| 30777 | ENG. CATHARINA DONATO | NOVO | 5 | 0,03% | SUPLENTE |
| 40700 | LÉO ÁQUILLA | PSB | 5 | 0,03% | SUPLENTE |
| 55088 | CLOVIS VOLPI | PSD | 5 | 0,03% | SUPLENTE |
| 55444 | BRUNA PERISSINOTTO | PSD | 5 | 0,03% | SUPLENTE |
| 77800 | DOUTOR FRAN | SOLIDARIEDADE | 5 | 0,03% | SUPLENTE |
| 25 | LEG 25 | — | 4 | 0,03% | — |
| 45 | LEG 45 | — | 4 | 0,03% | — |
| 10100 | RENATA SENE | REPUBLICANOS | 4 | 0,03% | ELEITO POR QP |
| 10122 | FELIPE CARMONA | REPUBLICANOS | 4 | 0,03% | SUPLENTE |
| 10555 | VINICIUS AITH | REPUBLICANOS | 4 | 0,03% | SUPLENTE |
| 13130 | CAMPOS | PT | 4 | 0,03% | SUPLENTE |
| 13456 | BETH SAHAO | PT | 4 | 0,03% | SUPLENTE |
| 13900 | PROFESSORA JULIANA | PT | 4 | 0,03% | SUPLENTE |
| 20001 | DELEGADO CRISTIANO | PODE | 4 | 0,03% | SUPLENTE |
| 20800 | MADELEINE LACSKO | PODE | 4 | 0,03% | SUPLENTE |
| 22042 | GUERLI HERZOG | PL | 4 | 0,03% | SUPLENTE |
| 22090 | NINA BRAGA | PL | 4 | 0,03% | SUPLENTE |
| 22200 | DELEGADO HUGO | PL | 4 | 0,03% | SUPLENTE |
| 22211 | MARCIA DO PL | PL | 4 | 0,03% | SUPLENTE |
| 22800 | GIOVANNI SANCHES | PL | 4 | 0,03% | ELEITO POR QP |
| 30030 | MONICA CURY DO NOVO | NOVO | 4 | 0,03% | SUPLENTE |
| 30190 | VETERANO GIMENES | NOVO | 4 | 0,03% | SUPLENTE |
| 40004 | DR. FERNANDO GOMES | PSB | 4 | 0,03% | SUPLENTE |
| 40012 | TALITA CADEIRANTE | PSB | 4 | 0,03% | SUPLENTE |
| 40111 | FÁBIO JABA | PSB | 4 | 0,03% | SUPLENTE |
| 40300 | CARMEN SILVA | PSB | 4 | 0,03% | SUPLENTE |
| 40640 | CAIO FRANÇA | PSB | 4 | 0,03% | ELEITO POR QP |
| 44004 | DELEGADA MARIA CORSATO | UNIÃO | 4 | 0,03% | SUPLENTE |
| 44023 | ALTOBELI SILVA | UNIÃO | 4 | 0,03% | SUPLENTE |
| 50507 | FÁBIO PEREIRA DOS SANTOS | PSOL | 4 | 0,03% | SUPLENTE |
| 70123 | CAIO CURY | AVANTE | 4 | 0,03% | NÃO ELEITO |
| 77777 | WALDIR FILÉ | SOLIDARIEDADE | 4 | 0,03% | SUPLENTE |
| 70 | LEG 70 | — | 3 | 0,02% | — |
| 77 | LEG 77 | — | 3 | 0,02% | — |
| 10010 | BRUNA FURLAN | REPUBLICANOS | 3 | 0,02% | ELEITO POR QP |
| 10234 | PAULO MIYASIRO | REPUBLICANOS | 3 | 0,02% | SUPLENTE |
| 10444 | DRA CRISTIANY | REPUBLICANOS | 3 | 0,02% | SUPLENTE |
| 13000 | ALESSANDRO CULTURA VIVA | PT | 3 | 0,02% | SUPLENTE |
| 13016 | THAINARA FARIA | PT | 3 | 0,02% | ELEITO POR QP |
| 13101 | WILLIAN SOUZA | PT | 3 | 0,02% | SUPLENTE |
| 13131 | EMÍDIO | PT | 3 | 0,02% | ELEITO POR QP |
| 13333 | CHELL OLIVEIRA | PT | 3 | 0,02% | SUPLENTE |
| 13789 | RÔMULO | PT | 3 | 0,02% | ELEITO POR QP |
| 13813 | FERNANDA CURTI | PT | 3 | 0,02% | SUPLENTE |
| 14714 | ADVOGADA PALOMA NADAL | MISSÃO | 3 | 0,02% | SUPLENTE |
| 20011 | PROF. FABIO JORGE | PODE | 3 | 0,02% | SUPLENTE |
| 22012 | JULIO CESAR | PL | 3 | 0,02% | SUPLENTE |
| 22678 | ANDRÉA SOUZA | PL | 3 | 0,02% | SUPLENTE |
| 30014 | CÁSSIA MUSSULINI | NOVO | 3 | 0,02% | SUPLENTE |
| 30066 | MARCELO FARO | NOVO | 3 | 0,02% | SUPLENTE |
| 40014 | G DANTAS | PSB | 3 | 0,02% | SUPLENTE |
| 44400 | DULCE RITA | UNIÃO | 3 | 0,02% | SUPLENTE |
| 45401 | NOEMI NONATO | PSDB | 3 | 0,02% | SUPLENTE |
| 50024 | RAFAEL GONZAGA | PSOL | 3 | 0,02% | SUPLENTE |
| 55055 | RAFAEL SILVA JR | PSD | 3 | 0,02% | ELEITO POR QP |
| 55600 | RITA TONIELO | PSD | 3 | 0,02% | SUPLENTE |
| 70999 | DINEI DA FIEL COLETIVO RAÍZES | AVANTE | 3 | 0,02% | NÃO ELEITO |
| 77012 | GOLEIRO SERGIO | SOLIDARIEDADE | 3 | 0,02% | SUPLENTE |
| 77700 | CELSO ÁVILA | SOLIDARIEDADE | 3 | 0,02% | SUPLENTE |
| 65 | LEG 65 | — | 2 | 0,01% | — |
| 10333 | LAZARO BARROS | REPUBLICANOS | 2 | 0,01% | SUPLENTE |
| 10987 | ROBSON CRISTIANO | REPUBLICANOS | 2 | 0,01% | SUPLENTE |
| 11112 | JOSEF BORGES | PP | 2 | 0,01% | SUPLENTE |
| 11123 | SANTIAGO ANGELO | PP | 2 | 0,01% | SUPLENTE |
| 12123 | ROBINHO OLIVEIRA | PDT | 2 | 0,01% | NÃO ELEITO |
| 12555 | MELISSA MONTEIRO | PDT | 2 | 0,01% | NÃO ELEITO |
| 13113 | MEIRE SILVA | PT | 2 | 0,01% | SUPLENTE |
| 13222 | JULIANA FRAGA | PT | 2 | 0,01% | SUPLENTE |
| 13258 | ESTELA ALMAGRO | PT | 2 | 0,01% | SUPLENTE |
| 13613 | PAULO FIORILO | PT | 2 | 0,01% | ELEITO POR QP |
| 14443 | GIULIA LUNA | MISSÃO | 2 | 0,01% | SUPLENTE |
| 15015 | RICARDINHO | MDB | 2 | 0,01% | SUPLENTE |
| 15780 | MARCOS ZERBINI | MDB | 2 | 0,01% | SUPLENTE |
| 18000 | PROF. FERNANDO OLIVEIRA | REDE | 2 | 0,01% | SUPLENTE |
| 20252 | ATAIDE TERUEL | PODE | 2 | 0,01% | SUPLENTE |
| 22077 | DANILO MORGADO | PL | 2 | 0,01% | SUPLENTE |
| 22088 | TENENTE NILTON | PL | 2 | 0,01% | SUPLENTE |
| 22121 | STELLA BRAGA | PL | 2 | 0,01% | SUPLENTE |
| 22232 | DEBORA ROMANI | PL | 2 | 0,01% | SUPLENTE |
| 22345 | JOÃO PAULO | PL | 2 | 0,01% | ELEITO POR QP |
| 22456 | ANTONIA DE JESUS | PL | 2 | 0,01% | SUPLENTE |
| 22722 | THIAGO COLPANI | PL | 2 | 0,01% | SUPLENTE |
| 22900 | TENENTE BAHIA | PL | 2 | 0,01% | SUPLENTE |
| 23022 | POLICIAL RODOLFO DONETTI | CIDADANIA | 2 | 0,01% | SUPLENTE |
| 23234 | VINI OLIVEIRA | CIDADANIA | 2 | 0,01% | SUPLENTE |
| 30300 | TON PROÊNCIO | NOVO | 2 | 0,01% | SUPLENTE |
| 33011 | ADRIANO ORE | MOBILIZA | 2 | 0,01% | NÃO ELEITO |
| 40120 | JULIANA K MACHADO | PSB | 2 | 0,01% | SUPLENTE |
| 40340 | REBECA CRISTINA | PSB | 2 | 0,01% | SUPLENTE |
| 40411 | GARCIA DO SKATE | PSB | 2 | 0,01% | SUPLENTE |
| 40433 | VILAR | PSB | 2 | 0,01% | SUPLENTE |
| 44190 | MÁRCIA REBESCHINI | UNIÃO | 2 | 0,01% | SUPLENTE |
| 44240 | ENFERMEIRO WAGNER BATISTA | UNIÃO | 2 | 0,01% | SUPLENTE |
| 45045 | ANA CAROLINA SERRA | PSDB | 2 | 0,01% | ELEITO POR QP |
| 45450 | RAUL VICENTINI | PSDB | 2 | 0,01% | SUPLENTE |
| 50013 | JR. FREITAS | PSOL | 2 | 0,01% | SUPLENTE |
| 55065 | TRIPOLI | PSD | 2 | 0,01% | SUPLENTE |
| 55150 | ZE DE LIMA | PSD | 2 | 0,01% | SUPLENTE |
| 55190 | CORONEL HELENA REIS | PSD | 2 | 0,01% | SUPLENTE |
| 55855 | BARROS MUNHOZ | PSD | 2 | 0,01% | ELEITO POR QP |
| 65000 | GUILHERME BIANCO | PCDOB | 2 | 0,01% | SUPLENTE |
| 70900 | DR LUIZ FELIPE PEDIATRA | AVANTE | 2 | 0,01% | NÃO ELEITO |
| 80000 | JULIA CACHOS | UP | 2 | 0,01% | NÃO ELEITO |
| 27 | LEG 27 | — | 1 | 0,01% | — |
| 29 | LEG 29 | — | 1 | 0,01% | — |
| 36 | LEG 36 | — | 1 | 0,01% | — |
| 80 | LEG 80 | — | 1 | 0,01% | — |
| 10002 | DANI DIAS DA RÁDIO | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 10023 | ELY SANTOS | REPUBLICANOS | 1 | 0,01% | ELEITO POR QP |
| 10111 | RUI ALVES | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 10190 | WESLEY CASA FORTE | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 10300 | RODRIGO NOVELLI | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 10522 | MARCELLO BARBOSA | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 10600 | GONDIM | REPUBLICANOS | 1 | 0,01% | SUPLENTE |
| 11100 | PAULO VENCESLAU | PP | 1 | 0,01% | SUPLENTE |
| 11193 | MAURO NEVES | PP | 1 | 0,01% | SUPLENTE |
| 11234 | LUCIANO SILVA | PP | 1 | 0,01% | SUPLENTE |
| 11456 | SONINHA DE SAÚDE | PP | 1 | 0,01% | SUPLENTE |
| 11888 | VIVIANE TROMBINI | PP | 1 | 0,01% | SUPLENTE |
| 11999 | DR RAFU | PP | 1 | 0,01% | SUPLENTE |
| 12111 | RONALDO CATIREIRO | PDT | 1 | 0,01% | NÃO ELEITO |
| 12321 | LUISÃO CRUZ | PDT | 1 | 0,01% | NÃO ELEITO |
| 12456 | IVANILSON GOMES | PDT | 1 | 0,01% | NÃO ELEITO |
| 12888 | MIRELLE BUÊNO | PDT | 1 | 0,01% | NÃO ELEITO |
| 13019 | PROF. MARCELO YOSHIDA | PT | 1 | 0,01% | SUPLENTE |
| 13100 | RICARDO ALESSANDRO | PT | 1 | 0,01% | SUPLENTE |
| 13190 | GIVANILDO GONÇALVES | PT | 1 | 0,01% | SUPLENTE |
| 13213 | MESTRE EDUARDO | PT | 1 | 0,01% | SUPLENTE |
| 13313 | BETE SIRAQUE | PT | 1 | 0,01% | SUPLENTE |
| 13500 | PROFESSORA PRISCILA | PT | 1 | 0,01% | SUPLENTE |
| 13588 | MARCELO SEMINALDO | PT | 1 | 0,01% | SUPLENTE |
| 13713 | JESSY DAYANE | PT | 1 | 0,01% | SUPLENTE |
| 13777 | CLAUDINHO OUVIDOR | PT | 1 | 0,01% | SUPLENTE |
| 14001 | AFONSO SILVA | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14016 | KAREN GREGORIS | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14019 | MATHEUS CAMPINAS | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14111 | RICARDO NERY | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14144 | NICOLY SANTOS | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14222 | CAIO SANTANA | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14321 | RAPHAELA SPADI | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14334 | PROF. EDUARDO GABRIEL | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14441 | TAMIRIS GODOY | MISSÃO | 1 | 0,01% | SUPLENTE |
| 14444 | CABO PINHEIRO | MISSÃO | 1 | 0,01% | SUPLENTE |
| 15000 | CARUSO | MDB | 1 | 0,01% | ELEITO POR MÉDIA |
| 15123 | LÉO OLIVEIRA | MDB | 1 | 0,01% | ELEITO POR QP |
| 15156 | IVA BATISTA | MDB | 1 | 0,01% | SUPLENTE |
| 15222 | LEÃO | MDB | 1 | 0,01% | SUPLENTE |
| 15500 | PRADO | MDB | 1 | 0,01% | SUPLENTE |
| 20010 | AMANDA GANEM | PODE | 1 | 0,01% | SUPLENTE |
| 20111 | PARRA | PODE | 1 | 0,01% | SUPLENTE |
| 20209 | RENATA CONEGLIAN | PODE | 1 | 0,01% | SUPLENTE |
| 20254 | EVERSON MARCOS | PODE | 1 | 0,01% | NÃO ELEITO |
| 20520 | FABIO FARIA DE SÁ | PODE | 1 | 0,01% | ELEITO POR QP |
| 20678 | TIAGO PERETTO | PODE | 1 | 0,01% | SUPLENTE |
| 20888 | ALÊ DO POSTO | PODE | 1 | 0,01% | SUPLENTE |
| 22002 | DEBORA PALERMO | PL | 1 | 0,01% | SUPLENTE |
| 22018 | ADOLFO PADILHA | PL | 1 | 0,01% | SUPLENTE |
| 22020 | ANA PAULA KUZNIER | PL | 1 | 0,01% | SUPLENTE |
| 22044 | BRUNO MOURA | PL | 1 | 0,01% | SUPLENTE |
| 22102 | ROSANA RABELO | PL | 1 | 0,01% | SUPLENTE |
| 22112 | DANILA AZEVEDO | PL | 1 | 0,01% | SUPLENTE |
| 22122 | ISAAC ANTUNES | PL | 1 | 0,01% | ELEITO POR QP |
| 22123 | RICARDO MADALENA | PL | 1 | 0,01% | ELEITO POR QP |
| 22210 | ZÉ CARNEIRO | PL | 1 | 0,01% | SUPLENTE |
| 22225 | SALOMÃO AUGUSTO | PL | 1 | 0,01% | SUPLENTE |
| 22242 | CORONEL FERNANDO | PL | 1 | 0,01% | SUPLENTE |
| 22256 | SANDRA PETITTO | PL | 1 | 0,01% | SUPLENTE |
| 22333 | MAZINHO | PL | 1 | 0,01% | SUPLENTE |
| 22580 | DELEGADO HELIO BRESSAN | PL | 1 | 0,01% | SUPLENTE |
| 22600 | DELEGADO ROMANI | PL | 1 | 0,01% | SUPLENTE |
| 22695 | FLAVIO AMARAL | PL | 1 | 0,01% | SUPLENTE |
| 25025 | THIAGO BUSCARIOLI | PRD | 1 | 0,01% | SUPLENTE |
| 25111 | CAROL BIOTO NPN | PRD | 1 | 0,01% | SUPLENTE |
| 25800 | DU VENTURINI | PRD | 1 | 0,01% | SUPLENTE |
| 27777 | RAMIRO MEVES | DC | 1 | 0,01% | NÃO ELEITO |
| 30001 | CORONEL PRADO | NOVO | 1 | 0,01% | SUPLENTE |
| 30011 | MARCOS HOMSI | NOVO | 1 | 0,01% | SUPLENTE |
| 30026 | RENATO VIEIRA 30 | NOVO | 1 | 0,01% | SUPLENTE |
| 30337 | RAFAEL IZAR | NOVO | 1 | 0,01% | SUPLENTE |
| 30700 | ALEXANDRA DE ABREU | NOVO | 1 | 0,01% | SUPLENTE |
| 30707 | THAIS CAMPOS | NOVO | 1 | 0,01% | SUPLENTE |
| 33544 | ANDREIA FREDERICO | MOBILIZA | 1 | 0,01% | NÃO ELEITO |
| 40013 | LUIZINHO DO NHOCUNÉ | PSB | 1 | 0,01% | SUPLENTE |
| 40015 | DR. BONASSA | PSB | 1 | 0,01% | SUPLENTE |
| 40018 | DRA. THAIS VIOTTO | PSB | 1 | 0,01% | SUPLENTE |
| 40121 | PROF. SARTI | PSB | 1 | 0,01% | SUPLENTE |
| 40400 | RODRIGO DORADO MANDATO ANIMAL | PSB | 1 | 0,01% | SUPLENTE |
| 40555 | AILTON DA FARMÁCIA | PSB | 1 | 0,01% | SUPLENTE |
| 40800 | PAULO CAMOLESI | PSB | 1 | 0,01% | SUPLENTE |
| 40999 | ABDUL JAROUR | PSB | 1 | 0,01% | SUPLENTE |
| 44010 | JOÃO DONIZETI LÍDER DO MANGA | UNIÃO | 1 | 0,01% | SUPLENTE |
| 44220 | MÔNICA CURY | UNIÃO | 1 | 0,01% | SUPLENTE |
| 44222 | MALCON MAZZUCATTO | UNIÃO | 1 | 0,01% | SUPLENTE |
| 44250 | ALEXANDRE LEITE | UNIÃO | 1 | 0,01% | SUPLENTE |
| 44300 | LUCIANA LIPPI | UNIÃO | 1 | 0,01% | SUPLENTE |
| 44447 | PROF TOZI | UNIÃO | 1 | 0,01% | SUPLENTE |
| 44566 | DELEGADA LILIANE DORETTO | UNIÃO | 1 | 0,01% | SUPLENTE |
| 44789 | VANDERLEI DA PENAL | UNIÃO | 1 | 0,01% | SUPLENTE |
| 44888 | TONINHO MITTRAS | UNIÃO | 1 | 0,01% | SUPLENTE |
| 45122 | DRA. CILENE BIOMÉDICA | PSDB | 1 | 0,01% | SUPLENTE |
| 45179 | FEFEL GIMENEZ | PSDB | 1 | 0,01% | SUPLENTE |
| 50180 | CAROLINA SIMON | PSOL | 1 | 0,01% | SUPLENTE |
| 50321 | CLAUDINEY GENEROSO | PSOL | 1 | 0,01% | SUPLENTE |
| 50678 | AGRIPINO BANCADA LGBT+ | PSOL | 1 | 0,01% | SUPLENTE |
| 50777 | POLIANA QUIRINO | PSOL | 1 | 0,01% | SUPLENTE |
| 55001 | LÚCIA ROSIM | PSD | 1 | 0,01% | SUPLENTE |
| 55010 | MARIA LÚCIA AMARY | PSD | 1 | 0,01% | SUPLENTE |
| 55011 | FAOUAZ TAHA | PSD | 1 | 0,01% | SUPLENTE |
| 55014 | PARDINI | PSD | 1 | 0,01% | ELEITO POR QP |
| 55018 | MONICA ROSENBERG | PSD | 1 | 0,01% | SUPLENTE |
| 55022 | NELSON HOSSRI | PSD | 1 | 0,01% | SUPLENTE |
| 55050 | MARQUITO DO RATINHO | PSD | 1 | 0,01% | SUPLENTE |
| 55077 | LEVI DA HORA | PSD | 1 | 0,01% | SUPLENTE |
| 55100 | SILVIO OLIVEIRA | PSD | 1 | 0,01% | SUPLENTE |
| 55123 | GEÓRGIA SALES | PSD | 1 | 0,01% | SUPLENTE |
| 55155 | CARLA MORANDO | PSD | 1 | 0,01% | ELEITO POR QP |
| 55177 | MARA GABRILLI | PSD | 1 | 0,01% | SUPLENTE |
| 55250 | WAGNÃO | PSD | 1 | 0,01% | SUPLENTE |
| 55321 | JUNIOR RODRIGUES | PSD | 1 | 0,01% | SUPLENTE |
| 55333 | DR. ADRIANO SANTOS | PSD | 1 | 0,01% | SUPLENTE |
| 55548 | ALESSANDRO DO CPP | PSD | 1 | 0,01% | SUPLENTE |
| 55566 | DARTANHAN DE CAMPOS | PSD | 1 | 0,01% | SUPLENTE |
| 55678 | MÁRCIO NAKASHIMA | PSD | 1 | 0,01% | SUPLENTE |
| 55777 | THALES GABRIEL | PSD | 1 | 0,01% | SUPLENTE |
| 55850 | NEGO | PSD | 1 | 0,01% | SUPLENTE |
| 55999 | PERNOCA | PSD | 1 | 0,01% | SUPLENTE |
| 65180 | PROFESSORA NAJARA COSTA | PCDOB | 1 | 0,01% | SUPLENTE |
| 70001 | JULIO NETO | AVANTE | 1 | 0,01% | NÃO ELEITO |
| 70012 | NEZINHO BERRANTE O RÉCO | AVANTE | 1 | 0,01% | NÃO ELEITO |
| 77037 | MATHEUS MAROLLA | SOLIDARIEDADE | 1 | 0,01% | SUPLENTE |
| 77222 | IVAN VICENSOTTI | SOLIDARIEDADE | 1 | 0,01% | NÃO ELEITO |
| 80123 | LUCAS DA FRENTE OPERÁRIA | UP | 1 | 0,01% | NÃO ELEITO |

## 13. Resultado 2026: partidos por seção (proporcionais)

Votos do partido (nominais dos seus candidatos + legenda) em cada seção. Partidos com menos de 1% do cargo no município estão somados em "outros".

### Deputado Federal

| secao | PL | PT | REPUBLICANOS | PSOL | BRANCO | PODE | PP | MDB | NULO | PSD | PSB | MISSÃO | UNIÃO | outros |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 16 | 109 | 15 | 17 | 16 | 12 | 11 | 6 | 7 | 8 | 5 | 4 | 4 | 5 | 9 |
| 17 | 110 | 17 | 13 | 12 | 6 | 14 | 11 | 1 | 4 | 9 | 4 | 2 | 5 | 9 |
| 18 | 108 | 19 | 14 | 8 | 8 | 9 | 8 | 8 | 0 | 9 | 2 | 0 | 8 | 5 |
| 19 | 114 | 13 | 14 | 10 | 9 | 8 | 8 | 7 | 7 | 4 | 2 | 3 | 3 | 9 |
| 20 | 115 | 17 | 17 | 16 | 11 | 15 | 7 | 2 | 2 | 6 | 5 | 2 | 3 | 7 |
| 21 | 108 | 18 | 12 | 15 | 7 | 8 | 13 | 5 | 7 | 7 | 4 | 3 | 3 | 6 |
| 22 | 115 | 19 | 12 | 12 | 3 | 13 | 11 | 11 | 6 | 4 | 4 | 1 | 5 | 9 |
| 23 | 124 | 13 | 20 | 15 | 9 | 8 | 10 | 6 | 4 | 8 | 5 | 6 | 1 | 5 |
| 24 | 151 | 14 | 19 | 11 | 5 | 7 | 3 | 3 | 6 | 8 | 4 | 0 | 7 | 10 |
| 25 | 111 | 15 | 23 | 12 | 7 | 13 | 8 | 3 | 7 | 5 | 3 | 1 | 5 | 6 |
| 26 | 115 | 15 | 16 | 8 | 12 | 7 | 9 | 7 | 8 | 2 | 4 | 2 | 0 | 3 |
| 27 | 113 | 14 | 13 | 5 | 9 | 12 | 6 | 9 | 5 | 2 | 2 | 1 | 1 | 6 |
| 28 | 157 | 15 | 11 | 11 | 11 | 12 | 3 | 4 | 5 | 7 | 7 | 2 | 2 | 6 |
| 29 | 151 | 13 | 15 | 17 | 10 | 18 | 11 | 10 | 4 | 4 | 4 | 6 | 3 | 4 |
| 32 | 130 | 15 | 21 | 11 | 8 | 10 | 9 | 10 | 5 | 8 | 4 | 7 | 2 | 6 |
| 33 | 153 | 25 | 14 | 10 | 12 | 15 | 18 | 8 | 12 | 6 | 3 | 4 | 2 | 4 |
| 34 | 108 | 19 | 25 | 5 | 14 | 11 | 11 | 8 | 6 | 11 | 4 | 1 | 1 | 8 |
| 36 | 130 | 11 | 13 | 11 | 13 | 13 | 15 | 5 | 5 | 4 | 4 | 0 | 3 | 6 |
| 39 | 102 | 24 | 12 | 9 | 13 | 12 | 10 | 12 | 3 | 10 | 9 | 2 | 1 | 8 |
| 40 | 121 | 17 | 17 | 9 | 7 | 14 | 4 | 5 | 2 | 9 | 4 | 5 | 1 | 7 |
| 41 | 147 | 13 | 18 | 20 | 15 | 14 | 9 | 11 | 4 | 11 | 5 | 5 | 1 | 4 |
| 45 | 125 | 14 | 17 | 16 | 20 | 11 | 7 | 9 | 10 | 8 | 2 | 7 | 6 | 4 |
| 46 | 118 | 17 | 12 | 16 | 14 | 13 | 10 | 6 | 7 | 9 | 6 | 5 | 2 | 9 |
| 47 | 134 | 18 | 26 | 7 | 20 | 18 | 9 | 10 | 4 | 8 | 3 | 3 | 2 | 9 |
| 55 | 142 | 13 | 11 | 16 | 5 | 10 | 12 | 14 | 10 | 10 | 3 | 3 | 6 | 8 |
| 56 | 149 | 16 | 12 | 14 | 15 | 13 | 14 | 12 | 8 | 10 | 6 | 5 | 1 | 9 |
| 57 | 129 | 21 | 13 | 11 | 12 | 15 | 9 | 10 | 6 | 7 | 3 | 6 | 2 | 5 |
| 59 | 137 | 17 | 17 | 20 | 17 | 16 | 10 | 6 | 12 | 7 | 6 | 3 | 4 | 10 |
| 61 | 123 | 13 | 15 | 21 | 19 | 13 | 13 | 7 | 6 | 3 | 2 | 7 | 6 | 13 |
| 64 | 112 | 19 | 20 | 25 | 9 | 10 | 13 | 9 | 8 | 5 | 3 | 3 | 0 | 9 |
| 66 | 127 | 23 | 18 | 16 | 25 | 23 | 5 | 9 | 9 | 7 | 8 | 7 | 4 | 6 |
| 68 | 104 | 12 | 17 | 23 | 10 | 12 | 14 | 9 | 5 | 8 | 4 | 5 | 5 | 10 |
| 72 | 119 | 19 | 23 | 8 | 20 | 17 | 8 | 12 | 10 | 2 | 6 | 3 | 3 | 9 |
| 73 | 108 | 18 | 14 | 17 | 13 | 7 | 7 | 6 | 7 | 10 | 4 | 9 | 3 | 1 |
| 75 | 91 | 32 | 18 | 15 | 12 | 11 | 12 | 7 | 18 | 5 | 6 | 5 | 0 | 2 |
| 76 | 111 | 25 | 25 | 15 | 20 | 10 | 9 | 5 | 8 | 10 | 4 | 6 | 3 | 6 |
| 78 | 110 | 24 | 24 | 21 | 16 | 22 | 10 | 7 | 10 | 11 | 6 | 5 | 3 | 8 |
| 79 | 139 | 19 | 8 | 10 | 8 | 10 | 10 | 10 | 7 | 9 | 2 | 0 | 1 | 7 |
| 85 | 84 | 27 | 14 | 26 | 22 | 9 | 13 | 8 | 5 | 6 | 3 | 5 | 4 | 5 |
| 86 | 107 | 32 | 27 | 21 | 21 | 16 | 8 | 7 | 17 | 11 | 5 | 1 | 3 | 9 |
| 88 | 112 | 23 | 11 | 25 | 18 | 10 | 6 | 5 | 7 | 6 | 4 | 4 | 3 | 3 |
| 89 | 82 | 16 | 22 | 31 | 9 | 10 | 11 | 6 | 4 | 6 | 4 | 4 | 4 | 3 |
| 90 | 93 | 20 | 17 | 21 | 13 | 8 | 8 | 9 | 11 | 4 | 6 | 4 | 2 | 8 |
| 91 | 120 | 10 | 13 | 19 | 9 | 11 | 4 | 9 | 9 | 4 | 6 | 6 | 2 | 7 |
| 96 | 108 | 26 | 20 | 21 | 20 | 13 | 13 | 11 | 7 | 17 | 13 | 1 | 4 | 4 |
| 100 | 125 | 21 | 22 | 18 | 12 | 12 | 10 | 10 | 12 | 9 | 7 | 1 | 2 | 10 |
| 101 | 117 | 15 | 17 | 13 | 12 | 18 | 10 | 13 | 7 | 3 | 6 | 5 | 1 | 11 |
| 103 | 97 | 37 | 22 | 26 | 16 | 11 | 12 | 4 | 8 | 10 | 11 | 8 | 4 | 7 |
| 107 | 124 | 40 | 24 | 12 | 18 | 23 | 10 | 8 | 16 | 6 | 11 | 3 | 4 | 8 |
| 108 | 131 | 15 | 10 | 11 | 12 | 9 | 8 | 9 | 6 | 12 | 2 | 6 | 2 | 6 |
| 109 | 150 | 29 | 10 | 11 | 18 | 11 | 17 | 8 | 9 | 6 | 12 | 3 | 1 | 9 |
| 164 | 100 | 16 | 17 | 20 | 14 | 10 | 9 | 16 | 7 | 4 | 7 | 5 | 2 | 2 |
| 165 | 95 | 21 | 12 | 20 | 11 | 10 | 0 | 5 | 9 | 2 | 3 | 3 | 2 | 7 |
| 167 | 128 | 13 | 7 | 13 | 12 | 10 | 14 | 4 | 8 | 4 | 4 | 7 | 5 | 10 |
| 172 | 102 | 19 | 17 | 13 | 17 | 4 | 10 | 7 | 7 | 6 | 7 | 3 | 0 | 10 |
| 173 | 134 | 18 | 19 | 11 | 13 | 13 | 14 | 8 | 20 | 6 | 12 | 0 | 3 | 7 |
| 179 | 78 | 14 | 12 | 16 | 19 | 9 | 6 | 8 | 5 | 7 | 3 | 7 | 1 | 6 |
| 181 | 98 | 15 | 11 | 13 | 17 | 15 | 15 | 9 | 7 | 8 | 10 | 9 | 1 | 10 |
| 182 | 118 | 15 | 12 | 23 | 24 | 17 | 9 | 3 | 6 | 4 | 8 | 7 | 2 | 5 |
| 185 | 115 | 8 | 12 | 28 | 20 | 13 | 5 | 19 | 8 | 7 | 2 | 8 | 0 | 11 |

### Deputado Estadual

| secao | PL | UNIÃO | PT | BRANCO | REPUBLICANOS | PSD | NULO | PSOL | PP | PODE | MDB | PSB | MISSÃO | outros |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 16 | 74 | 26 | 22 | 14 | 18 | 8 | 12 | 9 | 10 | 9 | 11 | 3 | 4 | 8 |
| 17 | 89 | 29 | 21 | 7 | 10 | 5 | 7 | 10 | 14 | 5 | 10 | 3 | 1 | 6 |
| 18 | 70 | 22 | 25 | 10 | 21 | 13 | 0 | 8 | 11 | 8 | 11 | 2 | 0 | 5 |
| 19 | 84 | 30 | 20 | 9 | 15 | 4 | 9 | 4 | 7 | 7 | 11 | 2 | 1 | 8 |
| 20 | 82 | 29 | 30 | 11 | 15 | 8 | 3 | 10 | 7 | 13 | 9 | 1 | 1 | 6 |
| 21 | 79 | 27 | 28 | 8 | 8 | 11 | 6 | 8 | 13 | 8 | 6 | 4 | 3 | 7 |
| 22 | 78 | 30 | 28 | 8 | 22 | 5 | 5 | 4 | 10 | 9 | 13 | 5 | 2 | 6 |
| 23 | 86 | 34 | 18 | 11 | 17 | 11 | 5 | 10 | 11 | 11 | 11 | 3 | 2 | 4 |
| 24 | 99 | 40 | 22 | 8 | 21 | 10 | 9 | 4 | 9 | 8 | 10 | 3 | 0 | 5 |
| 25 | 80 | 29 | 27 | 10 | 16 | 9 | 7 | 6 | 8 | 8 | 9 | 1 | 0 | 9 |
| 26 | 64 | 34 | 21 | 13 | 22 | 8 | 8 | 4 | 8 | 6 | 13 | 3 | 1 | 3 |
| 27 | 71 | 27 | 15 | 13 | 19 | 17 | 6 | 1 | 8 | 6 | 6 | 4 | 1 | 4 |
| 28 | 109 | 39 | 21 | 14 | 12 | 11 | 7 | 7 | 4 | 9 | 7 | 3 | 2 | 8 |
| 29 | 105 | 49 | 23 | 12 | 13 | 9 | 8 | 8 | 8 | 11 | 8 | 4 | 4 | 8 |
| 32 | 94 | 33 | 22 | 15 | 13 | 16 | 6 | 8 | 11 | 8 | 13 | 2 | 3 | 2 |
| 33 | 110 | 40 | 30 | 11 | 15 | 8 | 15 | 5 | 13 | 11 | 12 | 7 | 2 | 7 |
| 34 | 83 | 27 | 26 | 17 | 24 | 10 | 10 | 1 | 9 | 9 | 11 | 2 | 1 | 2 |
| 36 | 86 | 35 | 16 | 15 | 22 | 10 | 8 | 6 | 7 | 11 | 5 | 2 | 0 | 10 |
| 39 | 66 | 37 | 30 | 14 | 16 | 16 | 4 | 3 | 11 | 6 | 10 | 8 | 1 | 5 |
| 40 | 94 | 25 | 26 | 12 | 13 | 15 | 2 | 3 | 5 | 7 | 8 | 3 | 5 | 4 |
| 41 | 122 | 29 | 22 | 18 | 11 | 23 | 5 | 11 | 7 | 6 | 8 | 4 | 4 | 7 |
| 45 | 94 | 30 | 23 | 24 | 8 | 27 | 10 | 8 | 5 | 7 | 4 | 8 | 3 | 5 |
| 46 | 95 | 27 | 26 | 12 | 17 | 17 | 7 | 11 | 4 | 5 | 7 | 3 | 3 | 10 |
| 47 | 103 | 29 | 26 | 30 | 13 | 18 | 7 | 6 | 7 | 13 | 6 | 4 | 2 | 7 |
| 55 | 108 | 37 | 22 | 11 | 9 | 11 | 12 | 8 | 9 | 11 | 14 | 2 | 1 | 8 |
| 56 | 105 | 40 | 23 | 21 | 10 | 19 | 9 | 8 | 11 | 14 | 7 | 6 | 1 | 10 |
| 57 | 96 | 29 | 23 | 20 | 12 | 15 | 6 | 11 | 7 | 9 | 5 | 6 | 4 | 6 |
| 59 | 107 | 31 | 32 | 20 | 20 | 11 | 16 | 9 | 4 | 12 | 7 | 2 | 1 | 10 |
| 61 | 85 | 35 | 14 | 24 | 16 | 17 | 6 | 15 | 6 | 10 | 10 | 5 | 8 | 10 |
| 64 | 80 | 26 | 29 | 15 | 16 | 17 | 11 | 13 | 17 | 0 | 7 | 3 | 3 | 8 |
| 66 | 95 | 30 | 36 | 26 | 14 | 12 | 11 | 10 | 11 | 12 | 7 | 5 | 8 | 10 |
| 68 | 81 | 29 | 22 | 14 | 16 | 11 | 6 | 13 | 5 | 10 | 18 | 4 | 2 | 7 |
| 72 | 84 | 34 | 31 | 24 | 16 | 16 | 15 | 6 | 8 | 12 | 5 | 3 | 4 | 1 |
| 73 | 68 | 31 | 25 | 17 | 16 | 15 | 5 | 11 | 7 | 2 | 5 | 4 | 8 | 10 |
| 75 | 77 | 22 | 35 | 16 | 15 | 14 | 24 | 4 | 5 | 5 | 4 | 2 | 2 | 9 |
| 76 | 79 | 22 | 34 | 30 | 18 | 16 | 9 | 9 | 12 | 7 | 3 | 3 | 7 | 8 |
| 78 | 80 | 26 | 38 | 25 | 20 | 13 | 10 | 10 | 7 | 18 | 5 | 8 | 5 | 12 |
| 79 | 92 | 36 | 17 | 15 | 15 | 14 | 8 | 10 | 7 | 8 | 8 | 7 | 1 | 2 |
| 85 | 65 | 21 | 37 | 28 | 14 | 8 | 8 | 12 | 10 | 4 | 7 | 3 | 5 | 9 |
| 86 | 91 | 26 | 37 | 28 | 17 | 9 | 23 | 18 | 4 | 7 | 10 | 5 | 2 | 8 |
| 88 | 78 | 23 | 35 | 23 | 10 | 15 | 8 | 12 | 11 | 8 | 5 | 1 | 3 | 5 |
| 89 | 60 | 16 | 33 | 15 | 14 | 12 | 4 | 16 | 14 | 8 | 6 | 3 | 4 | 7 |
| 90 | 67 | 28 | 29 | 13 | 12 | 12 | 15 | 11 | 9 | 8 | 4 | 5 | 3 | 8 |
| 91 | 86 | 22 | 21 | 15 | 10 | 13 | 9 | 9 | 3 | 17 | 7 | 6 | 5 | 6 |
| 96 | 88 | 26 | 44 | 27 | 10 | 17 | 8 | 10 | 11 | 10 | 12 | 6 | 2 | 7 |
| 100 | 92 | 35 | 34 | 18 | 19 | 16 | 13 | 8 | 12 | 3 | 12 | 1 | 0 | 8 |
| 101 | 82 | 31 | 18 | 16 | 17 | 19 | 9 | 4 | 10 | 9 | 11 | 6 | 5 | 11 |
| 103 | 88 | 29 | 56 | 22 | 13 | 8 | 9 | 18 | 6 | 5 | 7 | 2 | 5 | 5 |
| 107 | 84 | 28 | 51 | 23 | 13 | 18 | 18 | 7 | 9 | 16 | 9 | 7 | 3 | 21 |
| 108 | 116 | 24 | 25 | 17 | 9 | 11 | 5 | 5 | 5 | 7 | 5 | 3 | 6 | 1 |
| 109 | 102 | 37 | 37 | 21 | 10 | 17 | 14 | 12 | 12 | 10 | 6 | 7 | 3 | 6 |
| 164 | 78 | 17 | 23 | 15 | 13 | 20 | 14 | 8 | 8 | 11 | 6 | 3 | 3 | 10 |
| 165 | 80 | 23 | 28 | 13 | 10 | 10 | 9 | 13 | 0 | 4 | 4 | 2 | 0 | 4 |
| 167 | 99 | 22 | 19 | 16 | 11 | 15 | 8 | 7 | 5 | 7 | 8 | 7 | 4 | 11 |
| 172 | 78 | 21 | 30 | 22 | 16 | 13 | 6 | 5 | 7 | 3 | 8 | 3 | 4 | 6 |
| 173 | 106 | 28 | 30 | 18 | 19 | 14 | 22 | 5 | 11 | 5 | 9 | 5 | 1 | 5 |
| 179 | 59 | 25 | 23 | 21 | 9 | 12 | 9 | 7 | 8 | 3 | 3 | 2 | 5 | 5 |
| 181 | 83 | 25 | 21 | 15 | 17 | 18 | 9 | 10 | 8 | 8 | 3 | 8 | 3 | 10 |
| 182 | 84 | 34 | 24 | 32 | 11 | 10 | 9 | 17 | 7 | 8 | 2 | 3 | 5 | 7 |
| 185 | 87 | 30 | 22 | 26 | 9 | 20 | 11 | 13 | 9 | 6 | 6 | 2 | 5 | 10 |

## 14. Perfil do eleitorado

### Município (eleitorado 2026, base TSE de 18/07/2026)

**Faixa etária**

| categoria | eleitores | facultativos | % do eleitorado |
|---|---|---|---|
| 100 anos ou mais | 1 | 1 | 0,01% |
| 16 anos | 23 | 23 | 0,13% |
| 17 anos | 59 | 59 | 0,33% |
| 18 anos | 186 | 0 | 1,06% |
| 19 anos | 230 | 0 | 1,30% |
| 20 anos | 256 | 0 | 1,45% |
| 21 a 24 anos | 1.192 | 2 | 6,76% |
| 25 a 29 anos | 1.551 | 1 | 8,80% |
| 30 a 34 anos | 1.605 | 2 | 9,11% |
| 35 a 39 anos | 1.855 | 0 | 10,52% |
| 40 a 44 anos | 2.001 | 4 | 11,35% |
| 45 a 49 anos | 1.764 | 7 | 10,01% |
| 50 a 54 anos | 1.494 | 6 | 8,48% |
| 55 a 59 anos | 1.440 | 6 | 8,17% |
| 60 a 64 anos | 1.377 | 12 | 7,81% |
| 65 a 69 anos | 1.064 | 12 | 6,04% |
| 70 a 74 anos | 775 | 775 | 4,40% |
| 75 a 79 anos | 443 | 443 | 2,51% |
| 80 a 84 anos | 211 | 211 | 1,20% |
| 85 a 89 anos | 74 | 74 | 0,42% |
| 90 a 94 anos | 24 | 24 | 0,14% |
| 95 a 99 anos | 2 | 2 | 0,01% |

**Gênero**

| categoria | eleitores | facultativos | % do eleitorado |
|---|---|---|---|
| FEMININO | 8.947 | 851 | 50,76% |
| MASCULINO | 8.680 | 813 | 49,24% |

**Grau de instrução**

| categoria | eleitores | facultativos | % do eleitorado |
|---|---|---|---|
| ANALFABETO | 80 | 80 | 0,45% |
| ENSINO FUNDAMENTAL COMPLETO | 1.622 | 183 | 9,20% |
| ENSINO FUNDAMENTAL INCOMPLETO | 3.605 | 923 | 20,45% |
| ENSINO MÉDIO COMPLETO | 6.667 | 151 | 37,82% |
| ENSINO MÉDIO INCOMPLETO | 2.315 | 94 | 13,13% |
| LÊ E ESCREVE | 329 | 113 | 1,87% |
| SUPERIOR COMPLETO | 2.275 | 107 | 12,91% |
| SUPERIOR INCOMPLETO | 734 | 13 | 4,16% |

**Estado civil**

| categoria | eleitores | facultativos | % do eleitorado |
|---|---|---|---|
| CASADO | 7.827 | 1.078 | 44,40% |
| DIVORCIADO | 881 | 100 | 5,00% |
| SEPARADO JUDICIALMENTE | 194 | 27 | 1,10% |
| SOLTEIRO | 8.267 | 202 | 46,90% |
| VIÚVO | 458 | 257 | 2,60% |

**Cor / Raça**

| categoria | eleitores | facultativos | % do eleitorado |
|---|---|---|---|
| Amarela | 7 | 1 | 0,04% |
| Branca | 1.127 | 105 | 6,39% |
| Indígena | 1 | 0 | 0,01% |
| NÃO INFORMADO | 15.389 | 1.508 | 87,30% |
| Parda | 832 | 33 | 4,72% |
| Preta | 271 | 17 | 1,54% |

**Identidade de gênero**

| categoria | eleitores | facultativos | % do eleitorado |
|---|---|---|---|
| Cisgênero | 2.162 | 155 | 12,27% |
| NÃO INFORMADO | 15.389 | 1.508 | 87,30% |
| Prefere não informar | 71 | 1 | 0,40% |
| Transgênero | 5 | 0 | 0,03% |

### Por seção

Idade média estimada pelo ponto médio das faixas etárias.

| secao | local | aptos | idade média | % fem. | % até 29 | % 60+ | % superior | % fundamental ou menos |
|---|---|---|---|---|---|---|---|---|
| 16 | 1015 | 271 | 52,2 | 41,7% | 21,4% | 39,9% | 19,2% | 38,4% |
| 17 | 1015 | 271 | 54,5 | 49,4% | 14,8% | 50,9% | 20,3% | 41,7% |
| 18 | 1015 | 275 | 53,4 | 50,5% | 20,4% | 49,8% | 20,0% | 38,2% |
| 19 | 1015 | 271 | 54,5 | 30,6% | 14,4% | 48,0% | 21,0% | 40,2% |
| 20 | 1015 | 276 | 57,0 | 58,7% | 14,1% | 58,3% | 22,8% | 43,5% |
| 21 | 1015 | 275 | 56,6 | 55,6% | 14,2% | 54,2% | 22,2% | 39,3% |
| 22 | 1015 | 273 | 56,5 | 53,5% | 10,3% | 50,5% | 22,3% | 46,2% |
| 23 | 1015 | 276 | 53,6 | 47,8% | 19,2% | 49,3% | 13,4% | 44,2% |
| 24 | 1015 | 300 | 60,8 | 51,7% | 2,3% | 48,3% | 24,7% | 42,0% |
| 25 | 1023 | 268 | 54,4 | 47,0% | 16,0% | 49,6% | 8,6% | 50,0% |
| 26 | 1023 | 267 | 56,7 | 45,3% | 12,7% | 54,7% | 10,9% | 53,6% |
| 27 | 1023 | 269 | 60,0 | 67,3% | 8,2% | 62,8% | 8,2% | 63,9% |
| 28 | 1031 | 321 | 54,8 | 47,4% | 20,2% | 54,8% | 10,6% | 50,8% |
| 29 | 1031 | 323 | 49,2 | 55,4% | 19,2% | 25,4% | 12,7% | 39,0% |
| 32 | 1015 | 274 | 50,3 | 45,6% | 13,1% | 17,9% | 23,0% | 33,9% |
| 33 | 1031 | 322 | 49,3 | 51,2% | 9,3% | 14,6% | 19,9% | 34,8% |
| 34 | 1023 | 269 | 52,8 | 45,0% | 1,5% | 11,5% | 14,9% | 37,5% |
| 36 | 1023 | 264 | 47,0 | 41,7% | 8,3% | 11,7% | 18,6% | 28,4% |
| 39 | 1023 | 263 | 46,9 | 46,4% | 7,2% | 16,3% | 19,4% | 30,8% |
| 40 | 1023 | 266 | 50,9 | 54,1% | 2,6% | 24,8% | 21,8% | 31,2% |
| 41 | 1031 | 322 | 44,0 | 50,6% | 20,5% | 17,4% | 17,7% | 23,6% |
| 45 | 1120 | 293 | 42,8 | 48,5% | 16,4% | 11,6% | 23,5% | 21,5% |
| 46 | 1058 | 283 | 45,0 | 52,7% | 9,2% | 16,6% | 33,6% | 21,6% |
| 47 | 1040 | 330 | 44,8 | 51,2% | 17,0% | 19,4% | 11,2% | 35,5% |
| 55 | 1031 | 324 | 48,3 | 43,2% | 8,3% | 22,2% | 23,8% | 31,5% |
| 56 | 1031 | 324 | 42,2 | 50,6% | 21,9% | 13,9% | 25,3% | 20,7% |
| 57 | 1120 | 286 | 41,1 | 54,9% | 17,8% | 9,1% | 25,9% | 19,9% |
| 59 | 1040 | 328 | 43,3 | 50,0% | 14,6% | 14,0% | 11,9% | 32,0% |
| 61 | 1031 | 318 | 42,0 | 46,9% | 20,1% | 15,1% | 21,4% | 24,5% |
| 64 | 1120 | 287 | 41,1 | 50,2% | 18,1% | 12,5% | 25,1% | 23,7% |
| 66 | 1040 | 326 | 42,5 | 54,3% | 15,3% | 14,7% | 14,4% | 32,5% |
| 68 | 1120 | 291 | 40,7 | 53,6% | 11,3% | 7,6% | 36,1% | 18,6% |
| 72 | 1040 | 330 | 44,9 | 49,1% | 11,5% | 17,3% | 10,6% | 38,5% |
| 73 | 1058 | 288 | 41,2 | 52,4% | 25,0% | 14,6% | 24,7% | 19,8% |
| 75 | 1082 | 293 | 38,4 | 59,0% | 33,4% | 11,6% | 12,6% | 27,6% |
| 76 | 1082 | 293 | 41,9 | 54,6% | 20,5% | 16,4% | 11,6% | 32,1% |
| 78 | 1040 | 328 | 43,4 | 51,8% | 15,9% | 19,5% | 9,5% | 31,7% |
| 79 | 1058 | 286 | 47,9 | 58,0% | 6,3% | 28,7% | 26,9% | 29,0% |
| 85 | 1120 | 286 | 39,4 | 49,0% | 23,8% | 9,8% | 23,4% | 25,2% |
| 86 | 1040 | 326 | 38,9 | 51,2% | 16,9% | 9,2% | 12,6% | 28,2% |
| 88 | 1082 | 291 | 39,5 | 52,9% | 29,2% | 15,1% | 10,7% | 30,6% |
| 89 | 1023 | 263 | 35,3 | 57,8% | 40,7% | 8,4% | 14,1% | 19,4% |
| 90 | 1015 | 273 | 40,1 | 44,3% | 20,5% | 12,8% | 20,1% | 27,5% |
| 91 | 1058 | 284 | 42,3 | 55,3% | 14,4% | 15,5% | 27,8% | 21,5% |
| 96 | 1040 | 329 | 41,0 | 56,2% | 21,3% | 12,8% | 10,3% | 29,2% |
| 100 | 1023 | 307 | 43,3 | 48,9% | 21,2% | 14,3% | 15,0% | 26,7% |
| 101 | 1058 | 299 | 40,7 | 52,8% | 41,5% | 15,4% | 13,4% | 22,1% |
| 103 | 1040 | 324 | 37,5 | 51,5% | 45,4% | 8,3% | 6,2% | 29,9% |
| 107 | 1112 | 355 | 48,2 | 49,3% | 16,3% | 27,6% | 6,2% | 44,8% |
| 108 | 1082 | 292 | 48,0 | 57,5% | 19,2% | 29,5% | 4,8% | 46,9% |
| 109 | 1058 | 334 | 46,4 | 49,7% | 19,8% | 21,9% | 16,2% | 33,8% |
| 164 | 1023 | 264 | 39,8 | 52,3% | 29,2% | 10,2% | 13,6% | 26,9% |
| 165 | 1112 | 233 | 42,6 | 52,8% | 27,0% | 15,0% | 8,6% | 36,9% |
| 167 | 1058 | 288 | 44,5 | 48,3% | 22,2% | 18,1% | 19,8% | 25,3% |
| 172 | 1023 | 262 | 43,9 | 45,4% | 17,9% | 10,7% | 19,1% | 23,7% |
| 173 | 1040 | 330 | 42,8 | 51,2% | 21,2% | 13,3% | 10,9% | 37,3% |
| 179 | 1112 | 231 | 37,9 | 53,7% | 41,1% | 10,8% | 9,1% | 22,1% |
| 181 | 1058 | 286 | 37,5 | 51,7% | 30,8% | 6,6% | 26,9% | 16,8% |
| 182 | 1040 | 323 | 32,7 | 50,5% | 52,3% | 4,3% | 8,7% | 22,3% |
| 185 | 1031 | 323 | 31,1 | 44,9% | 59,8% | 6,8% | 14,9% | 13,6% |

## 15. Território: concentração e dobradinhas

Concentração medida pelo índice HHI dos votos do candidato entre as 60 seções, comparado com o esperado se o voto fosse distribuído proporcionalmente ao comparecimento (z > 2 = concentração territorial significativa). Considera candidatos com ao menos 150 votos.

### Deputados 2026

| cargo | numero | nome | partido | votos | hhi | hhi esperado | z | seções efetivas |
|---|---|---|---|---|---|---|---|---|
| Deputado Estadual | 22577 | ELIAS DE MADUREIRA | PL | 425 | 0,0236 | 0,0192 | 9,4 | 42,4 |
| Deputado Federal | 2209 | ROGÉRIO DE MADUREIRA | PL | 364 | 0,0235 | 0,0196 | 7,5 | 42,6 |
| Deputado Federal | 2277 | MIGUEL LOMBARDI | PL | 4.135 | 0,0175 | 0,0171 | 5,3 | 57,2 |
| Deputado Federal | 1319 | PEDRO TOURINHO | PT | 571 | 0,0200 | 0,0186 | 4,2 | 49,9 |
| Deputado Federal | 5070 | ERIKA HILTON | PSOL | 525 | 0,0202 | 0,0187 | 3,9 | 49,5 |
| Deputado Estadual | 20077 | DU CAZELLATO | PODE | 240 | 0,0241 | 0,0209 | 3,9 | 41,6 |
| Deputado Estadual | 50700 | SOFIA FAVERO | PSOL | 151 | 0,0278 | 0,0234 | 3,5 | 35,9 |
| Deputado Federal | 2225 | LUIZ PHILIPPE DE O E BRAGANÇA | PL | 129 | 0,0291 | 0,0245 | 3,2 | 34,3 |
| Deputado Estadual | 50789 | CARLOS GIANNAZI | PSOL | 103 | 0,0314 | 0,0265 | 2,8 | 31,9 |
| Deputado Federal | 2044 | MARANGONI | PODE | 199 | 0,0244 | 0,0218 | 2,7 | 41,0 |
| Deputado Estadual | 13123 | PROFESSORA BEBEL | PT | 587 | 0,0194 | 0,0185 | 2,5 | 51,5 |
| Deputado Estadual | 13121 | ANA PERUGINI | PT | 310 | 0,0215 | 0,0200 | 2,4 | 46,5 |
| Deputado Estadual | 22001 | FRANCO SARDELLI | PL | 1.207 | 0,0181 | 0,0177 | 2,2 | 55,3 |
| Deputado Estadual | 10123 | GILMACI SANTOS | REPUBLICANOS | 160 | 0,0255 | 0,0230 | 2,2 | 39,1 |
| Deputado Estadual | 15300 | ITAMAR BORGES | MDB | 102 | 0,0304 | 0,0265 | 2,2 | 32,9 |
| Deputado Federal | 1022 | MARIA ROSAS | REPUBLICANOS | 155 | 0,0258 | 0,0232 | 2,1 | 38,8 |
| Deputado Federal | 1000 | CELSO RUSSOMANNO | REPUBLICANOS | 125 | 0,0278 | 0,0247 | 2,1 | 35,9 |
| Deputado Federal | 5000 | SÂMIA BOMFIM | PSOL | 204 | 0,0236 | 0,0217 | 2,1 | 42,3 |
| Deputado Federal | 4000 | JONAS DONIZETTE | PSB | 118 | 0,0283 | 0,0252 | 2,0 | 35,3 |
| Deputado Federal | 1414 | KIM KATAGUIRI | MISSÃO | 198 | 0,0237 | 0,0219 | 2,0 | 42,2 |
| Deputado Federal | 2211 | LUCAS PAVANATO | PL | 1.294 | 0,0180 | 0,0176 | 1,9 | 55,7 |
| Deputado Estadual | 55025 | RÔMULO RIPPA | PSD | 232 | 0,0226 | 0,0211 | 1,8 | 44,3 |
| Deputado Estadual | 44007 | FELIPE FRANCO | UNIÃO | 291 | 0,0214 | 0,0202 | 1,8 | 46,7 |
| Deputado Estadual | 44000 | RAFA ZIMBALDI | UNIÃO | 1.308 | 0,0179 | 0,0176 | 1,8 | 55,8 |
| Deputado Federal | 1550 | JOÃO CURY | MDB | 313 | 0,0211 | 0,0200 | 1,7 | 47,5 |
| Deputado Estadual | 22444 | TENENTE COIMBRA | PL | 198 | 0,0230 | 0,0218 | 1,2 | 43,5 |
| Deputado Estadual | 13133 | EDUARDO SUPLICY | PT | 145 | 0,0253 | 0,0237 | 1,2 | 39,6 |
| Deputado Estadual | 11911 | SARGENTO CASTRO | PP | 194 | 0,0231 | 0,0219 | 1,2 | 43,4 |
| Deputado Estadual | 10888 | DRA. MAYRA | REPUBLICANOS | 464 | 0,0194 | 0,0190 | 0,9 | 51,7 |
| Deputado Federal | 1110 | SARGENTO NANTES | PP | 339 | 0,0202 | 0,0198 | 0,8 | 49,4 |
| Deputado Federal | 1088 | BETINHO NEVES | REPUBLICANOS | 601 | 0,0187 | 0,0185 | 0,8 | 53,3 |
| Deputado Estadual | 13013 | ISABELLY CARVALHO | PT | 101 | 0,0276 | 0,0266 | 0,5 | 36,3 |
| Deputado Estadual | 22777 | ALEX MADUREIRA | PL | 687 | 0,0184 | 0,0183 | 0,5 | 54,2 |
| Deputado Federal | 2222 | RENATO BOLSONARO | PL | 170 | 0,0231 | 0,0227 | 0,4 | 43,3 |
| Deputado Estadual | 11111 | DANILO JOAN | PP | 162 | 0,0233 | 0,0229 | 0,4 | 42,9 |
| Deputado Federal | 1111 | MAURICIO NEVES | PP | 127 | 0,0249 | 0,0246 | 0,2 | 40,2 |
| Deputado Estadual | 22747 | LUCAS FLORES | PL | 435 | 0,0192 | 0,0191 | 0,2 | 52,1 |
| Deputado Federal | 5515 | SAULO PEDROSO | PSD | 169 | 0,0228 | 0,0227 | 0,1 | 43,9 |
| Deputado Federal | 2274 | JEFFERSON CAMPOS | PL | 390 | 0,0194 | 0,0194 | 0,1 | 51,5 |
| Deputado Estadual | 15456 | SANDRA SANTANA | MDB | 156 | 0,0232 | 0,0232 | 0,0 | 43,1 |
| Deputado Estadual | 55015 | EVERTON FERREIRA | PSD | 267 | 0,0205 | 0,0205 | -0,1 | 48,8 |
| Deputado Federal | 2011 | DELEGADO BRUNO LIMA | PODE | 182 | 0,0221 | 0,0223 | -0,1 | 45,3 |
| Deputado Estadual | 22011 | EDUARDA CAMPOPIANO | PL | 955 | 0,0178 | 0,0179 | -0,2 | 56,0 |

### Dobradinhas — 30 pares de candidatos a deputado com maior correlação entre seções

| candidato A | candidato B | correlação |
|---|---|---|
| JEFFERSON CAMPOS (PL) | LUCAS FLORES (PL) | 0,89 |
| MIGUEL LOMBARDI (PL) | RAFA ZIMBALDI (UNIÃO) | 0,76 |
| ERIKA HILTON (PSOL) | SOFIA FAVERO (PSOL) | 0,63 |
| FRANCO SARDELLI (PL) | RAFA ZIMBALDI (UNIÃO) | 0,59 |
| PEDRO TOURINHO (PT) | PROFESSORA BEBEL (PT) | 0,57 |
| JOÃO CURY (MDB) | RÔMULO RIPPA (PSD) | 0,47 |
| BETINHO NEVES (REPUBLICANOS) | PEDRO TOURINHO (PT) | 0,44 |
| EDUARDA CAMPOPIANO (PL) | FELIPE FRANCO (UNIÃO) | 0,41 |
| LUIZ PHILIPPE DE O E BRAGANÇA (PL) | MIGUEL LOMBARDI (PL) | 0,40 |
| BETINHO NEVES (REPUBLICANOS) | SÂMIA BOMFIM (PSOL) | 0,38 |
| DELEGADO BRUNO LIMA (PODE) | DRA. MAYRA (REPUBLICANOS) | 0,36 |
| ERIKA HILTON (PSOL) | ISABELLY CARVALHO (PT) | 0,35 |
| GILMACI SANTOS (REPUBLICANOS) | ISABELLY CARVALHO (PT) | 0,34 |
| CELSO RUSSOMANNO (REPUBLICANOS) | TENENTE COIMBRA (PL) | 0,32 |
| LUIZ PHILIPPE DE O E BRAGANÇA (PL) | RAFA ZIMBALDI (UNIÃO) | 0,32 |
| RENATO BOLSONARO (PL) | SÂMIA BOMFIM (PSOL) | 0,32 |
| CELSO RUSSOMANNO (REPUBLICANOS) | PEDRO TOURINHO (PT) | 0,32 |
| JONAS DONIZETTE (PSB) | PROFESSORA BEBEL (PT) | 0,32 |
| BETINHO NEVES (REPUBLICANOS) | SANDRA SANTANA (MDB) | 0,31 |
| MAURICIO NEVES (PP) | RAFA ZIMBALDI (UNIÃO) | 0,31 |
| RENATO BOLSONARO (PL) | SOFIA FAVERO (PSOL) | 0,31 |
| MARIA ROSAS (REPUBLICANOS) | PROFESSORA BEBEL (PT) | 0,31 |
| DANILO JOAN (PP) | PROFESSORA BEBEL (PT) | 0,30 |
| SARGENTO NANTES (PP) | SÂMIA BOMFIM (PSOL) | 0,30 |
| BETINHO NEVES (REPUBLICANOS) | MARANGONI (PODE) | 0,30 |
| PEDRO TOURINHO (PT) | SÂMIA BOMFIM (PSOL) | 0,29 |
| CELSO RUSSOMANNO (REPUBLICANOS) | DANILO JOAN (PP) | 0,29 |
| GILMACI SANTOS (REPUBLICANOS) | PROFESSORA BEBEL (PT) | 0,29 |
| LUCAS PAVANATO (PL) | SÂMIA BOMFIM (PSOL) | 0,28 |
| KIM KATAGUIRI (MISSÃO) | LUCAS PAVANATO (PL) | 0,28 |

Correlação entre seções indica território em comum, não acordo formal entre campanhas.

## 16. Eleição municipal 2024

### Prefeito

| nº | nome | partido | votos | % do cargo |
|---|---|---|---|---|
| 22 | NELITA CRISTINA MICHEL FRANCESCHINI | PL | 8.231 | 57,31% |
| 55 | DENISE CALICE MARTIN | PSD | 4.995 | 34,78% |
| 96 | VOTO NULO |  | 605 | 4,21% |
| 95 | VOTO BRANCO |  | 532 | 3,70% |

**Prefeito por seção:**

| secao | 22 Nelita Cristina Michel Franceschini | 55 Denise Calice Martin | branco | nulo |
|---|---|---|---|---|
| 16 | 125 | 74 | 10 | 9 |
| 17 | 124 | 77 | 5 | 12 |
| 18 | 129 | 64 | 6 | 6 |
| 19 | 123 | 71 | 9 | 7 |
| 20 | 126 | 71 | 7 | 10 |
| 21 | 121 | 66 | 9 | 10 |
| 22 | 152 | 62 | 6 | 4 |
| 23 | 146 | 65 | 10 | 9 |
| 24 | 159 | 84 | 5 | 7 |
| 25 | 141 | 62 | 6 | 8 |
| 26 | 131 | 65 | 7 | 7 |
| 27 | 133 | 65 | 6 | 9 |
| 28 | 151 | 81 | 5 | 4 |
| 29 | 165 | 84 | 6 | 10 |
| 32 | 155 | 65 | 9 | 15 |
| 33 | 178 | 81 | 8 | 15 |
| 34 | 151 | 73 | 12 | 9 |
| 36 | 152 | 66 | 7 | 6 |
| 39 | 136 | 75 | 7 | 14 |
| 40 | 153 | 54 | 4 | 6 |
| 41 | 184 | 79 | 9 | 6 |
| 45 | 149 | 72 | 6 | 14 |
| 46 | 126 | 97 | 9 | 7 |
| 47 | 142 | 106 | 8 | 13 |
| 55 | 179 | 78 | 4 | 13 |
| 56 | 173 | 79 | 8 | 15 |
| 57 | 132 | 81 | 9 | 13 |
| 59 | 157 | 112 | 14 | 11 |
| 61 | 151 | 73 | 17 | 11 |
| 64 | 146 | 75 | 6 | 8 |
| 66 | 137 | 118 | 13 | 16 |
| 68 | 130 | 70 | 15 | 9 |
| 72 | 143 | 99 | 10 | 11 |
| 73 | 116 | 82 | 8 | 10 |
| 75 | 114 | 92 | 12 | 12 |
| 76 | 130 | 84 | 9 | 11 |
| 78 | 126 | 132 | 7 | 11 |
| 79 | 135 | 80 | 13 | 8 |
| 85 | 117 | 99 | 15 | 4 |
| 86 | 134 | 104 | 12 | 18 |
| 88 | 126 | 86 | 12 | 10 |
| 89 | 119 | 65 | 7 | 10 |
| 90 | 102 | 81 | 12 | 14 |
| 91 | 131 | 71 | 4 | 7 |
| 96 | 151 | 91 | 17 | 18 |
| 100 | 140 | 110 | 6 | 15 |
| 101 | 145 | 96 | 7 | 9 |
| 103 | 120 | 114 | 15 | 13 |
| 107 | 154 | 137 | 9 | 16 |
| 108 | 140 | 86 | 6 | 6 |
| 109 | 162 | 116 | 9 | 11 |
| 164 | 121 | 75 | 15 | 6 |
| 165 | 102 | 65 | 9 | 5 |
| 167 | 147 | 83 | 9 | 7 |
| 172 | 136 | 72 | 8 | 9 |
| 173 | 138 | 99 | 8 | 24 |
| 179 | 92 | 69 | 6 | 4 |
| 181 | 116 | 83 | 6 | 15 |
| 182 | 124 | 101 | 12 | 4 |
| 185 | 93 | 78 | 7 | 4 |

### Vereador — distribuição das 11 cadeiras

> **Corrigido em 30/10/2026.** A versão anterior desta tabela tratava PV e PT como partidos separados e dava uma cadeira à UNIÃO. PV e PT disputaram juntos na **Federação Brasil da Esperança (FE BRASIL)**, que conta como um partido só. Resultado oficial informado por Matheus: PL 3, PP 2, MDB 2, PODE 1, PSD 1, REPUBLICANOS 1, FE BRASIL 1; UNIÃO e PRD sem cadeira.

Votos válidos: 13.291 · Quociente eleitoral: 1.208 · 11 cadeiras (Código Eleitoral arts. 106, 107 e 109; Lei 14.211/2021 — partido precisa de 80% do QE e candidato de 20% do QE nas sobras).

| partido | votos | quociente partidário | cadeiras | votos p/ próxima cadeira |
|---|---|---|---|---|
| PL | 2.696 | 2,23 | 3 | 899 |
| PP | 1.919 | 1,59 | 2 | 778 |
| MDB | 1.829 | 1,51 | 2 | 868 |
| PODE | 1.759 | 1,46 | 1 | 39 |
| PSD | 1.643 | 1,36 | 1 | 155 |
| FE BRASIL (PV 875 + PT 266) | 1.141 | 0,94 | 1 | 657 |
| REPUBLICANOS | 1.031 | 0,85 | 1 | 767 |
| UNIÃO | 967 | 0,80 | 0 | ver nota |
| PRD | 306 | 0,25 | 0 | ver nota |

Ordem das sobras (maior média): FE BRASIL 1.141,0 → REPUBLICANOS 1.031,0 → PP 959,5 → MDB 914,5 → PL 898,7. Próxima da fila: PODE 879,5. "Votos p/ próxima cadeira" = votos que faltavam para a média do partido superar 898,7, a média da última cadeira distribuída.

**Nota — divergência a resolver (UNIÃO):** com 13.291 válidos, o piso de 80% do QE é 966,4 e a UNIÃO (967 votos; candidatos com 429 e 296 votos, acima da barreira individual de 242) passaria o piso e levaria a 3ª sobra no lugar do PP. O resultado oficial não deu cadeira à UNIÃO, o que indica diferença na totalização oficial (por exemplo, votos anulados de candidatura indeferida ou válidos ligeiramente diferentes). **Conferir o QE e os votos válidos na ata da apuração** antes de usar este caso como teste definitivo.

### Vereador — todos os candidatos

| nº | nome | partido | tipo | votos | % do cargo |
|---|---|---|---|---|---|
| 22122 | DANIEL GIOVANNI DA SILVA | PL | nominal | 663 | 4,62% |
| 20000 | ELAINE APARECIDA DE OLIVEIRA ALVES | PODE | nominal | 631 | 4,39% |
| 15456 | JEAN CARLOS FERREIRA | MDB | nominal | 616 | 4,29% |
| 95 | VOTO BRANCO |  | branco | 598 | 4,16% |
| 15123 | JOÃO CLEBER DA SILVA | MDB | nominal | 581 | 4,04% |
| 22777 | BRÁULIO ROSSETTI JUNIOR | PL | nominal | 511 | 3,56% |
| 96 | VOTO NULO |  | nulo | 474 | 3,30% |
| 43000 | CARLOS EDUARDO DE SOUZA SILVA | PV | nominal | 472 | 3,29% |
| 20777 | WILLIAM RICARDO MANTZ | PODE | nominal | 444 | 3,09% |
| 44123 | PEDRO MARCELO FRANCO DE CAMPOS | UNIÃO | nominal | 429 | 2,99% |
| 55333 | VALDENITO GONÇALVES DE ALMEIDA | PSD | nominal | 419 | 2,92% |
| 55555 | ALAILSON GONÇALVES RIOS | PSD | nominal | 385 | 2,68% |
| 20123 | DANIEL FRASSON | PODE | nominal | 364 | 2,53% |
| 22123 | MARCOS CESAR GOMES | PL | nominal | 354 | 2,46% |
| 43123 | ADAILSON DIAS DOS SANTOS | PV | nominal | 348 | 2,42% |
| 11124 | ALDACIR ROBERTO CASEMIRO | PP | nominal | 338 | 2,35% |
| 44444 | ROBERTO WAGNER ZUZA | UNIÃO | nominal | 296 | 2,06% |
| 10000 | FABIO DA CRUZ MARINHO | REPUBLICANOS | nominal | 293 | 2,04% |
| 55550 | KATIA REGINA JORGE | PSD | nominal | 291 | 2,03% |
| 11600 | LUCIENE BLUMER BOSCHIERO | PP | nominal | 257 | 1,79% |
| 11122 | CLECIMO APARECIDO LOPES | PP | nominal | 233 | 1,62% |
| 15622 | JOSE ZANARDO | MDB | nominal | 220 | 1,53% |
| 11100 | IDENEZIO FREDERICO FERRO | PP | nominal | 210 | 1,46% |
| 15789 | SILVIA HELENA PIRES | MDB | nominal | 196 | 1,36% |
| 22222 | VITOR MATHEUS MICHEL | PL | nominal | 183 | 1,27% |
| 10123 | JULIANA ROCHA PIRES | REPUBLICANOS | nominal | 179 | 1,25% |
| 22 | Partido Liberal | PL | legenda | 169 | 1,18% |
| 22456 | CRISTIAN GABRIEL DELARIVA | PL | nominal | 168 | 1,17% |
| 11222 | WILLIANS JOAQUIM DENADAI | PP | nominal | 167 | 1,16% |
| 10555 | JOSÉ ROBERTO MODENESI | REPUBLICANOS | nominal | 165 | 1,15% |
| 11500 | VERANILSE MARIA DE MEDEIROS | PP | nominal | 161 | 1,12% |
| 11333 | MILENA FRANCO MELLO | PP | nominal | 155 | 1,08% |
| 22010 | RAIMUNDA LEDIMA SILVA SOUZA | PL | nominal | 147 | 1,02% |
| 55 | Partido Social Democrático | PSD | legenda | 130 | 0,91% |
| 22022 | SAMANTA FERNANDES | PL | nominal | 111 | 0,77% |
| 55123 | MARCELO ROBERTO DE MENEZES | PSD | nominal | 111 | 0,77% |
| 11000 | ANDRE LUIZ MARTINATTI | PP | nominal | 110 | 0,77% |
| 13000 | LUCIANO CEREGATO | PT | nominal | 109 | 0,76% |
| 22403 | ALEXANDRE ANTONIO HARTUNG JUNIOR | PL | nominal | 103 | 0,72% |
| 22000 | JOSIANE APARECIDA NOLASCO | PL | nominal | 100 | 0,70% |
| 15000 | SILMARA APARECIDA FRASNELLI SIQUEIRA | MDB | nominal | 95 | 0,66% |
| 10121 | SAMUEL PIRES DE MORAES | REPUBLICANOS | nominal | 89 | 0,62% |
| 20022 | FERNANDO APARECIDO BARBOSA DA SILVA | PODE | nominal | 85 | 0,59% |
| 55700 | VINICIUS GONÇALVES NOLASCO | PSD | nominal | 85 | 0,59% |
| 22266 | LILIAN AJEJE DA SILVA | PL | nominal | 81 | 0,56% |
| 13123 | JOÃO BATISTA BARBOSA | PT | nominal | 79 | 0,55% |
| 25123 | VANESSA DE OLIVEIRA METELMANN SOARES | PRD | nominal | 78 | 0,54% |
| 11011 | MARCIO APARECIDO TEIXEIRA | PP | nominal | 76 | 0,53% |
| 11123 | ELAINE FABIANA CAPOBIANCO CASTELLARI | PP | nominal | 74 | 0,52% |
| 11111 | LEANDRO STEIN | PP | nominal | 71 | 0,49% |
| 22225 | ROQUELINO SOUZA NASCIMENTO | PL | nominal | 70 | 0,49% |
| 55000 | ADÃO ESPERTI | PSD | nominal | 70 | 0,49% |
| 10500 | JOSÉ CARLOS ALMEIDA SANTOS | REPUBLICANOS | nominal | 62 | 0,43% |
| 20999 | JOSE DE SOUZA SILVA NETO | PODE | nominal | 61 | 0,42% |
| 11118 | ADRIANA KARINA DO AMARAL | PP | nominal | 57 | 0,40% |
| 20555 | FRANCISCA APARECIDA BORGES | PODE | nominal | 56 | 0,39% |
| 55378 | ALCIMAR CELESTINO DO NASCIMENTO | PSD | nominal | 54 | 0,38% |
| 25200 | RUBENS FRANCISCO | PRD | nominal | 52 | 0,36% |
| 10551 | ANDRE LUIZ BERTANHA | REPUBLICANOS | nominal | 51 | 0,35% |
| 10222 | EMERSON ROGERIO FEDATO | REPUBLICANOS | nominal | 50 | 0,35% |
| 15555 | LUIZ SALVINO DA SILVA | MDB | nominal | 48 | 0,33% |
| 20024 | MAURO SHIGEROBU | PODE | nominal | 47 | 0,33% |
| 44500 | VIRGILIO NATANAEL DA SILVA | UNIÃO | nominal | 45 | 0,31% |
| 25000 | ADEALIS FELIPE DE ALMEIDA | PRD | nominal | 44 | 0,31% |
| 44000 | SILVIA HELENA CAMARGO | UNIÃO | nominal | 44 | 0,31% |
| 10007 | LUIS APARECIDO MARRAFON FILHO | REPUBLICANOS | nominal | 43 | 0,30% |
| 44100 | MARLUCE DA SILVA BARRETO DE SOUZA | UNIÃO | nominal | 40 | 0,28% |
| 43043 | LUIZ GUSTAVO DA SILVA | PV | nominal | 38 | 0,27% |
| 22322 | TIAGO RAFAEL RUIZ MORALES | PL | nominal | 36 | 0,25% |
| 44001 | ARI APARECIDO FERREIRA | UNIÃO | nominal | 35 | 0,24% |
| 10223 | SILVIA CRISTINA DE CAMPOS | REPUBLICANOS | nominal | 34 | 0,24% |
| 15115 | VALTER NEI DE OLIVEIRA | MDB | nominal | 31 | 0,22% |
| 55100 | JOSÉ CARLOS BARBOSA | PSD | nominal | 31 | 0,22% |
| 13160 | ELIEDE APARECIDA FRAGA | PT | nominal | 30 | 0,21% |
| 25222 | IDELVANY CONCEIÇÃO SILVA | PRD | nominal | 29 | 0,20% |
| 25226 | LORINALDO PINHEIRO DA COSTA | PRD | nominal | 26 | 0,18% |
| 55122 | NATHALIA DE MELLO COLOMBO | PSD | nominal | 23 | 0,16% |
| 10111 | CLAUDINEI ROCHA AMORIM | REPUBLICANOS | nominal | 21 | 0,15% |
| 20033 | ROSA MARIA PENTEADO | PODE | nominal | 21 | 0,15% |
| 20333 | GERALDO PEREIRA MONTEIRO | PODE | nominal | 21 | 0,15% |
| 44999 | RODRIGO DOS SANTOS MIRANDA | UNIÃO | nominal | 20 | 0,14% |
| 15015 | CIRLEI DE JESUS BUZETTI | MDB | nominal | 19 | 0,13% |
| 55111 | ROSANA APARECIDA XAVIER | PSD | nominal | 19 | 0,13% |
| 55999 | PATRÍCIA VIVIANE MACEDO DINIZ | PSD | nominal | 19 | 0,13% |
| 25999 | ADRIANA MATEUS | PRD | nominal | 18 | 0,12% |
| 13 | Partido dos Trabalhadores | PT | legenda | 17 | 0,12% |
| 13007 | PAULO SILVA DE OLIVEIRA | PT | nominal | 17 | 0,12% |
| 25777 | ANA BEATRIZ TOSIN | PRD | nominal | 17 | 0,12% |
| 20 | Podemos | PODE | legenda | 16 | 0,11% |
| 10777 | MARLUCIA MARIA ALVES DE OLIVEIRA | REPUBLICANOS | nominal | 16 | 0,11% |
| 10691 | ELIANE ALVES DE OLIVEIRA FEDATO | REPUBLICANOS | nominal | 15 | 0,10% |
| 25678 | MARIA REGINA GERMANO GRILLO | PRD | nominal | 15 | 0,10% |
| 13333 | FRANCIELI CRISTINA ROMUALDO GUARTIERI | PT | nominal | 14 | 0,10% |
| 44777 | MARCIA REGINA DE TOLEDO BLUMER | UNIÃO | nominal | 14 | 0,10% |
| 10 | REPUBLICANOS | REPUBLICANOS | legenda | 13 | 0,09% |
| 20222 | RAIMUNDO FREITAS DOS SANTOS | PODE | nominal | 13 | 0,09% |
| 15 | Movimento Democrático Brasileiro | MDB | legenda | 12 | 0,08% |
| 44007 | IAISA APARECIDA DA SILVA SANTOS GILLES | UNIÃO | nominal | 12 | 0,08% |
| 44433 | ALBERTO APARECIDO DE CASTRO | UNIÃO | nominal | 12 | 0,08% |
| 44 | União Brasil | UNIÃO | legenda | 11 | 0,08% |
| 11 | PROGRESSISTAS | PP | legenda | 10 | 0,07% |
| 25849 | ELI FREITAS DE ARAUJO LIMA | PRD | nominal | 10 | 0,07% |
| 25250 | EDUARDO DONIZETI KUHL PARRIAL | PRD | nominal | 9 | 0,06% |
| 44139 | DIRCE REIS BUENO DE MORAES | UNIÃO | nominal | 9 | 0,06% |
| 25 | Partido Renovação Democrática | PRD | legenda | 8 | 0,06% |
| 15678 | ARILEIDE APARECIDA MACHADO | MDB | nominal | 8 | 0,06% |
| 43333 | LILIAN SANTOS OLIVEIRA | PV | nominal | 8 | 0,06% |
| 55300 | ROBSON LUCIO DOS SANTOS | PSD | nominal | 6 | 0,04% |
| 43 | Partido Verde | PV | legenda | 5 | 0,04% |
| 43161 | AGDA TUSIKAS SCHUTZ | PV | nominal | 4 | 0,03% |
| 15022 | ANDRESA BORTOLAN | MDB | nominal | 3 | 0,02% |

### Vereador — votos por partido e seção

| secao | PL | PP | MDB | PODE | PSD | REPUBLICANOS | UNIÃO | PV | PRD | PT | branco | nulo |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 16 | 47 | 28 | 26 | 26 | 23 | 13 | 17 | 5 | 9 | 7 | 11 | 6 |
| 17 | 48 | 37 | 34 | 21 | 16 | 18 | 19 | 6 | 7 | 2 | 3 | 7 |
| 18 | 58 | 30 | 27 | 21 | 19 | 9 | 17 | 7 | 8 | 3 | 4 | 2 |
| 19 | 48 | 33 | 28 | 19 | 16 | 14 | 17 | 3 | 8 | 4 | 13 | 7 |
| 20 | 54 | 39 | 25 | 16 | 17 | 17 | 16 | 6 | 5 | 7 | 10 | 2 |
| 21 | 53 | 29 | 28 | 22 | 20 | 9 | 17 | 4 | 6 | 5 | 7 | 6 |
| 22 | 45 | 35 | 44 | 27 | 16 | 17 | 16 | 4 | 4 | 2 | 9 | 5 |
| 23 | 43 | 37 | 31 | 35 | 16 | 14 | 25 | 4 | 7 | 4 | 9 | 5 |
| 24 | 77 | 37 | 27 | 14 | 30 | 14 | 20 | 11 | 4 | 6 | 9 | 6 |
| 25 | 50 | 37 | 13 | 30 | 20 | 17 | 13 | 7 | 10 | 5 | 9 | 6 |
| 26 | 47 | 33 | 16 | 40 | 21 | 16 | 19 | 3 | 2 | 6 | 4 | 3 |
| 27 | 55 | 31 | 24 | 31 | 11 | 16 | 22 | 5 | 2 | 4 | 6 | 6 |
| 28 | 56 | 42 | 33 | 24 | 28 | 17 | 13 | 6 | 8 | 3 | 6 | 5 |
| 29 | 59 | 49 | 41 | 28 | 31 | 10 | 24 | 6 | 2 | 5 | 3 | 7 |
| 32 | 59 | 46 | 22 | 32 | 22 | 16 | 17 | 4 | 6 | 2 | 10 | 8 |
| 33 | 49 | 58 | 39 | 38 | 36 | 9 | 17 | 10 | 3 | 7 | 9 | 7 |
| 34 | 42 | 46 | 29 | 36 | 20 | 12 | 25 | 4 | 4 | 3 | 15 | 9 |
| 36 | 45 | 38 | 44 | 18 | 26 | 22 | 12 | 7 | 6 | 2 | 7 | 4 |
| 39 | 51 | 29 | 30 | 33 | 24 | 15 | 17 | 14 | 2 | 5 | 7 | 5 |
| 40 | 38 | 29 | 28 | 33 | 19 | 18 | 19 | 10 | 6 | 6 | 5 | 6 |
| 41 | 65 | 28 | 52 | 35 | 35 | 12 | 12 | 15 | 7 | 2 | 11 | 4 |
| 45 | 47 | 32 | 32 | 43 | 20 | 18 | 9 | 9 | 3 | 6 | 11 | 11 |
| 46 | 35 | 41 | 41 | 13 | 29 | 17 | 17 | 21 | 1 | 6 | 11 | 7 |
| 47 | 54 | 25 | 27 | 30 | 36 | 21 | 20 | 24 | 8 | 3 | 8 | 13 |
| 55 | 49 | 46 | 48 | 31 | 27 | 15 | 21 | 13 | 4 | 2 | 8 | 10 |
| 56 | 61 | 49 | 33 | 27 | 28 | 12 | 9 | 16 | 6 | 3 | 17 | 14 |
| 57 | 50 | 30 | 27 | 35 | 18 | 15 | 16 | 15 | 8 | 4 | 8 | 9 |
| 59 | 50 | 24 | 28 | 56 | 42 | 13 | 18 | 23 | 8 | 8 | 12 | 12 |
| 61 | 46 | 44 | 33 | 21 | 33 | 14 | 14 | 13 | 5 | 2 | 15 | 12 |
| 64 | 39 | 26 | 31 | 33 | 19 | 19 | 14 | 19 | 8 | 9 | 10 | 8 |
| 66 | 42 | 20 | 37 | 44 | 41 | 22 | 14 | 31 | 1 | 6 | 17 | 9 |
| 68 | 34 | 34 | 40 | 20 | 27 | 14 | 18 | 12 | 5 | 1 | 17 | 2 |
| 72 | 51 | 25 | 27 | 27 | 41 | 15 | 18 | 33 | 5 | 3 | 10 | 8 |
| 73 | 41 | 39 | 27 | 18 | 31 | 10 | 12 | 16 | 2 | 2 | 10 | 8 |
| 75 | 28 | 30 | 26 | 27 | 19 | 20 | 23 | 22 | 4 | 4 | 11 | 16 |
| 76 | 37 | 34 | 28 | 28 | 21 | 24 | 20 | 15 | 6 | 1 | 8 | 12 |
| 78 | 45 | 27 | 26 | 26 | 48 | 28 | 26 | 25 | 7 | 3 | 7 | 8 |
| 79 | 49 | 30 | 48 | 21 | 21 | 14 | 14 | 13 | 3 | 8 | 9 | 6 |
| 85 | 34 | 26 | 38 | 24 | 19 | 26 | 18 | 9 | 7 | 10 | 18 | 6 |
| 86 | 39 | 27 | 23 | 37 | 34 | 23 | 14 | 34 | 3 | 7 | 11 | 16 |
| 88 | 27 | 28 | 28 | 24 | 21 | 21 | 27 | 24 | 8 | 5 | 15 | 6 |
| 89 | 35 | 16 | 33 | 33 | 15 | 21 | 12 | 9 | 4 | 2 | 12 | 9 |
| 90 | 38 | 22 | 28 | 19 | 21 | 21 | 9 | 17 | 7 | 3 | 13 | 11 |
| 91 | 47 | 28 | 35 | 16 | 31 | 13 | 10 | 22 | 2 | 1 | 6 | 2 |
| 96 | 39 | 32 | 31 | 33 | 41 | 21 | 23 | 26 | 3 | 4 | 17 | 7 |
| 100 | 38 | 35 | 31 | 43 | 27 | 33 | 18 | 18 | 5 | 5 | 6 | 12 |
| 101 | 48 | 43 | 35 | 17 | 36 | 28 | 7 | 16 | 3 | 2 | 12 | 10 |
| 103 | 26 | 27 | 25 | 36 | 48 | 28 | 10 | 23 | 8 | 5 | 15 | 11 |
| 107 | 52 | 18 | 25 | 58 | 56 | 20 | 19 | 29 | 15 | 5 | 7 | 12 |
| 108 | 41 | 24 | 22 | 41 | 25 | 20 | 22 | 20 | 7 | 6 | 7 | 3 |
| 109 | 57 | 44 | 35 | 28 | 45 | 19 | 13 | 27 | 6 | 3 | 13 | 8 |
| 164 | 29 | 26 | 34 | 28 | 22 | 21 | 11 | 16 | 3 | 7 | 15 | 5 |
| 165 | 34 | 18 | 20 | 30 | 28 | 11 | 7 | 8 | 7 | 8 | 5 | 5 |
| 167 | 42 | 25 | 43 | 28 | 26 | 21 | 15 | 17 | 1 | 7 | 10 | 11 |
| 172 | 47 | 31 | 21 | 28 | 25 | 15 | 19 | 15 | 5 | 9 | 7 | 3 |
| 173 | 47 | 20 | 25 | 36 | 35 | 19 | 17 | 34 | 1 | 1 | 9 | 25 |
| 179 | 28 | 9 | 19 | 35 | 28 | 16 | 10 | 8 | 2 | 2 | 9 | 5 |
| 181 | 34 | 44 | 33 | 18 | 31 | 14 | 7 | 13 | 2 | 4 | 8 | 12 |
| 182 | 47 | 15 | 21 | 40 | 36 | 11 | 18 | 19 | 3 | 4 | 20 | 7 |
| 185 | 20 | 34 | 24 | 28 | 26 | 13 | 4 | 10 | 4 | 5 | 7 | 7 |

### Vereador — concentração territorial (2024)

| numero | nome | partido | votos | z | seções efetivas | 5 seções mais fortes | % nas 5 |
|---|---|---|---|---|---|---|---|
| 43000 | CARLOS EDUARDO DE SOUZA SILVA | PV | 472 | 16,0 | 38,7 | 72, 86, 96, 173, 78 | 22,2% |
| 22777 | BRÁULIO ROSSETTI JUNIOR | PL | 511 | 14,8 | 40,2 | 24, 32, 21, 22, 27 | 21,1% |
| 55555 | ALAILSON GONÇALVES RIOS | PSD | 385 | 11,4 | 39,2 | 103, 41, 78, 59, 96 | 21,3% |
| 20123 | DANIEL FRASSON | PODE | 364 | 7,8 | 41,7 | 45, 89, 23, 26, 34 | 19,8% |
| 22010 | RAIMUNDA LEDIMA SILVA SOUZA | PL | 147 | 7,3 | 30,3 | 72, 59, 78, 66, 47 | 27,2% |
| 20000 | ELAINE APARECIDA DE OLIVEIRA ALVES | PODE | 631 | 7,3 | 47,8 | 173, 66, 182, 107, 108 | 17,1% |
| 15622 | JOSE ZANARDO | MDB | 220 | 7,1 | 36,0 | 22, 21, 24, 34, 79 | 24,5% |
| 55333 | VALDENITO GONÇALVES DE ALMEIDA | PSD | 419 | 6,4 | 44,8 | 78, 59, 109, 165, 107 | 18,6% |
| 20022 | FERNANDO APARECIDO BARBOSA DA SILVA | PODE | 85 | 5,3 | 24,8 | 59, 66, 96, 23, 25 | 32,9% |
| 43123 | ADAILSON DIAS DOS SANTOS | PV | 348 | 5,2 | 44,0 | 66, 88, 64, 107, 173 | 18,7% |
| 15123 | JOÃO CLEBER DA SILVA | MDB | 581 | 4,2 | 49,7 | 41, 36, 96, 100, 89 | 15,8% |
| 13123 | JOÃO BATISTA BARBOSA | PT | 79 | 4,1 | 25,5 | 86, 59, 107, 164, 108 | 32,9% |
| 10000 | FABIO DA CRUZ MARINHO | REPUBLICANOS | 293 | 3,9 | 43,7 | 103, 173, 90, 100, 164 | 19,5% |
| 11011 | MARCIO APARECIDO TEIXEIRA | PP | 76 | 3,8 | 25,6 | 28, 33, 17, 55, 56 | 31,6% |
| 22222 | VITOR MATHEUS MICHEL | PL | 183 | 3,4 | 38,7 | 16, 21, 36, 24, 19 | 21,9% |
| 22266 | LILIAN AJEJE DA SILVA | PL | 81 | 3,0 | 27,9 | 47, 29, 75, 88, 89 | 28,4% |
| 22403 | ALEXANDRE ANTONIO HARTUNG JUNIOR | PL | 103 | 3,0 | 31,5 | 32, 172, 89, 18, 20 | 26,2% |
| 11500 | VERANILSE MARIA DE MEDEIROS | PP | 161 | 2,8 | 38,1 | 33, 172, 181, 46, 61 | 22,4% |
| 55123 | MARCELO ROBERTO DE MENEZES | PSD | 111 | 2,7 | 33,0 | 26, 36, 34, 21, 24 | 25,2% |
| 11124 | ALDACIR ROBERTO CASEMIRO | PP | 338 | 2,6 | 46,8 | 56, 61, 109, 185, 25 | 18,3% |
| 11222 | WILLIANS JOAQUIM DENADAI | PP | 167 | 2,6 | 38,9 | 76, 16, 22, 36, 46 | 21,0% |
| 13000 | LUCIANO CEREGATO | PT | 109 | 2,4 | 33,3 | 64, 172, 16, 20, 26 | 24,8% |
| 22122 | DANIEL GIOVANNI DA SILVA | PL | 663 | 2,1 | 52,4 | 107, 56, 91, 36, 182 | 14,3% |
| 25123 | VANESSA DE OLIVEIRA METELMANN SOARES | PRD | 78 | 2,1 | 29,0 | 28, 18, 23, 25, 57 | 26,9% |
| 11600 | LUCIENE BLUMER BOSCHIERO | PP | 257 | 2,1 | 44,8 | 32, 18, 21, 24, 68 | 17,9% |
| 22456 | CRISTIAN GABRIEL DELARIVA | PL | 168 | 2,1 | 39,8 | 55, 40, 79, 33, 41 | 20,2% |
| 15456 | JEAN CARLOS FERREIRA | MDB | 616 | 2,0 | 52,1 | 85, 46, 64, 66, 72 | 14,1% |
| 10123 | JULIANA ROCHA PIRES | REPUBLICANOS | 179 | 1,9 | 40,9 | 100, 19, 26, 64, 66 | 18,4% |
| 11100 | IDENEZIO FREDERICO FERRO | PP | 210 | 1,8 | 43,0 | 46, 73, 101, 181, 33 | 19,0% |
| 11000 | ANDRE LUIZ MARTINATTI | PP | 110 | 1,8 | 34,6 | 32, 100, 17, 20, 24 | 23,6% |
| 20777 | WILLIAM RICARDO MANTZ | PODE | 444 | 1,8 | 50,1 | 33, 86, 45, 59, 107 | 17,1% |
| 20999 | JOSE DE SOUZA SILVA NETO | PODE | 61 | 1,6 | 26,4 | 16, 167, 21, 22, 66 | 27,9% |
| 22225 | ROQUELINO SOUZA NASCIMENTO | PL | 70 | 1,6 | 28,5 | 165, 103, 59, 76, 86 | 27,1% |
| 44444 | ROBERTO WAGNER ZUZA | UNIÃO | 296 | 1,6 | 47,0 | 23, 66, 72, 78, 100 | 16,6% |
| 22000 | JOSIANE APARECIDA NOLASCO | PL | 100 | 1,5 | 33,8 | 57, 25, 17, 18, 59 | 26,0% |
| 15000 | SILMARA APARECIDA FRASNELLI SIQUEIRA | MDB | 95 | 1,4 | 33,3 | 28, 22, 23, 24, 40 | 23,2% |
| 11333 | MILENA FRANCO MELLO | PP | 155 | 1,3 | 40,2 | 29, 55, 22, 107, 185 | 21,9% |
| 11111 | LEANDRO STEIN | PP | 71 | 1,2 | 29,5 | 33, 78, 20, 29, 36 | 23,9% |
| 11122 | CLECIMO APARECIDO LOPES | PP | 233 | 1,0 | 45,5 | 55, 29, 20, 32, 33 | 18,0% |
| 44123 | PEDRO MARCELO FRANCO DE CAMPOS | UNIÃO | 429 | 1,0 | 50,8 | 29, 172, 34, 96, 18 | 16,1% |
| 55550 | KATIA REGINA JORGE | PSD | 291 | 1,0 | 47,7 | 107, 91, 86, 109, 33 | 18,2% |
| 10121 | SAMUEL PIRES DE MORAES | REPUBLICANOS | 89 | 0,9 | 33,4 | 56, 86, 36, 46, 73 | 24,7% |
| 10500 | JOSÉ CARLOS ALMEIDA SANTOS | REPUBLICANOS | 62 | 0,9 | 28,3 | 167, 57, 72, 76, 78 | 25,8% |
| 11123 | ELAINE FABIANA CAPOBIANCO CASTELLARI | PP | 74 | 0,9 | 30,8 | 29, 75, 101, 33, 34 | 25,7% |
| 55700 | VINICIUS GONÇALVES NOLASCO | PSD | 85 | 0,8 | 33,3 | 68, 28, 72, 78, 181 | 24,7% |
| 22123 | MARCOS CESAR GOMES | PL | 354 | 0,7 | 49,7 | 72, 109, 91, 18, 24 | 16,1% |
| 22022 | SAMANTA FERNANDES | PL | 111 | 0,5 | 37,7 | 39, 41, 56, 61, 165 | 23,4% |
| 55000 | ADÃO ESPERTI | PSD | 70 | 0,2 | 31,8 | 36, 39, 18, 21, 26 | 24,3% |
| 15789 | SILVIA HELENA PIRES | MDB | 196 | 0,1 | 45,4 | 28, 55, 41, 22, 33 | 17,9% |
| 10555 | JOSÉ ROBERTO MODENESI | REPUBLICANOS | 165 | -1,3 | 46,7 | 46, 47, 57, 101, 20 | 17,6% |

## 17. Limitações e cuidados

- Os dados são agregados por seção. Nada aqui identifica o voto de um eleitor; o RDV é embaralhado por lei.
- Correlação entre seções (perfil × voto, dobradinhas) é inferência ecológica: mostra território em comum, não comportamento individual nem acordo de campanha.
- Números de título de mesários que aparecem nos logs foram omitidos (dado pessoal, LGPD).
- A assinatura digital dos arquivos (`vota.vsc`) não foi verificada criptograficamente; a integridade foi conferida por consistência BU × RDV × log × CESP.
- O perfil por seção usa o cadastro do eleitorado (aptos), não quem compareceu.
- Siglas de 2024 foram atribuídas pelo número do partido; confira com o TSE caso algum partido tenha mudado de número.
- Arquivos completos (inclusive as 338.128 linhas de log e as 14.692 sessões de eleitor) estão em `dados/` e os scripts que os geraram, na pasta do projeto.

## Apêndice A: votos de deputado por seção (2026)

Formato compacto: `seção | cargo (DF/DE) | número | nome | partido | votos`. Inclui legenda, branco e nulo.

```
16|DF|2277|MIGUEL LOMBARDI|PL|75
16|DF|2211|LUCAS PAVANATO|PL|15
16|DF||branco||12
16|DF|1088|BETINHO NEVES|REPUBLICANOS|9
16|DF|5070|ERIKA HILTON|PSOL|9
16|DF||nulo||8
16|DF|1319|PEDRO TOURINHO|PT|6
16|DF|1022|MARIA ROSAS|REPUBLICANOS|5
16|DF|1110|SARGENTO NANTES|PP|5
16|DF|1550|JOÃO CURY|MDB|5
16|DF|2209|ROGÉRIO DE MADUREIRA|PL|5
16|DF|7011|TATIANE LOPES PROTETORA|AVANTE|5
16|DF|1414|KIM KATAGUIRI|MISSÃO|4
16|DF|2274|JEFFERSON CAMPOS|PL|4
16|DF|5515|SAULO PEDROSO|PSD|4
16|DF|1353|NILTO TATTO|PT|3
16|DF|1380|JILMAR TATTO|PT|3
16|DF|2026|ANA CAROLINA OLIVEIRA|PODE|3
16|DF|4000|JONAS DONIZETTE|PSB|3
16|DF|4400|PASTORA SANDRA ALVES|UNIÃO|3
16|DF|1001|TOME ABDUCH|REPUBLICANOS|2
16|DF|1536|ENRICO MISASI|MDB|2
16|DF|2000|DELEGADO PALUMBO|PODE|2
16|DF|2044|MARANGONI|PODE|2
16|DF|2208|MARIO FRIAS|PL|2
16|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
16|DF|5005|GUILHERME CORTEZ|PSOL|2
16|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
16|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
16|DF|1111|MAURICIO NEVES|PP|1
16|DF|1316|EDINHO SILVA|PT|1
16|DF|1399|THIAGO DOS REIS|PT|1
16|DF|2007|FELIPE BECARI|PODE|1
16|DF|2010|BRUNO GANEM|PODE|1
16|DF|2011|DELEGADO BRUNO LIMA|PODE|1
16|DF|2020|RENATA ABREU|PODE|1
16|DF|2206|BABI MENDES|PL|1
16|DF|2222|RENATO BOLSONARO|PL|1
16|DF|2238|TENENTE NASCIMENTO|PL|1
16|DF|2270|PASTOR MARCO FELICIANO|PL|1
16|DF|2288|MAJOR MECCA|PL|1
16|DF|3007|MARINA HELENA|NOVO|1
16|DF|4040|TABATA AMARAL|PSB|1
16|DF|4401|ADRILLES JORGE|UNIÃO|1
16|DF|4411|FAUSTO PINATO|UNIÃO|1
16|DF|5000|SÂMIA BOMFIM|PSOL|1
16|DF|5010|NATÁLIA BOULOS|PSOL|1
16|DF|5577|MARCUS SOLIVA|PSD|1
16|DF|7077|GERALDO LUÍS|AVANTE|1
16|DF|7090|MADALHANO|AVANTE|1
16|DF|12|legenda|PDT|1
16|DF|13|legenda|PT|1
16|DF|22|legenda|PL|1
16|DF|50|legenda|PSOL|1
16|DE|22001|FRANCO SARDELLI|PL|23
16|DE|44000|RAFA ZIMBALDI|UNIÃO|21
16|DE||branco||14
16|DE|22011|EDUARDA CAMPOPIANO|PL|13
16|DE|22777|ALEX MADUREIRA|PL|13
16|DE||nulo||12
16|DE|13123|PROFESSORA BEBEL|PT|10
16|DE|10888|DRA. MAYRA|REPUBLICANOS|7
16|DE|10123|GILMACI SANTOS|REPUBLICANOS|6
16|DE|11111|DANILO JOAN|PP|6
16|DE|22747|LUCAS FLORES|PL|6
16|DE|22577|ELIAS DE MADUREIRA|PL|5
16|DE|44007|FELIPE FRANCO|UNIÃO|5
16|DE|22|legenda|PL|5
16|DE|13121|ANA PERUGINI|PT|4
16|DE|50789|CARLOS GIANNAZI|PSOL|4
16|DE|55015|EVERTON FERREIRA|PSD|4
16|DE|11911|SARGENTO CASTRO|PP|3
16|DE|13133|EDUARDO SUPLICY|PT|3
16|DE|15300|ITAMAR BORGES|MDB|3
16|DE|15456|SANDRA SANTANA|MDB|3
16|DE|50700|SOFIA FAVERO|PSOL|3
16|DE|10999|MOLINA|REPUBLICANOS|2
16|DE|13114|ENIO TATTO|PT|2
16|DE|13310|MARCOLINO|PT|2
16|DE|14000|RENATO BATTISTA|MISSÃO|2
16|DE|15363|REINALDO ALGUZ|MDB|2
16|DE|15580|DR MARCELO ROSSI|MDB|2
16|DE|20077|DU CAZELLATO|PODE|2
16|DE|20100|RICARDO FRANÇA|PODE|2
16|DE|20259|DR. PAULO SERRA|PODE|2
16|DE|22110|FELIPE SERTANEJO|PL|2
16|DE|22380|RENAN PAES|PL|2
16|DE|22500|LUCAS BOVE|PL|2
16|DE|55025|RÔMULO RIPPA|PSD|2
16|DE|40|legenda|PSB|2
16|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
16|DE|10002|DANI DIAS DA RÁDIO|REPUBLICANOS|1
16|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
16|DE|12555|MELISSA MONTEIRO|PDT|1
16|DE|13013|ISABELLY CARVALHO|PT|1
16|DE|14014|RAFA MINATO|MISSÃO|1
16|DE|14400|SOLDADO MACIEL|MISSÃO|1
16|DE|20000|LEANDRO BASSON|PODE|1
16|DE|20101|CLARICE GANEM|PODE|1
16|DE|20200|ROGERIO LINS|PODE|1
16|DE|22220|SONAIRA FERNANDES|PL|1
16|DE|22411|RODRIGO MORAES|PL|1
16|DE|22444|TENENTE COIMBRA|PL|1
16|DE|27777|RAMIRO MEVES|DC|1
16|DE|30007|CARLO CAUTI|NOVO|1
16|DE|40777|MARIANA CALSA|PSB|1
16|DE|45000|ANDRÉ BANDEIRA|PSDB|1
16|DE|50500|DÉBORA CAMILO|PSOL|1
16|DE|55192|DR AGNALDO PISCOPO|PSD|1
16|DE|55777|THALES GABRIEL|PSD|1
16|DE|70123|CAIO CURY|AVANTE|1
16|DE|11|legenda|PP|1
16|DE|12|legenda|PDT|1
16|DE|15|legenda|MDB|1
16|DE|18|legenda|REDE|1
16|DE|30|legenda|NOVO|1
16|DE|50|legenda|PSOL|1
17|DF|2277|MIGUEL LOMBARDI|PL|64
17|DF|2211|LUCAS PAVANATO|PL|22
17|DF|1319|PEDRO TOURINHO|PT|10
17|DF|1110|SARGENTO NANTES|PP|6
17|DF|2274|JEFFERSON CAMPOS|PL|6
17|DF|5070|ERIKA HILTON|PSOL|6
17|DF||branco||6
17|DF|1088|BETINHO NEVES|REPUBLICANOS|5
17|DF|1111|MAURICIO NEVES|PP|5
17|DF|2010|BRUNO GANEM|PODE|4
17|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
17|DF|4411|FAUSTO PINATO|UNIÃO|4
17|DF|5000|SÂMIA BOMFIM|PSOL|4
17|DF||nulo||4
17|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
17|DF|1022|MARIA ROSAS|REPUBLICANOS|3
17|DF|2011|DELEGADO BRUNO LIMA|PODE|3
17|DF|2020|RENATA ABREU|PODE|3
17|DF|2044|MARANGONI|PODE|3
17|DF|2222|RENATO BOLSONARO|PL|3
17|DF|5525|BARJAS NEGRI|PSD|3
17|DF|5555|ELEUSES PAIVA|PSD|3
17|DF|13|legenda|PT|3
17|DF|22|legenda|PL|3
17|DF|1290|TAMIR FELIPE|PDT|2
17|DF|1399|THIAGO DOS REIS|PT|2
17|DF|4000|JONAS DONIZETTE|PSB|2
17|DF|5515|SAULO PEDROSO|PSD|2
17|DF|1008|ALEX GURU|REPUBLICANOS|1
17|DF|1012|VIVI DA RÁDIO|REPUBLICANOS|1
17|DF|1232|WILSON VIEIRA|PDT|1
17|DF|1313|RUI FALCÃO|PT|1
17|DF|1390|VICENTINHO|PT|1
17|DF|1400|ANA HERING|MISSÃO|1
17|DF|1414|KIM KATAGUIRI|MISSÃO|1
17|DF|1540|DENIS ANDIA|MDB|1
17|DF|2000|DELEGADO PALUMBO|PODE|1
17|DF|2201|FAROFA|PL|1
17|DF|2210|RITA ZAMBELLI|PL|1
17|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
17|DF|2227|ROSANA VALLE|PL|1
17|DF|2244|MOTTA|PL|1
17|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
17|DF|2253|VAL GIRIOLI|PL|1
17|DF|2270|PASTOR MARCO FELICIANO|PL|1
17|DF|2777|RODRIGO MORAES|DC|1
17|DF|3030|ADRIANA VENTURA|NOVO|1
17|DF|3695|ELIAS TEIXEIRA|AGIR|1
17|DF|4004|ANDREA WERNER|PSB|1
17|DF|4007|SHEYLLI|PSB|1
17|DF|4343|NANCY THAME|PV|1
17|DF|4344|PROF JEANGRAFIA|PV|1
17|DF|4404|SILVIO NAVARRO JORNALISTA|UNIÃO|1
17|DF|5088|SÔNIA GUAJAJARA|PSOL|1
17|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
17|DF|5512|CARLOS BEZERRA JR.|PSD|1
17|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
17|DE|44000|RAFA ZIMBALDI|UNIÃO|26
17|DE|22001|FRANCO SARDELLI|PL|25
17|DE|22011|EDUARDA CAMPOPIANO|PL|16
17|DE|13123|PROFESSORA BEBEL|PT|9
17|DE|22|legenda|PL|9
17|DE|22777|ALEX MADUREIRA|PL|8
17|DE|11111|DANILO JOAN|PP|7
17|DE||branco||7
17|DE||nulo||7
17|DE|11911|SARGENTO CASTRO|PP|6
17|DE|13121|ANA PERUGINI|PT|6
17|DE|22747|LUCAS FLORES|PL|6
17|DE|15580|DR MARCELO ROSSI|MDB|4
17|DE|22222|MARCOS DAMASIO|PL|4
17|DE|22577|ELIAS DE MADUREIRA|PL|4
17|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
17|DE|10888|DRA. MAYRA|REPUBLICANOS|3
17|DE|20077|DU CAZELLATO|PODE|3
17|DE|22110|FELIPE SERTANEJO|PL|3
17|DE|50700|SOFIA FAVERO|PSOL|3
17|DE|10999|MOLINA|REPUBLICANOS|2
17|DE|13013|ISABELLY CARVALHO|PT|2
17|DE|13133|EDUARDO SUPLICY|PT|2
17|DE|15456|SANDRA SANTANA|MDB|2
17|DE|22444|TENENTE COIMBRA|PL|2
17|DE|44555|DOUGLAS GARCIA|UNIÃO|2
17|DE|50100|MARIANA CONTI|PSOL|2
17|DE|50789|CARLOS GIANNAZI|PSOL|2
17|DE|55955|GUSTAVO REIS|PSD|2
17|DE|18|legenda|REDE|2
17|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
17|DE|10987|ROBSON CRISTIANO|REPUBLICANOS|1
17|DE|11777|DELEGADO OLIM|PP|1
17|DE|13333|CHELL OLIVEIRA|PT|1
17|DE|13700|DONATO|PT|1
17|DE|14014|RAFA MINATO|MISSÃO|1
17|DE|15007|WALLACE BRUNO|MDB|1
17|DE|15050|JULINHO CASARES|MDB|1
17|DE|15300|ITAMAR BORGES|MDB|1
17|DE|15363|REINALDO ALGUZ|MDB|1
17|DE|20010|AMANDA GANEM|PODE|1
17|DE|20777|KAKA DO AUTISMO|PODE|1
17|DE|22022|CAPITÃO MOSART|PL|1
17|DE|22051|FABIANA BOLSONARO|PL|1
17|DE|22100|BRUNO ZAMBELLI|PL|1
17|DE|22138|CONTE LOPES|PL|1
17|DE|22190|CORONEL PAGANOTTO|PL|1
17|DE|22300|LISBOA|PL|1
17|DE|22380|RENAN PAES|PL|1
17|DE|22422|PAULO MANSUR|PL|1
17|DE|22555|JÉ - JEFERSON MODESTO|PL|1
17|DE|22700|MARCELO AGUIAR|PL|1
17|DE|22822|PUGINA|PL|1
17|DE|22922|VALERIA BOLSONARO|PL|1
17|DE|30066|MARCELO FARO|NOVO|1
17|DE|33544|ANDREIA FREDERICO|MOBILIZA|1
17|DE|40040|VANESSA ZIOTTI|PSB|1
17|DE|40800|PAULO CAMOLESI|PSB|1
17|DE|44077|RAFAEL SARAIVA|UNIÃO|1
17|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
17|DE|50180|CAROLINA SIMON|PSOL|1
17|DE|50500|DÉBORA CAMILO|PSOL|1
17|DE|55015|EVERTON FERREIRA|PSD|1
17|DE|55025|RÔMULO RIPPA|PSD|1
17|DE|55555|ROGERIO NOGUEIRA|PSD|1
17|DE|65035|LECI BRANDÃO|PCDOB|1
17|DE|12|legenda|PDT|1
17|DE|40|legenda|PSB|1
18|DF|2277|MIGUEL LOMBARDI|PL|72
18|DF|2211|LUCAS PAVANATO|PL|19
18|DF|1088|BETINHO NEVES|REPUBLICANOS|8
18|DF||branco||8
18|DF|1319|PEDRO TOURINHO|PT|6
18|DF|1550|JOÃO CURY|MDB|5
18|DF|1022|MARIA ROSAS|REPUBLICANOS|4
18|DF|1110|SARGENTO NANTES|PP|4
18|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
18|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|4
18|DF|5070|ERIKA HILTON|PSOL|4
18|DF|2222|RENATO BOLSONARO|PL|3
18|DF|5000|SÂMIA BOMFIM|PSOL|3
18|DF|5525|BARJAS NEGRI|PSD|3
18|DF|5555|ELEUSES PAIVA|PSD|3
18|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
18|DF|1111|MAURICIO NEVES|PP|2
18|DF|1133|VICTOR RUIZ|PP|2
18|DF|1312|ALEX MINDUIN|PT|2
18|DF|1398|PAULO TEIXEIRA|PT|2
18|DF|1399|THIAGO DOS REIS|PT|2
18|DF|2000|DELEGADO PALUMBO|PODE|2
18|DF|2010|BRUNO GANEM|PODE|2
18|DF|2011|DELEGADO BRUNO LIMA|PODE|2
18|DF|2274|JEFFERSON CAMPOS|PL|2
18|DF|3007|MARINA HELENA|NOVO|2
18|DF|4343|NANCY THAME|PV|2
18|DF|4404|SILVIO NAVARRO JORNALISTA|UNIÃO|2
18|DF|4411|FAUSTO PINATO|UNIÃO|2
18|DF|13|legenda|PT|2
18|DF|22|legenda|PL|2
18|DF|1302|LUNA ZARATTINI|PT|1
18|DF|1333|JULIANA CARDOSO|PT|1
18|DF|1353|NILTO TATTO|PT|1
18|DF|1358|ALENCAR SANTANA|PT|1
18|DF|1380|JILMAR TATTO|PT|1
18|DF|1526|RICHARD SELVAGEM|MDB|1
18|DF|1540|DENIS ANDIA|MDB|1
18|DF|1580|FABIO TERUEL|MDB|1
18|DF|2022|GILBERTO NASCIMENTO|PODE|1
18|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
18|DF|2044|MARANGONI|PODE|1
18|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
18|DF|2270|PASTOR MARCO FELICIANO|PL|1
18|DF|4000|JONAS DONIZETTE|PSB|1
18|DF|4040|TABATA AMARAL|PSB|1
18|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
18|DF|4407|NINA PASSADORE|UNIÃO|1
18|DF|4410|SIRLANGE MANGA|UNIÃO|1
18|DF|4424|CAMILA CARDOSO|UNIÃO|1
18|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
18|DF|5515|SAULO PEDROSO|PSD|1
18|DF|5560|RACHEL SHEHERAZADE|PSD|1
18|DF|5590|SILVIA ABRAVANEL|PSD|1
18|DF|7077|GERALDO LUÍS|AVANTE|1
18|DE|22011|EDUARDA CAMPOPIANO|PL|17
18|DE|22001|FRANCO SARDELLI|PL|16
18|DE|10888|DRA. MAYRA|REPUBLICANOS|14
18|DE|44000|RAFA ZIMBALDI|UNIÃO|13
18|DE|22777|ALEX MADUREIRA|PL|11
18|DE||branco||10
18|DE|13123|PROFESSORA BEBEL|PT|9
18|DE|44007|FELIPE FRANCO|UNIÃO|6
18|DE|13121|ANA PERUGINI|PT|5
18|DE|22577|ELIAS DE MADUREIRA|PL|5
18|DE|10123|GILMACI SANTOS|REPUBLICANOS|4
18|DE|11111|DANILO JOAN|PP|4
18|DE|15300|ITAMAR BORGES|MDB|4
18|DE|13|legenda|PT|4
18|DE|22|legenda|PL|4
18|DE|11911|SARGENTO CASTRO|PP|3
18|DE|15456|SANDRA SANTANA|MDB|3
18|DE|22444|TENENTE COIMBRA|PL|3
18|DE|55015|EVERTON FERREIRA|PSD|3
18|DE|55955|GUSTAVO REIS|PSD|3
18|DE|11|legenda|PP|3
18|DE|10999|MOLINA|REPUBLICANOS|2
18|DE|13013|ISABELLY CARVALHO|PT|2
18|DE|13133|EDUARDO SUPLICY|PT|2
18|DE|13290|LEANDRO SOARES|PT|2
18|DE|15580|DR MARCELO ROSSI|MDB|2
18|DE|20077|DU CAZELLATO|PODE|2
18|DE|20101|CLARICE GANEM|PODE|2
18|DE|20650|IVAN SILVA|PODE|2
18|DE|22300|LISBOA|PL|2
18|DE|30007|CARLO CAUTI|NOVO|2
18|DE|50700|SOFIA FAVERO|PSOL|2
18|DE|50789|CARLOS GIANNAZI|PSOL|2
18|DE|55025|RÔMULO RIPPA|PSD|2
18|DE|55600|RITA TONIELO|PSD|2
18|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
18|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
18|DE|13310|MARCOLINO|PT|1
18|DE|15050|JULINHO CASARES|MDB|1
18|DE|15363|REINALDO ALGUZ|MDB|1
18|DE|20259|DR. PAULO SERRA|PODE|1
18|DE|22007|DANILO BALAS|PL|1
18|DE|22025|CORONEL AMÉRICO|PL|1
18|DE|22051|FABIANA BOLSONARO|PL|1
18|DE|22110|FELIPE SERTANEJO|PL|1
18|DE|22111|THOMAZ HENRIQUE|PL|1
18|DE|22138|CONTE LOPES|PL|1
18|DE|22190|CORONEL PAGANOTTO|PL|1
18|DE|22221|VAL DEMARCHI|PL|1
18|DE|22411|RODRIGO MORAES|PL|1
18|DE|22522|LETICIA AGUIAR|PL|1
18|DE|22747|LUCAS FLORES|PL|1
18|DE|22922|VALERIA BOLSONARO|PL|1
18|DE|30190|VETERANO GIMENES|NOVO|1
18|DE|30300|TON PROÊNCIO|NOVO|1
18|DE|40120|JULIANA K MACHADO|PSB|1
18|DE|40777|MARIANA CALSA|PSB|1
18|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
18|DE|44222|MALCON MAZZUCATTO|UNIÃO|1
18|DE|44555|DOUGLAS GARCIA|UNIÃO|1
18|DE|50110|EDIANE MARIA|PSOL|1
18|DE|50500|DÉBORA CAMILO|PSOL|1
18|DE|50507|FÁBIO PEREIRA DOS SANTOS|PSOL|1
18|DE|50900|MONICA DAS PRETAS|PSOL|1
18|DE|55150|ZE DE LIMA|PSD|1
18|DE|55192|DR AGNALDO PISCOPO|PSD|1
18|DE|55555|ROGERIO NOGUEIRA|PSD|1
18|DE|18|legenda|REDE|1
18|DE|20|legenda|PODE|1
19|DF|2277|MIGUEL LOMBARDI|PL|74
19|DF|2211|LUCAS PAVANATO|PL|17
19|DF||branco||9
19|DF|1088|BETINHO NEVES|REPUBLICANOS|7
19|DF||nulo||7
19|DF|1550|JOÃO CURY|MDB|6
19|DF|1110|SARGENTO NANTES|PP|5
19|DF|1319|PEDRO TOURINHO|PT|5
19|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|5
19|DF|2011|DELEGADO BRUNO LIMA|PODE|4
19|DF|1022|MARIA ROSAS|REPUBLICANOS|3
19|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
19|DF|2274|JEFFERSON CAMPOS|PL|3
19|DF|3007|MARINA HELENA|NOVO|3
19|DF|5070|ERIKA HILTON|PSOL|3
19|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|3
19|DF|5515|SAULO PEDROSO|PSD|3
19|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
19|DF|1150|JANAINA PASCHOAL|PP|2
19|DF|1399|THIAGO DOS REIS|PT|2
19|DF|1414|KIM KATAGUIRI|MISSÃO|2
19|DF|2007|FELIPE BECARI|PODE|2
19|DF|2202|PADRE KELMON|PL|2
19|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|2
19|DF|2270|PASTOR MARCO FELICIANO|PL|2
19|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
19|DF|22|legenda|PL|2
19|DF|1001|TOME ABDUCH|REPUBLICANOS|1
19|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
19|DF|1213|BISPA DAMARES|PDT|1
19|DF|1301|KIKO CELEGUIM|PT|1
19|DF|1302|LUNA ZARATTINI|PT|1
19|DF|1313|RUI FALCÃO|PT|1
19|DF|1353|NILTO TATTO|PT|1
19|DF|1380|JILMAR TATTO|PT|1
19|DF|1456|CAIO MENDONÇA|MISSÃO|1
19|DF|1536|ENRICO MISASI|MDB|1
19|DF|2020|RENATA ABREU|PODE|1
19|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
19|DF|2200|CAPITÃO AUGUSTO|PL|1
19|DF|2204|DIOGO FORJAZ|PL|1
19|DF|2206|BABI MENDES|PL|1
19|DF|2235|DR. CARLOS GOMES|PL|1
19|DF|3012|DOUTOR GEARHEAD|NOVO|1
19|DF|3022|PEDRO PÔNCIO - EX MST|NOVO|1
19|DF|4000|JONAS DONIZETTE|PSB|1
19|DF|4004|ANDREA WERNER|PSB|1
19|DF|4401|ADRILLES JORGE|UNIÃO|1
19|DF|4411|FAUSTO PINATO|UNIÃO|1
19|DF|4415|DR. PACHECO|UNIÃO|1
19|DF|5000|SÂMIA BOMFIM|PSOL|1
19|DF|5005|GUILHERME CORTEZ|PSOL|1
19|DF|5075|MARCIO LUNA|PSOL|1
19|DF|5077|LUCIANA GATTI|PSOL|1
19|DF|5511|JULIE MILK|PSD|1
19|DF|11|legenda|PP|1
19|DF|13|legenda|PT|1
19|DF|77|legenda|SOLIDARIEDADE|1
19|DE|22001|FRANCO SARDELLI|PL|23
19|DE|44000|RAFA ZIMBALDI|UNIÃO|23
19|DE|22777|ALEX MADUREIRA|PL|12
19|DE|13123|PROFESSORA BEBEL|PT|11
19|DE|22011|EDUARDA CAMPOPIANO|PL|11
19|DE||branco||9
19|DE||nulo||9
19|DE|10888|DRA. MAYRA|REPUBLICANOS|8
19|DE|22747|LUCAS FLORES|PL|5
19|DE|22190|CORONEL PAGANOTTO|PL|4
19|DE|22|legenda|PL|4
19|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
19|DE|11911|SARGENTO CASTRO|PP|3
19|DE|13180|DUDA HIDALGO|PT|3
19|DE|15456|SANDRA SANTANA|MDB|3
19|DE|22111|THOMAZ HENRIQUE|PL|3
19|DE|22300|LISBOA|PL|3
19|DE|22444|TENENTE COIMBRA|PL|3
19|DE|22577|ELIAS DE MADUREIRA|PL|3
19|DE|30007|CARLO CAUTI|NOVO|3
19|DE|44007|FELIPE FRANCO|UNIÃO|3
19|DE|11111|DANILO JOAN|PP|2
19|DE|13121|ANA PERUGINI|PT|2
19|DE|15050|JULINHO CASARES|MDB|2
19|DE|15300|ITAMAR BORGES|MDB|2
19|DE|15363|REINALDO ALGUZ|MDB|2
19|DE|15580|DR MARCELO ROSSI|MDB|2
19|DE|20200|ROGERIO LINS|PODE|2
19|DE|22000|RODRIGO ASHIUCHI|PL|2
19|DE|22411|RODRIGO MORAES|PL|2
19|DE|25678|ALAN LEAL|PRD|2
19|DE|50789|CARLOS GIANNAZI|PSOL|2
19|DE|55025|RÔMULO RIPPA|PSD|2
19|DE|10|legenda|REPUBLICANOS|2
19|DE|11|legenda|PP|2
19|DE|10122|FELIPE CARMONA|REPUBLICANOS|1
19|DE|10999|MOLINA|REPUBLICANOS|1
19|DE|13013|ISABELLY CARVALHO|PT|1
19|DE|13114|ENIO TATTO|PT|1
19|DE|13800|JORGE DO CARMO|PT|1
19|DE|14714|ADVOGADA PALOMA NADAL|MISSÃO|1
19|DE|20001|DELEGADO CRISTIANO|PODE|1
19|DE|20077|DU CAZELLATO|PODE|1
19|DE|20259|DR. PAULO SERRA|PODE|1
19|DE|20520|FABIO FARIA DE SÁ|PODE|1
19|DE|20650|IVAN SILVA|PODE|1
19|DE|22022|CAPITÃO MOSART|PL|1
19|DE|22110|FELIPE SERTANEJO|PL|1
19|DE|22222|MARCOS DAMASIO|PL|1
19|DE|22343|THIAGO AURICCHIO|PL|1
19|DE|22380|RENAN PAES|PL|1
19|DE|22422|PAULO MANSUR|PL|1
19|DE|22500|LUCAS BOVE|PL|1
19|DE|22555|JÉ - JEFERSON MODESTO|PL|1
19|DE|22700|MARCELO AGUIAR|PL|1
19|DE|30123|HENRIQUE KRIGNER|NOVO|1
19|DE|30300|TON PROÊNCIO|NOVO|1
19|DE|40040|VANESSA ZIOTTI|PSB|1
19|DE|40777|MARIANA CALSA|PSB|1
19|DE|44077|RAFAEL SARAIVA|UNIÃO|1
19|DE|44400|DULCE RITA|UNIÃO|1
19|DE|44555|DOUGLAS GARCIA|UNIÃO|1
19|DE|50100|MARIANA CONTI|PSOL|1
19|DE|50300|KEIT LIMA|PSOL|1
19|DE|55015|EVERTON FERREIRA|PSD|1
19|DE|55600|RITA TONIELO|PSD|1
19|DE|13|legenda|PT|1
19|DE|18|legenda|REDE|1
19|DE|44|legenda|UNIÃO|1
20|DF|2277|MIGUEL LOMBARDI|PL|74
20|DF|2211|LUCAS PAVANATO|PL|17
20|DF|5070|ERIKA HILTON|PSOL|12
20|DF||branco||11
20|DF|1319|PEDRO TOURINHO|PT|10
20|DF|1088|BETINHO NEVES|REPUBLICANOS|7
20|DF|1022|MARIA ROSAS|REPUBLICANOS|6
20|DF|2020|RENATA ABREU|PODE|5
20|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|5
20|DF|2274|JEFFERSON CAMPOS|PL|4
20|DF|1111|MAURICIO NEVES|PP|3
20|DF|1380|JILMAR TATTO|PT|3
20|DF|2000|DELEGADO PALUMBO|PODE|3
20|DF|2044|MARANGONI|PODE|3
20|DF|5515|SAULO PEDROSO|PSD|3
20|DF|22|legenda|PL|3
20|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
20|DF|1110|SARGENTO NANTES|PP|2
20|DF|1414|KIM KATAGUIRI|MISSÃO|2
20|DF|2007|FELIPE BECARI|PODE|2
20|DF|2209|ROGÉRIO DE MADUREIRA|PL|2
20|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|2
20|DF|4000|JONAS DONIZETTE|PSB|2
20|DF|4343|NANCY THAME|PV|2
20|DF|4415|DR. PACHECO|UNIÃO|2
20|DF|5000|SÂMIA BOMFIM|PSOL|2
20|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
20|DF|5553|ELIEL MIRANDA|PSD|2
20|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
20|DF||nulo||2
20|DF|1010|MARCOS PEREIRA|REPUBLICANOS|1
20|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
20|DF|1100|CORONEL TELHADA|PP|1
20|DF|1122|DAVI SACER|PP|1
20|DF|1219|DANIEL MUNDURUKU|PDT|1
20|DF|1316|EDINHO SILVA|PT|1
20|DF|1358|ALENCAR SANTANA|PT|1
20|DF|1363|RAI DE ALMEIDA|PT|1
20|DF|1536|ENRICO MISASI|MDB|1
20|DF|1550|JOÃO CURY|MDB|1
20|DF|2004|CABO DEYCON SILVA|PODE|1
20|DF|2011|DELEGADO BRUNO LIMA|PODE|1
20|DF|2201|FAROFA|PL|1
20|DF|2202|PADRE KELMON|PL|1
20|DF|2205|ZOE MARTÍNEZ|PL|1
20|DF|2206|BABI MENDES|PL|1
20|DF|2217|PRETO DE DIREITA|PL|1
20|DF|2220|GIL DINIZ|PL|1
20|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
20|DF|2270|PASTOR MARCO FELICIANO|PL|1
20|DF|3007|MARINA HELENA|NOVO|1
20|DF|3010|FABIO PAGNOZZI|NOVO|1
20|DF|4007|SHEYLLI|PSB|1
20|DF|4011|GILMAR ALMEIDA|PSB|1
20|DF|4040|TABATA AMARAL|PSB|1
20|DF|4407|NINA PASSADORE|UNIÃO|1
20|DF|13|legenda|PT|1
20|DF|55|legenda|PSD|1
20|DE|44000|RAFA ZIMBALDI|UNIÃO|25
20|DE|22001|FRANCO SARDELLI|PL|22
20|DE|22777|ALEX MADUREIRA|PL|16
20|DE|13123|PROFESSORA BEBEL|PT|13
20|DE|22011|EDUARDA CAMPOPIANO|PL|12
20|DE||branco||11
20|DE|13121|ANA PERUGINI|PT|8
20|DE|10123|GILMACI SANTOS|REPUBLICANOS|5
20|DE|10888|DRA. MAYRA|REPUBLICANOS|5
20|DE|20077|DU CAZELLATO|PODE|5
20|DE|50700|SOFIA FAVERO|PSOL|5
20|DE|22|legenda|PL|5
20|DE|15456|SANDRA SANTANA|MDB|4
20|DE|22444|TENENTE COIMBRA|PL|4
20|DE|55015|EVERTON FERREIRA|PSD|4
20|DE|10999|MOLINA|REPUBLICANOS|3
20|DE|11111|DANILO JOAN|PP|3
20|DE|13013|ISABELLY CARVALHO|PT|3
20|DE|15300|ITAMAR BORGES|MDB|3
20|DE|22300|LISBOA|PL|3
20|DE|22747|LUCAS FLORES|PL|3
20|DE|44007|FELIPE FRANCO|UNIÃO|3
20|DE||nulo||3
20|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|2
20|DE|11911|SARGENTO CASTRO|PP|2
20|DE|20200|ROGERIO LINS|PODE|2
20|DE|22110|FELIPE SERTANEJO|PL|2
20|DE|22190|CORONEL PAGANOTTO|PL|2
20|DE|22380|RENAN PAES|PL|2
20|DE|22577|ELIAS DE MADUREIRA|PL|2
20|DE|45777|DRA. DAMARIS MOURA|PSDB|2
20|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|2
20|DE|55025|RÔMULO RIPPA|PSD|2
20|DE|18|legenda|REDE|2
20|DE|20|legenda|PODE|2
20|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
20|DE|10680|JULINHO FUZARI|REPUBLICANOS|1
20|DE|13101|WILLIAN SOUZA|PT|1
20|DE|13133|EDUARDO SUPLICY|PT|1
20|DE|13180|DUDA HIDALGO|PT|1
20|DE|13290|LEANDRO SOARES|PT|1
20|DE|13310|MARCOLINO|PT|1
20|DE|14014|RAFA MINATO|MISSÃO|1
20|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
20|DE|15363|REINALDO ALGUZ|MDB|1
20|DE|20000|LEANDRO BASSON|PODE|1
20|DE|20259|DR. PAULO SERRA|PODE|1
20|DE|20650|IVAN SILVA|PODE|1
20|DE|20777|KAKA DO AUTISMO|PODE|1
20|DE|22051|FABIANA BOLSONARO|PL|1
20|DE|22111|THOMAZ HENRIQUE|PL|1
20|DE|22138|CONTE LOPES|PL|1
20|DE|22200|DELEGADO HUGO|PL|1
20|DE|22220|SONAIRA FERNANDES|PL|1
20|DE|22222|MARCOS DAMASIO|PL|1
20|DE|22411|RODRIGO MORAES|PL|1
20|DE|22700|MARCELO AGUIAR|PL|1
20|DE|22822|PUGINA|PL|1
20|DE|43043|ESTHER MORAES|PV|1
20|DE|44004|DELEGADA MARIA CORSATO|UNIÃO|1
20|DE|50110|EDIANE MARIA|PSOL|1
20|DE|50789|CARLOS GIANNAZI|PSOL|1
20|DE|50900|MONICA DAS PRETAS|PSOL|1
20|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
20|DE|55955|GUSTAVO REIS|PSD|1
20|DE|65035|LECI BRANDÃO|PCDOB|1
20|DE|13|legenda|PT|1
20|DE|40|legenda|PSB|1
21|DF|2277|MIGUEL LOMBARDI|PL|73
21|DF|2211|LUCAS PAVANATO|PL|12
21|DF|1088|BETINHO NEVES|REPUBLICANOS|8
21|DF|1319|PEDRO TOURINHO|PT|8
21|DF|5070|ERIKA HILTON|PSOL|8
21|DF||branco||7
21|DF||nulo||7
21|DF|1110|SARGENTO NANTES|PP|5
21|DF|1550|JOÃO CURY|MDB|5
21|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
21|DF|2020|RENATA ABREU|PODE|3
21|DF|2222|RENATO BOLSONARO|PL|3
21|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|3
21|DF|4411|FAUSTO PINATO|UNIÃO|3
21|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|3
21|DF|5515|SAULO PEDROSO|PSD|3
21|DF|22|legenda|PL|3
21|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
21|DF|1100|CORONEL TELHADA|PP|2
21|DF|1111|MAURICIO NEVES|PP|2
21|DF|1414|KIM KATAGUIRI|MISSÃO|2
21|DF|2011|DELEGADO BRUNO LIMA|PODE|2
21|DF|2244|MOTTA|PL|2
21|DF|2274|JEFFERSON CAMPOS|PL|2
21|DF|4000|JONAS DONIZETTE|PSB|2
21|DF|5000|SÂMIA BOMFIM|PSOL|2
21|DF|5555|ELEUSES PAIVA|PSD|2
21|DF|1001|TOME ABDUCH|REPUBLICANOS|1
21|DF|1022|MARIA ROSAS|REPUBLICANOS|1
21|DF|1112|ALESSANDRA GONZAGA|PP|1
21|DF|1122|DAVI SACER|PP|1
21|DF|1199|VITORIA SOUZA|PP|1
21|DF|1290|TAMIR FELIPE|PDT|1
21|DF|1310|MANU BARROS|PT|1
21|DF|1311|DR. CASEIRO|PT|1
21|DF|1315|KERLLYN OLIVEIRA|PT|1
21|DF|1322|ARLINDO CHINAGLIA|PT|1
21|DF|1323|MARCIA LIA|PT|1
21|DF|1358|ALENCAR SANTANA|PT|1
21|DF|1363|RAI DE ALMEIDA|PT|1
21|DF|1380|JILMAR TATTO|PT|1
21|DF|1398|PAULO TEIXEIRA|PT|1
21|DF|1477|GUTO ZACARIAS|MISSÃO|1
21|DF|2000|DELEGADO PALUMBO|PODE|1
21|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
21|DF|2044|MARANGONI|PODE|1
21|DF|2204|DIOGO FORJAZ|PL|1
21|DF|2220|GIL DINIZ|PL|1
21|DF|2233|PAULO FREIRE|PL|1
21|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
21|DF|2270|PASTOR MARCO FELICIANO|PL|1
21|DF|2299|MARCIO ALVINO|PL|1
21|DF|3007|MARINA HELENA|NOVO|1
21|DF|3012|DOUTOR GEARHEAD|NOVO|1
21|DF|4040|TABATA AMARAL|PSB|1
21|DF|4090|LUCIANO DA LUZ|PSB|1
21|DF|4343|NANCY THAME|PV|1
21|DF|5078|ÍNDIO VIGILANTE|PSOL|1
21|DF|5088|SÔNIA GUAJAJARA|PSOL|1
21|DF|5525|BARJAS NEGRI|PSD|1
21|DF|5590|SILVIA ABRAVANEL|PSD|1
21|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
21|DF|7070|PADRE SILVIO ANDREI|AVANTE|1
21|DF|11|legenda|PP|1
21|DF|13|legenda|PT|1
21|DE|22001|FRANCO SARDELLI|PL|24
21|DE|44000|RAFA ZIMBALDI|UNIÃO|23
21|DE|22777|ALEX MADUREIRA|PL|16
21|DE|13123|PROFESSORA BEBEL|PT|9
21|DE||branco||8
21|DE|13121|ANA PERUGINI|PT|7
21|DE|22011|EDUARDA CAMPOPIANO|PL|7
21|DE|10888|DRA. MAYRA|REPUBLICANOS|6
21|DE|11111|DANILO JOAN|PP|6
21|DE||nulo||6
21|DE|11911|SARGENTO CASTRO|PP|5
21|DE|22577|ELIAS DE MADUREIRA|PL|5
21|DE|22|legenda|PL|5
21|DE|13133|EDUARDO SUPLICY|PT|3
21|DE|22022|CAPITÃO MOSART|PL|3
21|DE|22300|LISBOA|PL|3
21|DE|22380|RENAN PAES|PL|3
21|DE|44007|FELIPE FRANCO|UNIÃO|3
21|DE|50789|CARLOS GIANNAZI|PSOL|3
21|DE|55015|EVERTON FERREIRA|PSD|3
21|DE|55025|RÔMULO RIPPA|PSD|3
21|DE|55955|GUSTAVO REIS|PSD|3
21|DE|13116|MARIA PAULA|PT|2
21|DE|15456|SANDRA SANTANA|MDB|2
21|DE|15580|DR MARCELO ROSSI|MDB|2
21|DE|20200|ROGERIO LINS|PODE|2
21|DE|22747|LUCAS FLORES|PL|2
21|DE|25678|ALAN LEAL|PRD|2
21|DE|40777|MARIANA CALSA|PSB|2
21|DE|18|legenda|REDE|2
21|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
21|DE|10999|MOLINA|REPUBLICANOS|1
21|DE|11100|PAULO VENCESLAU|PP|1
21|DE|13013|ISABELLY CARVALHO|PT|1
21|DE|13016|THAINARA FARIA|PT|1
21|DE|13290|LEANDRO SOARES|PT|1
21|DE|13500|PROFESSORA PRISCILA|PT|1
21|DE|13555|SIMÃO PEDRO|PT|1
21|DE|13800|JORGE DO CARMO|PT|1
21|DE|13900|PROFESSORA JULIANA|PT|1
21|DE|14014|RAFA MINATO|MISSÃO|1
21|DE|14777|RAFAEL MACRIS|MISSÃO|1
21|DE|15300|ITAMAR BORGES|MDB|1
21|DE|15363|REINALDO ALGUZ|MDB|1
21|DE|20000|LEANDRO BASSON|PODE|1
21|DE|20001|DELEGADO CRISTIANO|PODE|1
21|DE|20077|DU CAZELLATO|PODE|1
21|DE|20259|DR. PAULO SERRA|PODE|1
21|DE|20650|IVAN SILVA|PODE|1
21|DE|22025|CORONEL AMÉRICO|PL|1
21|DE|22051|FABIANA BOLSONARO|PL|1
21|DE|22110|FELIPE SERTANEJO|PL|1
21|DE|22111|THOMAZ HENRIQUE|PL|1
21|DE|22138|CONTE LOPES|PL|1
21|DE|22200|DELEGADO HUGO|PL|1
21|DE|22220|SONAIRA FERNANDES|PL|1
21|DE|22222|MARCOS DAMASIO|PL|1
21|DE|22411|RODRIGO MORAES|PL|1
21|DE|22444|TENENTE COIMBRA|PL|1
21|DE|22700|MARCELO AGUIAR|PL|1
21|DE|30007|CARLO CAUTI|NOVO|1
21|DE|40013|LUIZINHO DO NHOCUNÉ|PSB|1
21|DE|40015|DR. BONASSA|PSB|1
21|DE|45450|RAUL VICENTINI|PSDB|1
21|DE|50123|FERNANDA SOUTO|PSOL|1
21|DE|50507|FÁBIO PEREIRA DOS SANTOS|PSOL|1
21|DE|50555|LUIZA ERUNDINA|PSOL|1
21|DE|50700|SOFIA FAVERO|PSOL|1
21|DE|50888|CHIRLEY PANKARÁ|PSOL|1
21|DE|55400|MARTA COSTA|PSD|1
21|DE|55550|DELEGADA RAQUEL|PSD|1
21|DE|70001|JULIO NETO|AVANTE|1
21|DE|11|legenda|PP|1
21|DE|14|legenda|MISSÃO|1
21|DE|20|legenda|PODE|1
21|DE|44|legenda|UNIÃO|1
22|DF|2277|MIGUEL LOMBARDI|PL|84
22|DF|2211|LUCAS PAVANATO|PL|12
22|DF|1319|PEDRO TOURINHO|PT|8
22|DF|1088|BETINHO NEVES|REPUBLICANOS|7
22|DF|1550|JOÃO CURY|MDB|7
22|DF|2274|JEFFERSON CAMPOS|PL|7
22|DF|1110|SARGENTO NANTES|PP|6
22|DF||nulo||6
22|DF|5070|ERIKA HILTON|PSOL|5
22|DF|1398|PAULO TEIXEIRA|PT|4
22|DF|2011|DELEGADO BRUNO LIMA|PODE|4
22|DF|2044|MARANGONI|PODE|4
22|DF|4040|TABATA AMARAL|PSB|3
22|DF|5005|GUILHERME CORTEZ|PSOL|3
22|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|3
22|DF||branco||3
22|DF|1111|MAURICIO NEVES|PP|2
22|DF|1358|ALENCAR SANTANA|PT|2
22|DF|1380|JILMAR TATTO|PT|2
22|DF|2020|RENATA ABREU|PODE|2
22|DF|2222|RENATO BOLSONARO|PL|2
22|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
22|DF|2233|PAULO FREIRE|PL|2
22|DF|4401|ADRILLES JORGE|UNIÃO|2
22|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
22|DF|1010|MARCOS PEREIRA|REPUBLICANOS|1
22|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
22|DF|1012|VIVI DA RÁDIO|REPUBLICANOS|1
22|DF|1070|SIKERA JR|REPUBLICANOS|1
22|DF|1100|CORONEL TELHADA|PP|1
22|DF|1117|ESNAR RIBEIRO|PP|1
22|DF|1199|VITORIA SOUZA|PP|1
22|DF|1312|ALEX MINDUIN|PT|1
22|DF|1318|RAQUEL AUXILIADORA|PT|1
22|DF|1370|CARLOS ZARATTINI|PT|1
22|DF|1414|KIM KATAGUIRI|MISSÃO|1
22|DF|1515|BALEIA ROSSI|MDB|1
22|DF|1536|ENRICO MISASI|MDB|1
22|DF|1566|PROFESSOR MARCO ANTONIO VILLA|MDB|1
22|DF|1580|FABIO TERUEL|MDB|1
22|DF|2000|DELEGADO PALUMBO|PODE|1
22|DF|2010|BRUNO GANEM|PODE|1
22|DF|2030|DAVID RR SOARES|PODE|1
22|DF|2202|PADRE KELMON|PL|1
22|DF|2206|BABI MENDES|PL|1
22|DF|2220|GIL DINIZ|PL|1
22|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
22|DF|2282|FELIPE LINTZ|PL|1
22|DF|2299|MARCIO ALVINO|PL|1
22|DF|2377|JANAÍNA CASTRO|CIDADANIA|1
22|DF|3010|FABIO PAGNOZZI|NOVO|1
22|DF|3012|DOUTOR GEARHEAD|NOVO|1
22|DF|3022|PEDRO PÔNCIO - EX MST|NOVO|1
22|DF|4000|JONAS DONIZETTE|PSB|1
22|DF|4343|NANCY THAME|PV|1
22|DF|4411|FAUSTO PINATO|UNIÃO|1
22|DF|4415|DR. PACHECO|UNIÃO|1
22|DF|4488|BAIANINHO DE MAUÁ|UNIÃO|1
22|DF|5000|SÂMIA BOMFIM|PSOL|1
22|DF|5500|IGOR SOARES|PSD|1
22|DF|5515|SAULO PEDROSO|PSD|1
22|DF|5553|ELIEL MIRANDA|PSD|1
22|DF|10|legenda|REPUBLICANOS|1
22|DF|18|legenda|REDE|1
22|DF|35|legenda|DEMOCRATA|1
22|DF|55|legenda|PSD|1
22|DE|22001|FRANCO SARDELLI|PL|28
22|DE|44000|RAFA ZIMBALDI|UNIÃO|19
22|DE|10888|DRA. MAYRA|REPUBLICANOS|14
22|DE|22011|EDUARDA CAMPOPIANO|PL|10
22|DE|44007|FELIPE FRANCO|UNIÃO|8
22|DE||branco||8
22|DE|22|legenda|PL|8
22|DE|22747|LUCAS FLORES|PL|7
22|DE|22777|ALEX MADUREIRA|PL|7
22|DE|13121|ANA PERUGINI|PT|6
22|DE|13123|PROFESSORA BEBEL|PT|6
22|DE|15456|SANDRA SANTANA|MDB|5
22|DE|20077|DU CAZELLATO|PODE|5
22|DE||nulo||5
22|DE|10999|MOLINA|REPUBLICANOS|4
22|DE|11911|SARGENTO CASTRO|PP|4
22|DE|13180|DUDA HIDALGO|PT|4
22|DE|13555|SIMÃO PEDRO|PT|4
22|DE|15300|ITAMAR BORGES|MDB|4
22|DE|22577|ELIAS DE MADUREIRA|PL|4
22|DE|40777|MARIANA CALSA|PSB|4
22|DE|11111|DANILO JOAN|PP|3
22|DE|13133|EDUARDO SUPLICY|PT|3
22|DE|25678|ALAN LEAL|PRD|3
22|DE|50789|CARLOS GIANNAZI|PSOL|3
22|DE|13|legenda|PT|3
22|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|2
22|DE|15580|DR MARCELO ROSSI|MDB|2
22|DE|22051|FABIANA BOLSONARO|PL|2
22|DE|22110|FELIPE SERTANEJO|PL|2
22|DE|22138|CONTE LOPES|PL|2
22|DE|22300|LISBOA|PL|2
22|DE|22444|TENENTE COIMBRA|PL|2
22|DE|55015|EVERTON FERREIRA|PSD|2
22|DE|55025|RÔMULO RIPPA|PSD|2
22|DE|18|legenda|REDE|2
22|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
22|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
22|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
22|DE|13016|THAINARA FARIA|PT|1
22|DE|13290|LEANDRO SOARES|PT|1
22|DE|14000|RENATO BATTISTA|MISSÃO|1
22|DE|14014|RAFA MINATO|MISSÃO|1
22|DE|15363|REINALDO ALGUZ|MDB|1
22|DE|20000|LEANDRO BASSON|PODE|1
22|DE|20007|DR. EDSON DA PAIOL|PODE|1
22|DE|20101|CLARICE GANEM|PODE|1
22|DE|20209|RENATA CONEGLIAN|PODE|1
22|DE|22222|MARCOS DAMASIO|PL|1
22|DE|22225|SALOMÃO AUGUSTO|PL|1
22|DE|22422|PAULO MANSUR|PL|1
22|DE|22999|ROGÉRIO FRANCO|PL|1
22|DE|44004|DELEGADA MARIA CORSATO|UNIÃO|1
22|DE|44111|DANIEL SOARES|UNIÃO|1
22|DE|44555|DOUGLAS GARCIA|UNIÃO|1
22|DE|50555|LUIZA ERUNDINA|PSOL|1
22|DE|55955|GUSTAVO REIS|PSD|1
22|DE|77037|MATHEUS MAROLLA|SOLIDARIEDADE|1
22|DE|10|legenda|REPUBLICANOS|1
22|DE|11|legenda|PP|1
22|DE|15|legenda|MDB|1
22|DE|40|legenda|PSB|1
23|DF|2277|MIGUEL LOMBARDI|PL|83
23|DF|2211|LUCAS PAVANATO|PL|15
23|DF|1088|BETINHO NEVES|REPUBLICANOS|12
23|DF||branco||9
23|DF|5070|ERIKA HILTON|PSOL|8
23|DF|1110|SARGENTO NANTES|PP|7
23|DF|1319|PEDRO TOURINHO|PT|7
23|DF|1022|MARIA ROSAS|REPUBLICANOS|5
23|DF|1414|KIM KATAGUIRI|MISSÃO|5
23|DF|1550|JOÃO CURY|MDB|5
23|DF|2209|ROGÉRIO DE MADUREIRA|PL|5
23|DF|2274|JEFFERSON CAMPOS|PL|5
23|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|4
23|DF|5515|SAULO PEDROSO|PSD|4
23|DF||nulo||4
23|DF|1111|MAURICIO NEVES|PP|3
23|DF|4000|JONAS DONIZETTE|PSB|3
23|DF|5000|SÂMIA BOMFIM|PSOL|3
23|DF|5005|GUILHERME CORTEZ|PSOL|3
23|DF|1313|RUI FALCÃO|PT|2
23|DF|2044|MARANGONI|PODE|2
23|DF|2202|PADRE KELMON|PL|2
23|DF|2222|RENATO BOLSONARO|PL|2
23|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|2
23|DF|4040|TABATA AMARAL|PSB|2
23|DF|5525|BARJAS NEGRI|PSD|2
23|DF|22|legenda|PL|2
23|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
23|DF|1001|TOME ABDUCH|REPUBLICANOS|1
23|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
23|DF|1315|KERLLYN OLIVEIRA|PT|1
23|DF|1331|ROSAURA ALMEIDA|PT|1
23|DF|1358|ALENCAR SANTANA|PT|1
23|DF|1380|JILMAR TATTO|PT|1
23|DF|1566|PROFESSOR MARCO ANTONIO VILLA|MDB|1
23|DF|2007|FELIPE BECARI|PODE|1
23|DF|2010|BRUNO GANEM|PODE|1
23|DF|2011|DELEGADO BRUNO LIMA|PODE|1
23|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
23|DF|2034|DOUGLAS VIEGAS|PODE|1
23|DF|2077|RODRIGO GAMBALE|PODE|1
23|DF|2204|DIOGO FORJAZ|PL|1
23|DF|2206|BABI MENDES|PL|1
23|DF|2220|GIL DINIZ|PL|1
23|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
23|DF|2555|ÉRICA GORGA|PRD|1
23|DF|3030|ADRIANA VENTURA|NOVO|1
23|DF|4343|NANCY THAME|PV|1
23|DF|4410|SIRLANGE MANGA|UNIÃO|1
23|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
23|DF|5511|JULIE MILK|PSD|1
23|DF|5553|ELIEL MIRANDA|PSD|1
23|DF|7099|SARÁ ZARÁ|AVANTE|1
23|DF|7777|ALEXANDRE PEREIRA|SOLIDARIEDADE|1
23|DF|14|legenda|MISSÃO|1
23|DE|44000|RAFA ZIMBALDI|UNIÃO|30
23|DE|22001|FRANCO SARDELLI|PL|27
23|DE|22777|ALEX MADUREIRA|PL|16
23|DE|22011|EDUARDA CAMPOPIANO|PL|13
23|DE||branco||11
23|DE|11911|SARGENTO CASTRO|PP|7
23|DE|55015|EVERTON FERREIRA|PSD|7
23|DE|10888|DRA. MAYRA|REPUBLICANOS|6
23|DE|13123|PROFESSORA BEBEL|PT|6
23|DE|10123|GILMACI SANTOS|REPUBLICANOS|5
23|DE|15456|SANDRA SANTANA|MDB|5
23|DE|22577|ELIAS DE MADUREIRA|PL|5
23|DE||nulo||5
23|DE|22|legenda|PL|5
23|DE|15300|ITAMAR BORGES|MDB|4
23|DE|20077|DU CAZELLATO|PODE|4
23|DE|55025|RÔMULO RIPPA|PSD|4
23|DE|10200|HIGOR DIEGO|REPUBLICANOS|3
23|DE|20259|DR. PAULO SERRA|PODE|3
23|DE|22747|LUCAS FLORES|PL|3
23|DE|44007|FELIPE FRANCO|UNIÃO|3
23|DE|50700|SOFIA FAVERO|PSOL|3
23|DE|13|legenda|PT|3
23|DE|13121|ANA PERUGINI|PT|2
23|DE|13133|EDUARDO SUPLICY|PT|2
23|DE|15580|DR MARCELO ROSSI|MDB|2
23|DE|22300|LISBOA|PL|2
23|DE|22380|RENAN PAES|PL|2
23|DE|22444|TENENTE COIMBRA|PL|2
23|DE|50555|LUIZA ERUNDINA|PSOL|2
23|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
23|DE|10321|SEBASTIÃO SANTOS|REPUBLICANOS|1
23|DE|11111|DANILO JOAN|PP|1
23|DE|11456|SONINHA DE SAÚDE|PP|1
23|DE|11999|DR RAFU|PP|1
23|DE|13013|ISABELLY CARVALHO|PT|1
23|DE|13290|LEANDRO SOARES|PT|1
23|DE|13310|MARCOLINO|PT|1
23|DE|13800|JORGE DO CARMO|PT|1
23|DE|13913|NEON CUNHA|PT|1
23|DE|14000|RENATO BATTISTA|MISSÃO|1
23|DE|14014|RAFA MINATO|MISSÃO|1
23|DE|20007|DR. EDSON DA PAIOL|PODE|1
23|DE|20101|CLARICE GANEM|PODE|1
23|DE|20200|ROGERIO LINS|PODE|1
23|DE|20700|RAPHAEL FERRIS|PODE|1
23|DE|22000|RODRIGO ASHIUCHI|PL|1
23|DE|22022|CAPITÃO MOSART|PL|1
23|DE|22038|PAULO KOGOS|PL|1
23|DE|22051|FABIANA BOLSONARO|PL|1
23|DE|22100|BRUNO ZAMBELLI|PL|1
23|DE|22110|FELIPE SERTANEJO|PL|1
23|DE|22221|VAL DEMARCHI|PL|1
23|DE|22343|THIAGO AURICCHIO|PL|1
23|DE|22422|PAULO MANSUR|PL|1
23|DE|22888|DELEGADA GRACIELA|PL|1
23|DE|22999|ROGÉRIO FRANCO|PL|1
23|DE|30007|CARLO CAUTI|NOVO|1
23|DE|40411|GARCIA DO SKATE|PSB|1
23|DE|40777|MARIANA CALSA|PSB|1
23|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
23|DE|50100|MARIANA CONTI|PSOL|1
23|DE|50110|EDIANE MARIA|PSOL|1
23|DE|50507|FÁBIO PEREIRA DOS SANTOS|PSOL|1
23|DE|50789|CARLOS GIANNAZI|PSOL|1
23|DE|10|legenda|REPUBLICANOS|1
23|DE|11|legenda|PP|1
23|DE|12|legenda|PDT|1
23|DE|18|legenda|REDE|1
23|DE|30|legenda|NOVO|1
23|DE|40|legenda|PSB|1
23|DE|44|legenda|UNIÃO|1
24|DF|2277|MIGUEL LOMBARDI|PL|105
24|DF|2211|LUCAS PAVANATO|PL|16
24|DF|1088|BETINHO NEVES|REPUBLICANOS|12
24|DF|2274|JEFFERSON CAMPOS|PL|8
24|DF|5070|ERIKA HILTON|PSOL|7
24|DF|1319|PEDRO TOURINHO|PT|6
24|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|6
24|DF||nulo||6
24|DF||branco||5
24|DF|2044|MARANGONI|PODE|4
24|DF|4415|DR. PACHECO|UNIÃO|4
24|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
24|DF|2011|DELEGADO BRUNO LIMA|PODE|3
24|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
24|DF|4000|JONAS DONIZETTE|PSB|3
24|DF|5000|SÂMIA BOMFIM|PSOL|3
24|DF|5515|SAULO PEDROSO|PSD|3
24|DF|22|legenda|PL|3
24|DF|1022|MARIA ROSAS|REPUBLICANOS|2
24|DF|1358|ALENCAR SANTANA|PT|2
24|DF|1398|PAULO TEIXEIRA|PT|2
24|DF|2200|CAPITÃO AUGUSTO|PL|2
24|DF|3007|MARINA HELENA|NOVO|2
24|DF|4343|NANCY THAME|PV|2
24|DF|1002|MARCO VINHOLI|REPUBLICANOS|1
24|DF|1077|VAL MARCHIORI|REPUBLICANOS|1
24|DF|1110|SARGENTO NANTES|PP|1
24|DF|1111|MAURICIO NEVES|PP|1
24|DF|1177|MAJOR PALUMBO|PP|1
24|DF|1353|NILTO TATTO|PT|1
24|DF|1380|JILMAR TATTO|PT|1
24|DF|1390|VICENTINHO|PT|1
24|DF|1540|DENIS ANDIA|MDB|1
24|DF|1550|JOÃO CURY|MDB|1
24|DF|1580|FABIO TERUEL|MDB|1
24|DF|2202|PADRE KELMON|PL|1
24|DF|2206|BABI MENDES|PL|1
24|DF|2220|GIL DINIZ|PL|1
24|DF|2222|RENATO BOLSONARO|PL|1
24|DF|2233|PAULO FREIRE|PL|1
24|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
24|DF|2270|PASTOR MARCO FELICIANO|PL|1
24|DF|2282|FELIPE LINTZ|PL|1
24|DF|2522|CORONEL TADEU|PRD|1
24|DF|3000|ALEXIS FONTEYNE|NOVO|1
24|DF|3030|ADRIANA VENTURA|NOVO|1
24|DF|3670|FABIANO MARTINS|AGIR|1
24|DF|4040|TABATA AMARAL|PSB|1
24|DF|4404|SILVIO NAVARRO JORNALISTA|UNIÃO|1
24|DF|4411|FAUSTO PINATO|UNIÃO|1
24|DF|4488|BAIANINHO DE MAUÁ|UNIÃO|1
24|DF|5512|CARLOS BEZERRA JR.|PSD|1
24|DF|5525|BARJAS NEGRI|PSD|1
24|DF|5553|ELIEL MIRANDA|PSD|1
24|DF|5559|ÂNGELA MALUF|PSD|1
24|DF|5588|VINICIUS MARCHESE|PSD|1
24|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
24|DF|7722|PAULO CAMPOS|SOLIDARIEDADE|1
24|DF|13|legenda|PT|1
24|DF|50|legenda|PSOL|1
24|DE|44000|RAFA ZIMBALDI|UNIÃO|37
24|DE|22001|FRANCO SARDELLI|PL|27
24|DE|22777|ALEX MADUREIRA|PL|16
24|DE|22011|EDUARDA CAMPOPIANO|PL|15
24|DE|10888|DRA. MAYRA|REPUBLICANOS|13
24|DE|13123|PROFESSORA BEBEL|PT|9
24|DE||nulo||9
24|DE||branco||8
24|DE|22|legenda|PL|8
24|DE|22444|TENENTE COIMBRA|PL|7
24|DE|22747|LUCAS FLORES|PL|6
24|DE|55015|EVERTON FERREIRA|PSD|6
24|DE|15580|DR MARCELO ROSSI|MDB|5
24|DE|20077|DU CAZELLATO|PODE|5
24|DE|11111|DANILO JOAN|PP|4
24|DE|13121|ANA PERUGINI|PT|4
24|DE|22300|LISBOA|PL|4
24|DE|22111|THOMAZ HENRIQUE|PL|3
24|DE|50700|SOFIA FAVERO|PSOL|3
24|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
24|DE|10999|MOLINA|REPUBLICANOS|2
24|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|2
24|DE|13013|ISABELLY CARVALHO|PT|2
24|DE|15456|SANDRA SANTANA|MDB|2
24|DE|22221|VAL DEMARCHI|PL|2
24|DE|22380|RENAN PAES|PL|2
24|DE|22577|ELIAS DE MADUREIRA|PL|2
24|DE|45000|ANDRÉ BANDEIRA|PSDB|2
24|DE|13|legenda|PT|2
24|DE|40|legenda|PSB|2
24|DE|10000|JORGE WILSON XERIFE CONSUMIDOR|REPUBLICANOS|1
24|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
24|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
24|DE|10522|MARCELLO BARBOSA|REPUBLICANOS|1
24|DE|11888|VIVIANE TROMBINI|PP|1
24|DE|11911|SARGENTO CASTRO|PP|1
24|DE|13114|ENIO TATTO|PT|1
24|DE|13133|EDUARDO SUPLICY|PT|1
24|DE|13180|DUDA HIDALGO|PT|1
24|DE|13555|SIMÃO PEDRO|PT|1
24|DE|13700|DONATO|PT|1
24|DE|15050|JULINHO CASARES|MDB|1
24|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
24|DE|15300|ITAMAR BORGES|MDB|1
24|DE|20001|DELEGADO CRISTIANO|PODE|1
24|DE|20100|RICARDO FRANÇA|PODE|1
24|DE|22022|CAPITÃO MOSART|PL|1
24|DE|22038|PAULO KOGOS|PL|1
24|DE|22051|FABIANA BOLSONARO|PL|1
24|DE|22100|BRUNO ZAMBELLI|PL|1
24|DE|22138|CONTE LOPES|PL|1
24|DE|22411|RODRIGO MORAES|PL|1
24|DE|22999|ROGÉRIO FRANCO|PL|1
24|DE|25678|ALAN LEAL|PRD|1
24|DE|30007|CARLO CAUTI|NOVO|1
24|DE|40678|DE PAULA|PSB|1
24|DE|44007|FELIPE FRANCO|UNIÃO|1
24|DE|44077|RAFAEL SARAIVA|UNIÃO|1
24|DE|44220|MÔNICA CURY|UNIÃO|1
24|DE|50555|LUIZA ERUNDINA|PSOL|1
24|DE|55000|THAMMY MIRANDA|PSD|1
24|DE|55025|RÔMULO RIPPA|PSD|1
24|DE|55400|MARTA COSTA|PSD|1
24|DE|55955|GUSTAVO REIS|PSD|1
24|DE|11|legenda|PP|1
24|DE|18|legenda|REDE|1
24|DE|20|legenda|PODE|1
25|DF|2277|MIGUEL LOMBARDI|PL|65
25|DF|2211|LUCAS PAVANATO|PL|20
25|DF|1088|BETINHO NEVES|REPUBLICANOS|12
25|DF|5070|ERIKA HILTON|PSOL|9
25|DF|1319|PEDRO TOURINHO|PT|7
25|DF|2274|JEFFERSON CAMPOS|PL|7
25|DF||branco||7
25|DF||nulo||7
25|DF|1110|SARGENTO NANTES|PP|6
25|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|5
25|DF|1022|MARIA ROSAS|REPUBLICANOS|5
25|DF|2011|DELEGADO BRUNO LIMA|PODE|5
25|DF|2209|ROGÉRIO DE MADUREIRA|PL|5
25|DF|2044|MARANGONI|PODE|4
25|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|4
25|DF|1550|JOÃO CURY|MDB|3
25|DF|1111|MAURICIO NEVES|PP|2
25|DF|1333|JULIANA CARDOSO|PT|2
25|DF|1399|THIAGO DOS REIS|PT|2
25|DF|2222|RENATO BOLSONARO|PL|2
25|DF|4040|TABATA AMARAL|PSB|2
25|DF|4411|FAUSTO PINATO|UNIÃO|2
25|DF|4519|GUSTAVO DO DONA MARIA|PSDB|2
25|DF|5000|SÂMIA BOMFIM|PSOL|2
25|DF|5525|BARJAS NEGRI|PSD|2
25|DF|5555|ELEUSES PAIVA|PSD|2
25|DF|22|legenda|PL|2
25|DF|1323|MARCIA LIA|PT|1
25|DF|1353|NILTO TATTO|PT|1
25|DF|1398|PAULO TEIXEIRA|PT|1
25|DF|1414|KIM KATAGUIRI|MISSÃO|1
25|DF|2000|DELEGADO PALUMBO|PODE|1
25|DF|2007|FELIPE BECARI|PODE|1
25|DF|2010|BRUNO GANEM|PODE|1
25|DF|2020|RENATA ABREU|PODE|1
25|DF|2200|CAPITÃO AUGUSTO|PL|1
25|DF|2206|BABI MENDES|PL|1
25|DF|2220|GIL DINIZ|PL|1
25|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
25|DF|2288|MAJOR MECCA|PL|1
25|DF|2299|MARCIO ALVINO|PL|1
25|DF|3036|BISPO LÉO ASSIS|NOVO|1
25|DF|4010|DATENA|PSB|1
25|DF|4407|NINA PASSADORE|UNIÃO|1
25|DF|4410|SIRLANGE MANGA|UNIÃO|1
25|DF|4415|DR. PACHECO|UNIÃO|1
25|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
25|DF|5515|SAULO PEDROSO|PSD|1
25|DF|7077|GERALDO LUÍS|AVANTE|1
25|DF|7088|MIRIAM PETRONE|AVANTE|1
25|DF|10|legenda|REPUBLICANOS|1
25|DF|12|legenda|PDT|1
25|DF|13|legenda|PT|1
25|DE|44000|RAFA ZIMBALDI|UNIÃO|24
25|DE|22001|FRANCO SARDELLI|PL|16
25|DE|22011|EDUARDA CAMPOPIANO|PL|14
25|DE|13123|PROFESSORA BEBEL|PT|11
25|DE|22|legenda|PL|11
25|DE||branco||10
25|DE|22777|ALEX MADUREIRA|PL|9
25|DE|10888|DRA. MAYRA|REPUBLICANOS|8
25|DE|22747|LUCAS FLORES|PL|7
25|DE||nulo||7
25|DE|15456|SANDRA SANTANA|MDB|6
25|DE|22577|ELIAS DE MADUREIRA|PL|6
25|DE|11111|DANILO JOAN|PP|5
25|DE|10123|GILMACI SANTOS|REPUBLICANOS|4
25|DE|13121|ANA PERUGINI|PT|4
25|DE|13133|EDUARDO SUPLICY|PT|4
25|DE|20077|DU CAZELLATO|PODE|4
25|DE|10999|MOLINA|REPUBLICANOS|3
25|DE|11911|SARGENTO CASTRO|PP|3
25|DE|22444|TENENTE COIMBRA|PL|3
25|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|3
25|DE|55015|EVERTON FERREIRA|PSD|3
25|DE|55955|GUSTAVO REIS|PSD|3
25|DE|13114|ENIO TATTO|PT|2
25|DE|13900|PROFESSORA JULIANA|PT|2
25|DE|15300|ITAMAR BORGES|MDB|2
25|DE|20101|CLARICE GANEM|PODE|2
25|DE|22138|CONTE LOPES|PL|2
25|DE|22300|LISBOA|PL|2
25|DE|22380|RENAN PAES|PL|2
25|DE|44007|FELIPE FRANCO|UNIÃO|2
25|DE|45000|ANDRÉ BANDEIRA|PSDB|2
25|DE|50789|CARLOS GIANNAZI|PSOL|2
25|DE|18|legenda|REDE|2
25|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
25|DE|13013|ISABELLY CARVALHO|PT|1
25|DE|13180|DUDA HIDALGO|PT|1
25|DE|13555|SIMÃO PEDRO|PT|1
25|DE|13700|DONATO|PT|1
25|DE|15580|DR MARCELO ROSSI|MDB|1
25|DE|20007|DR. EDSON DA PAIOL|PODE|1
25|DE|20011|PROF. FABIO JORGE|PODE|1
25|DE|22025|CORONEL AMÉRICO|PL|1
25|DE|22051|FABIANA BOLSONARO|PL|1
25|DE|22100|BRUNO ZAMBELLI|PL|1
25|DE|22222|MARCOS DAMASIO|PL|1
25|DE|22422|PAULO MANSUR|PL|1
25|DE|22522|LETICIA AGUIAR|PL|1
25|DE|22678|ANDRÉA SOUZA|PL|1
25|DE|22922|VALERIA BOLSONARO|PL|1
25|DE|25678|ALAN LEAL|PRD|1
25|DE|30123|HENRIQUE KRIGNER|NOVO|1
25|DE|30800|ANSELMO DUARTE|NOVO|1
25|DE|40700|LÉO ÁQUILLA|PSB|1
25|DE|44077|RAFAEL SARAIVA|UNIÃO|1
25|DE|44555|DOUGLAS GARCIA|UNIÃO|1
25|DE|45777|DRA. DAMARIS MOURA|PSDB|1
25|DE|50100|MARIANA CONTI|PSOL|1
25|DE|55001|LÚCIA ROSIM|PSD|1
25|DE|55025|RÔMULO RIPPA|PSD|1
25|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
25|DE|44|legenda|UNIÃO|1
25|DE|70|legenda|AVANTE|1
26|DF|2277|MIGUEL LOMBARDI|PL|76
26|DF||branco||12
26|DF|2274|JEFFERSON CAMPOS|PL|10
26|DF|2209|ROGÉRIO DE MADUREIRA|PL|9
26|DF|2211|LUCAS PAVANATO|PL|9
26|DF|1319|PEDRO TOURINHO|PT|8
26|DF||nulo||8
26|DF|1110|SARGENTO NANTES|PP|7
26|DF|5070|ERIKA HILTON|PSOL|7
26|DF|1022|MARIA ROSAS|REPUBLICANOS|6
26|DF|1088|BETINHO NEVES|REPUBLICANOS|6
26|DF|1550|JOÃO CURY|MDB|4
26|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
26|DF|1399|THIAGO DOS REIS|PT|3
26|DF|1111|MAURICIO NEVES|PP|2
26|DF|1414|KIM KATAGUIRI|MISSÃO|2
26|DF|1580|FABIO TERUEL|MDB|2
26|DF|2011|DELEGADO BRUNO LIMA|PODE|2
26|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
26|DF|2044|MARANGONI|PODE|2
26|DF|2200|CAPITÃO AUGUSTO|PL|2
26|DF|2222|RENATO BOLSONARO|PL|2
26|DF|4000|JONAS DONIZETTE|PSB|2
26|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
26|DF|13|legenda|PT|2
26|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
26|DF|1312|ALEX MINDUIN|PT|1
26|DF|1380|JILMAR TATTO|PT|1
26|DF|1545|PROF SERGIO|MDB|1
26|DF|2052|SARGENTO LÍGIA|PODE|1
26|DF|2202|PADRE KELMON|PL|1
26|DF|2223|CEZINHA DE MADUREIRA|PL|1
26|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
26|DF|2227|ROSANA VALLE|PL|1
26|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
26|DF|2260|SARGENTO CAVALCANTI|PL|1
26|DF|4040|TABATA AMARAL|PSB|1
26|DF|4088|MARIA AIRES|PSB|1
26|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
26|DF|5500|IGOR SOARES|PSD|1
26|DF|5515|SAULO PEDROSO|PSD|1
26|DF|22|legenda|PL|1
26|DF|30|legenda|NOVO|1
26|DE|44000|RAFA ZIMBALDI|UNIÃO|26
26|DE|22001|FRANCO SARDELLI|PL|15
26|DE||branco||13
26|DE|13123|PROFESSORA BEBEL|PT|9
26|DE|22747|LUCAS FLORES|PL|9
26|DE|10888|DRA. MAYRA|REPUBLICANOS|8
26|DE|22011|EDUARDA CAMPOPIANO|PL|8
26|DE|22577|ELIAS DE MADUREIRA|PL|8
26|DE||nulo||8
26|DE|10123|GILMACI SANTOS|REPUBLICANOS|7
26|DE|15456|SANDRA SANTANA|MDB|6
26|DE|22777|ALEX MADUREIRA|PL|6
26|DE|11|legenda|PP|6
26|DE|15300|ITAMAR BORGES|MDB|5
26|DE|22444|TENENTE COIMBRA|PL|5
26|DE|22|legenda|PL|5
26|DE|13121|ANA PERUGINI|PT|4
26|DE|44007|FELIPE FRANCO|UNIÃO|4
26|DE|55025|RÔMULO RIPPA|PSD|4
26|DE|13013|ISABELLY CARVALHO|PT|3
26|DE|20077|DU CAZELLATO|PODE|3
26|DE|10999|MOLINA|REPUBLICANOS|2
26|DE|15580|DR MARCELO ROSSI|MDB|2
26|DE|22138|CONTE LOPES|PL|2
26|DE|50700|SOFIA FAVERO|PSOL|2
26|DE|55015|EVERTON FERREIRA|PSD|2
26|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|2
26|DE|44|legenda|UNIÃO|2
26|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
26|DE|10118|ALESSANDRA MATTOS|REPUBLICANOS|1
26|DE|10190|WESLEY CASA FORTE|REPUBLICANOS|1
26|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
26|DE|11111|DANILO JOAN|PP|1
26|DE|11911|SARGENTO CASTRO|PP|1
26|DE|12345|ISADORA BRIZOLA|PDT|1
26|DE|13114|ENIO TATTO|PT|1
26|DE|13133|EDUARDO SUPLICY|PT|1
26|DE|13290|LEANDRO SOARES|PT|1
26|DE|13700|DONATO|PT|1
26|DE|14777|RAFAEL MACRIS|MISSÃO|1
26|DE|20000|LEANDRO BASSON|PODE|1
26|DE|20259|DR. PAULO SERRA|PODE|1
26|DE|20650|IVAN SILVA|PODE|1
26|DE|22038|PAULO KOGOS|PL|1
26|DE|22110|FELIPE SERTANEJO|PL|1
26|DE|22190|CORONEL PAGANOTTO|PL|1
26|DE|22300|LISBOA|PL|1
26|DE|22411|RODRIGO MORAES|PL|1
26|DE|22422|PAULO MANSUR|PL|1
26|DE|40000|ABIDAN HENRIQUE|PSB|1
26|DE|40678|DE PAULA|PSB|1
26|DE|43043|ESTHER MORAES|PV|1
26|DE|44400|DULCE RITA|UNIÃO|1
26|DE|44447|PROF TOZI|UNIÃO|1
26|DE|50789|CARLOS GIANNAZI|PSOL|1
26|DE|10|legenda|REPUBLICANOS|1
26|DE|13|legenda|PT|1
26|DE|40|legenda|PSB|1
26|DE|50|legenda|PSOL|1
26|DE|77|legenda|SOLIDARIEDADE|1
27|DF|2277|MIGUEL LOMBARDI|PL|70
27|DF|2211|LUCAS PAVANATO|PL|14
27|DF|2274|JEFFERSON CAMPOS|PL|9
27|DF||branco||9
27|DF|1319|PEDRO TOURINHO|PT|7
27|DF|1550|JOÃO CURY|MDB|7
27|DF|1022|MARIA ROSAS|REPUBLICANOS|5
27|DF|1088|BETINHO NEVES|REPUBLICANOS|5
27|DF|2011|DELEGADO BRUNO LIMA|PODE|5
27|DF|2206|BABI MENDES|PL|5
27|DF||nulo||5
27|DF|1110|SARGENTO NANTES|PP|3
27|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
27|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
27|DF|1111|MAURICIO NEVES|PP|2
27|DF|1380|JILMAR TATTO|PT|2
27|DF|2000|DELEGADO PALUMBO|PODE|2
27|DF|2044|MARANGONI|PODE|2
27|DF|2222|RENATO BOLSONARO|PL|2
27|DF|2233|PAULO FREIRE|PL|2
27|DF|4519|GUSTAVO DO DONA MARIA|PSDB|2
27|DF|5070|ERIKA HILTON|PSOL|2
27|DF|22|legenda|PL|2
27|DF|1001|TOME ABDUCH|REPUBLICANOS|1
27|DF|1100|CORONEL TELHADA|PP|1
27|DF|1290|TAMIR FELIPE|PDT|1
27|DF|1300|GREGORY FRANÇA|PT|1
27|DF|1312|ALEX MINDUIN|PT|1
27|DF|1323|MARCIA LIA|PT|1
27|DF|1363|RAI DE ALMEIDA|PT|1
27|DF|1414|KIM KATAGUIRI|MISSÃO|1
27|DF|1526|RICHARD SELVAGEM|MDB|1
27|DF|1536|ENRICO MISASI|MDB|1
27|DF|2007|FELIPE BECARI|PODE|1
27|DF|2010|BRUNO GANEM|PODE|1
27|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
27|DF|2200|CAPITÃO AUGUSTO|PL|1
27|DF|2201|FAROFA|PL|1
27|DF|2202|PADRE KELMON|PL|1
27|DF|2220|GIL DINIZ|PL|1
27|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
27|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
27|DF|3012|DOUTOR GEARHEAD|NOVO|1
27|DF|4004|ANDREA WERNER|PSB|1
27|DF|4040|TABATA AMARAL|PSB|1
27|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
27|DF|5010|NATÁLIA BOULOS|PSOL|1
27|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
27|DF|5515|SAULO PEDROSO|PSD|1
27|DF|5555|ELEUSES PAIVA|PSD|1
27|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
27|DF|7090|MADALHANO|AVANTE|1
27|DF|13|legenda|PT|1
27|DF|50|legenda|PSOL|1
27|DE|44000|RAFA ZIMBALDI|UNIÃO|24
27|DE|22001|FRANCO SARDELLI|PL|20
27|DE||branco||13
27|DE|22011|EDUARDA CAMPOPIANO|PL|12
27|DE|22747|LUCAS FLORES|PL|9
27|DE|55015|EVERTON FERREIRA|PSD|8
27|DE|10888|DRA. MAYRA|REPUBLICANOS|7
27|DE|13123|PROFESSORA BEBEL|PT|7
27|DE|22444|TENENTE COIMBRA|PL|7
27|DE||nulo||6
27|DE|22|legenda|PL|6
27|DE|22777|ALEX MADUREIRA|PL|5
27|DE|10123|GILMACI SANTOS|REPUBLICANOS|4
27|DE|13121|ANA PERUGINI|PT|4
27|DE|22577|ELIAS DE MADUREIRA|PL|4
27|DE|55025|RÔMULO RIPPA|PSD|4
27|DE|11|legenda|PP|4
27|DE|10999|MOLINA|REPUBLICANOS|2
27|DE|11111|DANILO JOAN|PP|2
27|DE|11911|SARGENTO CASTRO|PP|2
27|DE|15300|ITAMAR BORGES|MDB|2
27|DE|15580|DR MARCELO ROSSI|MDB|2
27|DE|20100|RICARDO FRANÇA|PODE|2
27|DE|44007|FELIPE FRANCO|UNIÃO|2
27|DE|55400|MARTA COSTA|PSD|2
27|DE|10|legenda|REPUBLICANOS|2
27|DE|13|legenda|PT|2
27|DE|40|legenda|PSB|2
27|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
27|DE|10122|FELIPE CARMONA|REPUBLICANOS|1
27|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
27|DE|10321|SEBASTIÃO SANTOS|REPUBLICANOS|1
27|DE|13116|MARIA PAULA|PT|1
27|DE|13700|DONATO|PT|1
27|DE|14400|SOLDADO MACIEL|MISSÃO|1
27|DE|15363|REINALDO ALGUZ|MDB|1
27|DE|15777|PR ANDRE BUENO|MDB|1
27|DE|20000|LEANDRO BASSON|PODE|1
27|DE|20007|DR. EDSON DA PAIOL|PODE|1
27|DE|20101|CLARICE GANEM|PODE|1
27|DE|22000|RODRIGO ASHIUCHI|PL|1
27|DE|22012|JULIO CESAR|PL|1
27|DE|22190|CORONEL PAGANOTTO|PL|1
27|DE|22221|VAL DEMARCHI|PL|1
27|DE|22380|RENAN PAES|PL|1
27|DE|22422|PAULO MANSUR|PL|1
27|DE|22888|DELEGADA GRACIELA|PL|1
27|DE|22922|VALERIA BOLSONARO|PL|1
27|DE|25678|ALAN LEAL|PRD|1
27|DE|40700|LÉO ÁQUILLA|PSB|1
27|DE|40777|MARIANA CALSA|PSB|1
27|DE|45000|ANDRÉ BANDEIRA|PSDB|1
27|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
27|DE|55955|GUSTAVO REIS|PSD|1
27|DE|70123|CAIO CURY|AVANTE|1
27|DE|20|legenda|PODE|1
27|DE|30|legenda|NOVO|1
27|DE|44|legenda|UNIÃO|1
27|DE|50|legenda|PSOL|1
27|DE|55|legenda|PSD|1
28|DF|2277|MIGUEL LOMBARDI|PL|105
28|DF|2211|LUCAS PAVANATO|PL|20
28|DF||branco||11
28|DF|2274|JEFFERSON CAMPOS|PL|10
28|DF|2209|ROGÉRIO DE MADUREIRA|PL|8
28|DF|5070|ERIKA HILTON|PSOL|8
28|DF|1088|BETINHO NEVES|REPUBLICANOS|7
28|DF|1319|PEDRO TOURINHO|PT|7
28|DF|4000|JONAS DONIZETTE|PSB|6
28|DF||nulo||5
28|DF|5515|SAULO PEDROSO|PSD|4
28|DF|1550|JOÃO CURY|MDB|3
28|DF|2011|DELEGADO BRUNO LIMA|PODE|3
28|DF|2044|MARANGONI|PODE|3
28|DF|1111|MAURICIO NEVES|PP|2
28|DF|1353|NILTO TATTO|PT|2
28|DF|1414|KIM KATAGUIRI|MISSÃO|2
28|DF|2020|RENATA ABREU|PODE|2
28|DF|2222|RENATO BOLSONARO|PL|2
28|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
28|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|2
28|DF|2299|MARCIO ALVINO|PL|2
28|DF|4343|NANCY THAME|PV|2
28|DF|5000|SÂMIA BOMFIM|PSOL|2
28|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
28|DF|1001|TOME ABDUCH|REPUBLICANOS|1
28|DF|1005|RENATO TAROCO|REPUBLICANOS|1
28|DF|1022|MARIA ROSAS|REPUBLICANOS|1
28|DF|1110|SARGENTO NANTES|PP|1
28|DF|1220|NATALINO DA POUSADA|PDT|1
28|DF|1302|LUNA ZARATTINI|PT|1
28|DF|1358|ALENCAR SANTANA|PT|1
28|DF|1368|ZÉ DIRCEU|PT|1
28|DF|1373|NABIL BONDUKI|PT|1
28|DF|1398|PAULO TEIXEIRA|PT|1
28|DF|1399|THIAGO DOS REIS|PT|1
28|DF|1526|RICHARD SELVAGEM|MDB|1
28|DF|2000|DELEGADO PALUMBO|PODE|1
28|DF|2007|FELIPE BECARI|PODE|1
28|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
28|DF|2030|DAVID RR SOARES|PODE|1
28|DF|2200|CAPITÃO AUGUSTO|PL|1
28|DF|2202|PADRE KELMON|PL|1
28|DF|2215|JULIANA FABRE|PL|1
28|DF|2220|GIL DINIZ|PL|1
28|DF|2227|ROSANA VALLE|PL|1
28|DF|2270|PASTOR MARCO FELICIANO|PL|1
28|DF|3036|BISPO LÉO ASSIS|NOVO|1
28|DF|3050|PROFESSOR CHRISTIAN LOHBAUER|NOVO|1
28|DF|4040|TABATA AMARAL|PSB|1
28|DF|4407|NINA PASSADORE|UNIÃO|1
28|DF|4415|DR. PACHECO|UNIÃO|1
28|DF|5005|GUILHERME CORTEZ|PSOL|1
28|DF|5513|NATHALIA FREITAS|PSD|1
28|DF|5525|BARJAS NEGRI|PSD|1
28|DF|5555|ELEUSES PAIVA|PSD|1
28|DF|65|legenda|PCDOB|1
28|DE|44000|RAFA ZIMBALDI|UNIÃO|31
28|DE|22001|FRANCO SARDELLI|PL|30
28|DE||branco||14
28|DE|22011|EDUARDA CAMPOPIANO|PL|13
28|DE|22777|ALEX MADUREIRA|PL|13
28|DE|22|legenda|PL|12
28|DE|22577|ELIAS DE MADUREIRA|PL|9
28|DE|22747|LUCAS FLORES|PL|8
28|DE|13123|PROFESSORA BEBEL|PT|7
28|DE||nulo||7
28|DE|10888|DRA. MAYRA|REPUBLICANOS|6
28|DE|55015|EVERTON FERREIRA|PSD|6
28|DE|44007|FELIPE FRANCO|UNIÃO|5
28|DE|50700|SOFIA FAVERO|PSOL|5
28|DE|13121|ANA PERUGINI|PT|4
28|DE|22222|MARCOS DAMASIO|PL|4
28|DE|15300|ITAMAR BORGES|MDB|3
28|DE|15580|DR MARCELO ROSSI|MDB|3
28|DE|20077|DU CAZELLATO|PODE|3
28|DE|22999|ROGÉRIO FRANCO|PL|3
28|DE|10200|HIGOR DIEGO|REPUBLICANOS|2
28|DE|10999|MOLINA|REPUBLICANOS|2
28|DE|13290|LEANDRO SOARES|PT|2
28|DE|13613|PAULO FIORILO|PT|2
28|DE|13633|LEONARDO GRANDINI|PT|2
28|DE|20650|IVAN SILVA|PODE|2
28|DE|22025|CORONEL AMÉRICO|PL|2
28|DE|22051|FABIANA BOLSONARO|PL|2
28|DE|22111|THOMAZ HENRIQUE|PL|2
28|DE|25678|ALAN LEAL|PRD|2
28|DE|40000|ABIDAN HENRIQUE|PSB|2
28|DE|44555|DOUGLAS GARCIA|UNIÃO|2
28|DE|55025|RÔMULO RIPPA|PSD|2
28|DE|55955|GUSTAVO REIS|PSD|2
28|DE|10100|RENATA SENE|REPUBLICANOS|1
28|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
28|DE|11000|DELEGADO MESQUITA|PP|1
28|DE|11111|DANILO JOAN|PP|1
28|DE|11911|SARGENTO CASTRO|PP|1
28|DE|12345|ISADORA BRIZOLA|PDT|1
28|DE|13114|ENIO TATTO|PT|1
28|DE|13133|EDUARDO SUPLICY|PT|1
28|DE|13310|MARCOLINO|PT|1
28|DE|13913|NEON CUNHA|PT|1
28|DE|14000|RENATO BATTISTA|MISSÃO|1
28|DE|14014|RAFA MINATO|MISSÃO|1
28|DE|15456|SANDRA SANTANA|MDB|1
28|DE|20000|LEANDRO BASSON|PODE|1
28|DE|20007|DR. EDSON DA PAIOL|PODE|1
28|DE|20100|RICARDO FRANÇA|PODE|1
28|DE|20259|DR. PAULO SERRA|PODE|1
28|DE|22000|RODRIGO ASHIUCHI|PL|1
28|DE|22002|DEBORA PALERMO|PL|1
28|DE|22138|CONTE LOPES|PL|1
28|DE|22221|VAL DEMARCHI|PL|1
28|DE|22321|NANDO PINHEIRO|PL|1
28|DE|22380|RENAN PAES|PL|1
28|DE|22422|PAULO MANSUR|PL|1
28|DE|22444|TENENTE COIMBRA|PL|1
28|DE|22500|LUCAS BOVE|PL|1
28|DE|22700|MARCELO AGUIAR|PL|1
28|DE|22888|DELEGADA GRACIELA|PL|1
28|DE|30007|CARLO CAUTI|NOVO|1
28|DE|40777|MARIANA CALSA|PSB|1
28|DE|43043|ESTHER MORAES|PV|1
28|DE|44077|RAFAEL SARAIVA|UNIÃO|1
28|DE|50100|MARIANA CONTI|PSOL|1
28|DE|50789|CARLOS GIANNAZI|PSOL|1
28|DE|77012|GOLEIRO SERGIO|SOLIDARIEDADE|1
28|DE|77777|WALDIR FILÉ|SOLIDARIEDADE|1
28|DE|11|legenda|PP|1
28|DE|23|legenda|CIDADANIA|1
28|DE|55|legenda|PSD|1
29|DF|2277|MIGUEL LOMBARDI|PL|96
29|DF|2211|LUCAS PAVANATO|PL|29
29|DF|5070|ERIKA HILTON|PSOL|11
29|DF|1088|BETINHO NEVES|REPUBLICANOS|10
29|DF||branco||10
29|DF|1110|SARGENTO NANTES|PP|7
29|DF|1319|PEDRO TOURINHO|PT|7
29|DF|1550|JOÃO CURY|MDB|7
29|DF|1414|KIM KATAGUIRI|MISSÃO|6
29|DF|2044|MARANGONI|PODE|6
29|DF|2274|JEFFERSON CAMPOS|PL|5
29|DF|5000|SÂMIA BOMFIM|PSOL|5
29|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
29|DF||nulo||4
29|DF|22|legenda|PL|4
29|DF|2011|DELEGADO BRUNO LIMA|PODE|3
29|DF|2030|DAVID RR SOARES|PODE|3
29|DF|2222|RENATO BOLSONARO|PL|3
29|DF|2233|PAULO FREIRE|PL|3
29|DF|1022|MARIA ROSAS|REPUBLICANOS|2
29|DF|1111|MAURICIO NEVES|PP|2
29|DF|1199|VITORIA SOUZA|PP|2
29|DF|1333|JULIANA CARDOSO|PT|2
29|DF|1526|RICHARD SELVAGEM|MDB|2
29|DF|2000|DELEGADO PALUMBO|PODE|2
29|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
29|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
29|DF|5525|BARJAS NEGRI|PSD|2
29|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
29|DF|1055|MILTON VIEIRA|REPUBLICANOS|1
29|DF|1067|RAÍ DO PARAÍSO|REPUBLICANOS|1
29|DF|1353|NILTO TATTO|PT|1
29|DF|1368|ZÉ DIRCEU|PT|1
29|DF|1399|THIAGO DOS REIS|PT|1
29|DF|1800|MARCO MARTINS|REDE|1
29|DF|2007|FELIPE BECARI|PODE|1
29|DF|2020|RENATA ABREU|PODE|1
29|DF|2208|MARIO FRIAS|PL|1
29|DF|2210|RITA ZAMBELLI|PL|1
29|DF|2220|GIL DINIZ|PL|1
29|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
29|DF|2270|PASTOR MARCO FELICIANO|PL|1
29|DF|3007|MARINA HELENA|NOVO|1
29|DF|4010|DATENA|PSB|1
29|DF|4040|TABATA AMARAL|PSB|1
29|DF|4077|RICARDO GALVÃO|PSB|1
29|DF|4088|MARIA AIRES|PSB|1
29|DF|4343|NANCY THAME|PV|1
29|DF|4411|FAUSTO PINATO|UNIÃO|1
29|DF|4415|DR. PACHECO|UNIÃO|1
29|DF|4443|MALLU MATTOS|UNIÃO|1
29|DF|5005|GUILHERME CORTEZ|PSOL|1
29|DF|5515|SAULO PEDROSO|PSD|1
29|DF|5555|ELEUSES PAIVA|PSD|1
29|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
29|DF|13|legenda|PT|1
29|DF|15|legenda|MDB|1
29|DE|44000|RAFA ZIMBALDI|UNIÃO|35
29|DE|22001|FRANCO SARDELLI|PL|27
29|DE|22011|EDUARDA CAMPOPIANO|PL|24
29|DE||branco||12
29|DE|22777|ALEX MADUREIRA|PL|11
29|DE|22|legenda|PL|9
29|DE||nulo||8
29|DE|10888|DRA. MAYRA|REPUBLICANOS|7
29|DE|13121|ANA PERUGINI|PT|7
29|DE|13133|EDUARDO SUPLICY|PT|7
29|DE|20077|DU CAZELLATO|PODE|7
29|DE|22577|ELIAS DE MADUREIRA|PL|7
29|DE|44007|FELIPE FRANCO|UNIÃO|7
29|DE|11911|SARGENTO CASTRO|PP|5
29|DE|15456|SANDRA SANTANA|MDB|5
29|DE|22747|LUCAS FLORES|PL|4
29|DE|13123|PROFESSORA BEBEL|PT|3
29|DE|14014|RAFA MINATO|MISSÃO|3
29|DE|22111|THOMAZ HENRIQUE|PL|3
29|DE|55025|RÔMULO RIPPA|PSD|3
29|DE|55400|MARTA COSTA|PSD|3
29|DE|10118|ALESSANDRA MATTOS|REPUBLICANOS|2
29|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
29|DE|10999|MOLINA|REPUBLICANOS|2
29|DE|11111|DANILO JOAN|PP|2
29|DE|13633|LEONARDO GRANDINI|PT|2
29|DE|15300|ITAMAR BORGES|MDB|2
29|DE|22000|RODRIGO ASHIUCHI|PL|2
29|DE|22100|BRUNO ZAMBELLI|PL|2
29|DE|22444|TENENTE COIMBRA|PL|2
29|DE|44077|RAFAEL SARAIVA|UNIÃO|2
29|DE|44111|DANIEL SOARES|UNIÃO|2
29|DE|50789|CARLOS GIANNAZI|PSOL|2
29|DE|55015|EVERTON FERREIRA|PSD|2
29|DE|12345|ISADORA BRIZOLA|PDT|1
29|DE|12888|MIRELLE BUÊNO|PDT|1
29|DE|13013|ISABELLY CARVALHO|PT|1
29|DE|13290|LEANDRO SOARES|PT|1
29|DE|13913|NEON CUNHA|PT|1
29|DE|14777|RAFAEL MACRIS|MISSÃO|1
29|DE|15580|DR MARCELO ROSSI|MDB|1
29|DE|20000|LEANDRO BASSON|PODE|1
29|DE|20007|DR. EDSON DA PAIOL|PODE|1
29|DE|20200|ROGERIO LINS|PODE|1
29|DE|20259|DR. PAULO SERRA|PODE|1
29|DE|22022|CAPITÃO MOSART|PL|1
29|DE|22042|GUERLI HERZOG|PL|1
29|DE|22088|TENENTE NILTON|PL|1
29|DE|22110|FELIPE SERTANEJO|PL|1
29|DE|22112|DANILA AZEVEDO|PL|1
29|DE|22190|CORONEL PAGANOTTO|PL|1
29|DE|22255|FILIPE SABARÁ|PL|1
29|DE|22300|LISBOA|PL|1
29|DE|22380|RENAN PAES|PL|1
29|DE|22411|RODRIGO MORAES|PL|1
29|DE|22422|PAULO MANSUR|PL|1
29|DE|22500|LUCAS BOVE|PL|1
29|DE|22922|VALERIA BOLSONARO|PL|1
29|DE|22999|ROGÉRIO FRANCO|PL|1
29|DE|30800|ANSELMO DUARTE|NOVO|1
29|DE|40000|ABIDAN HENRIQUE|PSB|1
29|DE|40018|DRA. THAIS VIOTTO|PSB|1
29|DE|40444|MARINA BRAGANTE|PSB|1
29|DE|40678|DE PAULA|PSB|1
29|DE|44123|CAMILA GODOI|UNIÃO|1
29|DE|44555|DOUGLAS GARCIA|UNIÃO|1
29|DE|45000|ANDRÉ BANDEIRA|PSDB|1
29|DE|45777|DRA. DAMARIS MOURA|PSDB|1
29|DE|50100|MARIANA CONTI|PSOL|1
29|DE|50300|KEIT LIMA|PSOL|1
29|DE|50500|DÉBORA CAMILO|PSOL|1
29|DE|50678|AGRIPINO BANCADA LGBT+|PSOL|1
29|DE|50700|SOFIA FAVERO|PSOL|1
29|DE|50900|MONICA DAS PRETAS|PSOL|1
29|DE|55955|GUSTAVO REIS|PSD|1
29|DE|77777|WALDIR FILÉ|SOLIDARIEDADE|1
29|DE|11|legenda|PP|1
29|DE|12|legenda|PDT|1
29|DE|13|legenda|PT|1
29|DE|18|legenda|REDE|1
29|DE|44|legenda|UNIÃO|1
32|DF|2277|MIGUEL LOMBARDI|PL|85
32|DF|2211|LUCAS PAVANATO|PL|20
32|DF|1088|BETINHO NEVES|REPUBLICANOS|12
32|DF|1319|PEDRO TOURINHO|PT|9
32|DF||branco||8
32|DF|1414|KIM KATAGUIRI|MISSÃO|7
32|DF|5070|ERIKA HILTON|PSOL|6
32|DF|1110|SARGENTO NANTES|PP|5
32|DF|1550|JOÃO CURY|MDB|5
32|DF|2007|FELIPE BECARI|PODE|5
32|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|5
32|DF|2274|JEFFERSON CAMPOS|PL|5
32|DF||nulo||5
32|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|4
32|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
32|DF|5515|SAULO PEDROSO|PSD|4
32|DF|5000|SÂMIA BOMFIM|PSOL|3
32|DF|1011|GUILHERME PIAI|REPUBLICANOS|2
32|DF|1022|MARIA ROSAS|REPUBLICANOS|2
32|DF|1111|MAURICIO NEVES|PP|2
32|DF|1536|ENRICO MISASI|MDB|2
32|DF|1566|PROFESSOR MARCO ANTONIO VILLA|MDB|2
32|DF|2233|PAULO FREIRE|PL|2
32|DF|5525|BARJAS NEGRI|PSD|2
32|DF|7077|GERALDO LUÍS|AVANTE|2
32|DF|13|legenda|PT|2
32|DF|22|legenda|PL|2
32|DF|1001|TOME ABDUCH|REPUBLICANOS|1
32|DF|1100|CORONEL TELHADA|PP|1
32|DF|1117|ESNAR RIBEIRO|PP|1
32|DF|1312|ALEX MINDUIN|PT|1
32|DF|1313|RUI FALCÃO|PT|1
32|DF|1333|JULIANA CARDOSO|PT|1
32|DF|1398|PAULO TEIXEIRA|PT|1
32|DF|1535|ÍCARO DO ATAMOR|MDB|1
32|DF|2004|CABO DEYCON SILVA|PODE|1
32|DF|2011|DELEGADO BRUNO LIMA|PODE|1
32|DF|2020|RENATA ABREU|PODE|1
32|DF|2030|DAVID RR SOARES|PODE|1
32|DF|2044|MARANGONI|PODE|1
32|DF|2205|ZOE MARTÍNEZ|PL|1
32|DF|2208|MARIO FRIAS|PL|1
32|DF|2222|RENATO BOLSONARO|PL|1
32|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|1
32|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
32|DF|2270|PASTOR MARCO FELICIANO|PL|1
32|DF|2290|TATIANE COSTA|PL|1
32|DF|3030|ADRIANA VENTURA|NOVO|1
32|DF|4000|JONAS DONIZETTE|PSB|1
32|DF|4004|ANDREA WERNER|PSB|1
32|DF|4040|TABATA AMARAL|PSB|1
32|DF|4343|NANCY THAME|PV|1
32|DF|4344|PROF JEANGRAFIA|PV|1
32|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
32|DF|4477|ELI CORRÊA FILHO|UNIÃO|1
32|DF|5005|GUILHERME CORTEZ|PSOL|1
32|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
32|DF|5553|ELIEL MIRANDA|PSD|1
32|DF|5555|ELEUSES PAIVA|PSD|1
32|DF|18|legenda|REDE|1
32|DF|40|legenda|PSB|1
32|DE|44000|RAFA ZIMBALDI|UNIÃO|30
32|DE|22001|FRANCO SARDELLI|PL|27
32|DE|22777|ALEX MADUREIRA|PL|15
32|DE||branco||15
32|DE|22011|EDUARDA CAMPOPIANO|PL|12
32|DE|13121|ANA PERUGINI|PT|7
32|DE|22577|ELIAS DE MADUREIRA|PL|7
32|DE|22|legenda|PL|7
32|DE|22747|LUCAS FLORES|PL|6
32|DE||nulo||6
32|DE|10888|DRA. MAYRA|REPUBLICANOS|5
32|DE|13123|PROFESSORA BEBEL|PT|5
32|DE|55015|EVERTON FERREIRA|PSD|5
32|DE|15300|ITAMAR BORGES|MDB|4
32|DE|15363|REINALDO ALGUZ|MDB|4
32|DE|22444|TENENTE COIMBRA|PL|4
32|DE|55025|RÔMULO RIPPA|PSD|4
32|DE|11111|DANILO JOAN|PP|3
32|DE|13310|MARCOLINO|PT|3
32|DE|15456|SANDRA SANTANA|MDB|3
32|DE|50789|CARLOS GIANNAZI|PSOL|3
32|DE|13|legenda|PT|3
32|DE|10999|MOLINA|REPUBLICANOS|2
32|DE|11777|DELEGADO OLIM|PP|2
32|DE|11911|SARGENTO CASTRO|PP|2
32|DE|13013|ISABELLY CARVALHO|PT|2
32|DE|13133|EDUARDO SUPLICY|PT|2
32|DE|14014|RAFA MINATO|MISSÃO|2
32|DE|15777|PR ANDRE BUENO|MDB|2
32|DE|20007|DR. EDSON DA PAIOL|PODE|2
32|DE|20077|DU CAZELLATO|PODE|2
32|DE|20259|DR. PAULO SERRA|PODE|2
32|DE|22051|FABIANA BOLSONARO|PL|2
32|DE|22110|FELIPE SERTANEJO|PL|2
32|DE|22221|VAL DEMARCHI|PL|2
32|DE|22300|LISBOA|PL|2
32|DE|22321|NANDO PINHEIRO|PL|2
32|DE|22411|RODRIGO MORAES|PL|2
32|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|2
32|DE|50700|SOFIA FAVERO|PSOL|2
32|DE|55088|CLOVIS VOLPI|PSD|2
32|DE|10|legenda|REPUBLICANOS|2
32|DE|11|legenda|PP|2
32|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
32|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
32|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
32|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
32|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
32|DE|11222|CANTOR ALISSON SANTOS|PP|1
32|DE|14019|MATHEUS CAMPINAS|MISSÃO|1
32|DE|20200|ROGERIO LINS|PODE|1
32|DE|20650|IVAN SILVA|PODE|1
32|DE|22022|CAPITÃO MOSART|PL|1
32|DE|22190|CORONEL PAGANOTTO|PL|1
32|DE|22380|RENAN PAES|PL|1
32|DE|22422|PAULO MANSUR|PL|1
32|DE|30026|RENATO VIEIRA 30|NOVO|1
32|DE|40040|VANESSA ZIOTTI|PSB|1
32|DE|40400|RODRIGO DORADO MANDATO ANIMAL|PSB|1
32|DE|44007|FELIPE FRANCO|UNIÃO|1
32|DE|44555|DOUGLAS GARCIA|UNIÃO|1
32|DE|50300|KEIT LIMA|PSOL|1
32|DE|55150|ZE DE LIMA|PSD|1
32|DE|55190|CORONEL HELENA REIS|PSD|1
32|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
32|DE|55678|MÁRCIO NAKASHIMA|PSD|1
32|DE|55955|GUSTAVO REIS|PSD|1
32|DE|30|legenda|NOVO|1
32|DE|44|legenda|UNIÃO|1
33|DF|2277|MIGUEL LOMBARDI|PL|100
33|DF|2211|LUCAS PAVANATO|PL|17
33|DF|2274|JEFFERSON CAMPOS|PL|16
33|DF|1319|PEDRO TOURINHO|PT|12
33|DF||branco||12
33|DF||nulo||12
33|DF|1088|BETINHO NEVES|REPUBLICANOS|11
33|DF|1110|SARGENTO NANTES|PP|9
33|DF|1111|MAURICIO NEVES|PP|7
33|DF|2209|ROGÉRIO DE MADUREIRA|PL|7
33|DF|2011|DELEGADO BRUNO LIMA|PODE|6
33|DF|2044|MARANGONI|PODE|6
33|DF|5070|ERIKA HILTON|PSOL|6
33|DF|1353|NILTO TATTO|PT|3
33|DF|1414|KIM KATAGUIRI|MISSÃO|3
33|DF|1550|JOÃO CURY|MDB|3
33|DF|2208|MARIO FRIAS|PL|3
33|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|3
33|DF|5000|SÂMIA BOMFIM|PSOL|3
33|DF|13|legenda|PT|3
33|DF|1313|RUI FALCÃO|PT|2
33|DF|1358|ALENCAR SANTANA|PT|2
33|DF|2222|RENATO BOLSONARO|PL|2
33|DF|4000|JONAS DONIZETTE|PSB|2
33|DF|5515|SAULO PEDROSO|PSD|2
33|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
33|DF|1022|MARIA ROSAS|REPUBLICANOS|1
33|DF|1044|ANDRÉ ROSSI|REPUBLICANOS|1
33|DF|1100|CORONEL TELHADA|PP|1
33|DF|1112|ALESSANDRA GONZAGA|PP|1
33|DF|1302|LUNA ZARATTINI|PT|1
33|DF|1311|DR. CASEIRO|PT|1
33|DF|1322|ARLINDO CHINAGLIA|PT|1
33|DF|1400|ANA HERING|MISSÃO|1
33|DF|1526|RICHARD SELVAGEM|MDB|1
33|DF|1536|ENRICO MISASI|MDB|1
33|DF|1555|ORLANDO MORANDO|MDB|1
33|DF|1566|PROFESSOR MARCO ANTONIO VILLA|MDB|1
33|DF|1580|FABIO TERUEL|MDB|1
33|DF|2000|DELEGADO PALUMBO|PODE|1
33|DF|2020|RENATA ABREU|PODE|1
33|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
33|DF|2200|CAPITÃO AUGUSTO|PL|1
33|DF|2201|FAROFA|PL|1
33|DF|2220|GIL DINIZ|PL|1
33|DF|2227|ROSANA VALLE|PL|1
33|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
33|DF|2323|ALEX MANENTE|CIDADANIA|1
33|DF|3007|MARINA HELENA|NOVO|1
33|DF|3050|PROFESSOR CHRISTIAN LOHBAUER|NOVO|1
33|DF|4040|TABATA AMARAL|PSB|1
33|DF|4415|DR. PACHECO|UNIÃO|1
33|DF|4455|RUBINHO NUNES|UNIÃO|1
33|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
33|DF|5512|CARLOS BEZERRA JR.|PSD|1
33|DF|5525|BARJAS NEGRI|PSD|1
33|DF|5553|ELIEL MIRANDA|PSD|1
33|DF|5560|RACHEL SHEHERAZADE|PSD|1
33|DF|18|legenda|REDE|1
33|DE|44000|RAFA ZIMBALDI|UNIÃO|36
33|DE|22001|FRANCO SARDELLI|PL|28
33|DE|22747|LUCAS FLORES|PL|17
33|DE|22011|EDUARDA CAMPOPIANO|PL|15
33|DE||nulo||15
33|DE|22777|ALEX MADUREIRA|PL|13
33|DE|10888|DRA. MAYRA|REPUBLICANOS|11
33|DE||branco||11
33|DE|22|legenda|PL|10
33|DE|13121|ANA PERUGINI|PT|8
33|DE|13123|PROFESSORA BEBEL|PT|7
33|DE|20077|DU CAZELLATO|PODE|7
33|DE|22577|ELIAS DE MADUREIRA|PL|7
33|DE|11911|SARGENTO CASTRO|PP|5
33|DE|15300|ITAMAR BORGES|MDB|5
33|DE|15456|SANDRA SANTANA|MDB|5
33|DE|55015|EVERTON FERREIRA|PSD|5
33|DE|11111|DANILO JOAN|PP|4
33|DE|13013|ISABELLY CARVALHO|PT|4
33|DE|22190|CORONEL PAGANOTTO|PL|4
33|DE|22138|CONTE LOPES|PL|3
33|DE|44007|FELIPE FRANCO|UNIÃO|3
33|DE|13|legenda|PT|3
33|DE|40|legenda|PSB|3
33|DE|10200|HIGOR DIEGO|REPUBLICANOS|2
33|DE|13114|ENIO TATTO|PT|2
33|DE|13133|EDUARDO SUPLICY|PT|2
33|DE|13633|LEONARDO GRANDINI|PT|2
33|DE|20007|DR. EDSON DA PAIOL|PODE|2
33|DE|22100|BRUNO ZAMBELLI|PL|2
33|DE|22221|VAL DEMARCHI|PL|2
33|DE|22444|TENENTE COIMBRA|PL|2
33|DE|25678|ALAN LEAL|PRD|2
33|DE|30007|CARLO CAUTI|NOVO|2
33|DE|40777|MARIANA CALSA|PSB|2
33|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|2
33|DE|50700|SOFIA FAVERO|PSOL|2
33|DE|11|legenda|PP|2
33|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
33|DE|10999|MOLINA|REPUBLICANOS|1
33|DE|11112|JOSEF BORGES|PP|1
33|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
33|DE|12321|LUISÃO CRUZ|PDT|1
33|DE|13131|EMÍDIO|PT|1
33|DE|13290|LEANDRO SOARES|PT|1
33|DE|14000|RENATO BATTISTA|MISSÃO|1
33|DE|14014|RAFA MINATO|MISSÃO|1
33|DE|15363|REINALDO ALGUZ|MDB|1
33|DE|15580|DR MARCELO ROSSI|MDB|1
33|DE|20101|CLARICE GANEM|PODE|1
33|DE|20650|IVAN SILVA|PODE|1
33|DE|22007|DANILO BALAS|PL|1
33|DE|22222|MARCOS DAMASIO|PL|1
33|DE|22255|FILIPE SABARÁ|PL|1
33|DE|22322|DANI ALONSO|PL|1
33|DE|22500|LUCAS BOVE|PL|1
33|DE|22700|MARCELO AGUIAR|PL|1
33|DE|22999|ROGÉRIO FRANCO|PL|1
33|DE|30123|HENRIQUE KRIGNER|NOVO|1
33|DE|40120|JULIANA K MACHADO|PSB|1
33|DE|40678|DE PAULA|PSB|1
33|DE|55011|FAOUAZ TAHA|PSD|1
33|DE|55055|RAFAEL SILVA JR|PSD|1
33|DE|55955|GUSTAVO REIS|PSD|1
33|DE|12|legenda|PDT|1
33|DE|44|legenda|UNIÃO|1
33|DE|50|legenda|PSOL|1
34|DF|2277|MIGUEL LOMBARDI|PL|78
34|DF|1088|BETINHO NEVES|REPUBLICANOS|15
34|DF||branco||14
34|DF|2211|LUCAS PAVANATO|PL|12
34|DF|2209|ROGÉRIO DE MADUREIRA|PL|9
34|DF|1110|SARGENTO NANTES|PP|6
34|DF|1319|PEDRO TOURINHO|PT|6
34|DF|1550|JOÃO CURY|MDB|6
34|DF||nulo||6
34|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|5
34|DF|1022|MARIA ROSAS|REPUBLICANOS|4
34|DF|2011|DELEGADO BRUNO LIMA|PODE|4
34|DF|2274|JEFFERSON CAMPOS|PL|4
34|DF|1111|MAURICIO NEVES|PP|3
34|DF|1363|RAI DE ALMEIDA|PT|3
34|DF|5070|ERIKA HILTON|PSOL|3
34|DF|5515|SAULO PEDROSO|PSD|3
34|DF|13|legenda|PT|3
34|DF|1333|JULIANA CARDOSO|PT|2
34|DF|2044|MARANGONI|PODE|2
34|DF|2222|RENATO BOLSONARO|PL|2
34|DF|5525|BARJAS NEGRI|PSD|2
34|DF|5553|ELIEL MIRANDA|PSD|2
34|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
34|DF|1002|MARCO VINHOLI|REPUBLICANOS|1
34|DF|1112|ALESSANDRA GONZAGA|PP|1
34|DF|1122|DAVI SACER|PP|1
34|DF|1219|DANIEL MUNDURUKU|PDT|1
34|DF|1312|ALEX MINDUIN|PT|1
34|DF|1313|RUI FALCÃO|PT|1
34|DF|1345|ANÍBAL MUNHOZ|PT|1
34|DF|1353|NILTO TATTO|PT|1
34|DF|1399|THIAGO DOS REIS|PT|1
34|DF|1414|KIM KATAGUIRI|MISSÃO|1
34|DF|1540|DENIS ANDIA|MDB|1
34|DF|1580|FABIO TERUEL|MDB|1
34|DF|2000|DELEGADO PALUMBO|PODE|1
34|DF|2007|FELIPE BECARI|PODE|1
34|DF|2010|BRUNO GANEM|PODE|1
34|DF|2022|GILBERTO NASCIMENTO|PODE|1
34|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
34|DF|2204|DIOGO FORJAZ|PL|1
34|DF|2206|BABI MENDES|PL|1
34|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
34|DF|3031|WILLIAM CASTRO|NOVO|1
34|DF|3040|LUIZ CAMARGO|NOVO|1
34|DF|4000|JONAS DONIZETTE|PSB|1
34|DF|4004|ANDREA WERNER|PSB|1
34|DF|4010|DATENA|PSB|1
34|DF|4040|TABATA AMARAL|PSB|1
34|DF|4343|NANCY THAME|PV|1
34|DF|4411|FAUSTO PINATO|UNIÃO|1
34|DF|5005|GUILHERME CORTEZ|PSOL|1
34|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
34|DF|5511|JULIE MILK|PSD|1
34|DF|5519|PASTOR ALMIR ARAUJO|PSD|1
34|DF|5555|ELEUSES PAIVA|PSD|1
34|DF|7012|LUIZ MOURA|AVANTE|1
34|DF|7077|GERALDO LUÍS|AVANTE|1
34|DF|55|legenda|PSD|1
34|DE|22001|FRANCO SARDELLI|PL|23
34|DE|44000|RAFA ZIMBALDI|UNIÃO|21
34|DE|10888|DRA. MAYRA|REPUBLICANOS|18
34|DE||branco||17
34|DE|13123|PROFESSORA BEBEL|PT|13
34|DE|22777|ALEX MADUREIRA|PL|10
34|DE||nulo||10
34|DE|22011|EDUARDA CAMPOPIANO|PL|8
34|DE|22577|ELIAS DE MADUREIRA|PL|7
34|DE|22|legenda|PL|7
34|DE|22747|LUCAS FLORES|PL|6
34|DE|11111|DANILO JOAN|PP|5
34|DE|15456|SANDRA SANTANA|MDB|5
34|DE|55015|EVERTON FERREIRA|PSD|5
34|DE|22138|CONTE LOPES|PL|4
34|DE|13|legenda|PT|4
34|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
34|DE|11911|SARGENTO CASTRO|PP|3
34|DE|13121|ANA PERUGINI|PT|3
34|DE|13133|EDUARDO SUPLICY|PT|3
34|DE|22221|VAL DEMARCHI|PL|3
34|DE|22222|MARCOS DAMASIO|PL|3
34|DE|22300|LISBOA|PL|3
34|DE|22444|TENENTE COIMBRA|PL|3
34|DE|44007|FELIPE FRANCO|UNIÃO|3
34|DE|15300|ITAMAR BORGES|MDB|2
34|DE|15580|DR MARCELO ROSSI|MDB|2
34|DE|20007|DR. EDSON DA PAIOL|PODE|2
34|DE|20077|DU CAZELLATO|PODE|2
34|DE|20100|RICARDO FRANÇA|PODE|2
34|DE|20650|IVAN SILVA|PODE|2
34|DE|22110|FELIPE SERTANEJO|PL|2
34|DE|55025|RÔMULO RIPPA|PSD|2
34|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
34|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
34|DE|10321|SEBASTIÃO SANTOS|REPUBLICANOS|1
34|DE|11222|CANTOR ALISSON SANTOS|PP|1
34|DE|13000|ALESSANDRO CULTURA VIVA|PT|1
34|DE|13114|ENIO TATTO|PT|1
34|DE|13130|CAMPOS|PT|1
34|DE|14777|RAFAEL MACRIS|MISSÃO|1
34|DE|15007|WALLACE BRUNO|MDB|1
34|DE|20259|DR. PAULO SERRA|PODE|1
34|DE|22190|CORONEL PAGANOTTO|PL|1
34|DE|22411|RODRIGO MORAES|PL|1
34|DE|22695|FLAVIO AMARAL|PL|1
34|DE|22999|ROGÉRIO FRANCO|PL|1
34|DE|40040|VANESSA ZIOTTI|PSB|1
34|DE|40777|MARIANA CALSA|PSB|1
34|DE|43043|ESTHER MORAES|PV|1
34|DE|44023|ALTOBELI SILVA|UNIÃO|1
34|DE|44123|CAMILA GODOI|UNIÃO|1
34|DE|44567|MARLON LUZ|UNIÃO|1
34|DE|45000|ANDRÉ BANDEIRA|PSDB|1
34|DE|50789|CARLOS GIANNAZI|PSOL|1
34|DE|55000|THAMMY MIRANDA|PSD|1
34|DE|55190|CORONEL HELENA REIS|PSD|1
34|DE|55955|GUSTAVO REIS|PSD|1
34|DE|15|legenda|MDB|1
36|DF|2277|MIGUEL LOMBARDI|PL|77
36|DF|2211|LUCAS PAVANATO|PL|30
36|DF||branco||13
36|DF|1110|SARGENTO NANTES|PP|10
36|DF|1088|BETINHO NEVES|REPUBLICANOS|6
36|DF|1319|PEDRO TOURINHO|PT|6
36|DF|2209|ROGÉRIO DE MADUREIRA|PL|6
36|DF|2044|MARANGONI|PODE|5
36|DF|2274|JEFFERSON CAMPOS|PL|5
36|DF|5070|ERIKA HILTON|PSOL|5
36|DF||nulo||5
36|DF|1550|JOÃO CURY|MDB|4
36|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
36|DF|1022|MARIA ROSAS|REPUBLICANOS|3
36|DF|1111|MAURICIO NEVES|PP|3
36|DF|2011|DELEGADO BRUNO LIMA|PODE|3
36|DF|5000|SÂMIA BOMFIM|PSOL|3
36|DF|1399|THIAGO DOS REIS|PT|2
36|DF|2020|RENATA ABREU|PODE|2
36|DF|2201|FAROFA|PL|2
36|DF|4000|JONAS DONIZETTE|PSB|2
36|DF|4040|TABATA AMARAL|PSB|2
36|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
36|DF|5515|SAULO PEDROSO|PSD|2
36|DF|7077|GERALDO LUÍS|AVANTE|2
36|DF|1077|VAL MARCHIORI|REPUBLICANOS|1
36|DF|1137|DR. DONIZETI|PP|1
36|DF|1303|LUCAS PENTEADO|PT|1
36|DF|1353|NILTO TATTO|PT|1
36|DF|1536|ENRICO MISASI|MDB|1
36|DF|2000|DELEGADO PALUMBO|PODE|1
36|DF|2007|FELIPE BECARI|PODE|1
36|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
36|DF|2200|CAPITÃO AUGUSTO|PL|1
36|DF|2206|BABI MENDES|PL|1
36|DF|2208|MARIO FRIAS|PL|1
36|DF|2222|RENATO BOLSONARO|PL|1
36|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
36|DF|2227|ROSANA VALLE|PL|1
36|DF|2238|TENENTE NASCIMENTO|PL|1
36|DF|2244|MOTTA|PL|1
36|DF|2270|PASTOR MARCO FELICIANO|PL|1
36|DF|3007|MARINA HELENA|NOVO|1
36|DF|3010|FABIO PAGNOZZI|NOVO|1
36|DF|4401|ADRILLES JORGE|UNIÃO|1
36|DF|4411|FAUSTO PINATO|UNIÃO|1
36|DF|4415|DR. PACHECO|UNIÃO|1
36|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
36|DF|5005|GUILHERME CORTEZ|PSOL|1
36|DF|5525|BARJAS NEGRI|PSD|1
36|DF|5553|ELIEL MIRANDA|PSD|1
36|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
36|DF|11|legenda|PP|1
36|DF|13|legenda|PT|1
36|DF|22|legenda|PL|1
36|DE|44000|RAFA ZIMBALDI|UNIÃO|27
36|DE|22011|EDUARDA CAMPOPIANO|PL|22
36|DE|22001|FRANCO SARDELLI|PL|20
36|DE||branco||15
36|DE|10888|DRA. MAYRA|REPUBLICANOS|12
36|DE|22777|ALEX MADUREIRA|PL|11
36|DE||nulo||8
36|DE|11911|SARGENTO CASTRO|PP|6
36|DE|20077|DU CAZELLATO|PODE|6
36|DE|22577|ELIAS DE MADUREIRA|PL|6
36|DE|22747|LUCAS FLORES|PL|6
36|DE|44007|FELIPE FRANCO|UNIÃO|6
36|DE|13121|ANA PERUGINI|PT|5
36|DE|10999|MOLINA|REPUBLICANOS|4
36|DE|13123|PROFESSORA BEBEL|PT|4
36|DE|25678|ALAN LEAL|PRD|4
36|DE|55015|EVERTON FERREIRA|PSD|4
36|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
36|DE|12345|ISADORA BRIZOLA|PDT|3
36|DE|22100|BRUNO ZAMBELLI|PL|3
36|DE|22411|RODRIGO MORAES|PL|3
36|DE|55025|RÔMULO RIPPA|PSD|3
36|DE|22|legenda|PL|3
36|DE|15456|SANDRA SANTANA|MDB|2
36|DE|22110|FELIPE SERTANEJO|PL|2
36|DE|22380|RENAN PAES|PL|2
36|DE|22444|TENENTE COIMBRA|PL|2
36|DE|50700|SOFIA FAVERO|PSOL|2
36|DE|50789|CARLOS GIANNAZI|PSOL|2
36|DE|13|legenda|PT|2
36|DE|10111|RUI ALVES|REPUBLICANOS|1
36|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
36|DE|11111|DANILO JOAN|PP|1
36|DE|13013|ISABELLY CARVALHO|PT|1
36|DE|13114|ENIO TATTO|PT|1
36|DE|13180|DUDA HIDALGO|PT|1
36|DE|13555|SIMÃO PEDRO|PT|1
36|DE|13913|NEON CUNHA|PT|1
36|DE|15050|JULINHO CASARES|MDB|1
36|DE|15300|ITAMAR BORGES|MDB|1
36|DE|15363|REINALDO ALGUZ|MDB|1
36|DE|20007|DR. EDSON DA PAIOL|PODE|1
36|DE|20100|RICARDO FRANÇA|PODE|1
36|DE|20200|ROGERIO LINS|PODE|1
36|DE|20260|WILLIAM SANCHES|PODE|1
36|DE|20700|RAPHAEL FERRIS|PODE|1
36|DE|22138|CONTE LOPES|PL|1
36|DE|22190|CORONEL PAGANOTTO|PL|1
36|DE|22222|MARCOS DAMASIO|PL|1
36|DE|22522|LETICIA AGUIAR|PL|1
36|DE|22822|PUGINA|PL|1
36|DE|22999|ROGÉRIO FRANCO|PL|1
36|DE|30777|ENG. CATHARINA DONATO|NOVO|1
36|DE|40777|MARIANA CALSA|PSB|1
36|DE|44004|DELEGADA MARIA CORSATO|UNIÃO|1
36|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
36|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
36|DE|50100|MARIANA CONTI|PSOL|1
36|DE|55192|DR AGNALDO PISCOPO|PSD|1
36|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
36|DE|55550|DELEGADA RAQUEL|PSD|1
36|DE|77012|GOLEIRO SERGIO|SOLIDARIEDADE|1
36|DE|10|legenda|REPUBLICANOS|1
36|DE|40|legenda|PSB|1
36|DE|77|legenda|SOLIDARIEDADE|1
39|DF|2277|MIGUEL LOMBARDI|PL|67
39|DF|2211|LUCAS PAVANATO|PL|14
39|DF||branco||13
39|DF|1088|BETINHO NEVES|REPUBLICANOS|9
39|DF|1319|PEDRO TOURINHO|PT|9
39|DF|1550|JOÃO CURY|MDB|7
39|DF|2274|JEFFERSON CAMPOS|PL|7
39|DF|1110|SARGENTO NANTES|PP|5
39|DF|4000|JONAS DONIZETTE|PSB|4
39|DF|22|legenda|PL|4
39|DF|1111|MAURICIO NEVES|PP|3
39|DF|2011|DELEGADO BRUNO LIMA|PODE|3
39|DF|2044|MARANGONI|PODE|3
39|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
39|DF|4040|TABATA AMARAL|PSB|3
39|DF|5000|SÂMIA BOMFIM|PSOL|3
39|DF|5515|SAULO PEDROSO|PSD|3
39|DF|5525|BARJAS NEGRI|PSD|3
39|DF|7011|TATIANE LOPES PROTETORA|AVANTE|3
39|DF||nulo||3
39|DF|1199|VITORIA SOUZA|PP|2
39|DF|1355|MOISES SELERGES|PT|2
39|DF|1380|JILMAR TATTO|PT|2
39|DF|1414|KIM KATAGUIRI|MISSÃO|2
39|DF|1536|ENRICO MISASI|MDB|2
39|DF|2007|FELIPE BECARI|PODE|2
39|DF|2270|PASTOR MARCO FELICIANO|PL|2
39|DF|2290|TATIANE COSTA|PL|2
39|DF|5005|GUILHERME CORTEZ|PSOL|2
39|DF|5070|ERIKA HILTON|PSOL|2
39|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
39|DF|5555|ELEUSES PAIVA|PSD|2
39|DF|13|legenda|PT|2
39|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
39|DF|1001|TOME ABDUCH|REPUBLICANOS|1
39|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
39|DF|1312|ALEX MINDUIN|PT|1
39|DF|1323|MARCIA LIA|PT|1
39|DF|1325|JOAO PAULO CUNHA|PT|1
39|DF|1333|JULIANA CARDOSO|PT|1
39|DF|1353|NILTO TATTO|PT|1
39|DF|1358|ALENCAR SANTANA|PT|1
39|DF|1368|ZÉ DIRCEU|PT|1
39|DF|1373|NABIL BONDUKI|PT|1
39|DF|1399|THIAGO DOS REIS|PT|1
39|DF|1505|CAPITÃO SOLANO|MDB|1
39|DF|1526|RICHARD SELVAGEM|MDB|1
39|DF|1800|MARCO MARTINS|REDE|1
39|DF|1888|THIAGO ÁVILA|REDE|1
39|DF|2020|RENATA ABREU|PODE|1
39|DF|2022|GILBERTO NASCIMENTO|PODE|1
39|DF|2034|DOUGLAS VIEGAS|PODE|1
39|DF|2040|ANTONIO CARLOS RODRIGUES|PODE|1
39|DF|2200|CAPITÃO AUGUSTO|PL|1
39|DF|2222|RENATO BOLSONARO|PL|1
39|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
39|DF|4004|ANDREA WERNER|PSB|1
39|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
39|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
39|DF|5553|ELIEL MIRANDA|PSD|1
39|DF|5588|VINICIUS MARCHESE|PSD|1
39|DF|7001|TEN. TORRES PÇA DE CARREIRA|AVANTE|1
39|DF|15|legenda|MDB|1
39|DF|18|legenda|REDE|1
39|DF|40|legenda|PSB|1
39|DE|44000|RAFA ZIMBALDI|UNIÃO|29
39|DE|22001|FRANCO SARDELLI|PL|16
39|DE||branco||14
39|DE|22011|EDUARDA CAMPOPIANO|PL|12
39|DE|10888|DRA. MAYRA|REPUBLICANOS|11
39|DE|22777|ALEX MADUREIRA|PL|11
39|DE|13123|PROFESSORA BEBEL|PT|10
39|DE|13121|ANA PERUGINI|PT|7
39|DE|22577|ELIAS DE MADUREIRA|PL|7
39|DE|22747|LUCAS FLORES|PL|7
39|DE|55015|EVERTON FERREIRA|PSD|6
39|DE|20077|DU CAZELLATO|PODE|5
39|DE|44007|FELIPE FRANCO|UNIÃO|5
39|DE|55025|RÔMULO RIPPA|PSD|5
39|DE|11111|DANILO JOAN|PP|4
39|DE|11911|SARGENTO CASTRO|PP|4
39|DE|13133|EDUARDO SUPLICY|PT|4
39|DE|15580|DR MARCELO ROSSI|MDB|4
39|DE||nulo||4
39|DE|13|legenda|PT|4
39|DE|22|legenda|PL|4
39|DE|10999|MOLINA|REPUBLICANOS|3
39|DE|15456|SANDRA SANTANA|MDB|3
39|DE|40777|MARIANA CALSA|PSB|3
39|DE|55955|GUSTAVO REIS|PSD|3
39|DE|10153|LUCAS CARDOSO|REPUBLICANOS|2
39|DE|13310|MARCOLINO|PT|2
39|DE|15363|REINALDO ALGUZ|MDB|2
39|DE|22444|TENENTE COIMBRA|PL|2
39|DE|30190|VETERANO GIMENES|NOVO|2
39|DE|11|legenda|PP|2
39|DE|40|legenda|PSB|2
39|DE|44|legenda|UNIÃO|2
39|DE|11222|CANTOR ALISSON SANTOS|PP|1
39|DE|12111|RONALDO CATIREIRO|PDT|1
39|DE|13114|ENIO TATTO|PT|1
39|DE|13116|MARIA PAULA|PT|1
39|DE|13555|SIMÃO PEDRO|PT|1
39|DE|14014|RAFA MINATO|MISSÃO|1
39|DE|15123|LÉO OLIVEIRA|MDB|1
39|DE|20259|DR. PAULO SERRA|PODE|1
39|DE|22042|GUERLI HERZOG|PL|1
39|DE|22111|THOMAZ HENRIQUE|PL|1
39|DE|22202|MARCELO BOLSONARO|PL|1
39|DE|22221|VAL DEMARCHI|PL|1
39|DE|22222|MARCOS DAMASIO|PL|1
39|DE|22922|VALERIA BOLSONARO|PL|1
39|DE|22999|ROGÉRIO FRANCO|PL|1
39|DE|40000|ABIDAN HENRIQUE|PSB|1
39|DE|40121|PROF. SARTI|PSB|1
39|DE|40444|MARINA BRAGANTE|PSB|1
39|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
39|DE|45777|DRA. DAMARIS MOURA|PSDB|1
39|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
39|DE|50110|EDIANE MARIA|PSOL|1
39|DE|50789|CARLOS GIANNAZI|PSOL|1
39|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
39|DE|55548|ALESSANDRO DO CPP|PSD|1
39|DE|18|legenda|REDE|1
40|DF|2277|MIGUEL LOMBARDI|PL|66
40|DF|2211|LUCAS PAVANATO|PL|25
40|DF|1088|BETINHO NEVES|REPUBLICANOS|11
40|DF|2274|JEFFERSON CAMPOS|PL|11
40|DF|1319|PEDRO TOURINHO|PT|9
40|DF||branco||7
40|DF|2209|ROGÉRIO DE MADUREIRA|PL|6
40|DF|2026|ANA CAROLINA OLIVEIRA|PODE|4
40|DF|5515|SAULO PEDROSO|PSD|4
40|DF|1414|KIM KATAGUIRI|MISSÃO|3
40|DF|1550|JOÃO CURY|MDB|3
40|DF|2011|DELEGADO BRUNO LIMA|PODE|3
40|DF|2044|MARANGONI|PODE|3
40|DF|2222|RENATO BOLSONARO|PL|3
40|DF|5000|SÂMIA BOMFIM|PSOL|3
40|DF|5005|GUILHERME CORTEZ|PSOL|3
40|DF|5525|BARJAS NEGRI|PSD|3
40|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
40|DF|1022|MARIA ROSAS|REPUBLICANOS|2
40|DF|1111|MAURICIO NEVES|PP|2
40|DF|1398|PAULO TEIXEIRA|PT|2
40|DF|2000|DELEGADO PALUMBO|PODE|2
40|DF|4040|TABATA AMARAL|PSB|2
40|DF|5070|ERIKA HILTON|PSOL|2
40|DF|7077|GERALDO LUÍS|AVANTE|2
40|DF||nulo||2
40|DF|22|legenda|PL|2
40|DF|1001|TOME ABDUCH|REPUBLICANOS|1
40|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
40|DF|1110|SARGENTO NANTES|PP|1
40|DF|1322|ARLINDO CHINAGLIA|PT|1
40|DF|1323|MARCIA LIA|PT|1
40|DF|1353|NILTO TATTO|PT|1
40|DF|1385|DIEGO TURATO|PT|1
40|DF|1390|VICENTINHO|PT|1
40|DF|1400|ANA HERING|MISSÃO|1
40|DF|1477|GUTO ZACARIAS|MISSÃO|1
40|DF|1505|CAPITÃO SOLANO|MDB|1
40|DF|1540|DENIS ANDIA|MDB|1
40|DF|2020|RENATA ABREU|PODE|1
40|DF|2077|RODRIGO GAMBALE|PODE|1
40|DF|2206|BABI MENDES|PL|1
40|DF|2208|MARIO FRIAS|PL|1
40|DF|2233|PAULO FREIRE|PL|1
40|DF|2238|TENENTE NASCIMENTO|PL|1
40|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
40|DF|2255|DRA. SANDRA TADEU|PL|1
40|DF|2270|PASTOR MARCO FELICIANO|PL|1
40|DF|2288|MAJOR MECCA|PL|1
40|DF|2507|CABO RENATO ABDALA|PRD|1
40|DF|3066|MILTON DANTUNES|NOVO|1
40|DF|4094|PESCADOR LUCAS DA ORLANDINA|PSB|1
40|DF|4422|DELEGADO DA CUNHA|UNIÃO|1
40|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
40|DF|5077|LUCIANA GATTI|PSOL|1
40|DF|5513|NATHALIA FREITAS|PSD|1
40|DF|5533|PAULO ALEXANDRE BARBOSA|PSD|1
40|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
40|DF|7060|DAVID CORRÊA DEFESA CONSUMIDOR|AVANTE|1
40|DF|11|legenda|PP|1
40|DF|13|legenda|PT|1
40|DF|40|legenda|PSB|1
40|DE|44000|RAFA ZIMBALDI|UNIÃO|23
40|DE|22001|FRANCO SARDELLI|PL|21
40|DE|22777|ALEX MADUREIRA|PL|15
40|DE|22011|EDUARDA CAMPOPIANO|PL|14
40|DE|22747|LUCAS FLORES|PL|13
40|DE|13123|PROFESSORA BEBEL|PT|12
40|DE||branco||12
40|DE|10888|DRA. MAYRA|REPUBLICANOS|7
40|DE|22577|ELIAS DE MADUREIRA|PL|7
40|DE|55025|RÔMULO RIPPA|PSD|7
40|DE|22|legenda|PL|6
40|DE|22444|TENENTE COIMBRA|PL|5
40|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
40|DE|13121|ANA PERUGINI|PT|3
40|DE|15456|SANDRA SANTANA|MDB|3
40|DE|20077|DU CAZELLATO|PODE|3
40|DE|22222|MARCOS DAMASIO|PL|3
40|DE|55015|EVERTON FERREIRA|PSD|3
40|DE|13|legenda|PT|3
40|DE|11111|DANILO JOAN|PP|2
40|DE|13013|ISABELLY CARVALHO|PT|2
40|DE|13133|EDUARDO SUPLICY|PT|2
40|DE|15580|DR MARCELO ROSSI|MDB|2
40|DE|15777|PR ANDRE BUENO|MDB|2
40|DE|22038|PAULO KOGOS|PL|2
40|DE|22111|THOMAZ HENRIQUE|PL|2
40|DE|50100|MARIANA CONTI|PSOL|2
40|DE|55955|GUSTAVO REIS|PSD|2
40|DE||nulo||2
40|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
40|DE|10321|SEBASTIÃO SANTOS|REPUBLICANOS|1
40|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
40|DE|11222|CANTOR ALISSON SANTOS|PP|1
40|DE|13116|MARIA PAULA|PT|1
40|DE|13290|LEANDRO SOARES|PT|1
40|DE|13313|BETE SIRAQUE|PT|1
40|DE|13555|SIMÃO PEDRO|PT|1
40|DE|14016|KAREN GREGORIS|MISSÃO|1
40|DE|14321|RAPHAELA SPADI|MISSÃO|1
40|DE|14444|CABO PINHEIRO|MISSÃO|1
40|DE|14777|RAFAEL MACRIS|MISSÃO|1
40|DE|15363|REINALDO ALGUZ|MDB|1
40|DE|20001|DELEGADO CRISTIANO|PODE|1
40|DE|20259|DR. PAULO SERRA|PODE|1
40|DE|20650|IVAN SILVA|PODE|1
40|DE|20700|RAPHAEL FERRIS|PODE|1
40|DE|22022|CAPITÃO MOSART|PL|1
40|DE|22138|CONTE LOPES|PL|1
40|DE|22190|CORONEL PAGANOTTO|PL|1
40|DE|22380|RENAN PAES|PL|1
40|DE|22900|TENENTE BAHIA|PL|1
40|DE|22999|ROGÉRIO FRANCO|PL|1
40|DE|23234|VINI OLIVEIRA|CIDADANIA|1
40|DE|25678|ALAN LEAL|PRD|1
40|DE|40040|VANESSA ZIOTTI|PSB|1
40|DE|40111|FÁBIO JABA|PSB|1
40|DE|44007|FELIPE FRANCO|UNIÃO|1
40|DE|50700|SOFIA FAVERO|PSOL|1
40|DE|55065|TRIPOLI|PSD|1
40|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
40|DE|55400|MARTA COSTA|PSD|1
40|DE|10|legenda|REPUBLICANOS|1
40|DE|11|legenda|PP|1
40|DE|14|legenda|MISSÃO|1
40|DE|23|legenda|CIDADANIA|1
40|DE|25|legenda|PRD|1
40|DE|40|legenda|PSB|1
40|DE|44|legenda|UNIÃO|1
41|DF|2277|MIGUEL LOMBARDI|PL|80
41|DF|2211|LUCAS PAVANATO|PL|32
41|DF||branco||15
41|DF|1088|BETINHO NEVES|REPUBLICANOS|13
41|DF|5070|ERIKA HILTON|PSOL|12
41|DF|2274|JEFFERSON CAMPOS|PL|9
41|DF|1110|SARGENTO NANTES|PP|8
41|DF|1550|JOÃO CURY|MDB|8
41|DF|1319|PEDRO TOURINHO|PT|7
41|DF|2209|ROGÉRIO DE MADUREIRA|PL|7
41|DF|2222|RENATO BOLSONARO|PL|5
41|DF|5000|SÂMIA BOMFIM|PSOL|5
41|DF|5515|SAULO PEDROSO|PSD|5
41|DF|2007|FELIPE BECARI|PODE|4
41|DF|2011|DELEGADO BRUNO LIMA|PODE|4
41|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|4
41|DF||nulo||4
41|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
41|DF|1414|KIM KATAGUIRI|MISSÃO|3
41|DF|2026|ANA CAROLINA OLIVEIRA|PODE|3
41|DF|2233|PAULO FREIRE|PL|3
41|DF|4040|TABATA AMARAL|PSB|3
41|DF|1358|ALENCAR SANTANA|PT|2
41|DF|1398|PAULO TEIXEIRA|PT|2
41|DF|1400|ANA HERING|MISSÃO|2
41|DF|1526|RICHARD SELVAGEM|MDB|2
41|DF|2044|MARANGONI|PODE|2
41|DF|2270|PASTOR MARCO FELICIANO|PL|2
41|DF|4000|JONAS DONIZETTE|PSB|2
41|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
41|DF|5523|CARLOS MOURA - MAGRÃO|PSD|2
41|DF|5525|BARJAS NEGRI|PSD|2
41|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
41|DF|1001|TOME ABDUCH|REPUBLICANOS|1
41|DF|1002|MARCO VINHOLI|REPUBLICANOS|1
41|DF|1199|VITORIA SOUZA|PP|1
41|DF|1322|ARLINDO CHINAGLIA|PT|1
41|DF|1377|RUTH LOPES|PT|1
41|DF|1536|ENRICO MISASI|MDB|1
41|DF|2020|RENATA ABREU|PODE|1
41|DF|2206|BABI MENDES|PL|1
41|DF|2220|GIL DINIZ|PL|1
41|DF|2250|MAJOR VITOR SANTOS|PL|1
41|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
41|DF|2299|MARCIO ALVINO|PL|1
41|DF|4415|DR. PACHECO|UNIÃO|1
41|DF|5502|MARZAGÃO|PSD|1
41|DF|5553|ELIEL MIRANDA|PSD|1
41|DF|7070|PADRE SILVIO ANDREI|AVANTE|1
41|DF|16|legenda|PSTU|1
41|DF|50|legenda|PSOL|1
41|DE|22001|FRANCO SARDELLI|PL|29
41|DE|22011|EDUARDA CAMPOPIANO|PL|29
41|DE||branco||18
41|DE|44000|RAFA ZIMBALDI|UNIÃO|17
41|DE|22777|ALEX MADUREIRA|PL|16
41|DE|22747|LUCAS FLORES|PL|10
41|DE|44007|FELIPE FRANCO|UNIÃO|10
41|DE|55025|RÔMULO RIPPA|PSD|9
41|DE|55015|EVERTON FERREIRA|PSD|8
41|DE|13123|PROFESSORA BEBEL|PT|7
41|DE|22577|ELIAS DE MADUREIRA|PL|6
41|DE|10888|DRA. MAYRA|REPUBLICANOS|5
41|DE|13121|ANA PERUGINI|PT|5
41|DE|15456|SANDRA SANTANA|MDB|5
41|DE||nulo||5
41|DE|13133|EDUARDO SUPLICY|PT|4
41|DE|50700|SOFIA FAVERO|PSOL|4
41|DE|22110|FELIPE SERTANEJO|PL|3
41|DE|22138|CONTE LOPES|PL|3
41|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|3
41|DE|55400|MARTA COSTA|PSD|3
41|DE|22|legenda|PL|3
41|DE|11111|DANILO JOAN|PP|2
41|DE|11911|SARGENTO CASTRO|PP|2
41|DE|14110|ISIS DELBONI|MISSÃO|2
41|DE|22012|JULIO CESAR|PL|2
41|DE|22100|BRUNO ZAMBELLI|PL|2
41|DE|22190|CORONEL PAGANOTTO|PL|2
41|DE|22300|LISBOA|PL|2
41|DE|22444|TENENTE COIMBRA|PL|2
41|DE|22822|PUGINA|PL|2
41|DE|22922|VALERIA BOLSONARO|PL|2
41|DE|55955|GUSTAVO REIS|PSD|2
41|DE|10|legenda|REPUBLICANOS|2
41|DE|40|legenda|PSB|2
41|DE|10000|JORGE WILSON XERIFE CONSUMIDOR|REPUBLICANOS|1
41|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
41|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
41|DE|10999|MOLINA|REPUBLICANOS|1
41|DE|11000|DELEGADO MESQUITA|PP|1
41|DE|11222|CANTOR ALISSON SANTOS|PP|1
41|DE|13013|ISABELLY CARVALHO|PT|1
41|DE|13114|ENIO TATTO|PT|1
41|DE|13290|LEANDRO SOARES|PT|1
41|DE|13310|MARCOLINO|PT|1
41|DE|13633|LEONARDO GRANDINI|PT|1
41|DE|14000|RENATO BATTISTA|MISSÃO|1
41|DE|14777|RAFAEL MACRIS|MISSÃO|1
41|DE|15007|WALLACE BRUNO|MDB|1
41|DE|15300|ITAMAR BORGES|MDB|1
41|DE|15580|DR MARCELO ROSSI|MDB|1
41|DE|20007|DR. EDSON DA PAIOL|PODE|1
41|DE|20077|DU CAZELLATO|PODE|1
41|DE|20100|RICARDO FRANÇA|PODE|1
41|DE|20200|ROGERIO LINS|PODE|1
41|DE|20650|IVAN SILVA|PODE|1
41|DE|22025|CORONEL AMÉRICO|PL|1
41|DE|22088|TENENTE NILTON|PL|1
41|DE|22111|THOMAZ HENRIQUE|PL|1
41|DE|22221|VAL DEMARCHI|PL|1
41|DE|22222|MARCOS DAMASIO|PL|1
41|DE|22256|SANDRA PETITTO|PL|1
41|DE|22322|DANI ALONSO|PL|1
41|DE|22380|RENAN PAES|PL|1
41|DE|22700|MARCELO AGUIAR|PL|1
41|DE|25678|ALAN LEAL|PRD|1
41|DE|25777|LEO RODRIGUES|PRD|1
41|DE|30111|GERSON PIRES|NOVO|1
41|DE|30123|HENRIQUE KRIGNER|NOVO|1
41|DE|30190|VETERANO GIMENES|NOVO|1
41|DE|40444|MARINA BRAGANTE|PSB|1
41|DE|40777|MARIANA CALSA|PSB|1
41|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
41|DE|45777|DRA. DAMARIS MOURA|PSDB|1
41|DE|50100|MARIANA CONTI|PSOL|1
41|DE|50110|EDIANE MARIA|PSOL|1
41|DE|50500|DÉBORA CAMILO|PSOL|1
41|DE|50789|CARLOS GIANNAZI|PSOL|1
41|DE|55250|WAGNÃO|PSD|1
41|DE|11|legenda|PP|1
41|DE|13|legenda|PT|1
41|DE|20|legenda|PODE|1
41|DE|23|legenda|CIDADANIA|1
41|DE|44|legenda|UNIÃO|1
45|DF|2277|MIGUEL LOMBARDI|PL|72
45|DF|2211|LUCAS PAVANATO|PL|26
45|DF||branco||20
45|DF||nulo||10
45|DF|2274|JEFFERSON CAMPOS|PL|9
45|DF|1088|BETINHO NEVES|REPUBLICANOS|8
45|DF|1319|PEDRO TOURINHO|PT|6
45|DF|1414|KIM KATAGUIRI|MISSÃO|6
45|DF|1550|JOÃO CURY|MDB|6
45|DF|2233|PAULO FREIRE|PL|6
45|DF|5070|ERIKA HILTON|PSOL|6
45|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|5
45|DF|1110|SARGENTO NANTES|PP|4
45|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
45|DF|4411|FAUSTO PINATO|UNIÃO|4
45|DF|5000|SÂMIA BOMFIM|PSOL|4
45|DF|5515|SAULO PEDROSO|PSD|4
45|DF|2020|RENATA ABREU|PODE|3
45|DF|5005|GUILHERME CORTEZ|PSOL|3
45|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|3
45|DF|1022|MARIA ROSAS|REPUBLICANOS|2
45|DF|1380|JILMAR TATTO|PT|2
45|DF|1399|THIAGO DOS REIS|PT|2
45|DF|2044|MARANGONI|PODE|2
45|DF|2222|RENATO BOLSONARO|PL|2
45|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
45|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|2
45|DF|4400|PASTORA SANDRA ALVES|UNIÃO|2
45|DF|5512|CARLOS BEZERRA JR.|PSD|2
45|DF|1010|MARCOS PEREIRA|REPUBLICANOS|1
45|DF|1070|SIKERA JR|REPUBLICANOS|1
45|DF|1111|MAURICIO NEVES|PP|1
45|DF|1114|ANDRE MALDONADO|PP|1
45|DF|1133|VICTOR RUIZ|PP|1
45|DF|1313|RUI FALCÃO|PT|1
45|DF|1358|ALENCAR SANTANA|PT|1
45|DF|1390|VICENTINHO|PT|1
45|DF|1477|GUTO ZACARIAS|MISSÃO|1
45|DF|1530|DR RICARDO YOSHIO|MDB|1
45|DF|1580|FABIO TERUEL|MDB|1
45|DF|1587|SARGENTO GERMANO|MDB|1
45|DF|2007|FELIPE BECARI|PODE|1
45|DF|2011|DELEGADO BRUNO LIMA|PODE|1
45|DF|2022|GILBERTO NASCIMENTO|PODE|1
45|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
45|DF|2070|FRANK AGUIAR|PODE|1
45|DF|2077|RODRIGO GAMBALE|PODE|1
45|DF|2200|CAPITÃO AUGUSTO|PL|1
45|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
45|DF|4001|SAMUEL ENFERMEIRO|PSB|1
45|DF|4094|PESCADOR LUCAS DA ORLANDINA|PSB|1
45|DF|4343|NANCY THAME|PV|1
45|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
45|DF|5502|MARZAGÃO|PSD|1
45|DF|5560|RACHEL SHEHERAZADE|PSD|1
45|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
45|DF|13|legenda|PT|1
45|DF|30|legenda|NOVO|1
45|DE||branco||24
45|DE|22001|FRANCO SARDELLI|PL|22
45|DE|22011|EDUARDA CAMPOPIANO|PL|19
45|DE|44000|RAFA ZIMBALDI|UNIÃO|18
45|DE|22777|ALEX MADUREIRA|PL|12
45|DE|13123|PROFESSORA BEBEL|PT|11
45|DE|22747|LUCAS FLORES|PL|10
45|DE|55025|RÔMULO RIPPA|PSD|10
45|DE||nulo||10
45|DE|44007|FELIPE FRANCO|UNIÃO|8
45|DE|55015|EVERTON FERREIRA|PSD|7
45|DE|22444|TENENTE COIMBRA|PL|6
45|DE|55400|MARTA COSTA|PSD|6
45|DE|40777|MARIANA CALSA|PSB|5
45|DE|22|legenda|PL|5
45|DE|22110|FELIPE SERTANEJO|PL|4
45|DE|10888|DRA. MAYRA|REPUBLICANOS|3
45|DE|13013|ISABELLY CARVALHO|PT|3
45|DE|20077|DU CAZELLATO|PODE|3
45|DE|22138|CONTE LOPES|PL|3
45|DE|22577|ELIAS DE MADUREIRA|PL|3
45|DE|50789|CARLOS GIANNAZI|PSOL|3
45|DE|40|legenda|PSB|3
45|DE|44|legenda|UNIÃO|3
45|DE|10100|RENATA SENE|REPUBLICANOS|2
45|DE|11111|DANILO JOAN|PP|2
45|DE|13121|ANA PERUGINI|PT|2
45|DE|14014|RAFA MINATO|MISSÃO|2
45|DE|20200|ROGERIO LINS|PODE|2
45|DE|22100|BRUNO ZAMBELLI|PL|2
45|DE|22380|RENAN PAES|PL|2
45|DE|50555|LUIZA ERUNDINA|PSOL|2
45|DE|50700|SOFIA FAVERO|PSOL|2
45|DE|11|legenda|PP|2
45|DE|13|legenda|PT|2
45|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
45|DE|10555|VINICIUS AITH|REPUBLICANOS|1
45|DE|10999|MOLINA|REPUBLICANOS|1
45|DE|11911|SARGENTO CASTRO|PP|1
45|DE|12345|ISADORA BRIZOLA|PDT|1
45|DE|13113|MEIRE SILVA|PT|1
45|DE|13133|EDUARDO SUPLICY|PT|1
45|DE|13180|DUDA HIDALGO|PT|1
45|DE|13310|MARCOLINO|PT|1
45|DE|13633|LEONARDO GRANDINI|PT|1
45|DE|14000|RENATO BATTISTA|MISSÃO|1
45|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
45|DE|15300|ITAMAR BORGES|MDB|1
45|DE|15456|SANDRA SANTANA|MDB|1
45|DE|15580|DR MARCELO ROSSI|MDB|1
45|DE|20007|DR. EDSON DA PAIOL|PODE|1
45|DE|22007|DANILO BALAS|PL|1
45|DE|22051|FABIANA BOLSONARO|PL|1
45|DE|22111|THOMAZ HENRIQUE|PL|1
45|DE|22190|CORONEL PAGANOTTO|PL|1
45|DE|22300|LISBOA|PL|1
45|DE|22922|VALERIA BOLSONARO|PL|1
45|DE|44555|DOUGLAS GARCIA|UNIÃO|1
45|DE|45000|ANDRÉ BANDEIRA|PSDB|1
45|DE|50100|MARIANA CONTI|PSOL|1
45|DE|55000|THAMMY MIRANDA|PSD|1
45|DE|55192|DR AGNALDO PISCOPO|PSD|1
45|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
45|DE|55955|GUSTAVO REIS|PSD|1
45|DE|77800|DOUTOR FRAN|SOLIDARIEDADE|1
45|DE|18|legenda|REDE|1
45|DE|20|legenda|PODE|1
45|DE|30|legenda|NOVO|1
46|DF|2277|MIGUEL LOMBARDI|PL|82
46|DF|2211|LUCAS PAVANATO|PL|15
46|DF||branco||14
46|DF|1088|BETINHO NEVES|REPUBLICANOS|7
46|DF||nulo||7
46|DF|2011|DELEGADO BRUNO LIMA|PODE|6
46|DF|1550|JOÃO CURY|MDB|5
46|DF|5070|ERIKA HILTON|PSOL|5
46|DF|1110|SARGENTO NANTES|PP|4
46|DF|1319|PEDRO TOURINHO|PT|4
46|DF|1414|KIM KATAGUIRI|MISSÃO|4
46|DF|2274|JEFFERSON CAMPOS|PL|4
46|DF|4040|TABATA AMARAL|PSB|4
46|DF|5000|SÂMIA BOMFIM|PSOL|4
46|DF|5005|GUILHERME CORTEZ|PSOL|4
46|DF|1313|RUI FALCÃO|PT|3
46|DF|2044|MARANGONI|PODE|3
46|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
46|DF|2222|RENATO BOLSONARO|PL|3
46|DF|5515|SAULO PEDROSO|PSD|3
46|DF|5525|BARJAS NEGRI|PSD|3
46|DF|1011|GUILHERME PIAI|REPUBLICANOS|2
46|DF|1022|MARIA ROSAS|REPUBLICANOS|2
46|DF|1133|VICTOR RUIZ|PP|2
46|DF|1358|ALENCAR SANTANA|PT|2
46|DF|2206|BABI MENDES|PL|2
46|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
46|DF|4000|JONAS DONIZETTE|PSB|2
46|DF|5088|SÔNIA GUAJAJARA|PSOL|2
46|DF|5553|ELIEL MIRANDA|PSD|2
46|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
46|DF|13|legenda|PT|2
46|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
46|DF|1100|CORONEL TELHADA|PP|1
46|DF|1111|MAURICIO NEVES|PP|1
46|DF|1199|VITORIA SOUZA|PP|1
46|DF|1302|LUNA ZARATTINI|PT|1
46|DF|1351|REIS|PT|1
46|DF|1353|NILTO TATTO|PT|1
46|DF|1368|ZÉ DIRCEU|PT|1
46|DF|1380|JILMAR TATTO|PT|1
46|DF|1398|PAULO TEIXEIRA|PT|1
46|DF|1400|ANA HERING|MISSÃO|1
46|DF|1555|ORLANDO MORANDO|MDB|1
46|DF|2000|DELEGADO PALUMBO|PODE|1
46|DF|2020|RENATA ABREU|PODE|1
46|DF|2025|CHRIS PEREIRA|PODE|1
46|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
46|DF|2204|DIOGO FORJAZ|PL|1
46|DF|2208|MARIO FRIAS|PL|1
46|DF|2220|GIL DINIZ|PL|1
46|DF|2232|TIEMI NEVOEIRO|PL|1
46|DF|2275|SOPHIA BARCLAY|PL|1
46|DF|2288|MAJOR MECCA|PL|1
46|DF|2777|RODRIGO MORAES|DC|1
46|DF|4343|NANCY THAME|PV|1
46|DF|4344|PROF JEANGRAFIA|PV|1
46|DF|4410|SIRLANGE MANGA|UNIÃO|1
46|DF|4411|FAUSTO PINATO|UNIÃO|1
46|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
46|DF|5512|CARLOS BEZERRA JR.|PSD|1
46|DF|7000|HAGARA DO PÃO DE QUEIJO|AVANTE|1
46|DF|7001|TEN. TORRES PÇA DE CARREIRA|AVANTE|1
46|DF|11|legenda|PP|1
46|DF|18|legenda|REDE|1
46|DF|22|legenda|PL|1
46|DF|36|legenda|AGIR|1
46|DE|22001|FRANCO SARDELLI|PL|29
46|DE|44000|RAFA ZIMBALDI|UNIÃO|22
46|DE|22777|ALEX MADUREIRA|PL|16
46|DE|22011|EDUARDA CAMPOPIANO|PL|14
46|DE||branco||12
46|DE|55015|EVERTON FERREIRA|PSD|10
46|DE|10888|DRA. MAYRA|REPUBLICANOS|9
46|DE|13123|PROFESSORA BEBEL|PT|7
46|DE||nulo||7
46|DE|22|legenda|PL|6
46|DE|13133|EDUARDO SUPLICY|PT|5
46|DE|22577|ELIAS DE MADUREIRA|PL|5
46|DE|55025|RÔMULO RIPPA|PSD|5
46|DE|13121|ANA PERUGINI|PT|4
46|DE|15300|ITAMAR BORGES|MDB|4
46|DE|22747|LUCAS FLORES|PL|4
46|DE|44007|FELIPE FRANCO|UNIÃO|4
46|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|4
46|DE|10999|MOLINA|REPUBLICANOS|3
46|DE|11111|DANILO JOAN|PP|3
46|DE|20077|DU CAZELLATO|PODE|3
46|DE|22110|FELIPE SERTANEJO|PL|3
46|DE|22444|TENENTE COIMBRA|PL|3
46|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
46|DE|12345|ISADORA BRIZOLA|PDT|2
46|DE|13114|ENIO TATTO|PT|2
46|DE|13290|LEANDRO SOARES|PT|2
46|DE|13633|LEONARDO GRANDINI|PT|2
46|DE|15580|DR MARCELO ROSSI|MDB|2
46|DE|20101|CLARICE GANEM|PODE|2
46|DE|22222|MARCOS DAMASIO|PL|2
46|DE|22411|RODRIGO MORAES|PL|2
46|DE|50500|DÉBORA CAMILO|PSOL|2
46|DE|50789|CARLOS GIANNAZI|PSOL|2
46|DE|18|legenda|REDE|2
46|DE|10118|ALESSANDRA MATTOS|REPUBLICANOS|1
46|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
46|DE|11911|SARGENTO CASTRO|PP|1
46|DE|12123|ROBINHO OLIVEIRA|PDT|1
46|DE|13019|PROF. MARCELO YOSHIDA|PT|1
46|DE|13110|BARBA|PT|1
46|DE|13310|MARCOLINO|PT|1
46|DE|13700|DONATO|PT|1
46|DE|14000|RENATO BATTISTA|MISSÃO|1
46|DE|14014|RAFA MINATO|MISSÃO|1
46|DE|15007|WALLACE BRUNO|MDB|1
46|DE|22038|PAULO KOGOS|PL|1
46|DE|22090|NINA BRAGA|PL|1
46|DE|22111|THOMAZ HENRIQUE|PL|1
46|DE|22190|CORONEL PAGANOTTO|PL|1
46|DE|22220|SONAIRA FERNANDES|PL|1
46|DE|22255|FILIPE SABARÁ|PL|1
46|DE|22300|LISBOA|PL|1
46|DE|22321|NANDO PINHEIRO|PL|1
46|DE|22322|DANI ALONSO|PL|1
46|DE|22380|RENAN PAES|PL|1
46|DE|22422|PAULO MANSUR|PL|1
46|DE|25111|CAROL BIOTO NPN|PRD|1
46|DE|40000|ABIDAN HENRIQUE|PSB|1
46|DE|40777|MARIANA CALSA|PSB|1
46|DE|44077|RAFAEL SARAIVA|UNIÃO|1
46|DE|45000|ANDRÉ BANDEIRA|PSDB|1
46|DE|45777|DRA. DAMARIS MOURA|PSDB|1
46|DE|50100|MARIANA CONTI|PSOL|1
46|DE|50700|SOFIA FAVERO|PSOL|1
46|DE|55555|ROGERIO NOGUEIRA|PSD|1
46|DE|55955|GUSTAVO REIS|PSD|1
46|DE|10|legenda|REPUBLICANOS|1
46|DE|12|legenda|PDT|1
46|DE|14|legenda|MISSÃO|1
46|DE|23|legenda|CIDADANIA|1
46|DE|40|legenda|PSB|1
46|DE|50|legenda|PSOL|1
47|DF|2277|MIGUEL LOMBARDI|PL|69
47|DF|2211|LUCAS PAVANATO|PL|23
47|DF||branco||20
47|DF|1088|BETINHO NEVES|REPUBLICANOS|15
47|DF|2209|ROGÉRIO DE MADUREIRA|PL|11
47|DF|2274|JEFFERSON CAMPOS|PL|11
47|DF|1319|PEDRO TOURINHO|PT|9
47|DF|2044|MARANGONI|PODE|8
47|DF|1550|JOÃO CURY|MDB|7
47|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|6
47|DF|1110|SARGENTO NANTES|PP|6
47|DF|2233|PAULO FREIRE|PL|5
47|DF|5070|ERIKA HILTON|PSOL|5
47|DF|5515|SAULO PEDROSO|PSD|5
47|DF|2030|DAVID RR SOARES|PODE|4
47|DF|2222|RENATO BOLSONARO|PL|4
47|DF||nulo||4
47|DF|1414|KIM KATAGUIRI|MISSÃO|3
47|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|3
47|DF|5555|ELEUSES PAIVA|PSD|3
47|DF|22|legenda|PL|3
47|DF|1022|MARIA ROSAS|REPUBLICANOS|2
47|DF|1353|NILTO TATTO|PT|2
47|DF|1380|JILMAR TATTO|PT|2
47|DF|2007|FELIPE BECARI|PODE|2
47|DF|2200|CAPITÃO AUGUSTO|PL|2
47|DF|4040|TABATA AMARAL|PSB|2
47|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
47|DF|13|legenda|PT|2
47|DF|1018|BUG DOS INSANOS|REPUBLICANOS|1
47|DF|1020|JOÃO GALASSI|REPUBLICANOS|1
47|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
47|DF|1111|MAURICIO NEVES|PP|1
47|DF|1117|ESNAR RIBEIRO|PP|1
47|DF|1313|RUI FALCÃO|PT|1
47|DF|1358|ALENCAR SANTANA|PT|1
47|DF|1398|PAULO TEIXEIRA|PT|1
47|DF|1526|RICHARD SELVAGEM|MDB|1
47|DF|1536|ENRICO MISASI|MDB|1
47|DF|1580|FABIO TERUEL|MDB|1
47|DF|2000|DELEGADO PALUMBO|PODE|1
47|DF|2010|BRUNO GANEM|PODE|1
47|DF|2011|DELEGADO BRUNO LIMA|PODE|1
47|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
47|DF|2208|MARIO FRIAS|PL|1
47|DF|2270|PASTOR MARCO FELICIANO|PL|1
47|DF|2288|MAJOR MECCA|PL|1
47|DF|3003|EDUARDO BORGO|NOVO|1
47|DF|3030|ADRIANA VENTURA|NOVO|1
47|DF|4000|JONAS DONIZETTE|PSB|1
47|DF|4343|NANCY THAME|PV|1
47|DF|4415|DR. PACHECO|UNIÃO|1
47|DF|4488|BAIANINHO DE MAUÁ|UNIÃO|1
47|DF|5000|SÂMIA BOMFIM|PSOL|1
47|DF|5077|LUCIANA GATTI|PSOL|1
47|DF|7060|DAVID CORRÊA DEFESA CONSUMIDOR|AVANTE|1
47|DF|7077|GERALDO LUÍS|AVANTE|1
47|DF|11|legenda|PP|1
47|DF|12|legenda|PDT|1
47|DF|45|legenda|PSDB|1
47|DE||branco||30
47|DE|44000|RAFA ZIMBALDI|UNIÃO|22
47|DE|22011|EDUARDA CAMPOPIANO|PL|19
47|DE|22001|FRANCO SARDELLI|PL|18
47|DE|22777|ALEX MADUREIRA|PL|14
47|DE|22577|ELIAS DE MADUREIRA|PL|13
47|DE|22747|LUCAS FLORES|PL|13
47|DE|10888|DRA. MAYRA|REPUBLICANOS|9
47|DE|22|legenda|PL|9
47|DE|20077|DU CAZELLATO|PODE|8
47|DE|13121|ANA PERUGINI|PT|7
47|DE||nulo||7
47|DE|22444|TENENTE COIMBRA|PL|5
47|DE|13123|PROFESSORA BEBEL|PT|4
47|DE|25678|ALAN LEAL|PRD|4
47|DE|44007|FELIPE FRANCO|UNIÃO|4
47|DE|55015|EVERTON FERREIRA|PSD|4
47|DE|55025|RÔMULO RIPPA|PSD|4
47|DE|55400|MARTA COSTA|PSD|4
47|DE|55955|GUSTAVO REIS|PSD|4
47|DE|11111|DANILO JOAN|PP|3
47|DE|11911|SARGENTO CASTRO|PP|3
47|DE|13013|ISABELLY CARVALHO|PT|3
47|DE|13290|LEANDRO SOARES|PT|3
47|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
47|DE|13133|EDUARDO SUPLICY|PT|2
47|DE|22022|CAPITÃO MOSART|PL|2
47|DE|22138|CONTE LOPES|PL|2
47|DE|44111|DANIEL SOARES|UNIÃO|2
47|DE|50700|SOFIA FAVERO|PSOL|2
47|DE|13|legenda|PT|2
47|DE|18|legenda|REDE|2
47|DE|10122|FELIPE CARMONA|REPUBLICANOS|1
47|DE|11222|CANTOR ALISSON SANTOS|PP|1
47|DE|13100|RICARDO ALESSANDRO|PT|1
47|DE|13180|DUDA HIDALGO|PT|1
47|DE|13310|MARCOLINO|PT|1
47|DE|13456|BETH SAHAO|PT|1
47|DE|13555|SIMÃO PEDRO|PT|1
47|DE|14014|RAFA MINATO|MISSÃO|1
47|DE|14222|CAIO SANTANA|MISSÃO|1
47|DE|15300|ITAMAR BORGES|MDB|1
47|DE|15363|REINALDO ALGUZ|MDB|1
47|DE|15456|SANDRA SANTANA|MDB|1
47|DE|15580|DR MARCELO ROSSI|MDB|1
47|DE|15777|PR ANDRE BUENO|MDB|1
47|DE|15780|MARCOS ZERBINI|MDB|1
47|DE|20007|DR. EDSON DA PAIOL|PODE|1
47|DE|20101|CLARICE GANEM|PODE|1
47|DE|20260|WILLIAM SANCHES|PODE|1
47|DE|20888|ALÊ DO POSTO|PODE|1
47|DE|22051|FABIANA BOLSONARO|PL|1
47|DE|22100|BRUNO ZAMBELLI|PL|1
47|DE|22110|FELIPE SERTANEJO|PL|1
47|DE|22111|THOMAZ HENRIQUE|PL|1
47|DE|22122|ISAAC ANTUNES|PL|1
47|DE|22380|RENAN PAES|PL|1
47|DE|22411|RODRIGO MORAES|PL|1
47|DE|22888|DELEGADA GRACIELA|PL|1
47|DE|40111|FÁBIO JABA|PSB|1
47|DE|40640|CAIO FRANÇA|PSB|1
47|DE|40777|MARIANA CALSA|PSB|1
47|DE|43043|ESTHER MORAES|PV|1
47|DE|44555|DOUGLAS GARCIA|UNIÃO|1
47|DE|50500|DÉBORA CAMILO|PSOL|1
47|DE|50555|LUIZA ERUNDINA|PSOL|1
47|DE|50900|MONICA DAS PRETAS|PSOL|1
47|DE|55022|NELSON HOSSRI|PSD|1
47|DE|55999|PERNOCA|PSD|1
47|DE|10|legenda|REPUBLICANOS|1
47|DE|20|legenda|PODE|1
47|DE|40|legenda|PSB|1
47|DE|50|legenda|PSOL|1
55|DF|2277|MIGUEL LOMBARDI|PL|90
55|DF|2211|LUCAS PAVANATO|PL|25
55|DF|1550|JOÃO CURY|MDB|10
55|DF||nulo||10
55|DF|5070|ERIKA HILTON|PSOL|9
55|DF|2274|JEFFERSON CAMPOS|PL|8
55|DF|1110|SARGENTO NANTES|PP|7
55|DF|1088|BETINHO NEVES|REPUBLICANOS|6
55|DF|1111|MAURICIO NEVES|PP|5
55|DF|2044|MARANGONI|PODE|5
55|DF|5515|SAULO PEDROSO|PSD|5
55|DF||branco||5
55|DF|1319|PEDRO TOURINHO|PT|4
55|DF|2222|RENATO BOLSONARO|PL|4
55|DF|5000|SÂMIA BOMFIM|PSOL|4
55|DF|1414|KIM KATAGUIRI|MISSÃO|3
55|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
55|DF|1022|MARIA ROSAS|REPUBLICANOS|2
55|DF|1353|NILTO TATTO|PT|2
55|DF|1358|ALENCAR SANTANA|PT|2
55|DF|1399|THIAGO DOS REIS|PT|2
55|DF|1536|ENRICO MISASI|MDB|2
55|DF|2000|DELEGADO PALUMBO|PODE|2
55|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
55|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
55|DF|4343|NANCY THAME|PV|2
55|DF|4404|SILVIO NAVARRO JORNALISTA|UNIÃO|2
55|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
55|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
55|DF|1001|TOME ABDUCH|REPUBLICANOS|1
55|DF|1278|ESTELA PIZA ROSSI|PDT|1
55|DF|1325|JOAO PAULO CUNHA|PT|1
55|DF|1380|JILMAR TATTO|PT|1
55|DF|1389|ALFREDINHO|PT|1
55|DF|1515|BALEIA ROSSI|MDB|1
55|DF|1526|RICHARD SELVAGEM|MDB|1
55|DF|2010|BRUNO GANEM|PODE|1
55|DF|2200|CAPITÃO AUGUSTO|PL|1
55|DF|2204|DIOGO FORJAZ|PL|1
55|DF|2206|BABI MENDES|PL|1
55|DF|2208|MARIO FRIAS|PL|1
55|DF|2233|PAULO FREIRE|PL|1
55|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|1
55|DF|2250|MAJOR VITOR SANTOS|PL|1
55|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
55|DF|2255|DRA. SANDRA TADEU|PL|1
55|DF|3007|MARINA HELENA|NOVO|1
55|DF|4000|JONAS DONIZETTE|PSB|1
55|DF|4010|DATENA|PSB|1
55|DF|4040|TABATA AMARAL|PSB|1
55|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
55|DF|4411|FAUSTO PINATO|UNIÃO|1
55|DF|4424|CAMILA CARDOSO|UNIÃO|1
55|DF|4455|RUBINHO NUNES|UNIÃO|1
55|DF|5005|GUILHERME CORTEZ|PSOL|1
55|DF|5516|FERNANDO AGUIAR|PSD|1
55|DF|5525|BARJAS NEGRI|PSD|1
55|DF|5553|ELIEL MIRANDA|PSD|1
55|DF|5560|RACHEL SHEHERAZADE|PSD|1
55|DF|5590|SILVIA ABRAVANEL|PSD|1
55|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
55|DF|7070|PADRE SILVIO ANDREI|AVANTE|1
55|DF|7078|DANIEL AUGUSTO CURY|AVANTE|1
55|DF|10|legenda|REPUBLICANOS|1
55|DF|12|legenda|PDT|1
55|DF|22|legenda|PL|1
55|DE|44000|RAFA ZIMBALDI|UNIÃO|25
55|DE|22777|ALEX MADUREIRA|PL|23
55|DE|22011|EDUARDA CAMPOPIANO|PL|22
55|DE|22001|FRANCO SARDELLI|PL|21
55|DE||nulo||12
55|DE|22747|LUCAS FLORES|PL|11
55|DE|44007|FELIPE FRANCO|UNIÃO|11
55|DE||branco||11
55|DE|13123|PROFESSORA BEBEL|PT|9
55|DE|22|legenda|PL|7
55|DE|15300|ITAMAR BORGES|MDB|6
55|DE|20077|DU CAZELLATO|PODE|6
55|DE|55015|EVERTON FERREIRA|PSD|6
55|DE|22577|ELIAS DE MADUREIRA|PL|4
55|DE|50789|CARLOS GIANNAZI|PSOL|4
55|DE|10888|DRA. MAYRA|REPUBLICANOS|3
55|DE|10999|MOLINA|REPUBLICANOS|3
55|DE|11111|DANILO JOAN|PP|3
55|DE|11911|SARGENTO CASTRO|PP|3
55|DE|15456|SANDRA SANTANA|MDB|3
55|DE|22222|MARCOS DAMASIO|PL|3
55|DE|22999|ROGÉRIO FRANCO|PL|3
55|DE|55025|RÔMULO RIPPA|PSD|3
55|DE|13121|ANA PERUGINI|PT|2
55|DE|13133|EDUARDO SUPLICY|PT|2
55|DE|13180|DUDA HIDALGO|PT|2
55|DE|13290|LEANDRO SOARES|PT|2
55|DE|15580|DR MARCELO ROSSI|MDB|2
55|DE|20800|MADELEINE LACSKO|PODE|2
55|DE|22380|RENAN PAES|PL|2
55|DE|22444|TENENTE COIMBRA|PL|2
55|DE|45000|ANDRÉ BANDEIRA|PSDB|2
55|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
55|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
55|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
55|DE|11777|DELEGADO OLIM|PP|1
55|DE|12345|ISADORA BRIZOLA|PDT|1
55|DE|13000|ALESSANDRO CULTURA VIVA|PT|1
55|DE|13110|BARBA|PT|1
55|DE|13114|ENIO TATTO|PT|1
55|DE|13633|LEONARDO GRANDINI|PT|1
55|DE|14014|RAFA MINATO|MISSÃO|1
55|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
55|DE|15363|REINALDO ALGUZ|MDB|1
55|DE|20007|DR. EDSON DA PAIOL|PODE|1
55|DE|20101|CLARICE GANEM|PODE|1
55|DE|20260|WILLIAM SANCHES|PODE|1
55|DE|22000|RODRIGO ASHIUCHI|PL|1
55|DE|22020|ANA PAULA KUZNIER|PL|1
55|DE|22022|CAPITÃO MOSART|PL|1
55|DE|22038|PAULO KOGOS|PL|1
55|DE|22051|FABIANA BOLSONARO|PL|1
55|DE|22110|FELIPE SERTANEJO|PL|1
55|DE|22111|THOMAZ HENRIQUE|PL|1
55|DE|22220|SONAIRA FERNANDES|PL|1
55|DE|22221|VAL DEMARCHI|PL|1
55|DE|22300|LISBOA|PL|1
55|DE|25678|ALAN LEAL|PRD|1
55|DE|33011|ADRIANO ORE|MOBILIZA|1
55|DE|40004|DR. FERNANDO GOMES|PSB|1
55|DE|40012|TALITA CADEIRANTE|PSB|1
55|DE|44123|CAMILA GODOI|UNIÃO|1
55|DE|45777|DRA. DAMARIS MOURA|PSDB|1
55|DE|50110|EDIANE MARIA|PSOL|1
55|DE|50300|KEIT LIMA|PSOL|1
55|DE|50700|SOFIA FAVERO|PSOL|1
55|DE|50900|MONICA DAS PRETAS|PSOL|1
55|DE|55055|RAFAEL SILVA JR|PSD|1
55|DE|55400|MARTA COSTA|PSD|1
55|DE|65035|LECI BRANDÃO|PCDOB|1
55|DE|70123|CAIO CURY|AVANTE|1
55|DE|10|legenda|REPUBLICANOS|1
55|DE|11|legenda|PP|1
55|DE|13|legenda|PT|1
55|DE|15|legenda|MDB|1
56|DF|2277|MIGUEL LOMBARDI|PL|85
56|DF|2211|LUCAS PAVANATO|PL|28
56|DF||branco||15
56|DF|1550|JOÃO CURY|MDB|10
56|DF|5070|ERIKA HILTON|PSOL|9
56|DF|1088|BETINHO NEVES|REPUBLICANOS|8
56|DF||nulo||8
56|DF|1110|SARGENTO NANTES|PP|7
56|DF|2209|ROGÉRIO DE MADUREIRA|PL|7
56|DF|1319|PEDRO TOURINHO|PT|6
56|DF|2274|JEFFERSON CAMPOS|PL|6
56|DF|1414|KIM KATAGUIRI|MISSÃO|5
56|DF|2011|DELEGADO BRUNO LIMA|PODE|5
56|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|5
56|DF|5515|SAULO PEDROSO|PSD|5
56|DF|1111|MAURICIO NEVES|PP|4
56|DF|2208|MARIO FRIAS|PL|4
56|DF|2270|PASTOR MARCO FELICIANO|PL|4
56|DF|3007|MARINA HELENA|NOVO|4
56|DF|2044|MARANGONI|PODE|3
56|DF|4000|JONAS DONIZETTE|PSB|3
56|DF|22|legenda|PL|3
56|DF|1012|VIVI DA RÁDIO|REPUBLICANOS|2
56|DF|1313|RUI FALCÃO|PT|2
56|DF|2030|DAVID RR SOARES|PODE|2
56|DF|2222|RENATO BOLSONARO|PL|2
56|DF|4040|TABATA AMARAL|PSB|2
56|DF|5000|SÂMIA BOMFIM|PSOL|2
56|DF|5553|ELIEL MIRANDA|PSD|2
56|DF|7070|PADRE SILVIO ANDREI|AVANTE|2
56|DF|13|legenda|PT|2
56|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
56|DF|1022|MARIA ROSAS|REPUBLICANOS|1
56|DF|1150|JANAINA PASCHOAL|PP|1
56|DF|1199|VITORIA SOUZA|PP|1
56|DF|1301|KIKO CELEGUIM|PT|1
56|DF|1302|LUNA ZARATTINI|PT|1
56|DF|1305|MARCELO CARTEIRO|PT|1
56|DF|1312|ALEX MINDUIN|PT|1
56|DF|1353|NILTO TATTO|PT|1
56|DF|1380|JILMAR TATTO|PT|1
56|DF|1518|SILAS FEITOSA|MDB|1
56|DF|1536|ENRICO MISASI|MDB|1
56|DF|2007|FELIPE BECARI|PODE|1
56|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
56|DF|2034|DOUGLAS VIEGAS|PODE|1
56|DF|2204|DIOGO FORJAZ|PL|1
56|DF|2218|ALESSANDRA DO VALLE|PL|1
56|DF|2240|POLICIAL KATIA SASTRE|PL|1
56|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|1
56|DF|2299|MARCIO ALVINO|PL|1
56|DF|3030|ADRIANA VENTURA|NOVO|1
56|DF|4007|SHEYLLI|PSB|1
56|DF|4444|TASSIO RENAM|UNIÃO|1
56|DF|5050|JULIANO MEDEIROS|PSOL|1
56|DF|5088|SÔNIA GUAJAJARA|PSOL|1
56|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
56|DF|5500|IGOR SOARES|PSD|1
56|DF|5512|CARLOS BEZERRA JR.|PSD|1
56|DF|5555|ELEUSES PAIVA|PSD|1
56|DF|7077|GERALDO LUÍS|AVANTE|1
56|DF|11|legenda|PP|1
56|DF|80|legenda|UP|1
56|DE|22001|FRANCO SARDELLI|PL|31
56|DE|44000|RAFA ZIMBALDI|UNIÃO|27
56|DE||branco||21
56|DE|22011|EDUARDA CAMPOPIANO|PL|17
56|DE|22777|ALEX MADUREIRA|PL|14
56|DE|13123|PROFESSORA BEBEL|PT|12
56|DE||nulo||9
56|DE|20077|DU CAZELLATO|PODE|8
56|DE|22747|LUCAS FLORES|PL|8
56|DE|44007|FELIPE FRANCO|UNIÃO|8
56|DE|10888|DRA. MAYRA|REPUBLICANOS|7
56|DE|22577|ELIAS DE MADUREIRA|PL|7
56|DE|55015|EVERTON FERREIRA|PSD|7
56|DE|55025|RÔMULO RIPPA|PSD|7
56|DE|11|legenda|PP|5
56|DE|11111|DANILO JOAN|PP|4
56|DE|22444|TENENTE COIMBRA|PL|4
56|DE|40|legenda|PSB|4
56|DE|13121|ANA PERUGINI|PT|3
56|DE|22222|MARCOS DAMASIO|PL|3
56|DE|55955|GUSTAVO REIS|PSD|3
56|DE|11911|SARGENTO CASTRO|PP|2
56|DE|12345|ISADORA BRIZOLA|PDT|2
56|DE|13013|ISABELLY CARVALHO|PT|2
56|DE|13310|MARCOLINO|PT|2
56|DE|15300|ITAMAR BORGES|MDB|2
56|DE|15456|SANDRA SANTANA|MDB|2
56|DE|15580|DR MARCELO ROSSI|MDB|2
56|DE|20100|RICARDO FRANÇA|PODE|2
56|DE|22038|PAULO KOGOS|PL|2
56|DE|22322|DANI ALONSO|PL|2
56|DE|22380|RENAN PAES|PL|2
56|DE|30007|CARLO CAUTI|NOVO|2
56|DE|40777|MARIANA CALSA|PSB|2
56|DE|44111|DANIEL SOARES|UNIÃO|2
56|DE|44555|DOUGLAS GARCIA|UNIÃO|2
56|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|2
56|DE|10000|JORGE WILSON XERIFE CONSUMIDOR|REPUBLICANOS|1
56|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
56|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
56|DE|13114|ENIO TATTO|PT|1
56|DE|13133|EDUARDO SUPLICY|PT|1
56|DE|13633|LEONARDO GRANDINI|PT|1
56|DE|14000|RENATO BATTISTA|MISSÃO|1
56|DE|15363|REINALDO ALGUZ|MDB|1
56|DE|18000|PROF. FERNANDO OLIVEIRA|REDE|1
56|DE|20007|DR. EDSON DA PAIOL|PODE|1
56|DE|20650|IVAN SILVA|PODE|1
56|DE|20700|RAPHAEL FERRIS|PODE|1
56|DE|20800|MADELEINE LACSKO|PODE|1
56|DE|22022|CAPITÃO MOSART|PL|1
56|DE|22025|CORONEL AMÉRICO|PL|1
56|DE|22042|GUERLI HERZOG|PL|1
56|DE|22051|FABIANA BOLSONARO|PL|1
56|DE|22100|BRUNO ZAMBELLI|PL|1
56|DE|22110|FELIPE SERTANEJO|PL|1
56|DE|22111|THOMAZ HENRIQUE|PL|1
56|DE|22138|CONTE LOPES|PL|1
56|DE|22255|FILIPE SABARÁ|PL|1
56|DE|22300|LISBOA|PL|1
56|DE|22422|PAULO MANSUR|PL|1
56|DE|22500|LUCAS BOVE|PL|1
56|DE|22822|PUGINA|PL|1
56|DE|22922|VALERIA BOLSONARO|PL|1
56|DE|25678|ALAN LEAL|PRD|1
56|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
56|DE|45000|ANDRÉ BANDEIRA|PSDB|1
56|DE|45777|DRA. DAMARIS MOURA|PSDB|1
56|DE|50024|RAFAEL GONZAGA|PSOL|1
56|DE|50110|EDIANE MARIA|PSOL|1
56|DE|50555|LUIZA ERUNDINA|PSOL|1
56|DE|50700|SOFIA FAVERO|PSOL|1
56|DE|50888|CHIRLEY PANKARÁ|PSOL|1
56|DE|55000|THAMMY MIRANDA|PSD|1
56|DE|55550|DELEGADA RAQUEL|PSD|1
56|DE|13|legenda|PT|1
56|DE|18|legenda|REDE|1
56|DE|22|legenda|PL|1
56|DE|50|legenda|PSOL|1
56|DE|80|legenda|UP|1
57|DF|2277|MIGUEL LOMBARDI|PL|63
57|DF|2211|LUCAS PAVANATO|PL|26
57|DF||branco||12
57|DF|2209|ROGÉRIO DE MADUREIRA|PL|11
57|DF|1319|PEDRO TOURINHO|PT|10
57|DF|2274|JEFFERSON CAMPOS|PL|9
57|DF|1550|JOÃO CURY|MDB|7
57|DF|2222|RENATO BOLSONARO|PL|7
57|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|7
57|DF|5070|ERIKA HILTON|PSOL|7
57|DF|1088|BETINHO NEVES|REPUBLICANOS|6
57|DF|1110|SARGENTO NANTES|PP|6
57|DF|2011|DELEGADO BRUNO LIMA|PODE|6
57|DF||nulo||6
57|DF|2020|RENATA ABREU|PODE|4
57|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
57|DF|1353|NILTO TATTO|PT|3
57|DF|1414|KIM KATAGUIRI|MISSÃO|3
57|DF|13|legenda|PT|3
57|DF|1022|MARIA ROSAS|REPUBLICANOS|2
57|DF|1400|ANA HERING|MISSÃO|2
57|DF|2010|BRUNO GANEM|PODE|2
57|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
57|DF|5005|GUILHERME CORTEZ|PSOL|2
57|DF|5515|SAULO PEDROSO|PSD|2
57|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
57|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
57|DF|1111|MAURICIO NEVES|PP|1
57|DF|1133|VICTOR RUIZ|PP|1
57|DF|1199|VITORIA SOUZA|PP|1
57|DF|1301|KIKO CELEGUIM|PT|1
57|DF|1312|ALEX MINDUIN|PT|1
57|DF|1316|EDINHO SILVA|PT|1
57|DF|1322|ARLINDO CHINAGLIA|PT|1
57|DF|1370|CARLOS ZARATTINI|PT|1
57|DF|1477|GUTO ZACARIAS|MISSÃO|1
57|DF|1526|RICHARD SELVAGEM|MDB|1
57|DF|1536|ENRICO MISASI|MDB|1
57|DF|1587|SARGENTO GERMANO|MDB|1
57|DF|2000|DELEGADO PALUMBO|PODE|1
57|DF|2208|MARIO FRIAS|PL|1
57|DF|2221|DRA. NISE YAMAGUCHI|PL|1
57|DF|2233|PAULO FREIRE|PL|1
57|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
57|DF|2288|MAJOR MECCA|PL|1
57|DF|3000|ALEXIS FONTEYNE|NOVO|1
57|DF|3007|MARINA HELENA|NOVO|1
57|DF|3066|MILTON DANTUNES|NOVO|1
57|DF|4040|TABATA AMARAL|PSB|1
57|DF|4042|ERIK TORQUATO|PSB|1
57|DF|4044|MARINA HELOU|PSB|1
57|DF|4424|CAMILA CARDOSO|UNIÃO|1
57|DF|4444|TASSIO RENAM|UNIÃO|1
57|DF|5000|SÂMIA BOMFIM|PSOL|1
57|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
57|DF|5500|IGOR SOARES|PSD|1
57|DF|5512|CARLOS BEZERRA JR.|PSD|1
57|DF|5555|ELEUSES PAIVA|PSD|1
57|DF|5560|RACHEL SHEHERAZADE|PSD|1
57|DF|5588|VINICIUS MARCHESE|PSD|1
57|DF|7077|GERALDO LUÍS|AVANTE|1
57|DF|12|legenda|PDT|1
57|DF|22|legenda|PL|1
57|DE||branco||20
57|DE|22001|FRANCO SARDELLI|PL|19
57|DE|44000|RAFA ZIMBALDI|UNIÃO|19
57|DE|22011|EDUARDA CAMPOPIANO|PL|17
57|DE|22577|ELIAS DE MADUREIRA|PL|11
57|DE|13123|PROFESSORA BEBEL|PT|10
57|DE|22747|LUCAS FLORES|PL|9
57|DE|22777|ALEX MADUREIRA|PL|9
57|DE|10888|DRA. MAYRA|REPUBLICANOS|8
57|DE|44007|FELIPE FRANCO|UNIÃO|6
57|DE||nulo||6
57|DE|22138|CONTE LOPES|PL|5
57|DE|22444|TENENTE COIMBRA|PL|4
57|DE|55015|EVERTON FERREIRA|PSD|4
57|DE|55025|RÔMULO RIPPA|PSD|4
57|DE|13|legenda|PT|4
57|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
57|DE|11111|DANILO JOAN|PP|3
57|DE|11911|SARGENTO CASTRO|PP|3
57|DE|13121|ANA PERUGINI|PT|3
57|DE|15300|ITAMAR BORGES|MDB|3
57|DE|40777|MARIANA CALSA|PSB|3
57|DE|50100|MARIANA CONTI|PSOL|3
57|DE|50700|SOFIA FAVERO|PSOL|3
57|DE|50789|CARLOS GIANNAZI|PSOL|3
57|DE|18|legenda|REDE|3
57|DE|13114|ENIO TATTO|PT|2
57|DE|14777|RAFAEL MACRIS|MISSÃO|2
57|DE|20007|DR. EDSON DA PAIOL|PODE|2
57|DE|20101|CLARICE GANEM|PODE|2
57|DE|22110|FELIPE SERTANEJO|PL|2
57|DE|22190|CORONEL PAGANOTTO|PL|2
57|DE|22220|SONAIRA FERNANDES|PL|2
57|DE|22822|PUGINA|PL|2
57|DE|22999|ROGÉRIO FRANCO|PL|2
57|DE|44077|RAFAEL SARAIVA|UNIÃO|2
57|DE|55000|THAMMY MIRANDA|PSD|2
57|DE|55955|GUSTAVO REIS|PSD|2
57|DE|22|legenda|PL|2
57|DE|10010|BRUNA FURLAN|REPUBLICANOS|1
57|DE|11222|CANTOR ALISSON SANTOS|PP|1
57|DE|13013|ISABELLY CARVALHO|PT|1
57|DE|13133|EDUARDO SUPLICY|PT|1
57|DE|13700|DONATO|PT|1
57|DE|13789|RÔMULO|PT|1
57|DE|14000|RENATO BATTISTA|MISSÃO|1
57|DE|14123|ENGENHEIRO LEO|MISSÃO|1
57|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
57|DE|15363|REINALDO ALGUZ|MDB|1
57|DE|20000|LEANDRO BASSON|PODE|1
57|DE|20077|DU CAZELLATO|PODE|1
57|DE|20200|ROGERIO LINS|PODE|1
57|DE|20700|RAPHAEL FERRIS|PODE|1
57|DE|20777|KAKA DO AUTISMO|PODE|1
57|DE|22007|DANILO BALAS|PL|1
57|DE|22018|ADOLFO PADILHA|PL|1
57|DE|22090|NINA BRAGA|PL|1
57|DE|22111|THOMAZ HENRIQUE|PL|1
57|DE|22211|MARCIA DO PL|PL|1
57|DE|22222|MARCOS DAMASIO|PL|1
57|DE|22255|FILIPE SABARÁ|PL|1
57|DE|22380|RENAN PAES|PL|1
57|DE|22411|RODRIGO MORAES|PL|1
57|DE|22422|PAULO MANSUR|PL|1
57|DE|25678|ALAN LEAL|PRD|1
57|DE|30777|ENG. CATHARINA DONATO|NOVO|1
57|DE|40000|ABIDAN HENRIQUE|PSB|1
57|DE|40004|DR. FERNANDO GOMES|PSB|1
57|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
57|DE|44555|DOUGLAS GARCIA|UNIÃO|1
57|DE|45777|DRA. DAMARIS MOURA|PSDB|1
57|DE|50555|LUIZA ERUNDINA|PSOL|1
57|DE|55400|MARTA COSTA|PSD|1
57|DE|55550|DELEGADA RAQUEL|PSD|1
57|DE|40|legenda|PSB|1
57|DE|50|legenda|PSOL|1
57|DE|55|legenda|PSD|1
59|DF|2277|MIGUEL LOMBARDI|PL|83
59|DF|2211|LUCAS PAVANATO|PL|20
59|DF||branco||17
59|DF|5070|ERIKA HILTON|PSOL|16
59|DF|1319|PEDRO TOURINHO|PT|12
59|DF|2209|ROGÉRIO DE MADUREIRA|PL|12
59|DF||nulo||12
59|DF|1088|BETINHO NEVES|REPUBLICANOS|10
59|DF|2274|JEFFERSON CAMPOS|PL|7
59|DF|2044|MARANGONI|PODE|6
59|DF|1022|MARIA ROSAS|REPUBLICANOS|5
59|DF|2222|RENATO BOLSONARO|PL|5
59|DF|2020|RENATA ABREU|PODE|4
59|DF|2030|DAVID RR SOARES|PODE|3
59|DF|4000|JONAS DONIZETTE|PSB|3
59|DF|4040|TABATA AMARAL|PSB|3
59|DF|5000|SÂMIA BOMFIM|PSOL|3
59|DF|5555|ELEUSES PAIVA|PSD|3
59|DF|1110|SARGENTO NANTES|PP|2
59|DF|1111|MAURICIO NEVES|PP|2
59|DF|1199|VITORIA SOUZA|PP|2
59|DF|1353|NILTO TATTO|PT|2
59|DF|1358|ALENCAR SANTANA|PT|2
59|DF|1414|KIM KATAGUIRI|MISSÃO|2
59|DF|1550|JOÃO CURY|MDB|2
59|DF|2011|DELEGADO BRUNO LIMA|PODE|2
59|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
59|DF|2525|EDINHO ARAUJO|PRD|2
59|DF|3007|MARINA HELENA|NOVO|2
59|DF|4400|PASTORA SANDRA ALVES|UNIÃO|2
59|DF|4415|DR. PACHECO|UNIÃO|2
59|DF|5515|SAULO PEDROSO|PSD|2
59|DF|5553|ELIEL MIRANDA|PSD|2
59|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
59|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
59|DF|1117|ESNAR RIBEIRO|PP|1
59|DF|1122|DAVI SACER|PP|1
59|DF|1133|VICTOR RUIZ|PP|1
59|DF|1380|JILMAR TATTO|PT|1
59|DF|1404|PYETRO MARTINS|MISSÃO|1
59|DF|1515|BALEIA ROSSI|MDB|1
59|DF|1526|RICHARD SELVAGEM|MDB|1
59|DF|1537|FLAVINHO|MDB|1
59|DF|1580|FABIO TERUEL|MDB|1
59|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
59|DF|2200|CAPITÃO AUGUSTO|PL|1
59|DF|2204|DIOGO FORJAZ|PL|1
59|DF|2220|GIL DINIZ|PL|1
59|DF|2233|PAULO FREIRE|PL|1
59|DF|2244|MOTTA|PL|1
59|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
59|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
59|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
59|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
59|DF|7077|GERALDO LUÍS|AVANTE|1
59|DF|7099|SARÁ ZARÁ|AVANTE|1
59|DF|11|legenda|PP|1
59|DF|16|legenda|PSTU|1
59|DF|22|legenda|PL|1
59|DF|25|legenda|PRD|1
59|DF|70|legenda|AVANTE|1
59|DE|22001|FRANCO SARDELLI|PL|25
59|DE|44000|RAFA ZIMBALDI|UNIÃO|25
59|DE||branco||20
59|DE|22011|EDUARDA CAMPOPIANO|PL|16
59|DE||nulo||16
59|DE|22577|ELIAS DE MADUREIRA|PL|14
59|DE|13123|PROFESSORA BEBEL|PT|11
59|DE|10888|DRA. MAYRA|REPUBLICANOS|10
59|DE|22777|ALEX MADUREIRA|PL|10
59|DE|22747|LUCAS FLORES|PL|9
59|DE|20077|DU CAZELLATO|PODE|7
59|DE|22|legenda|PL|7
59|DE|13121|ANA PERUGINI|PT|6
59|DE|22444|TENENTE COIMBRA|PL|6
59|DE|10123|GILMACI SANTOS|REPUBLICANOS|5
59|DE|22411|RODRIGO MORAES|PL|4
59|DE|50700|SOFIA FAVERO|PSOL|4
59|DE|13|legenda|PT|4
59|DE|18|legenda|REDE|4
59|DE|10999|MOLINA|REPUBLICANOS|3
59|DE|13013|ISABELLY CARVALHO|PT|3
59|DE|15300|ITAMAR BORGES|MDB|3
59|DE|15580|DR MARCELO ROSSI|MDB|3
59|DE|22051|FABIANA BOLSONARO|PL|3
59|DE|44007|FELIPE FRANCO|UNIÃO|3
59|DE|55015|EVERTON FERREIRA|PSD|3
59|DE|55955|GUSTAVO REIS|PSD|3
59|DE|10153|LUCAS CARDOSO|REPUBLICANOS|2
59|DE|11111|DANILO JOAN|PP|2
59|DE|13133|EDUARDO SUPLICY|PT|2
59|DE|13310|MARCOLINO|PT|2
59|DE|20200|ROGERIO LINS|PODE|2
59|DE|20260|WILLIAM SANCHES|PODE|2
59|DE|22100|BRUNO ZAMBELLI|PL|2
59|DE|22222|MARCOS DAMASIO|PL|2
59|DE|22380|RENAN PAES|PL|2
59|DE|44111|DANIEL SOARES|UNIÃO|2
59|DE|45000|ANDRÉ BANDEIRA|PSDB|2
59|DE|50789|CARLOS GIANNAZI|PSOL|2
59|DE|55400|MARTA COSTA|PSD|2
59|DE|11911|SARGENTO CASTRO|PP|1
59|DE|13101|WILLIAN SOUZA|PT|1
59|DE|13114|ENIO TATTO|PT|1
59|DE|13290|LEANDRO SOARES|PT|1
59|DE|13633|LEONARDO GRANDINI|PT|1
59|DE|14014|RAFA MINATO|MISSÃO|1
59|DE|15363|REINALDO ALGUZ|MDB|1
59|DE|20700|RAPHAEL FERRIS|PODE|1
59|DE|22007|DANILO BALAS|PL|1
59|DE|22022|CAPITÃO MOSART|PL|1
59|DE|22110|FELIPE SERTANEJO|PL|1
59|DE|22138|CONTE LOPES|PL|1
59|DE|22600|DELEGADO ROMANI|PL|1
59|DE|22722|THIAGO COLPANI|PL|1
59|DE|22999|ROGÉRIO FRANCO|PL|1
59|DE|25777|LEO RODRIGUES|PRD|1
59|DE|40000|ABIDAN HENRIQUE|PSB|1
59|DE|40300|CARMEN SILVA|PSB|1
59|DE|44888|TONINHO MITTRAS|UNIÃO|1
59|DE|45401|NOEMI NONATO|PSDB|1
59|DE|50300|KEIT LIMA|PSOL|1
59|DE|50500|DÉBORA CAMILO|PSOL|1
59|DE|50900|MONICA DAS PRETAS|PSOL|1
59|DE|55025|RÔMULO RIPPA|PSD|1
59|DE|55088|CLOVIS VOLPI|PSD|1
59|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
59|DE|77012|GOLEIRO SERGIO|SOLIDARIEDADE|1
59|DE|11|legenda|PP|1
59|DE|65|legenda|PCDOB|1
61|DF|2277|MIGUEL LOMBARDI|PL|72
61|DF|2211|LUCAS PAVANATO|PL|25
61|DF||branco||19
61|DF|1088|BETINHO NEVES|REPUBLICANOS|14
61|DF|5070|ERIKA HILTON|PSOL|11
61|DF|1110|SARGENTO NANTES|PP|10
61|DF|2274|JEFFERSON CAMPOS|PL|8
61|DF|1414|KIM KATAGUIRI|MISSÃO|7
61|DF|2209|ROGÉRIO DE MADUREIRA|PL|7
61|DF||nulo||6
61|DF|1550|JOÃO CURY|MDB|5
61|DF|2044|MARANGONI|PODE|5
61|DF|3007|MARINA HELENA|NOVO|5
61|DF|1319|PEDRO TOURINHO|PT|4
61|DF|2026|ANA CAROLINA OLIVEIRA|PODE|4
61|DF|5000|SÂMIA BOMFIM|PSOL|4
61|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|3
61|DF|5515|SAULO PEDROSO|PSD|3
61|DF|1111|MAURICIO NEVES|PP|2
61|DF|1398|PAULO TEIXEIRA|PT|2
61|DF|2011|DELEGADO BRUNO LIMA|PODE|2
61|DF|2020|RENATA ABREU|PODE|2
61|DF|2233|PAULO FREIRE|PL|2
61|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|2
61|DF|4411|FAUSTO PINATO|UNIÃO|2
61|DF|4424|CAMILA CARDOSO|UNIÃO|2
61|DF|5005|GUILHERME CORTEZ|PSOL|2
61|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
61|DF|1022|MARIA ROSAS|REPUBLICANOS|1
61|DF|1125|MEGA|PP|1
61|DF|1236|JOSUÉ MACEDO|PDT|1
61|DF|1302|LUNA ZARATTINI|PT|1
61|DF|1305|MARCELO CARTEIRO|PT|1
61|DF|1313|RUI FALCÃO|PT|1
61|DF|1358|ALENCAR SANTANA|PT|1
61|DF|1368|ZÉ DIRCEU|PT|1
61|DF|1399|THIAGO DOS REIS|PT|1
61|DF|1526|RICHARD SELVAGEM|MDB|1
61|DF|1580|FABIO TERUEL|MDB|1
61|DF|2201|FAROFA|PL|1
61|DF|2203|VITORIA REIS|PL|1
61|DF|2222|RENATO BOLSONARO|PL|1
61|DF|2227|ROSANA VALLE|PL|1
61|DF|2236|TIEMI KANEKO SMOSKOVISKY|PL|1
61|DF|2275|SOPHIA BARCLAY|PL|1
61|DF|3012|DOUTOR GEARHEAD|NOVO|1
61|DF|3062|SÉRGIO NEVES|NOVO|1
61|DF|4000|JONAS DONIZETTE|PSB|1
61|DF|4040|TABATA AMARAL|PSB|1
61|DF|4444|TASSIO RENAM|UNIÃO|1
61|DF|4488|BAIANINHO DE MAUÁ|UNIÃO|1
61|DF|5010|NATÁLIA BOULOS|PSOL|1
61|DF|7070|PADRE SILVIO ANDREI|AVANTE|1
61|DF|13|legenda|PT|1
61|DF|18|legenda|REDE|1
61|DF|22|legenda|PL|1
61|DF|36|legenda|AGIR|1
61|DE|44000|RAFA ZIMBALDI|UNIÃO|26
61|DE||branco||24
61|DE|22011|EDUARDA CAMPOPIANO|PL|20
61|DE|22001|FRANCO SARDELLI|PL|17
61|DE|10888|DRA. MAYRA|REPUBLICANOS|11
61|DE|22577|ELIAS DE MADUREIRA|PL|8
61|DE|22747|LUCAS FLORES|PL|8
61|DE|50789|CARLOS GIANNAZI|PSOL|8
61|DE|55015|EVERTON FERREIRA|PSD|7
61|DE|15580|DR MARCELO ROSSI|MDB|6
61|DE|20077|DU CAZELLATO|PODE|6
61|DE|22777|ALEX MADUREIRA|PL|6
61|DE|44007|FELIPE FRANCO|UNIÃO|6
61|DE||nulo||6
61|DE|22|legenda|PL|6
61|DE|10999|MOLINA|REPUBLICANOS|4
61|DE|11911|SARGENTO CASTRO|PP|4
61|DE|22138|CONTE LOPES|PL|4
61|DE|55025|RÔMULO RIPPA|PSD|4
61|DE|13121|ANA PERUGINI|PT|3
61|DE|13633|LEONARDO GRANDINI|PT|3
61|DE|14000|RENATO BATTISTA|MISSÃO|3
61|DE|55400|MARTA COSTA|PSD|3
61|DE|11111|DANILO JOAN|PP|2
61|DE|13133|EDUARDO SUPLICY|PT|2
61|DE|14014|RAFA MINATO|MISSÃO|2
61|DE|15456|SANDRA SANTANA|MDB|2
61|DE|22110|FELIPE SERTANEJO|PL|2
61|DE|22300|LISBOA|PL|2
61|DE|22444|TENENTE COIMBRA|PL|2
61|DE|50700|SOFIA FAVERO|PSOL|2
61|DE|50900|MONICA DAS PRETAS|PSOL|2
61|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
61|DE|12345|ISADORA BRIZOLA|PDT|1
61|DE|13013|ISABELLY CARVALHO|PT|1
61|DE|13123|PROFESSORA BEBEL|PT|1
61|DE|13290|LEANDRO SOARES|PT|1
61|DE|13555|SIMÃO PEDRO|PT|1
61|DE|13588|MARCELO SEMINALDO|PT|1
61|DE|14110|ISIS DELBONI|MISSÃO|1
61|DE|14714|ADVOGADA PALOMA NADAL|MISSÃO|1
61|DE|14777|RAFAEL MACRIS|MISSÃO|1
61|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
61|DE|15363|REINALDO ALGUZ|MDB|1
61|DE|18000|PROF. FERNANDO OLIVEIRA|REDE|1
61|DE|20101|CLARICE GANEM|PODE|1
61|DE|20259|DR. PAULO SERRA|PODE|1
61|DE|20650|IVAN SILVA|PODE|1
61|DE|20700|RAPHAEL FERRIS|PODE|1
61|DE|22022|CAPITÃO MOSART|PL|1
61|DE|22038|PAULO KOGOS|PL|1
61|DE|22100|BRUNO ZAMBELLI|PL|1
61|DE|22102|ROSANA RABELO|PL|1
61|DE|22111|THOMAZ HENRIQUE|PL|1
61|DE|22190|CORONEL PAGANOTTO|PL|1
61|DE|22222|MARCOS DAMASIO|PL|1
61|DE|22255|FILIPE SABARÁ|PL|1
61|DE|22555|JÉ - JEFERSON MODESTO|PL|1
61|DE|22744|SUÉLEI GONÇALVES|PL|1
61|DE|25678|ALAN LEAL|PRD|1
61|DE|25777|LEO RODRIGUES|PRD|1
61|DE|30007|CARLO CAUTI|NOVO|1
61|DE|30123|HENRIQUE KRIGNER|NOVO|1
61|DE|40004|DR. FERNANDO GOMES|PSB|1
61|DE|40300|CARMEN SILVA|PSB|1
61|DE|40411|GARCIA DO SKATE|PSB|1
61|DE|40777|MARIANA CALSA|PSB|1
61|DE|44023|ALTOBELI SILVA|UNIÃO|1
61|DE|44555|DOUGLAS GARCIA|UNIÃO|1
61|DE|44567|MARLON LUZ|UNIÃO|1
61|DE|50500|DÉBORA CAMILO|PSOL|1
61|DE|50555|LUIZA ERUNDINA|PSOL|1
61|DE|55065|TRIPOLI|PSD|1
61|DE|55077|LEVI DA HORA|PSD|1
61|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
61|DE|80000|JULIA CACHOS|UP|1
61|DE|12|legenda|PDT|1
61|DE|13|legenda|PT|1
61|DE|18|legenda|REDE|1
61|DE|25|legenda|PRD|1
61|DE|40|legenda|PSB|1
61|DE|50|legenda|PSOL|1
64|DF|2277|MIGUEL LOMBARDI|PL|62
64|DF|2211|LUCAS PAVANATO|PL|28
64|DF|1319|PEDRO TOURINHO|PT|12
64|DF|1088|BETINHO NEVES|REPUBLICANOS|9
64|DF|5000|SÂMIA BOMFIM|PSOL|9
64|DF|5070|ERIKA HILTON|PSOL|9
64|DF||branco||9
64|DF|1110|SARGENTO NANTES|PP|8
64|DF||nulo||8
64|DF|1550|JOÃO CURY|MDB|6
64|DF|2274|JEFFERSON CAMPOS|PL|6
64|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|6
64|DF|1022|MARIA ROSAS|REPUBLICANOS|4
64|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
64|DF|1111|MAURICIO NEVES|PP|3
64|DF|2020|RENATA ABREU|PODE|3
64|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
64|DF|2222|RENATO BOLSONARO|PL|3
64|DF|2288|MAJOR MECCA|PL|3
64|DF|5555|ELEUSES PAIVA|PSD|3
64|DF|1033|ALTAIR MORAES|REPUBLICANOS|2
64|DF|1399|THIAGO DOS REIS|PT|2
64|DF|1414|KIM KATAGUIRI|MISSÃO|2
64|DF|2000|DELEGADO PALUMBO|PODE|2
64|DF|2011|DELEGADO BRUNO LIMA|PODE|2
64|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
64|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|2
64|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
64|DF|1012|VIVI DA RÁDIO|REPUBLICANOS|1
64|DF|1117|ESNAR RIBEIRO|PP|1
64|DF|1133|VICTOR RUIZ|PP|1
64|DF|1313|RUI FALCÃO|PT|1
64|DF|1333|JULIANA CARDOSO|PT|1
64|DF|1353|NILTO TATTO|PT|1
64|DF|1368|ZÉ DIRCEU|PT|1
64|DF|1400|ANA HERING|MISSÃO|1
64|DF|1536|ENRICO MISASI|MDB|1
64|DF|1545|PROF SERGIO|MDB|1
64|DF|1580|FABIO TERUEL|MDB|1
64|DF|2044|MARANGONI|PODE|1
64|DF|2202|PADRE KELMON|PL|1
64|DF|2206|BABI MENDES|PL|1
64|DF|2208|MARIO FRIAS|PL|1
64|DF|2270|PASTOR MARCO FELICIANO|PL|1
64|DF|3004|ANNA DO AGRO|NOVO|1
64|DF|3016|PROF. FRED DALLY|NOVO|1
64|DF|3022|PEDRO PÔNCIO - EX MST|NOVO|1
64|DF|4000|JONAS DONIZETTE|PSB|1
64|DF|4004|ANDREA WERNER|PSB|1
64|DF|4011|GILMAR ALMEIDA|PSB|1
64|DF|4343|NANCY THAME|PV|1
64|DF|5005|GUILHERME CORTEZ|PSOL|1
64|DF|5515|SAULO PEDROSO|PSD|1
64|DF|5525|BARJAS NEGRI|PSD|1
64|DF|7077|GERALDO LUÍS|AVANTE|1
64|DF|7090|MADALHANO|AVANTE|1
64|DF|7722|PAULO CAMPOS|SOLIDARIEDADE|1
64|DF|10|legenda|REPUBLICANOS|1
64|DF|13|legenda|PT|1
64|DF|22|legenda|PL|1
64|DE|22011|EDUARDA CAMPOPIANO|PL|20
64|DE|44000|RAFA ZIMBALDI|UNIÃO|20
64|DE|22001|FRANCO SARDELLI|PL|16
64|DE||branco||15
64|DE|13123|PROFESSORA BEBEL|PT|13
64|DE||nulo||11
64|DE|22444|TENENTE COIMBRA|PL|10
64|DE|22747|LUCAS FLORES|PL|8
64|DE|50789|CARLOS GIANNAZI|PSOL|7
64|DE|11911|SARGENTO CASTRO|PP|6
64|DE|55015|EVERTON FERREIRA|PSD|6
64|DE|55025|RÔMULO RIPPA|PSD|6
64|DE|10123|GILMACI SANTOS|REPUBLICANOS|5
64|DE|13013|ISABELLY CARVALHO|PT|5
64|DE|15456|SANDRA SANTANA|MDB|5
64|DE|22577|ELIAS DE MADUREIRA|PL|5
64|DE|10999|MOLINA|REPUBLICANOS|4
64|DE|11111|DANILO JOAN|PP|4
64|DE|22777|ALEX MADUREIRA|PL|4
64|DE|10888|DRA. MAYRA|REPUBLICANOS|3
64|DE|13121|ANA PERUGINI|PT|3
64|DE|14014|RAFA MINATO|MISSÃO|3
64|DE|22110|FELIPE SERTANEJO|PL|3
64|DE|44007|FELIPE FRANCO|UNIÃO|3
64|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|3
64|DE|55955|GUSTAVO REIS|PSD|3
64|DE|10555|VINICIUS AITH|REPUBLICANOS|2
64|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|2
64|DE|12345|ISADORA BRIZOLA|PDT|2
64|DE|13133|EDUARDO SUPLICY|PT|2
64|DE|22111|THOMAZ HENRIQUE|PL|2
64|DE|22380|RENAN PAES|PL|2
64|DE|50900|MONICA DAS PRETAS|PSOL|2
64|DE|11|legenda|PP|2
64|DE|18|legenda|REDE|2
64|DE|22|legenda|PL|2
64|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
64|DE|11000|DELEGADO MESQUITA|PP|1
64|DE|11010|CABO MULLER|PP|1
64|DE|11222|CANTOR ALISSON SANTOS|PP|1
64|DE|13114|ENIO TATTO|PT|1
64|DE|13310|MARCOLINO|PT|1
64|DE|13456|BETH SAHAO|PT|1
64|DE|13789|RÔMULO|PT|1
64|DE|13813|FERNANDA CURTI|PT|1
64|DE|15050|JULINHO CASARES|MDB|1
64|DE|15363|REINALDO ALGUZ|MDB|1
64|DE|22042|GUERLI HERZOG|PL|1
64|DE|22190|CORONEL PAGANOTTO|PL|1
64|DE|22220|SONAIRA FERNANDES|PL|1
64|DE|22222|MARCOS DAMASIO|PL|1
64|DE|22300|LISBOA|PL|1
64|DE|22343|THIAGO AURICCHIO|PL|1
64|DE|22500|LUCAS BOVE|PL|1
64|DE|22700|MARCELO AGUIAR|PL|1
64|DE|25678|ALAN LEAL|PRD|1
64|DE|30707|THAIS CAMPOS|NOVO|1
64|DE|40040|VANESSA ZIOTTI|PSB|1
64|DE|40444|MARINA BRAGANTE|PSB|1
64|DE|43043|ESTHER MORAES|PV|1
64|DE|44023|ALTOBELI SILVA|UNIÃO|1
64|DE|44077|RAFAEL SARAIVA|UNIÃO|1
64|DE|50100|MARIANA CONTI|PSOL|1
64|DE|55192|DR AGNALDO PISCOPO|PSD|1
64|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
64|DE|10|legenda|REPUBLICANOS|1
64|DE|13|legenda|PT|1
64|DE|40|legenda|PSB|1
64|DE|44|legenda|UNIÃO|1
64|DE|77|legenda|SOLIDARIEDADE|1
66|DF|2277|MIGUEL LOMBARDI|PL|60
66|DF|2211|LUCAS PAVANATO|PL|29
66|DF||branco||25
66|DF|1319|PEDRO TOURINHO|PT|15
66|DF|2209|ROGÉRIO DE MADUREIRA|PL|14
66|DF|1088|BETINHO NEVES|REPUBLICANOS|12
66|DF|5070|ERIKA HILTON|PSOL|11
66|DF|2274|JEFFERSON CAMPOS|PL|9
66|DF||nulo||9
66|DF|2026|ANA CAROLINA OLIVEIRA|PODE|6
66|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|5
66|DF|1414|KIM KATAGUIRI|MISSÃO|5
66|DF|1550|JOÃO CURY|MDB|5
66|DF|2020|RENATA ABREU|PODE|5
66|DF|2044|MARANGONI|PODE|5
66|DF|4000|JONAS DONIZETTE|PSB|4
66|DF|1110|SARGENTO NANTES|PP|3
66|DF|2220|GIL DINIZ|PL|3
66|DF|4411|FAUSTO PINATO|UNIÃO|3
66|DF|5000|SÂMIA BOMFIM|PSOL|3
66|DF|1313|RUI FALCÃO|PT|2
66|DF|1353|NILTO TATTO|PT|2
66|DF|1380|JILMAR TATTO|PT|2
66|DF|1526|RICHARD SELVAGEM|MDB|2
66|DF|2007|FELIPE BECARI|PODE|2
66|DF|2010|BRUNO GANEM|PODE|2
66|DF|2011|DELEGADO BRUNO LIMA|PODE|2
66|DF|2233|PAULO FREIRE|PL|2
66|DF|2299|MARCIO ALVINO|PL|2
66|DF|5515|SAULO PEDROSO|PSD|2
66|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
66|DF|1111|MAURICIO NEVES|PP|1
66|DF|1199|VITORIA SOUZA|PP|1
66|DF|1210|PROF WILSON CABRAL|PDT|1
66|DF|1219|DANIEL MUNDURUKU|PDT|1
66|DF|1323|MARCIA LIA|PT|1
66|DF|1331|ROSAURA ALMEIDA|PT|1
66|DF|1400|ANA HERING|MISSÃO|1
66|DF|1477|GUTO ZACARIAS|MISSÃO|1
66|DF|1578|CRISTINA BARROS|MDB|1
66|DF|1580|FABIO TERUEL|MDB|1
66|DF|2030|DAVID RR SOARES|PODE|1
66|DF|2200|CAPITÃO AUGUSTO|PL|1
66|DF|2204|DIOGO FORJAZ|PL|1
66|DF|2208|MARIO FRIAS|PL|1
66|DF|2217|PRETO DE DIREITA|PL|1
66|DF|2222|RENATO BOLSONARO|PL|1
66|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
66|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
66|DF|2270|PASTOR MARCO FELICIANO|PL|1
66|DF|3003|EDUARDO BORGO|NOVO|1
66|DF|3007|MARINA HELENA|NOVO|1
66|DF|4004|ANDREA WERNER|PSB|1
66|DF|4010|DATENA|PSB|1
66|DF|4040|TABATA AMARAL|PSB|1
66|DF|4422|DELEGADO DA CUNHA|UNIÃO|1
66|DF|4510|MAURINHO GOES|PSDB|1
66|DF|5005|GUILHERME CORTEZ|PSOL|1
66|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
66|DF|5500|IGOR SOARES|PSD|1
66|DF|5525|BARJAS NEGRI|PSD|1
66|DF|5553|ELIEL MIRANDA|PSD|1
66|DF|5554|DOUTOR CABOCLO|PSD|1
66|DF|5555|ELEUSES PAIVA|PSD|1
66|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
66|DF|40|legenda|PSB|1
66|DE||branco||26
66|DE|22011|EDUARDA CAMPOPIANO|PL|20
66|DE|22001|FRANCO SARDELLI|PL|18
66|DE|44000|RAFA ZIMBALDI|UNIÃO|18
66|DE|22577|ELIAS DE MADUREIRA|PL|15
66|DE|13123|PROFESSORA BEBEL|PT|14
66|DE||nulo||11
66|DE|22747|LUCAS FLORES|PL|10
66|DE|13121|ANA PERUGINI|PT|9
66|DE|22777|ALEX MADUREIRA|PL|7
66|DE|10888|DRA. MAYRA|REPUBLICANOS|6
66|DE|20077|DU CAZELLATO|PODE|5
66|DE|55025|RÔMULO RIPPA|PSD|5
66|DE|11111|DANILO JOAN|PP|4
66|DE|22444|TENENTE COIMBRA|PL|4
66|DE|44007|FELIPE FRANCO|UNIÃO|4
66|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|4
66|DE|10153|LUCAS CARDOSO|REPUBLICANOS|3
66|DE|13133|EDUARDO SUPLICY|PT|3
66|DE|14014|RAFA MINATO|MISSÃO|3
66|DE|15300|ITAMAR BORGES|MDB|3
66|DE|15456|SANDRA SANTANA|MDB|3
66|DE|22138|CONTE LOPES|PL|3
66|DE|55015|EVERTON FERREIRA|PSD|3
66|DE|11|legenda|PP|3
66|DE|18|legenda|REDE|3
66|DE|10999|MOLINA|REPUBLICANOS|2
66|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|2
66|DE|13310|MARCOLINO|PT|2
66|DE|20007|DR. EDSON DA PAIOL|PODE|2
66|DE|22100|BRUNO ZAMBELLI|PL|2
66|DE|22111|THOMAZ HENRIQUE|PL|2
66|DE|22223|OSEIAS DE MADUREIRA|PL|2
66|DE|22322|DANI ALONSO|PL|2
66|DE|40777|MARIANA CALSA|PSB|2
66|DE|55400|MARTA COSTA|PSD|2
66|DE|13|legenda|PT|2
66|DE|20|legenda|PODE|2
66|DE|40|legenda|PSB|2
66|DE|44|legenda|UNIÃO|2
66|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
66|DE|10010|BRUNA FURLAN|REPUBLICANOS|1
66|DE|10555|VINICIUS AITH|REPUBLICANOS|1
66|DE|11777|DELEGADO OLIM|PP|1
66|DE|11911|SARGENTO CASTRO|PP|1
66|DE|12345|ISADORA BRIZOLA|PDT|1
66|DE|13013|ISABELLY CARVALHO|PT|1
66|DE|13180|DUDA HIDALGO|PT|1
66|DE|13258|ESTELA ALMAGRO|PT|1
66|DE|13290|LEANDRO SOARES|PT|1
66|DE|13333|CHELL OLIVEIRA|PT|1
66|DE|13700|DONATO|PT|1
66|DE|14000|RENATO BATTISTA|MISSÃO|1
66|DE|14110|ISIS DELBONI|MISSÃO|1
66|DE|14111|RICARDO NERY|MISSÃO|1
66|DE|14777|RAFAEL MACRIS|MISSÃO|1
66|DE|15580|DR MARCELO ROSSI|MDB|1
66|DE|20101|CLARICE GANEM|PODE|1
66|DE|20200|ROGERIO LINS|PODE|1
66|DE|20259|DR. PAULO SERRA|PODE|1
66|DE|22007|DANILO BALAS|PL|1
66|DE|22051|FABIANA BOLSONARO|PL|1
66|DE|22123|RICARDO MADALENA|PL|1
66|DE|22190|CORONEL PAGANOTTO|PL|1
66|DE|22222|MARCOS DAMASIO|PL|1
66|DE|22300|LISBOA|PL|1
66|DE|22343|THIAGO AURICCHIO|PL|1
66|DE|22380|RENAN PAES|PL|1
66|DE|22422|PAULO MANSUR|PL|1
66|DE|22999|ROGÉRIO FRANCO|PL|1
66|DE|30066|MARCELO FARO|NOVO|1
66|DE|33011|ADRIANO ORE|MOBILIZA|1
66|DE|40999|ABDUL JAROUR|PSB|1
66|DE|44023|ALTOBELI SILVA|UNIÃO|1
66|DE|44111|DANIEL SOARES|UNIÃO|1
66|DE|44123|CAMILA GODOI|UNIÃO|1
66|DE|44190|MÁRCIA REBESCHINI|UNIÃO|1
66|DE|44555|DOUGLAS GARCIA|UNIÃO|1
66|DE|44566|DELEGADA LILIANE DORETTO|UNIÃO|1
66|DE|45777|DRA. DAMARIS MOURA|PSDB|1
66|DE|50110|EDIANE MARIA|PSOL|1
66|DE|50500|DÉBORA CAMILO|PSOL|1
66|DE|50700|SOFIA FAVERO|PSOL|1
66|DE|50789|CARLOS GIANNAZI|PSOL|1
66|DE|50900|MONICA DAS PRETAS|PSOL|1
66|DE|55550|DELEGADA RAQUEL|PSD|1
66|DE|55955|GUSTAVO REIS|PSD|1
66|DE|65000|GUILHERME BIANCO|PCDOB|1
66|DE|14|legenda|MISSÃO|1
66|DE|25|legenda|PRD|1
66|DE|30|legenda|NOVO|1
66|DE|50|legenda|PSOL|1
68|DF|2277|MIGUEL LOMBARDI|PL|60
68|DF|2211|LUCAS PAVANATO|PL|24
68|DF|1088|BETINHO NEVES|REPUBLICANOS|12
68|DF|5070|ERIKA HILTON|PSOL|10
68|DF||branco||10
68|DF|1110|SARGENTO NANTES|PP|8
68|DF|1550|JOÃO CURY|MDB|8
68|DF|5000|SÂMIA BOMFIM|PSOL|7
68|DF|2011|DELEGADO BRUNO LIMA|PODE|6
68|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|5
68|DF||nulo||5
68|DF|1319|PEDRO TOURINHO|PT|4
68|DF|1414|KIM KATAGUIRI|MISSÃO|4
68|DF|2044|MARANGONI|PODE|4
68|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|4
68|DF|5525|BARJAS NEGRI|PSD|4
68|DF|7011|TATIANE LOPES PROTETORA|AVANTE|4
68|DF|1022|MARIA ROSAS|REPUBLICANOS|3
68|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
68|DF|2222|RENATO BOLSONARO|PL|3
68|DF|2274|JEFFERSON CAMPOS|PL|3
68|DF|4040|TABATA AMARAL|PSB|3
68|DF|1111|MAURICIO NEVES|PP|2
68|DF|1133|VICTOR RUIZ|PP|2
68|DF|1353|NILTO TATTO|PT|2
68|DF|2220|GIL DINIZ|PL|2
68|DF|4424|CAMILA CARDOSO|UNIÃO|2
68|DF|7077|GERALDO LUÍS|AVANTE|2
68|DF|1002|MARCO VINHOLI|REPUBLICANOS|1
68|DF|1070|SIKERA JR|REPUBLICANOS|1
68|DF|1117|ESNAR RIBEIRO|PP|1
68|DF|1199|VITORIA SOUZA|PP|1
68|DF|1222|ROBERTINHO MENDONÇA|PDT|1
68|DF|1308|PROFESSOR DOUGLAS IZZO|PT|1
68|DF|1313|RUI FALCÃO|PT|1
68|DF|1316|EDINHO SILVA|PT|1
68|DF|1323|MARCIA LIA|PT|1
68|DF|1380|JILMAR TATTO|PT|1
68|DF|1400|ANA HERING|MISSÃO|1
68|DF|1522|MORGANA SIQUEIRA|MDB|1
68|DF|2000|DELEGADO PALUMBO|PODE|1
68|DF|2007|FELIPE BECARI|PODE|1
68|DF|2205|ZOE MARTÍNEZ|PL|1
68|DF|2206|BABI MENDES|PL|1
68|DF|2240|POLICIAL KATIA SASTRE|PL|1
68|DF|2270|PASTOR MARCO FELICIANO|PL|1
68|DF|2288|MAJOR MECCA|PL|1
68|DF|3007|MARINA HELENA|NOVO|1
68|DF|3011|CRIS MONTEIRO|NOVO|1
68|DF|3016|PROF. FRED DALLY|NOVO|1
68|DF|4000|JONAS DONIZETTE|PSB|1
68|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
68|DF|4411|FAUSTO PINATO|UNIÃO|1
68|DF|4444|TASSIO RENAM|UNIÃO|1
68|DF|5088|SÔNIA GUAJAJARA|PSOL|1
68|DF|5515|SAULO PEDROSO|PSD|1
68|DF|5533|PAULO ALEXANDRE BARBOSA|PSD|1
68|DF|5553|ELIEL MIRANDA|PSD|1
68|DF|5555|ELEUSES PAIVA|PSD|1
68|DF|13|legenda|PT|1
68|DE|22011|EDUARDA CAMPOPIANO|PL|21
68|DE|44000|RAFA ZIMBALDI|UNIÃO|17
68|DE|22001|FRANCO SARDELLI|PL|14
68|DE||branco||14
68|DE|44007|FELIPE FRANCO|UNIÃO|11
68|DE|10888|DRA. MAYRA|REPUBLICANOS|10
68|DE|22777|ALEX MADUREIRA|PL|9
68|DE|13123|PROFESSORA BEBEL|PT|8
68|DE|15580|DR MARCELO ROSSI|MDB|7
68|DE|20077|DU CAZELLATO|PODE|6
68|DE|22577|ELIAS DE MADUREIRA|PL|6
68|DE|22747|LUCAS FLORES|PL|6
68|DE|50789|CARLOS GIANNAZI|PSOL|6
68|DE||nulo||6
68|DE|15300|ITAMAR BORGES|MDB|4
68|DE|15456|SANDRA SANTANA|MDB|4
68|DE|40777|MARIANA CALSA|PSB|4
68|DE|55015|EVERTON FERREIRA|PSD|4
68|DE|55025|RÔMULO RIPPA|PSD|4
68|DE|22|legenda|PL|4
68|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
68|DE|11911|SARGENTO CASTRO|PP|3
68|DE|13013|ISABELLY CARVALHO|PT|3
68|DE|13133|EDUARDO SUPLICY|PT|3
68|DE|22138|CONTE LOPES|PL|3
68|DE|22380|RENAN PAES|PL|3
68|DE|13|legenda|PT|3
68|DE|10999|MOLINA|REPUBLICANOS|2
68|DE|11111|DANILO JOAN|PP|2
68|DE|13121|ANA PERUGINI|PT|2
68|DE|13290|LEANDRO SOARES|PT|2
68|DE|14014|RAFA MINATO|MISSÃO|2
68|DE|20007|DR. EDSON DA PAIOL|PODE|2
68|DE|22100|BRUNO ZAMBELLI|PL|2
68|DE|22300|LISBOA|PL|2
68|DE|22422|PAULO MANSUR|PL|2
68|DE|22444|TENENTE COIMBRA|PL|2
68|DE|22822|PUGINA|PL|2
68|DE|50555|LUIZA ERUNDINA|PSOL|2
68|DE|50888|CHIRLEY PANKARÁ|PSOL|2
68|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
68|DE|13310|MARCOLINO|PT|1
68|DE|15050|JULINHO CASARES|MDB|1
68|DE|15222|LEÃO|MDB|1
68|DE|15777|PR ANDRE BUENO|MDB|1
68|DE|20100|RICARDO FRANÇA|PODE|1
68|DE|20259|DR. PAULO SERRA|PODE|1
68|DE|22038|PAULO KOGOS|PL|1
68|DE|22220|SONAIRA FERNANDES|PL|1
68|DE|22255|FILIPE SABARÁ|PL|1
68|DE|22500|LUCAS BOVE|PL|1
68|DE|22922|VALERIA BOLSONARO|PL|1
68|DE|25678|ALAN LEAL|PRD|1
68|DE|30007|CARLO CAUTI|NOVO|1
68|DE|30111|GERSON PIRES|NOVO|1
68|DE|30777|ENG. CATHARINA DONATO|NOVO|1
68|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
68|DE|50700|SOFIA FAVERO|PSOL|1
68|DE|50900|MONICA DAS PRETAS|PSOL|1
68|DE|55000|THAMMY MIRANDA|PSD|1
68|DE|55177|MARA GABRILLI|PSD|1
68|DE|55955|GUSTAVO REIS|PSD|1
68|DE|65035|LECI BRANDÃO|PCDOB|1
68|DE|12|legenda|PDT|1
68|DE|18|legenda|REDE|1
68|DE|44|legenda|UNIÃO|1
72|DF|2277|MIGUEL LOMBARDI|PL|65
72|DF|2211|LUCAS PAVANATO|PL|23
72|DF||branco||20
72|DF|1088|BETINHO NEVES|REPUBLICANOS|16
72|DF|2209|ROGÉRIO DE MADUREIRA|PL|10
72|DF||nulo||10
72|DF|1319|PEDRO TOURINHO|PT|9
72|DF|1550|JOÃO CURY|MDB|8
72|DF|1110|SARGENTO NANTES|PP|6
72|DF|2044|MARANGONI|PODE|6
72|DF|2274|JEFFERSON CAMPOS|PL|6
72|DF|1022|MARIA ROSAS|REPUBLICANOS|4
72|DF|1313|RUI FALCÃO|PT|3
72|DF|1414|KIM KATAGUIRI|MISSÃO|3
72|DF|2000|DELEGADO PALUMBO|PODE|3
72|DF|2007|FELIPE BECARI|PODE|3
72|DF|2222|RENATO BOLSONARO|PL|3
72|DF|3007|MARINA HELENA|NOVO|3
72|DF|5000|SÂMIA BOMFIM|PSOL|3
72|DF|5070|ERIKA HILTON|PSOL|3
72|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
72|DF|1111|MAURICIO NEVES|PP|2
72|DF|1213|BISPA DAMARES|PDT|2
72|DF|1580|FABIO TERUEL|MDB|2
72|DF|2011|DELEGADO BRUNO LIMA|PODE|2
72|DF|2200|CAPITÃO AUGUSTO|PL|2
72|DF|2227|ROSANA VALLE|PL|2
72|DF|2233|PAULO FREIRE|PL|2
72|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|2
72|DF|4000|JONAS DONIZETTE|PSB|2
72|DF|5005|GUILHERME CORTEZ|PSOL|2
72|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
72|DF|13|legenda|PT|2
72|DF|1020|JOÃO GALASSI|REPUBLICANOS|1
72|DF|1316|EDINHO SILVA|PT|1
72|DF|1333|JULIANA CARDOSO|PT|1
72|DF|1358|ALENCAR SANTANA|PT|1
72|DF|1380|JILMAR TATTO|PT|1
72|DF|1399|THIAGO DOS REIS|PT|1
72|DF|1536|ENRICO MISASI|MDB|1
72|DF|1566|PROFESSOR MARCO ANTONIO VILLA|MDB|1
72|DF|1888|THIAGO ÁVILA|REDE|1
72|DF|2004|CABO DEYCON SILVA|PODE|1
72|DF|2010|BRUNO GANEM|PODE|1
72|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
72|DF|2212|EDUARDO CURY|PL|1
72|DF|2232|TIEMI NEVOEIRO|PL|1
72|DF|2270|PASTOR MARCO FELICIANO|PL|1
72|DF|2290|TATIANE COSTA|PL|1
72|DF|4010|DATENA|PSB|1
72|DF|4040|TABATA AMARAL|PSB|1
72|DF|4043|VILAR|PSB|1
72|DF|4094|PESCADOR LUCAS DA ORLANDINA|PSB|1
72|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
72|DF|4407|NINA PASSADORE|UNIÃO|1
72|DF|4444|TASSIO RENAM|UNIÃO|1
72|DF|5515|SAULO PEDROSO|PSD|1
72|DF|5555|ELEUSES PAIVA|PSD|1
72|DF|7077|GERALDO LUÍS|AVANTE|1
72|DE|44000|RAFA ZIMBALDI|UNIÃO|28
72|DE||branco||24
72|DE|22011|EDUARDA CAMPOPIANO|PL|18
72|DE|13123|PROFESSORA BEBEL|PT|15
72|DE||nulo||15
72|DE|22577|ELIAS DE MADUREIRA|PL|14
72|DE|22001|FRANCO SARDELLI|PL|13
72|DE|22777|ALEX MADUREIRA|PL|11
72|DE|20077|DU CAZELLATO|PODE|9
72|DE|22747|LUCAS FLORES|PL|9
72|DE|55015|EVERTON FERREIRA|PSD|7
72|DE|10888|DRA. MAYRA|REPUBLICANOS|5
72|DE|11111|DANILO JOAN|PP|5
72|DE|55025|RÔMULO RIPPA|PSD|5
72|DE|13|legenda|PT|5
72|DE|22411|RODRIGO MORAES|PL|4
72|DE|22422|PAULO MANSUR|PL|4
72|DE|44007|FELIPE FRANCO|UNIÃO|4
72|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
72|DE|10200|HIGOR DIEGO|REPUBLICANOS|3
72|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|2
72|DE|10999|MOLINA|REPUBLICANOS|2
72|DE|13013|ISABELLY CARVALHO|PT|2
72|DE|14000|RENATO BATTISTA|MISSÃO|2
72|DE|14014|RAFA MINATO|MISSÃO|2
72|DE|15456|SANDRA SANTANA|MDB|2
72|DE|20007|DR. EDSON DA PAIOL|PODE|2
72|DE|22444|TENENTE COIMBRA|PL|2
72|DE|50555|LUIZA ERUNDINA|PSOL|2
72|DE|50789|CARLOS GIANNAZI|PSOL|2
72|DE|55400|MARTA COSTA|PSD|2
72|DE|11|legenda|PP|2
72|DE|40|legenda|PSB|2
72|DE|11911|SARGENTO CASTRO|PP|1
72|DE|13000|ALESSANDRO CULTURA VIVA|PT|1
72|DE|13113|MEIRE SILVA|PT|1
72|DE|13114|ENIO TATTO|PT|1
72|DE|13121|ANA PERUGINI|PT|1
72|DE|13130|CAMPOS|PT|1
72|DE|13134|LUIZ FERNANDO|PT|1
72|DE|13310|MARCOLINO|PT|1
72|DE|13633|LEONARDO GRANDINI|PT|1
72|DE|13700|DONATO|PT|1
72|DE|15015|RICARDINHO|MDB|1
72|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
72|DE|15363|REINALDO ALGUZ|MDB|1
72|DE|20100|RICARDO FRANÇA|PODE|1
72|DE|22022|CAPITÃO MOSART|PL|1
72|DE|22110|FELIPE SERTANEJO|PL|1
72|DE|22222|MARCOS DAMASIO|PL|1
72|DE|22232|DEBORA ROMANI|PL|1
72|DE|22242|CORONEL FERNANDO|PL|1
72|DE|22255|FILIPE SABARÁ|PL|1
72|DE|22333|MAZINHO|PL|1
72|DE|22380|RENAN PAES|PL|1
72|DE|22822|PUGINA|PL|1
72|DE|30123|HENRIQUE KRIGNER|NOVO|1
72|DE|40777|MARIANA CALSA|PSB|1
72|DE|44077|RAFAEL SARAIVA|UNIÃO|1
72|DE|44111|DANIEL SOARES|UNIÃO|1
72|DE|50500|DÉBORA CAMILO|PSOL|1
72|DE|55555|ROGERIO NOGUEIRA|PSD|1
72|DE|55955|GUSTAVO REIS|PSD|1
72|DE|10|legenda|REPUBLICANOS|1
72|DE|50|legenda|PSOL|1
73|DF|2277|MIGUEL LOMBARDI|PL|73
73|DF|2211|LUCAS PAVANATO|PL|20
73|DF||branco||13
73|DF|5070|ERIKA HILTON|PSOL|10
73|DF|1319|PEDRO TOURINHO|PT|9
73|DF|1088|BETINHO NEVES|REPUBLICANOS|8
73|DF|1414|KIM KATAGUIRI|MISSÃO|7
73|DF||nulo||7
73|DF|1110|SARGENTO NANTES|PP|5
73|DF|1550|JOÃO CURY|MDB|5
73|DF|2011|DELEGADO BRUNO LIMA|PODE|4
73|DF|2274|JEFFERSON CAMPOS|PL|4
73|DF|5000|SÂMIA BOMFIM|PSOL|4
73|DF|1022|MARIA ROSAS|REPUBLICANOS|3
73|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|3
73|DF|5525|BARJAS NEGRI|PSD|3
73|DF|13|legenda|PT|3
73|DF|1011|GUILHERME PIAI|REPUBLICANOS|2
73|DF|1111|MAURICIO NEVES|PP|2
73|DF|1302|LUNA ZARATTINI|PT|2
73|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
73|DF|4000|JONAS DONIZETTE|PSB|2
73|DF|4040|TABATA AMARAL|PSB|2
73|DF|4411|FAUSTO PINATO|UNIÃO|2
73|DF|5005|GUILHERME CORTEZ|PSOL|2
73|DF|5515|SAULO PEDROSO|PSD|2
73|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
73|DF|1213|BISPA DAMARES|PDT|1
73|DF|1313|RUI FALCÃO|PT|1
73|DF|1316|EDINHO SILVA|PT|1
73|DF|1345|ANÍBAL MUNHOZ|PT|1
73|DF|1399|THIAGO DOS REIS|PT|1
73|DF|1477|GUTO ZACARIAS|MISSÃO|1
73|DF|1566|PROFESSOR MARCO ANTONIO VILLA|MDB|1
73|DF|2010|BRUNO GANEM|PODE|1
73|DF|2020|RENATA ABREU|PODE|1
73|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
73|DF|2209|ROGÉRIO DE MADUREIRA|PL|1
73|DF|2220|GIL DINIZ|PL|1
73|DF|2227|ROSANA VALLE|PL|1
73|DF|2233|PAULO FREIRE|PL|1
73|DF|2288|MAJOR MECCA|PL|1
73|DF|4456|ALINE TEIXEIRA|UNIÃO|1
73|DF|5088|SÔNIA GUAJAJARA|PSOL|1
73|DF|5501|VITOR LIPPI|PSD|1
73|DF|5512|CARLOS BEZERRA JR.|PSD|1
73|DF|5522|GUTI|PSD|1
73|DF|5555|ELEUSES PAIVA|PSD|1
73|DF|5577|MARCUS SOLIVA|PSD|1
73|DF|14|legenda|MISSÃO|1
73|DF|22|legenda|PL|1
73|DE|44000|RAFA ZIMBALDI|UNIÃO|21
73|DE|22011|EDUARDA CAMPOPIANO|PL|17
73|DE||branco||17
73|DE|22001|FRANCO SARDELLI|PL|14
73|DE|22777|ALEX MADUREIRA|PL|10
73|DE|13121|ANA PERUGINI|PT|7
73|DE|13123|PROFESSORA BEBEL|PT|7
73|DE|44007|FELIPE FRANCO|UNIÃO|6
73|DE|10999|MOLINA|REPUBLICANOS|5
73|DE||nulo||5
73|DE|10888|DRA. MAYRA|REPUBLICANOS|4
73|DE|11911|SARGENTO CASTRO|PP|4
73|DE|13133|EDUARDO SUPLICY|PT|4
73|DE|22444|TENENTE COIMBRA|PL|4
73|DE|22747|LUCAS FLORES|PL|4
73|DE|55015|EVERTON FERREIRA|PSD|4
73|DE|55025|RÔMULO RIPPA|PSD|4
73|DE|11111|DANILO JOAN|PP|3
73|DE|13013|ISABELLY CARVALHO|PT|3
73|DE|14014|RAFA MINATO|MISSÃO|3
73|DE|50700|SOFIA FAVERO|PSOL|3
73|DE|50900|MONICA DAS PRETAS|PSOL|3
73|DE|18|legenda|REDE|3
73|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
73|DE|14000|RENATO BATTISTA|MISSÃO|2
73|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|2
73|DE|20007|DR. EDSON DA PAIOL|PODE|2
73|DE|22222|MARCOS DAMASIO|PL|2
73|DE|22300|LISBOA|PL|2
73|DE|22380|RENAN PAES|PL|2
73|DE|22411|RODRIGO MORAES|PL|2
73|DE|22999|ROGÉRIO FRANCO|PL|2
73|DE|23022|POLICIAL RODOLFO DONETTI|CIDADANIA|2
73|DE|40777|MARIANA CALSA|PSB|2
73|DE|50789|CARLOS GIANNAZI|PSOL|2
73|DE|55192|DR AGNALDO PISCOPO|PSD|2
73|DE|55955|GUSTAVO REIS|PSD|2
73|DE|14|legenda|MISSÃO|2
73|DE|40|legenda|PSB|2
73|DE|44|legenda|UNIÃO|2
73|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
73|DE|10100|RENATA SENE|REPUBLICANOS|1
73|DE|10118|ALESSANDRA MATTOS|REPUBLICANOS|1
73|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
73|DE|12345|ISADORA BRIZOLA|PDT|1
73|DE|13116|MARIA PAULA|PT|1
73|DE|13180|DUDA HIDALGO|PT|1
73|DE|13633|LEONARDO GRANDINI|PT|1
73|DE|14123|ENGENHEIRO LEO|MISSÃO|1
73|DE|15017|CAIO DO VOVÔ ANÉSIO|MDB|1
73|DE|15456|SANDRA SANTANA|MDB|1
73|DE|15580|DR MARCELO ROSSI|MDB|1
73|DE|22000|RODRIGO ASHIUCHI|PL|1
73|DE|22038|PAULO KOGOS|PL|1
73|DE|22110|FELIPE SERTANEJO|PL|1
73|DE|22121|STELLA BRAGA|PL|1
73|DE|22138|CONTE LOPES|PL|1
73|DE|22190|CORONEL PAGANOTTO|PL|1
73|DE|22321|NANDO PINHEIRO|PL|1
73|DE|22577|ELIAS DE MADUREIRA|PL|1
73|DE|22822|PUGINA|PL|1
73|DE|25678|ALAN LEAL|PRD|1
73|DE|43043|ESTHER MORAES|PV|1
73|DE|44555|DOUGLAS GARCIA|UNIÃO|1
73|DE|44567|MARLON LUZ|UNIÃO|1
73|DE|50100|MARIANA CONTI|PSOL|1
73|DE|50321|CLAUDINEY GENEROSO|PSOL|1
73|DE|55088|CLOVIS VOLPI|PSD|1
73|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
73|DE|55400|MARTA COSTA|PSD|1
73|DE|65035|LECI BRANDÃO|PCDOB|1
73|DE|77800|DOUTOR FRAN|SOLIDARIEDADE|1
73|DE|10|legenda|REPUBLICANOS|1
73|DE|13|legenda|PT|1
73|DE|50|legenda|PSOL|1
75|DF|2277|MIGUEL LOMBARDI|PL|44
75|DF|2211|LUCAS PAVANATO|PL|24
75|DF||nulo||18
75|DF|1319|PEDRO TOURINHO|PT|13
75|DF|5070|ERIKA HILTON|PSOL|12
75|DF||branco||12
75|DF|1088|BETINHO NEVES|REPUBLICANOS|11
75|DF|1110|SARGENTO NANTES|PP|6
75|DF|2011|DELEGADO BRUNO LIMA|PODE|6
75|DF|2209|ROGÉRIO DE MADUREIRA|PL|6
75|DF|1022|MARIA ROSAS|REPUBLICANOS|4
75|DF|1111|MAURICIO NEVES|PP|4
75|DF|1380|JILMAR TATTO|PT|4
75|DF|1414|KIM KATAGUIRI|MISSÃO|4
75|DF|2020|RENATA ABREU|PODE|4
75|DF|2270|PASTOR MARCO FELICIANO|PL|4
75|DF|2274|JEFFERSON CAMPOS|PL|4
75|DF|4040|TABATA AMARAL|PSB|4
75|DF|1353|NILTO TATTO|PT|3
75|DF|13|legenda|PT|3
75|DF|1302|LUNA ZARATTINI|PT|2
75|DF|1322|ARLINDO CHINAGLIA|PT|2
75|DF|1536|ENRICO MISASI|MDB|2
75|DF|1550|JOÃO CURY|MDB|2
75|DF|2222|RENATO BOLSONARO|PL|2
75|DF|2233|PAULO FREIRE|PL|2
75|DF|5000|SÂMIA BOMFIM|PSOL|2
75|DF|5515|SAULO PEDROSO|PSD|2
75|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
75|DF|1001|TOME ABDUCH|REPUBLICANOS|1
75|DF|1023|NEY SANTOS|REPUBLICANOS|1
75|DF|1120|SARGENTO NERES|PP|1
75|DF|1199|VITORIA SOUZA|PP|1
75|DF|1300|GREGORY FRANÇA|PT|1
75|DF|1312|ALEX MINDUIN|PT|1
75|DF|1316|EDINHO SILVA|PT|1
75|DF|1318|RAQUEL AUXILIADORA|PT|1
75|DF|1399|THIAGO DOS REIS|PT|1
75|DF|1400|ANA HERING|MISSÃO|1
75|DF|1526|RICHARD SELVAGEM|MDB|1
75|DF|1545|PROF SERGIO|MDB|1
75|DF|1580|FABIO TERUEL|MDB|1
75|DF|2044|MARANGONI|PODE|1
75|DF|2200|CAPITÃO AUGUSTO|PL|1
75|DF|2203|VITORIA REIS|PL|1
75|DF|2208|MARIO FRIAS|PL|1
75|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
75|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
75|DF|4001|SAMUEL ENFERMEIRO|PSB|1
75|DF|4088|MARIA AIRES|PSB|1
75|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
75|DF|5510|RODRIGO SPADA|PSD|1
75|DF|5530|CAPITÃ KAROL|PSD|1
75|DF|5555|ELEUSES PAIVA|PSD|1
75|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
75|DF|18|legenda|REDE|1
75|DE||nulo||24
75|DE|22001|FRANCO SARDELLI|PL|18
75|DE|22011|EDUARDA CAMPOPIANO|PL|16
75|DE|44000|RAFA ZIMBALDI|UNIÃO|16
75|DE||branco||16
75|DE|22777|ALEX MADUREIRA|PL|11
75|DE|13123|PROFESSORA BEBEL|PT|10
75|DE|22577|ELIAS DE MADUREIRA|PL|8
75|DE|10888|DRA. MAYRA|REPUBLICANOS|7
75|DE|13121|ANA PERUGINI|PT|6
75|DE|10123|GILMACI SANTOS|REPUBLICANOS|5
75|DE|22747|LUCAS FLORES|PL|5
75|DE|55015|EVERTON FERREIRA|PSD|5
75|DE|44007|FELIPE FRANCO|UNIÃO|4
75|DE|55025|RÔMULO RIPPA|PSD|4
75|DE|11911|SARGENTO CASTRO|PP|3
75|DE|13133|EDUARDO SUPLICY|PT|3
75|DE|22110|FELIPE SERTANEJO|PL|3
75|DE|22822|PUGINA|PL|3
75|DE|13|legenda|PT|3
75|DE|11222|CANTOR ALISSON SANTOS|PP|2
75|DE|13013|ISABELLY CARVALHO|PT|2
75|DE|13180|DUDA HIDALGO|PT|2
75|DE|13310|MARCOLINO|PT|2
75|DE|13633|LEONARDO GRANDINI|PT|2
75|DE|14014|RAFA MINATO|MISSÃO|2
75|DE|15363|REINALDO ALGUZ|MDB|2
75|DE|20077|DU CAZELLATO|PODE|2
75|DE|20200|ROGERIO LINS|PODE|2
75|DE|22343|THIAGO AURICCHIO|PL|2
75|DE|22922|VALERIA BOLSONARO|PL|2
75|DE|30014|CÁSSIA MUSSULINI|NOVO|2
75|DE|40777|MARIANA CALSA|PSB|2
75|DE|50700|SOFIA FAVERO|PSOL|2
75|DE|55400|MARTA COSTA|PSD|2
75|DE|55955|GUSTAVO REIS|PSD|2
75|DE|70999|DINEI DA FIEL COLETIVO RAÍZES|AVANTE|2
75|DE|22|legenda|PL|2
75|DE|10023|ELY SANTOS|REPUBLICANOS|1
75|DE|10321|SEBASTIÃO SANTOS|REPUBLICANOS|1
75|DE|10999|MOLINA|REPUBLICANOS|1
75|DE|12345|ISADORA BRIZOLA|PDT|1
75|DE|12456|IVANILSON GOMES|PDT|1
75|DE|13114|ENIO TATTO|PT|1
75|DE|13134|LUIZ FERNANDO|PT|1
75|DE|13290|LEANDRO SOARES|PT|1
75|DE|13700|DONATO|PT|1
75|DE|13913|NEON CUNHA|PT|1
75|DE|15456|SANDRA SANTANA|MDB|1
75|DE|15580|DR MARCELO ROSSI|MDB|1
75|DE|20100|RICARDO FRANÇA|PODE|1
75|DE|22000|RODRIGO ASHIUCHI|PL|1
75|DE|22022|CAPITÃO MOSART|PL|1
75|DE|22038|PAULO KOGOS|PL|1
75|DE|22100|BRUNO ZAMBELLI|PL|1
75|DE|22138|CONTE LOPES|PL|1
75|DE|22411|RODRIGO MORAES|PL|1
75|DE|22580|DELEGADO HELIO BRESSAN|PL|1
75|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
75|DE|44240|ENFERMEIRO WAGNER BATISTA|UNIÃO|1
75|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
75|DE|50789|CARLOS GIANNAZI|PSOL|1
75|DE|55100|SILVIO OLIVEIRA|PSD|1
75|DE|70900|DR LUIZ FELIPE PEDIATRA|AVANTE|1
75|DE|77700|CELSO ÁVILA|SOLIDARIEDADE|1
75|DE|18|legenda|REDE|1
76|DF|2277|MIGUEL LOMBARDI|PL|51
76|DF|2211|LUCAS PAVANATO|PL|23
76|DF||branco||20
76|DF|1088|BETINHO NEVES|REPUBLICANOS|16
76|DF|1319|PEDRO TOURINHO|PT|16
76|DF|2209|ROGÉRIO DE MADUREIRA|PL|11
76|DF|5070|ERIKA HILTON|PSOL|11
76|DF|2274|JEFFERSON CAMPOS|PL|8
76|DF||nulo||8
76|DF|1022|MARIA ROSAS|REPUBLICANOS|6
76|DF|1110|SARGENTO NANTES|PP|5
76|DF|1414|KIM KATAGUIRI|MISSÃO|4
76|DF|1550|JOÃO CURY|MDB|4
76|DF|5525|BARJAS NEGRI|PSD|4
76|DF|2020|RENATA ABREU|PODE|3
76|DF|2200|CAPITÃO AUGUSTO|PL|3
76|DF|2222|RENATO BOLSONARO|PL|3
76|DF|5000|SÂMIA BOMFIM|PSOL|3
76|DF|5515|SAULO PEDROSO|PSD|3
76|DF|1122|DAVI SACER|PP|2
76|DF|1313|RUI FALCÃO|PT|2
76|DF|1353|NILTO TATTO|PT|2
76|DF|2011|DELEGADO BRUNO LIMA|PODE|2
76|DF|2044|MARANGONI|PODE|2
76|DF|2233|PAULO FREIRE|PL|2
76|DF|4040|TABATA AMARAL|PSB|2
76|DF|5553|ELIEL MIRANDA|PSD|2
76|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
76|DF|1001|TOME ABDUCH|REPUBLICANOS|1
76|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
76|DF|1100|CORONEL TELHADA|PP|1
76|DF|1111|MAURICIO NEVES|PP|1
76|DF|1219|DANIEL MUNDURUKU|PDT|1
76|DF|1302|LUNA ZARATTINI|PT|1
76|DF|1312|ALEX MINDUIN|PT|1
76|DF|1322|ARLINDO CHINAGLIA|PT|1
76|DF|1330|MAYARA PROFESSORA|PT|1
76|DF|1355|MOISES SELERGES|PT|1
76|DF|1477|GUTO ZACARIAS|MISSÃO|1
76|DF|1545|PROF SERGIO|MDB|1
76|DF|2007|FELIPE BECARI|PODE|1
76|DF|2010|BRUNO GANEM|PODE|1
76|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
76|DF|2201|FAROFA|PL|1
76|DF|2208|MARIO FRIAS|PL|1
76|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
76|DF|2232|TIEMI NEVOEIRO|PL|1
76|DF|2238|TENENTE NASCIMENTO|PL|1
76|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|1
76|DF|2244|MOTTA|PL|1
76|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
76|DF|2288|MAJOR MECCA|PL|1
76|DF|3007|MARINA HELENA|NOVO|1
76|DF|4000|JONAS DONIZETTE|PSB|1
76|DF|4004|ANDREA WERNER|PSB|1
76|DF|4410|SIRLANGE MANGA|UNIÃO|1
76|DF|4411|FAUSTO PINATO|UNIÃO|1
76|DF|4456|ALINE TEIXEIRA|UNIÃO|1
76|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
76|DF|5005|GUILHERME CORTEZ|PSOL|1
76|DF|5555|ELEUSES PAIVA|PSD|1
76|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
76|DF|14|legenda|MISSÃO|1
76|DF|18|legenda|REDE|1
76|DF|22|legenda|PL|1
76|DF|23|legenda|CIDADANIA|1
76|DE||branco||30
76|DE|44000|RAFA ZIMBALDI|UNIÃO|20
76|DE|22001|FRANCO SARDELLI|PL|17
76|DE|22011|EDUARDA CAMPOPIANO|PL|14
76|DE|13121|ANA PERUGINI|PT|11
76|DE|22577|ELIAS DE MADUREIRA|PL|10
76|DE|22747|LUCAS FLORES|PL|9
76|DE||nulo||9
76|DE|10123|GILMACI SANTOS|REPUBLICANOS|7
76|DE|10888|DRA. MAYRA|REPUBLICANOS|6
76|DE|13123|PROFESSORA BEBEL|PT|6
76|DE|55025|RÔMULO RIPPA|PSD|6
76|DE|22777|ALEX MADUREIRA|PL|5
76|DE|50700|SOFIA FAVERO|PSOL|5
76|DE|13013|ISABELLY CARVALHO|PT|4
76|DE|13633|LEONARDO GRANDINI|PT|4
76|DE|20077|DU CAZELLATO|PODE|4
76|DE|22110|FELIPE SERTANEJO|PL|4
76|DE|22380|RENAN PAES|PL|4
76|DE|55955|GUSTAVO REIS|PSD|4
76|DE|11111|DANILO JOAN|PP|3
76|DE|11911|SARGENTO CASTRO|PP|3
76|DE|13290|LEANDRO SOARES|PT|3
76|DE|10153|LUCAS CARDOSO|REPUBLICANOS|2
76|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|2
76|DE|11222|CANTOR ALISSON SANTOS|PP|2
76|DE|14014|RAFA MINATO|MISSÃO|2
76|DE|22111|THOMAZ HENRIQUE|PL|2
76|DE|22223|OSEIAS DE MADUREIRA|PL|2
76|DE|22444|TENENTE COIMBRA|PL|2
76|DE|40777|MARIANA CALSA|PSB|2
76|DE|55015|EVERTON FERREIRA|PSD|2
76|DE|55400|MARTA COSTA|PSD|2
76|DE|10|legenda|REPUBLICANOS|2
76|DE|11|legenda|PP|2
76|DE|14|legenda|MISSÃO|2
76|DE|22|legenda|PL|2
76|DE|10333|LAZARO BARROS|REPUBLICANOS|1
76|DE|13116|MARIA PAULA|PT|1
76|DE|13133|EDUARDO SUPLICY|PT|1
76|DE|13134|LUIZ FERNANDO|PT|1
76|DE|13180|DUDA HIDALGO|PT|1
76|DE|13310|MARCOLINO|PT|1
76|DE|14000|RENATO BATTISTA|MISSÃO|1
76|DE|14001|AFONSO SILVA|MISSÃO|1
76|DE|14144|NICOLY SANTOS|MISSÃO|1
76|DE|15456|SANDRA SANTANA|MDB|1
76|DE|15580|DR MARCELO ROSSI|MDB|1
76|DE|20101|CLARICE GANEM|PODE|1
76|DE|20200|ROGERIO LINS|PODE|1
76|DE|20700|RAPHAEL FERRIS|PODE|1
76|DE|22022|CAPITÃO MOSART|PL|1
76|DE|22051|FABIANA BOLSONARO|PL|1
76|DE|22138|CONTE LOPES|PL|1
76|DE|22190|CORONEL PAGANOTTO|PL|1
76|DE|22200|DELEGADO HUGO|PL|1
76|DE|22411|RODRIGO MORAES|PL|1
76|DE|22522|LETICIA AGUIAR|PL|1
76|DE|22822|PUGINA|PL|1
76|DE|25678|ALAN LEAL|PRD|1
76|DE|30014|CÁSSIA MUSSULINI|NOVO|1
76|DE|30337|RAFAEL IZAR|NOVO|1
76|DE|44555|DOUGLAS GARCIA|UNIÃO|1
76|DE|45000|ANDRÉ BANDEIRA|PSDB|1
76|DE|45777|DRA. DAMARIS MOURA|PSDB|1
76|DE|50100|MARIANA CONTI|PSOL|1
76|DE|50123|FERNANDA SOUTO|PSOL|1
76|DE|50555|LUIZA ERUNDINA|PSOL|1
76|DE|50900|MONICA DAS PRETAS|PSOL|1
76|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
76|DE|70999|DINEI DA FIEL COLETIVO RAÍZES|AVANTE|1
76|DE|13|legenda|PT|1
76|DE|15|legenda|MDB|1
76|DE|25|legenda|PRD|1
76|DE|40|legenda|PSB|1
76|DE|44|legenda|UNIÃO|1
76|DE|55|legenda|PSD|1
76|DE|65|legenda|PCDOB|1
78|DF|2277|MIGUEL LOMBARDI|PL|70
78|DF|1319|PEDRO TOURINHO|PT|17
78|DF|2211|LUCAS PAVANATO|PL|17
78|DF||branco||16
78|DF|5070|ERIKA HILTON|PSOL|14
78|DF|1088|BETINHO NEVES|REPUBLICANOS|12
78|DF|2044|MARANGONI|PODE|12
78|DF||nulo||10
78|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|7
78|DF|2209|ROGÉRIO DE MADUREIRA|PL|7
78|DF|5515|SAULO PEDROSO|PSD|6
78|DF|1110|SARGENTO NANTES|PP|5
78|DF|1414|KIM KATAGUIRI|MISSÃO|5
78|DF|2020|RENATA ABREU|PODE|5
78|DF|1022|MARIA ROSAS|REPUBLICANOS|4
78|DF|1550|JOÃO CURY|MDB|4
78|DF|2011|DELEGADO BRUNO LIMA|PODE|4
78|DF|2222|RENATO BOLSONARO|PL|4
78|DF|2274|JEFFERSON CAMPOS|PL|4
78|DF|4040|TABATA AMARAL|PSB|4
78|DF|5000|SÂMIA BOMFIM|PSOL|4
78|DF|1111|MAURICIO NEVES|PP|2
78|DF|1133|VICTOR RUIZ|PP|2
78|DF|1399|THIAGO DOS REIS|PT|2
78|DF|2220|GIL DINIZ|PL|2
78|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
78|DF|5077|LUCIANA GATTI|PSOL|2
78|DF|5525|BARJAS NEGRI|PSD|2
78|DF|13|legenda|PT|2
78|DF|1008|ALEX GURU|REPUBLICANOS|1
78|DF|1199|VITORIA SOUZA|PP|1
78|DF|1256|NETE JARDIM|PDT|1
78|DF|1353|NILTO TATTO|PT|1
78|DF|1363|RAI DE ALMEIDA|PT|1
78|DF|1380|JILMAR TATTO|PT|1
78|DF|1509|LUIS FABIANO|MDB|1
78|DF|1537|FLAVINHO|MDB|1
78|DF|1540|DENIS ANDIA|MDB|1
78|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
78|DF|2201|FAROFA|PL|1
78|DF|2206|BABI MENDES|PL|1
78|DF|2233|PAULO FREIRE|PL|1
78|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
78|DF|3007|MARINA HELENA|NOVO|1
78|DF|3016|PROF. FRED DALLY|NOVO|1
78|DF|4000|JONAS DONIZETTE|PSB|1
78|DF|4043|VILAR|PSB|1
78|DF|4410|SIRLANGE MANGA|UNIÃO|1
78|DF|4411|FAUSTO PINATO|UNIÃO|1
78|DF|4444|TASSIO RENAM|UNIÃO|1
78|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
78|DF|4540|BRAGUINHA|PSDB|1
78|DF|5005|GUILHERME CORTEZ|PSOL|1
78|DF|5512|CARLOS BEZERRA JR.|PSD|1
78|DF|5553|ELIEL MIRANDA|PSD|1
78|DF|5555|ELEUSES PAIVA|PSD|1
78|DF|7077|GERALDO LUÍS|AVANTE|1
78|DF|7099|SARÁ ZARÁ|AVANTE|1
78|DF|12|legenda|PDT|1
78|DE||branco||25
78|DE|44000|RAFA ZIMBALDI|UNIÃO|22
78|DE|22001|FRANCO SARDELLI|PL|18
78|DE|13123|PROFESSORA BEBEL|PT|15
78|DE|20077|DU CAZELLATO|PODE|13
78|DE|10888|DRA. MAYRA|REPUBLICANOS|12
78|DE|22011|EDUARDA CAMPOPIANO|PL|12
78|DE|22777|ALEX MADUREIRA|PL|11
78|DE||nulo||10
78|DE|13121|ANA PERUGINI|PT|8
78|DE|22444|TENENTE COIMBRA|PL|8
78|DE|22577|ELIAS DE MADUREIRA|PL|7
78|DE|50700|SOFIA FAVERO|PSOL|6
78|DE|55015|EVERTON FERREIRA|PSD|6
78|DE|22747|LUCAS FLORES|PL|5
78|DE|13133|EDUARDO SUPLICY|PT|4
78|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
78|DE|11111|DANILO JOAN|PP|3
78|DE|13310|MARCOLINO|PT|3
78|DE|15456|SANDRA SANTANA|MDB|3
78|DE|22111|THOMAZ HENRIQUE|PL|3
78|DE|22138|CONTE LOPES|PL|3
78|DE|44007|FELIPE FRANCO|UNIÃO|3
78|DE|18|legenda|REDE|3
78|DE|40|legenda|PSB|3
78|DE|10321|SEBASTIÃO SANTOS|REPUBLICANOS|2
78|DE|13116|MARIA PAULA|PT|2
78|DE|13180|DUDA HIDALGO|PT|2
78|DE|14014|RAFA MINATO|MISSÃO|2
78|DE|20200|ROGERIO LINS|PODE|2
78|DE|22051|FABIANA BOLSONARO|PL|2
78|DE|22222|MARCOS DAMASIO|PL|2
78|DE|22380|RENAN PAES|PL|2
78|DE|25678|ALAN LEAL|PRD|2
78|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|2
78|DE|55400|MARTA COSTA|PSD|2
78|DE|55955|GUSTAVO REIS|PSD|2
78|DE|11|legenda|PP|2
78|DE|13|legenda|PT|2
78|DE|20|legenda|PODE|2
78|DE|22|legenda|PL|2
78|DE|55|legenda|PSD|2
78|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
78|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
78|DE|10999|MOLINA|REPUBLICANOS|1
78|DE|11222|CANTOR ALISSON SANTOS|PP|1
78|DE|11911|SARGENTO CASTRO|PP|1
78|DE|13013|ISABELLY CARVALHO|PT|1
78|DE|13290|LEANDRO SOARES|PT|1
78|DE|14000|RENATO BATTISTA|MISSÃO|1
78|DE|14334|PROF. EDUARDO GABRIEL|MISSÃO|1
78|DE|14777|RAFAEL MACRIS|MISSÃO|1
78|DE|15300|ITAMAR BORGES|MDB|1
78|DE|15580|DR MARCELO ROSSI|MDB|1
78|DE|20007|DR. EDSON DA PAIOL|PODE|1
78|DE|22321|NANDO PINHEIRO|PL|1
78|DE|22343|THIAGO AURICCHIO|PL|1
78|DE|22500|LUCAS BOVE|PL|1
78|DE|22555|JÉ - JEFERSON MODESTO|PL|1
78|DE|22999|ROGÉRIO FRANCO|PL|1
78|DE|30007|CARLO CAUTI|NOVO|1
78|DE|30066|MARCELO FARO|NOVO|1
78|DE|40300|CARMEN SILVA|PSB|1
78|DE|40433|VILAR|PSB|1
78|DE|40444|MARINA BRAGANTE|PSB|1
78|DE|40700|LÉO ÁQUILLA|PSB|1
78|DE|40777|MARIANA CALSA|PSB|1
78|DE|43043|ESTHER MORAES|PV|1
78|DE|44555|DOUGLAS GARCIA|UNIÃO|1
78|DE|45401|NOEMI NONATO|PSDB|1
78|DE|45777|DRA. DAMARIS MOURA|PSDB|1
78|DE|50123|FERNANDA SOUTO|PSOL|1
78|DE|50555|LUIZA ERUNDINA|PSOL|1
78|DE|55025|RÔMULO RIPPA|PSD|1
78|DE|12|legenda|PDT|1
78|DE|45|legenda|PSDB|1
79|DF|2277|MIGUEL LOMBARDI|PL|86
79|DF|2211|LUCAS PAVANATO|PL|25
79|DF|1319|PEDRO TOURINHO|PT|10
79|DF||branco||8
79|DF||nulo||7
79|DF|1550|JOÃO CURY|MDB|6
79|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|6
79|DF|1088|BETINHO NEVES|REPUBLICANOS|5
79|DF|5515|SAULO PEDROSO|PSD|5
79|DF|1110|SARGENTO NANTES|PP|4
79|DF|2274|JEFFERSON CAMPOS|PL|4
79|DF|5070|ERIKA HILTON|PSOL|4
79|DF|13|legenda|PT|4
79|DF|1100|CORONEL TELHADA|PP|3
79|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
79|DF|3007|MARINA HELENA|NOVO|3
79|DF|22|legenda|PL|3
79|DF|1398|PAULO TEIXEIRA|PT|2
79|DF|1580|FABIO TERUEL|MDB|2
79|DF|2007|FELIPE BECARI|PODE|2
79|DF|2011|DELEGADO BRUNO LIMA|PODE|2
79|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
79|DF|2044|MARANGONI|PODE|2
79|DF|2206|BABI MENDES|PL|2
79|DF|2212|EDUARDO CURY|PL|2
79|DF|2222|RENATO BOLSONARO|PL|2
79|DF|2270|PASTOR MARCO FELICIANO|PL|2
79|DF|2777|RODRIGO MORAES|DC|2
79|DF|5000|SÂMIA BOMFIM|PSOL|2
79|DF|5005|GUILHERME CORTEZ|PSOL|2
79|DF|5501|VITOR LIPPI|PSD|2
79|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
79|DF|1001|TOME ABDUCH|REPUBLICANOS|1
79|DF|1022|MARIA ROSAS|REPUBLICANOS|1
79|DF|1111|MAURICIO NEVES|PP|1
79|DF|1122|DAVI SACER|PP|1
79|DF|1302|LUNA ZARATTINI|PT|1
79|DF|1316|EDINHO SILVA|PT|1
79|DF|1380|JILMAR TATTO|PT|1
79|DF|1526|RICHARD SELVAGEM|MDB|1
79|DF|1540|DENIS ANDIA|MDB|1
79|DF|2000|DELEGADO PALUMBO|PODE|1
79|DF|2010|BRUNO GANEM|PODE|1
79|DF|2204|DIOGO FORJAZ|PL|1
79|DF|2207|DR CÉLIO, LULA DO BEM|PL|1
79|DF|2234|LUIZ FERNANDO MACHADO|PL|1
79|DF|2288|MAJOR MECCA|PL|1
79|DF|3036|BISPO LÉO ASSIS|NOVO|1
79|DF|4004|ANDREA WERNER|PSB|1
79|DF|4044|MARINA HELOU|PSB|1
79|DF|4415|DR. PACHECO|UNIÃO|1
79|DF|5088|SÔNIA GUAJAJARA|PSOL|1
79|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
79|DF|5555|ELEUSES PAIVA|PSD|1
79|DF|5560|RACHEL SHEHERAZADE|PSD|1
79|DF|7077|GERALDO LUÍS|AVANTE|1
79|DF|11|legenda|PP|1
79|DE|44000|RAFA ZIMBALDI|UNIÃO|31
79|DE|22001|FRANCO SARDELLI|PL|28
79|DE|22011|EDUARDA CAMPOPIANO|PL|18
79|DE||branco||15
79|DE|22777|ALEX MADUREIRA|PL|13
79|DE|10888|DRA. MAYRA|REPUBLICANOS|9
79|DE|13123|PROFESSORA BEBEL|PT|8
79|DE|55015|EVERTON FERREIRA|PSD|8
79|DE||nulo||8
79|DE|22577|ELIAS DE MADUREIRA|PL|6
79|DE|22|legenda|PL|6
79|DE|22747|LUCAS FLORES|PL|5
79|DE|44007|FELIPE FRANCO|UNIÃO|5
79|DE|50100|MARIANA CONTI|PSOL|4
79|DE|55025|RÔMULO RIPPA|PSD|4
79|DE|11111|DANILO JOAN|PP|3
79|DE|13121|ANA PERUGINI|PT|3
79|DE|15300|ITAMAR BORGES|MDB|3
79|DE|15580|DR MARCELO ROSSI|MDB|3
79|DE|20077|DU CAZELLATO|PODE|3
79|DE|22110|FELIPE SERTANEJO|PL|3
79|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|3
79|DE|13|legenda|PT|3
79|DE|40|legenda|PSB|3
79|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
79|DE|10999|MOLINA|REPUBLICANOS|2
79|DE|11911|SARGENTO CASTRO|PP|2
79|DE|20007|DR. EDSON DA PAIOL|PODE|2
79|DE|22190|CORONEL PAGANOTTO|PL|2
79|DE|22300|LISBOA|PL|2
79|DE|22444|TENENTE COIMBRA|PL|2
79|DE|40777|MARIANA CALSA|PSB|2
79|DE|10234|PAULO MIYASIRO|REPUBLICANOS|1
79|DE|10444|DRA CRISTIANY|REPUBLICANOS|1
79|DE|11112|JOSEF BORGES|PP|1
79|DE|11777|DELEGADO OLIM|PP|1
79|DE|13016|THAINARA FARIA|PT|1
79|DE|13310|MARCOLINO|PT|1
79|DE|13800|JORGE DO CARMO|PT|1
79|DE|14014|RAFA MINATO|MISSÃO|1
79|DE|15007|WALLACE BRUNO|MDB|1
79|DE|15456|SANDRA SANTANA|MDB|1
79|DE|20252|ATAIDE TERUEL|PODE|1
79|DE|20260|WILLIAM SANCHES|PODE|1
79|DE|22221|VAL DEMARCHI|PL|1
79|DE|22222|MARCOS DAMASIO|PL|1
79|DE|22255|FILIPE SABARÁ|PL|1
79|DE|22380|RENAN PAES|PL|1
79|DE|22422|PAULO MANSUR|PL|1
79|DE|22888|DELEGADA GRACIELA|PL|1
79|DE|22922|VALERIA BOLSONARO|PL|1
79|DE|30111|GERSON PIRES|NOVO|1
79|DE|40000|ABIDAN HENRIQUE|PSB|1
79|DE|40444|MARINA BRAGANTE|PSB|1
79|DE|45045|ANA CAROLINA SERRA|PSDB|1
79|DE|50024|RAFAEL GONZAGA|PSOL|1
79|DE|50555|LUIZA ERUNDINA|PSOL|1
79|DE|50700|SOFIA FAVERO|PSOL|1
79|DE|55010|MARIA LÚCIA AMARY|PSD|1
79|DE|55555|ROGERIO NOGUEIRA|PSD|1
79|DE|20|legenda|PODE|1
85|DF|2277|MIGUEL LOMBARDI|PL|43
85|DF||branco||22
85|DF|2211|LUCAS PAVANATO|PL|21
85|DF|5070|ERIKA HILTON|PSOL|16
85|DF|1319|PEDRO TOURINHO|PT|14
85|DF|1088|BETINHO NEVES|REPUBLICANOS|9
85|DF|1110|SARGENTO NANTES|PP|8
85|DF|5000|SÂMIA BOMFIM|PSOL|6
85|DF|1414|KIM KATAGUIRI|MISSÃO|5
85|DF|1550|JOÃO CURY|MDB|5
85|DF|2011|DELEGADO BRUNO LIMA|PODE|5
85|DF|2209|ROGÉRIO DE MADUREIRA|PL|5
85|DF||nulo||5
85|DF|2274|JEFFERSON CAMPOS|PL|4
85|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
85|DF|2222|RENATO BOLSONARO|PL|3
85|DF|4000|JONAS DONIZETTE|PSB|3
85|DF|5515|SAULO PEDROSO|PSD|3
85|DF|1199|VITORIA SOUZA|PP|2
85|DF|1323|MARCIA LIA|PT|2
85|DF|1330|MAYARA PROFESSORA|PT|2
85|DF|1353|NILTO TATTO|PT|2
85|DF|1380|JILMAR TATTO|PT|2
85|DF|2044|MARANGONI|PODE|2
85|DF|2233|PAULO FREIRE|PL|2
85|DF|4411|FAUSTO PINATO|UNIÃO|2
85|DF|5005|GUILHERME CORTEZ|PSOL|2
85|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
85|DF|1022|MARIA ROSAS|REPUBLICANOS|1
85|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
85|DF|1111|MAURICIO NEVES|PP|1
85|DF|1122|DAVI SACER|PP|1
85|DF|1133|VICTOR RUIZ|PP|1
85|DF|1311|DR. CASEIRO|PT|1
85|DF|1331|ROSAURA ALMEIDA|PT|1
85|DF|1373|NABIL BONDUKI|PT|1
85|DF|1399|THIAGO DOS REIS|PT|1
85|DF|1515|BALEIA ROSSI|MDB|1
85|DF|1545|PROF SERGIO|MDB|1
85|DF|1566|PROFESSOR MARCO ANTONIO VILLA|MDB|1
85|DF|2007|FELIPE BECARI|PODE|1
85|DF|2020|RENATA ABREU|PODE|1
85|DF|2206|BABI MENDES|PL|1
85|DF|2220|GIL DINIZ|PL|1
85|DF|2221|DRA. NISE YAMAGUCHI|PL|1
85|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
85|DF|2270|PASTOR MARCO FELICIANO|PL|1
85|DF|3011|CRIS MONTEIRO|NOVO|1
85|DF|3066|MILTON DANTUNES|NOVO|1
85|DF|4343|NANCY THAME|PV|1
85|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
85|DF|4415|DR. PACHECO|UNIÃO|1
85|DF|5512|CARLOS BEZERRA JR.|PSD|1
85|DF|5550|CASSIO NAVARRO|PSD|1
85|DF|5588|VINICIUS MARCHESE|PSD|1
85|DF|7077|GERALDO LUÍS|AVANTE|1
85|DF|7090|MADALHANO|AVANTE|1
85|DF|13|legenda|PT|1
85|DF|22|legenda|PL|1
85|DE||branco||28
85|DE|13123|PROFESSORA BEBEL|PT|15
85|DE|44000|RAFA ZIMBALDI|UNIÃO|15
85|DE|22001|FRANCO SARDELLI|PL|13
85|DE|22011|EDUARDA CAMPOPIANO|PL|13
85|DE|10888|DRA. MAYRA|REPUBLICANOS|9
85|DE|22777|ALEX MADUREIRA|PL|8
85|DE||nulo||8
85|DE|22747|LUCAS FLORES|PL|6
85|DE|13013|ISABELLY CARVALHO|PT|5
85|DE|13121|ANA PERUGINI|PT|5
85|DE|22577|ELIAS DE MADUREIRA|PL|5
85|DE|44007|FELIPE FRANCO|UNIÃO|5
85|DE|11111|DANILO JOAN|PP|4
85|DE|11911|SARGENTO CASTRO|PP|4
85|DE|22444|TENENTE COIMBRA|PL|4
85|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|4
85|DE|55025|RÔMULO RIPPA|PSD|4
85|DE|13|legenda|PT|4
85|DE|20077|DU CAZELLATO|PODE|3
85|DE|50700|SOFIA FAVERO|PSOL|3
85|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
85|DE|12345|ISADORA BRIZOLA|PDT|2
85|DE|13133|EDUARDO SUPLICY|PT|2
85|DE|13180|DUDA HIDALGO|PT|2
85|DE|14000|RENATO BATTISTA|MISSÃO|2
85|DE|14777|RAFAEL MACRIS|MISSÃO|2
85|DE|15456|SANDRA SANTANA|MDB|2
85|DE|22110|FELIPE SERTANEJO|PL|2
85|DE|22202|MARCELO BOLSONARO|PL|2
85|DE|22999|ROGÉRIO FRANCO|PL|2
85|DE|40777|MARIANA CALSA|PSB|2
85|DE|43043|ESTHER MORAES|PV|2
85|DE|50100|MARIANA CONTI|PSOL|2
85|DE|50789|CARLOS GIANNAZI|PSOL|2
85|DE|55400|MARTA COSTA|PSD|2
85|DE|22|legenda|PL|2
85|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
85|DE|10999|MOLINA|REPUBLICANOS|1
85|DE|11010|CABO MULLER|PP|1
85|DE|11234|LUCIANO SILVA|PP|1
85|DE|13116|MARIA PAULA|PT|1
85|DE|13134|LUIZ FERNANDO|PT|1
85|DE|13290|LEANDRO SOARES|PT|1
85|DE|13310|MARCOLINO|PT|1
85|DE|14014|RAFA MINATO|MISSÃO|1
85|DE|15050|JULINHO CASARES|MDB|1
85|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
85|DE|15363|REINALDO ALGUZ|MDB|1
85|DE|15580|DR MARCELO ROSSI|MDB|1
85|DE|20007|DR. EDSON DA PAIOL|PODE|1
85|DE|22100|BRUNO ZAMBELLI|PL|1
85|DE|22138|CONTE LOPES|PL|1
85|DE|22300|LISBOA|PL|1
85|DE|22322|DANI ALONSO|PL|1
85|DE|22380|RENAN PAES|PL|1
85|DE|22422|PAULO MANSUR|PL|1
85|DE|22500|LUCAS BOVE|PL|1
85|DE|22744|SUÉLEI GONÇALVES|PL|1
85|DE|30777|ENG. CATHARINA DONATO|NOVO|1
85|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
85|DE|45000|ANDRÉ BANDEIRA|PSDB|1
85|DE|45401|NOEMI NONATO|PSDB|1
85|DE|45777|DRA. DAMARIS MOURA|PSDB|1
85|DE|50900|MONICA DAS PRETAS|PSOL|1
85|DE|55000|THAMMY MIRANDA|PSD|1
85|DE|55015|EVERTON FERREIRA|PSD|1
85|DE|10|legenda|REPUBLICANOS|1
85|DE|15|legenda|MDB|1
85|DE|40|legenda|PSB|1
85|DE|45|legenda|PSDB|1
86|DF|2277|MIGUEL LOMBARDI|PL|55
86|DF|2211|LUCAS PAVANATO|PL|24
86|DF|1088|BETINHO NEVES|REPUBLICANOS|21
86|DF||branco||21
86|DF|1319|PEDRO TOURINHO|PT|20
86|DF||nulo||17
86|DF|5070|ERIKA HILTON|PSOL|12
86|DF|2274|JEFFERSON CAMPOS|PL|9
86|DF|2222|RENATO BOLSONARO|PL|6
86|DF|5000|SÂMIA BOMFIM|PSOL|6
86|DF|5515|SAULO PEDROSO|PSD|6
86|DF|1110|SARGENTO NANTES|PP|4
86|DF|2044|MARANGONI|PODE|4
86|DF|1022|MARIA ROSAS|REPUBLICANOS|3
86|DF|1111|MAURICIO NEVES|PP|3
86|DF|1380|JILMAR TATTO|PT|3
86|DF|2026|ANA CAROLINA OLIVEIRA|PODE|3
86|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
86|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
86|DF|1331|ROSAURA ALMEIDA|PT|2
86|DF|1536|ENRICO MISASI|MDB|2
86|DF|2011|DELEGADO BRUNO LIMA|PODE|2
86|DF|2020|RENATA ABREU|PODE|2
86|DF|2030|DAVID RR SOARES|PODE|2
86|DF|2200|CAPITÃO AUGUSTO|PL|2
86|DF|2270|PASTOR MARCO FELICIANO|PL|2
86|DF|4040|TABATA AMARAL|PSB|2
86|DF|5005|GUILHERME CORTEZ|PSOL|2
86|DF|5553|ELIEL MIRANDA|PSD|2
86|DF|5588|VINICIUS MARCHESE|PSD|2
86|DF|22|legenda|PL|2
86|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
86|DF|1199|VITORIA SOUZA|PP|1
86|DF|1309|PROFESSORA RUTH SILVA|PT|1
86|DF|1312|ALEX MINDUIN|PT|1
86|DF|1313|RUI FALCÃO|PT|1
86|DF|1316|EDINHO SILVA|PT|1
86|DF|1333|JULIANA CARDOSO|PT|1
86|DF|1353|NILTO TATTO|PT|1
86|DF|1414|KIM KATAGUIRI|MISSÃO|1
86|DF|1515|BALEIA ROSSI|MDB|1
86|DF|1526|RICHARD SELVAGEM|MDB|1
86|DF|1550|JOÃO CURY|MDB|1
86|DF|1559|DONA VAL|MDB|1
86|DF|1580|FABIO TERUEL|MDB|1
86|DF|2000|DELEGADO PALUMBO|PODE|1
86|DF|2007|FELIPE BECARI|PODE|1
86|DF|2077|RODRIGO GAMBALE|PODE|1
86|DF|2218|ALESSANDRA DO VALLE|PL|1
86|DF|2220|GIL DINIZ|PL|1
86|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
86|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
86|DF|3016|PROF. FRED DALLY|NOVO|1
86|DF|3022|PEDRO PÔNCIO - EX MST|NOVO|1
86|DF|4000|JONAS DONIZETTE|PSB|1
86|DF|4010|DATENA|PSB|1
86|DF|4043|VILAR|PSB|1
86|DF|4407|NINA PASSADORE|UNIÃO|1
86|DF|4411|FAUSTO PINATO|UNIÃO|1
86|DF|4423|ALLAN MIRANDA|UNIÃO|1
86|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
86|DF|5560|RACHEL SHEHERAZADE|PSD|1
86|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
86|DF|7078|DANIEL AUGUSTO CURY|AVANTE|1
86|DF|7090|MADALHANO|AVANTE|1
86|DF|7099|SARÁ ZARÁ|AVANTE|1
86|DF|7722|PAULO CAMPOS|SOLIDARIEDADE|1
86|DF|12|legenda|PDT|1
86|DF|13|legenda|PT|1
86|DF|18|legenda|REDE|1
86|DE||branco||28
86|DE||nulo||23
86|DE|22001|FRANCO SARDELLI|PL|22
86|DE|44000|RAFA ZIMBALDI|UNIÃO|19
86|DE|22011|EDUARDA CAMPOPIANO|PL|16
86|DE|22777|ALEX MADUREIRA|PL|15
86|DE|13121|ANA PERUGINI|PT|14
86|DE|10888|DRA. MAYRA|REPUBLICANOS|11
86|DE|13123|PROFESSORA BEBEL|PT|11
86|DE|22747|LUCAS FLORES|PL|10
86|DE|50700|SOFIA FAVERO|PSOL|6
86|DE|22444|TENENTE COIMBRA|PL|5
86|DE|22|legenda|PL|5
86|DE|13013|ISABELLY CARVALHO|PT|4
86|DE|13310|MARCOLINO|PT|4
86|DE|15456|SANDRA SANTANA|MDB|4
86|DE|20077|DU CAZELLATO|PODE|4
86|DE|22222|MARCOS DAMASIO|PL|4
86|DE|44007|FELIPE FRANCO|UNIÃO|4
86|DE|55025|RÔMULO RIPPA|PSD|4
86|DE|18|legenda|REDE|4
86|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
86|DE|22577|ELIAS DE MADUREIRA|PL|3
86|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|3
86|DE|55015|EVERTON FERREIRA|PSD|3
86|DE|11911|SARGENTO CASTRO|PP|2
86|DE|13633|LEONARDO GRANDINI|PT|2
86|DE|15363|REINALDO ALGUZ|MDB|2
86|DE|22321|NANDO PINHEIRO|PL|2
86|DE|40777|MARIANA CALSA|PSB|2
86|DE|44111|DANIEL SOARES|UNIÃO|2
86|DE|50100|MARIANA CONTI|PSOL|2
86|DE|50789|CARLOS GIANNAZI|PSOL|2
86|DE|50|legenda|PSOL|2
86|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
86|DE|10999|MOLINA|REPUBLICANOS|1
86|DE|11111|DANILO JOAN|PP|1
86|DE|11777|DELEGADO OLIM|PP|1
86|DE|13290|LEANDRO SOARES|PT|1
86|DE|14014|RAFA MINATO|MISSÃO|1
86|DE|14400|SOLDADO MACIEL|MISSÃO|1
86|DE|15000|CARUSO|MDB|1
86|DE|15015|RICARDINHO|MDB|1
86|DE|15580|DR MARCELO ROSSI|MDB|1
86|DE|20007|DR. EDSON DA PAIOL|PODE|1
86|DE|20200|ROGERIO LINS|PODE|1
86|DE|22051|FABIANA BOLSONARO|PL|1
86|DE|22110|FELIPE SERTANEJO|PL|1
86|DE|22220|SONAIRA FERNANDES|PL|1
86|DE|22223|OSEIAS DE MADUREIRA|PL|1
86|DE|22300|LISBOA|PL|1
86|DE|22343|THIAGO AURICCHIO|PL|1
86|DE|22380|RENAN PAES|PL|1
86|DE|22500|LUCAS BOVE|PL|1
86|DE|22700|MARCELO AGUIAR|PL|1
86|DE|25777|LEO RODRIGUES|PRD|1
86|DE|30123|HENRIQUE KRIGNER|NOVO|1
86|DE|40300|CARMEN SILVA|PSB|1
86|DE|40700|LÉO ÁQUILLA|PSB|1
86|DE|44555|DOUGLAS GARCIA|UNIÃO|1
86|DE|50024|RAFAEL GONZAGA|PSOL|1
86|DE|50110|EDIANE MARIA|PSOL|1
86|DE|50777|POLIANA QUIRINO|PSOL|1
86|DE|55050|MARQUITO DO RATINHO|PSD|1
86|DE|55955|GUSTAVO REIS|PSD|1
86|DE|70123|CAIO CURY|AVANTE|1
86|DE|77222|IVAN VICENSOTTI|SOLIDARIEDADE|1
86|DE|10|legenda|REPUBLICANOS|1
86|DE|13|legenda|PT|1
86|DE|15|legenda|MDB|1
86|DE|20|legenda|PODE|1
86|DE|40|legenda|PSB|1
88|DF|2277|MIGUEL LOMBARDI|PL|57
88|DF|2211|LUCAS PAVANATO|PL|26
88|DF|5070|ERIKA HILTON|PSOL|22
88|DF||branco||18
88|DF|1319|PEDRO TOURINHO|PT|12
88|DF|2274|JEFFERSON CAMPOS|PL|7
88|DF||nulo||7
88|DF|1110|SARGENTO NANTES|PP|6
88|DF|1088|BETINHO NEVES|REPUBLICANOS|5
88|DF|1022|MARIA ROSAS|REPUBLICANOS|4
88|DF|1414|KIM KATAGUIRI|MISSÃO|4
88|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
88|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|4
88|DF|1550|JOÃO CURY|MDB|3
88|DF|2044|MARANGONI|PODE|3
88|DF|2222|RENATO BOLSONARO|PL|3
88|DF|2233|PAULO FREIRE|PL|3
88|DF|5515|SAULO PEDROSO|PSD|3
88|DF|22|legenda|PL|3
88|DF|1312|ALEX MINDUIN|PT|2
88|DF|1353|NILTO TATTO|PT|2
88|DF|2000|DELEGADO PALUMBO|PODE|2
88|DF|2011|DELEGADO BRUNO LIMA|PODE|2
88|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
88|DF|2270|PASTOR MARCO FELICIANO|PL|2
88|DF|3066|MILTON DANTUNES|NOVO|2
88|DF|5000|SÂMIA BOMFIM|PSOL|2
88|DF|1010|MARCOS PEREIRA|REPUBLICANOS|1
88|DF|1070|SIKERA JR|REPUBLICANOS|1
88|DF|1302|LUNA ZARATTINI|PT|1
88|DF|1323|MARCIA LIA|PT|1
88|DF|1325|JOAO PAULO CUNHA|PT|1
88|DF|1331|ROSAURA ALMEIDA|PT|1
88|DF|1358|ALENCAR SANTANA|PT|1
88|DF|1363|RAI DE ALMEIDA|PT|1
88|DF|1380|JILMAR TATTO|PT|1
88|DF|1515|BALEIA ROSSI|MDB|1
88|DF|1536|ENRICO MISASI|MDB|1
88|DF|2010|BRUNO GANEM|PODE|1
88|DF|2232|TIEMI NEVOEIRO|PL|1
88|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|1
88|DF|2275|SOPHIA BARCLAY|PL|1
88|DF|4001|SAMUEL ENFERMEIRO|PSB|1
88|DF|4007|SHEYLLI|PSB|1
88|DF|4040|TABATA AMARAL|PSB|1
88|DF|4077|RICARDO GALVÃO|PSB|1
88|DF|4344|PROF JEANGRAFIA|PV|1
88|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
88|DF|4410|SIRLANGE MANGA|UNIÃO|1
88|DF|4411|FAUSTO PINATO|UNIÃO|1
88|DF|5512|CARLOS BEZERRA JR.|PSD|1
88|DF|5551|JOEL DO VÔLEI|PSD|1
88|DF|5553|ELIEL MIRANDA|PSD|1
88|DF|50|legenda|PSOL|1
88|DE||branco||23
88|DE|22777|ALEX MADUREIRA|PL|17
88|DE|22011|EDUARDA CAMPOPIANO|PL|16
88|DE|44000|RAFA ZIMBALDI|UNIÃO|16
88|DE|13123|PROFESSORA BEBEL|PT|14
88|DE|22001|FRANCO SARDELLI|PL|11
88|DE||nulo||8
88|DE|22|legenda|PL|8
88|DE|11911|SARGENTO CASTRO|PP|7
88|DE|22747|LUCAS FLORES|PL|7
88|DE|44007|FELIPE FRANCO|UNIÃO|6
88|DE|10888|DRA. MAYRA|REPUBLICANOS|5
88|DE|13121|ANA PERUGINI|PT|5
88|DE|50700|SOFIA FAVERO|PSOL|5
88|DE|10123|GILMACI SANTOS|REPUBLICANOS|4
88|DE|13133|EDUARDO SUPLICY|PT|4
88|DE|55015|EVERTON FERREIRA|PSD|4
88|DE|13013|ISABELLY CARVALHO|PT|3
88|DE|13633|LEONARDO GRANDINI|PT|3
88|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|3
88|DE|55025|RÔMULO RIPPA|PSD|3
88|DE|55400|MARTA COSTA|PSD|3
88|DE|11|legenda|PP|3
88|DE|13290|LEANDRO SOARES|PT|2
88|DE|14014|RAFA MINATO|MISSÃO|2
88|DE|15300|ITAMAR BORGES|MDB|2
88|DE|20077|DU CAZELLATO|PODE|2
88|DE|20650|IVAN SILVA|PODE|2
88|DE|22000|RODRIGO ASHIUCHI|PL|2
88|DE|22110|FELIPE SERTANEJO|PL|2
88|DE|22111|THOMAZ HENRIQUE|PL|2
88|DE|22380|RENAN PAES|PL|2
88|DE|22411|RODRIGO MORAES|PL|2
88|DE|22444|TENENTE COIMBRA|PL|2
88|DE|22577|ELIAS DE MADUREIRA|PL|2
88|DE|22822|PUGINA|PL|2
88|DE|50100|MARIANA CONTI|PSOL|2
88|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|2
88|DE|55555|ROGERIO NOGUEIRA|PSD|2
88|DE|13|legenda|PT|2
88|DE|10999|MOLINA|REPUBLICANOS|1
88|DE|11222|CANTOR ALISSON SANTOS|PP|1
88|DE|13116|MARIA PAULA|PT|1
88|DE|13180|DUDA HIDALGO|PT|1
88|DE|14777|RAFAEL MACRIS|MISSÃO|1
88|DE|15363|REINALDO ALGUZ|MDB|1
88|DE|15456|SANDRA SANTANA|MDB|1
88|DE|15580|DR MARCELO ROSSI|MDB|1
88|DE|20100|RICARDO FRANÇA|PODE|1
88|DE|20101|CLARICE GANEM|PODE|1
88|DE|20260|WILLIAM SANCHES|PODE|1
88|DE|20700|RAPHAEL FERRIS|PODE|1
88|DE|22190|CORONEL PAGANOTTO|PL|1
88|DE|22300|LISBOA|PL|1
88|DE|22744|SUÉLEI GONÇALVES|PL|1
88|DE|40555|AILTON DA FARMÁCIA|PSB|1
88|DE|43043|ESTHER MORAES|PV|1
88|DE|45122|DRA. CILENE BIOMÉDICA|PSDB|1
88|DE|45777|DRA. DAMARIS MOURA|PSDB|1
88|DE|50789|CARLOS GIANNAZI|PSOL|1
88|DE|55566|DARTANHAN DE CAMPOS|PSD|1
88|DE|77700|CELSO ÁVILA|SOLIDARIEDADE|1
88|DE|30|legenda|NOVO|1
88|DE|44|legenda|UNIÃO|1
88|DE|50|legenda|PSOL|1
89|DF|2277|MIGUEL LOMBARDI|PL|32
89|DF|2211|LUCAS PAVANATO|PL|28
89|DF|1088|BETINHO NEVES|REPUBLICANOS|14
89|DF|5070|ERIKA HILTON|PSOL|14
89|DF|1319|PEDRO TOURINHO|PT|9
89|DF||branco||9
89|DF|1022|MARIA ROSAS|REPUBLICANOS|8
89|DF|5000|SÂMIA BOMFIM|PSOL|8
89|DF|1110|SARGENTO NANTES|PP|7
89|DF|5005|GUILHERME CORTEZ|PSOL|7
89|DF|2222|RENATO BOLSONARO|PL|6
89|DF|2209|ROGÉRIO DE MADUREIRA|PL|5
89|DF|1550|JOÃO CURY|MDB|4
89|DF||nulo||4
89|DF|1380|JILMAR TATTO|PT|3
89|DF|1414|KIM KATAGUIRI|MISSÃO|3
89|DF|2233|PAULO FREIRE|PL|3
89|DF|1199|VITORIA SOUZA|PP|2
89|DF|1313|RUI FALCÃO|PT|2
89|DF|1536|ENRICO MISASI|MDB|2
89|DF|2020|RENATA ABREU|PODE|2
89|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
89|DF|2044|MARANGONI|PODE|2
89|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
89|DF|2274|JEFFERSON CAMPOS|PL|2
89|DF|4411|FAUSTO PINATO|UNIÃO|2
89|DF|5515|SAULO PEDROSO|PSD|2
89|DF|5525|BARJAS NEGRI|PSD|2
89|DF|1111|MAURICIO NEVES|PP|1
89|DF|1114|ANDRE MALDONADO|PP|1
89|DF|1303|LUCAS PENTEADO|PT|1
89|DF|1323|MARCIA LIA|PT|1
89|DF|2000|DELEGADO PALUMBO|PODE|1
89|DF|2007|FELIPE BECARI|PODE|1
89|DF|2025|CHRIS PEREIRA|PODE|1
89|DF|2027|LECO SOARES|PODE|1
89|DF|2212|EDUARDO CURY|PL|1
89|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
89|DF|2299|MARCIO ALVINO|PL|1
89|DF|4000|JONAS DONIZETTE|PSB|1
89|DF|4004|ANDREA WERNER|PSB|1
89|DF|4044|MARINA HELOU|PSB|1
89|DF|4094|PESCADOR LUCAS DA ORLANDINA|PSB|1
89|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
89|DF|4407|NINA PASSADORE|UNIÃO|1
89|DF|5010|NATÁLIA BOULOS|PSOL|1
89|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
89|DF|5555|ELEUSES PAIVA|PSD|1
89|DF|5588|VINICIUS MARCHESE|PSD|1
89|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
89|DF|7777|ALEXANDRE PEREIRA|SOLIDARIEDADE|1
89|DF|12|legenda|PDT|1
89|DF|14|legenda|MISSÃO|1
89|DF|22|legenda|PL|1
89|DE|22011|EDUARDA CAMPOPIANO|PL|19
89|DE|13123|PROFESSORA BEBEL|PT|15
89|DE||branco||15
89|DE|22777|ALEX MADUREIRA|PL|9
89|DE|44000|RAFA ZIMBALDI|UNIÃO|9
89|DE|10123|GILMACI SANTOS|REPUBLICANOS|7
89|DE|11111|DANILO JOAN|PP|7
89|DE|10888|DRA. MAYRA|REPUBLICANOS|6
89|DE|11911|SARGENTO CASTRO|PP|6
89|DE|44007|FELIPE FRANCO|UNIÃO|6
89|DE|50700|SOFIA FAVERO|PSOL|6
89|DE|22001|FRANCO SARDELLI|PL|5
89|DE|22747|LUCAS FLORES|PL|5
89|DE|12345|ISADORA BRIZOLA|PDT|4
89|DE|13633|LEONARDO GRANDINI|PT|4
89|DE|55400|MARTA COSTA|PSD|4
89|DE||nulo||4
89|DE|15456|SANDRA SANTANA|MDB|3
89|DE|20077|DU CAZELLATO|PODE|3
89|DE|22190|CORONEL PAGANOTTO|PL|3
89|DE|22577|ELIAS DE MADUREIRA|PL|3
89|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|3
89|DE|50100|MARIANA CONTI|PSOL|3
89|DE|55025|RÔMULO RIPPA|PSD|3
89|DE|13|legenda|PT|3
89|DE|22|legenda|PL|3
89|DE|13013|ISABELLY CARVALHO|PT|2
89|DE|13121|ANA PERUGINI|PT|2
89|DE|13133|EDUARDO SUPLICY|PT|2
89|DE|13310|MARCOLINO|PT|2
89|DE|14014|RAFA MINATO|MISSÃO|2
89|DE|15363|REINALDO ALGUZ|MDB|2
89|DE|22111|THOMAZ HENRIQUE|PL|2
89|DE|22221|VAL DEMARCHI|PL|2
89|DE|22444|TENENTE COIMBRA|PL|2
89|DE|40777|MARIANA CALSA|PSB|2
89|DE|55015|EVERTON FERREIRA|PSD|2
89|DE|55955|GUSTAVO REIS|PSD|2
89|DE|10600|GONDIM|REPUBLICANOS|1
89|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
89|DE|13116|MARIA PAULA|PT|1
89|DE|13789|RÔMULO|PT|1
89|DE|13913|NEON CUNHA|PT|1
89|DE|14400|SOLDADO MACIEL|MISSÃO|1
89|DE|15300|ITAMAR BORGES|MDB|1
89|DE|20000|LEANDRO BASSON|PODE|1
89|DE|20111|PARRA|PODE|1
89|DE|20259|DR. PAULO SERRA|PODE|1
89|DE|20650|IVAN SILVA|PODE|1
89|DE|22000|RODRIGO ASHIUCHI|PL|1
89|DE|22025|CORONEL AMÉRICO|PL|1
89|DE|22110|FELIPE SERTANEJO|PL|1
89|DE|22138|CONTE LOPES|PL|1
89|DE|22202|MARCELO BOLSONARO|PL|1
89|DE|22223|OSEIAS DE MADUREIRA|PL|1
89|DE|22300|LISBOA|PL|1
89|DE|25678|ALAN LEAL|PRD|1
89|DE|40040|VANESSA ZIOTTI|PSB|1
89|DE|44077|RAFAEL SARAIVA|UNIÃO|1
89|DE|45000|ANDRÉ BANDEIRA|PSDB|1
89|DE|50123|FERNANDA SOUTO|PSOL|1
89|DE|50555|LUIZA ERUNDINA|PSOL|1
89|DE|50789|CARLOS GIANNAZI|PSOL|1
89|DE|55550|DELEGADA RAQUEL|PSD|1
89|DE|14|legenda|MISSÃO|1
89|DE|20|legenda|PODE|1
89|DE|45|legenda|PSDB|1
89|DE|50|legenda|PSOL|1
90|DF|2277|MIGUEL LOMBARDI|PL|55
90|DF|2211|LUCAS PAVANATO|PL|20
90|DF|5070|ERIKA HILTON|PSOL|13
90|DF||branco||13
90|DF|1319|PEDRO TOURINHO|PT|11
90|DF||nulo||11
90|DF|1088|BETINHO NEVES|REPUBLICANOS|9
90|DF|1110|SARGENTO NANTES|PP|7
90|DF|1550|JOÃO CURY|MDB|6
90|DF|2011|DELEGADO BRUNO LIMA|PODE|5
90|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
90|DF|2274|JEFFERSON CAMPOS|PL|3
90|DF|4040|TABATA AMARAL|PSB|3
90|DF|5000|SÂMIA BOMFIM|PSOL|3
90|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|3
90|DF|1022|MARIA ROSAS|REPUBLICANOS|2
90|DF|1316|EDINHO SILVA|PT|2
90|DF|1380|JILMAR TATTO|PT|2
90|DF|1414|KIM KATAGUIRI|MISSÃO|2
90|DF|2020|RENATA ABREU|PODE|2
90|DF|2205|ZOE MARTÍNEZ|PL|2
90|DF|2209|ROGÉRIO DE MADUREIRA|PL|2
90|DF|2222|RENATO BOLSONARO|PL|2
90|DF|2270|PASTOR MARCO FELICIANO|PL|2
90|DF|3007|MARINA HELENA|NOVO|2
90|DF|5005|GUILHERME CORTEZ|PSOL|2
90|DF|5515|SAULO PEDROSO|PSD|2
90|DF|22|legenda|PL|2
90|DF|1001|TOME ABDUCH|REPUBLICANOS|1
90|DF|1023|NEY SANTOS|REPUBLICANOS|1
90|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
90|DF|1100|CORONEL TELHADA|PP|1
90|DF|1313|RUI FALCÃO|PT|1
90|DF|1333|JULIANA CARDOSO|PT|1
90|DF|1353|NILTO TATTO|PT|1
90|DF|1399|THIAGO DOS REIS|PT|1
90|DF|1400|ANA HERING|MISSÃO|1
90|DF|1477|GUTO ZACARIAS|MISSÃO|1
90|DF|1526|RICHARD SELVAGEM|MDB|1
90|DF|1540|DENIS ANDIA|MDB|1
90|DF|1580|FABIO TERUEL|MDB|1
90|DF|2044|MARANGONI|PODE|1
90|DF|2206|BABI MENDES|PL|1
90|DF|2217|PRETO DE DIREITA|PL|1
90|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
90|DF|2232|TIEMI NEVOEIRO|PL|1
90|DF|2233|PAULO FREIRE|PL|1
90|DF|2555|ÉRICA GORGA|PRD|1
90|DF|4000|JONAS DONIZETTE|PSB|1
90|DF|4010|DATENA|PSB|1
90|DF|4042|ERIK TORQUATO|PSB|1
90|DF|4415|DR. PACHECO|UNIÃO|1
90|DF|4424|CAMILA CARDOSO|UNIÃO|1
90|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
90|DF|5554|DOUTOR CABOCLO|PSD|1
90|DF|5588|VINICIUS MARCHESE|PSD|1
90|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
90|DF|13|legenda|PT|1
90|DF|18|legenda|REDE|1
90|DF|27|legenda|DC|1
90|DF|70|legenda|AVANTE|1
90|DE|44000|RAFA ZIMBALDI|UNIÃO|18
90|DE|22001|FRANCO SARDELLI|PL|16
90|DE||nulo||15
90|DE|22011|EDUARDA CAMPOPIANO|PL|14
90|DE|13123|PROFESSORA BEBEL|PT|13
90|DE||branco||13
90|DE|10888|DRA. MAYRA|REPUBLICANOS|6
90|DE|22444|TENENTE COIMBRA|PL|6
90|DE|22777|ALEX MADUREIRA|PL|6
90|DE|44007|FELIPE FRANCO|UNIÃO|6
90|DE|55015|EVERTON FERREIRA|PSD|6
90|DE|13013|ISABELLY CARVALHO|PT|4
90|DE|22747|LUCAS FLORES|PL|4
90|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
90|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|3
90|DE|13121|ANA PERUGINI|PT|3
90|DE|15456|SANDRA SANTANA|MDB|3
90|DE|20077|DU CAZELLATO|PODE|3
90|DE|22190|CORONEL PAGANOTTO|PL|3
90|DE|22577|ELIAS DE MADUREIRA|PL|3
90|DE|50700|SOFIA FAVERO|PSOL|3
90|DE|50789|CARLOS GIANNAZI|PSOL|3
90|DE|55025|RÔMULO RIPPA|PSD|3
90|DE|22|legenda|PL|3
90|DE|10999|MOLINA|REPUBLICANOS|2
90|DE|11911|SARGENTO CASTRO|PP|2
90|DE|13133|EDUARDO SUPLICY|PT|2
90|DE|14014|RAFA MINATO|MISSÃO|2
90|DE|22111|THOMAZ HENRIQUE|PL|2
90|DE|44567|MARLON LUZ|UNIÃO|2
90|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|2
90|DE|55400|MARTA COSTA|PSD|2
90|DE|12|legenda|PDT|2
90|DE|13|legenda|PT|2
90|DE|10333|LAZARO BARROS|REPUBLICANOS|1
90|DE|11010|CABO MULLER|PP|1
90|DE|11111|DANILO JOAN|PP|1
90|DE|11193|MAURO NEVES|PP|1
90|DE|12345|ISADORA BRIZOLA|PDT|1
90|DE|13110|BARBA|PT|1
90|DE|13130|CAMPOS|PT|1
90|DE|13180|DUDA HIDALGO|PT|1
90|DE|13310|MARCOLINO|PT|1
90|DE|13633|LEONARDO GRANDINI|PT|1
90|DE|14000|RENATO BATTISTA|MISSÃO|1
90|DE|15300|ITAMAR BORGES|MDB|1
90|DE|20000|LEANDRO BASSON|PODE|1
90|DE|20007|DR. EDSON DA PAIOL|PODE|1
90|DE|20200|ROGERIO LINS|PODE|1
90|DE|20650|IVAN SILVA|PODE|1
90|DE|20700|RAPHAEL FERRIS|PODE|1
90|DE|22110|FELIPE SERTANEJO|PL|1
90|DE|22222|MARCOS DAMASIO|PL|1
90|DE|22300|LISBOA|PL|1
90|DE|22343|THIAGO AURICCHIO|PL|1
90|DE|22411|RODRIGO MORAES|PL|1
90|DE|22500|LUCAS BOVE|PL|1
90|DE|22555|JÉ - JEFERSON MODESTO|PL|1
90|DE|22700|MARCELO AGUIAR|PL|1
90|DE|22922|VALERIA BOLSONARO|PL|1
90|DE|22999|ROGÉRIO FRANCO|PL|1
90|DE|25678|ALAN LEAL|PRD|1
90|DE|30001|CORONEL PRADO|NOVO|1
90|DE|30030|MONICA CURY DO NOVO|NOVO|1
90|DE|40004|DR. FERNANDO GOMES|PSB|1
90|DE|40012|TALITA CADEIRANTE|PSB|1
90|DE|40040|VANESSA ZIOTTI|PSB|1
90|DE|40678|DE PAULA|PSB|1
90|DE|44077|RAFAEL SARAIVA|UNIÃO|1
90|DE|44123|CAMILA GODOI|UNIÃO|1
90|DE|50100|MARIANA CONTI|PSOL|1
90|DE|50110|EDIANE MARIA|PSOL|1
90|DE|50123|FERNANDA SOUTO|PSOL|1
90|DE|55192|DR AGNALDO PISCOPO|PSD|1
90|DE|70900|DR LUIZ FELIPE PEDIATRA|AVANTE|1
90|DE|11|legenda|PP|1
90|DE|40|legenda|PSB|1
90|DE|70|legenda|AVANTE|1
91|DF|2277|MIGUEL LOMBARDI|PL|67
91|DF|2211|LUCAS PAVANATO|PL|29
91|DF|5070|ERIKA HILTON|PSOL|12
91|DF||branco||9
91|DF||nulo||9
91|DF|1088|BETINHO NEVES|REPUBLICANOS|8
91|DF|1319|PEDRO TOURINHO|PT|7
91|DF|2274|JEFFERSON CAMPOS|PL|7
91|DF|1414|KIM KATAGUIRI|MISSÃO|6
91|DF|1550|JOÃO CURY|MDB|6
91|DF|5000|SÂMIA BOMFIM|PSOL|5
91|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|4
91|DF|2011|DELEGADO BRUNO LIMA|PODE|4
91|DF|2044|MARANGONI|PODE|4
91|DF|2206|BABI MENDES|PL|4
91|DF|1110|SARGENTO NANTES|PP|3
91|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
91|DF|3007|MARINA HELENA|NOVO|3
91|DF|4000|JONAS DONIZETTE|PSB|3
91|DF|1580|FABIO TERUEL|MDB|2
91|DF|2233|PAULO FREIRE|PL|2
91|DF|5515|SAULO PEDROSO|PSD|2
91|DF|13|legenda|PT|2
91|DF|22|legenda|PL|2
91|DF|1022|MARIA ROSAS|REPUBLICANOS|1
91|DF|1111|MAURICIO NEVES|PP|1
91|DF|1234|DR. RAPHAEL OLIVEIRA|PDT|1
91|DF|1398|PAULO TEIXEIRA|PT|1
91|DF|1509|LUIS FABIANO|MDB|1
91|DF|2000|DELEGADO PALUMBO|PODE|1
91|DF|2007|FELIPE BECARI|PODE|1
91|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
91|DF|2203|VITORIA REIS|PL|1
91|DF|2204|DIOGO FORJAZ|PL|1
91|DF|2208|MARIO FRIAS|PL|1
91|DF|2221|DRA. NISE YAMAGUCHI|PL|1
91|DF|2222|RENATO BOLSONARO|PL|1
91|DF|2270|PASTOR MARCO FELICIANO|PL|1
91|DF|4007|SHEYLLI|PSB|1
91|DF|4040|TABATA AMARAL|PSB|1
91|DF|4042|ERIK TORQUATO|PSB|1
91|DF|4411|FAUSTO PINATO|UNIÃO|1
91|DF|4444|TASSIO RENAM|UNIÃO|1
91|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
91|DF|5005|GUILHERME CORTEZ|PSOL|1
91|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
91|DF|5512|CARLOS BEZERRA JR.|PSD|1
91|DF|5525|BARJAS NEGRI|PSD|1
91|DF|7000|HAGARA DO PÃO DE QUEIJO|AVANTE|1
91|DF|12|legenda|PDT|1
91|DE|22001|FRANCO SARDELLI|PL|21
91|DE|44000|RAFA ZIMBALDI|UNIÃO|20
91|DE|22011|EDUARDA CAMPOPIANO|PL|18
91|DE||branco||15
91|DE|22777|ALEX MADUREIRA|PL|14
91|DE|22747|LUCAS FLORES|PL|9
91|DE||nulo||9
91|DE|10888|DRA. MAYRA|REPUBLICANOS|8
91|DE|20077|DU CAZELLATO|PODE|6
91|DE|55015|EVERTON FERREIRA|PSD|6
91|DE|55025|RÔMULO RIPPA|PSD|5
91|DE|13121|ANA PERUGINI|PT|4
91|DE|13133|EDUARDO SUPLICY|PT|4
91|DE|15580|DR MARCELO ROSSI|MDB|4
91|DE|22577|ELIAS DE MADUREIRA|PL|4
91|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|4
91|DE|22|legenda|PL|4
91|DE|14014|RAFA MINATO|MISSÃO|3
91|DE|22110|FELIPE SERTANEJO|PL|3
91|DE|22444|TENENTE COIMBRA|PL|3
91|DE|13|legenda|PT|3
91|DE|13123|PROFESSORA BEBEL|PT|2
91|DE|13180|DUDA HIDALGO|PT|2
91|DE|20101|CLARICE GANEM|PODE|2
91|DE|20650|IVAN SILVA|PODE|2
91|DE|22190|CORONEL PAGANOTTO|PL|2
91|DE|22422|PAULO MANSUR|PL|2
91|DE|30111|GERSON PIRES|NOVO|2
91|DE|40000|ABIDAN HENRIQUE|PSB|2
91|DE|40777|MARIANA CALSA|PSB|2
91|DE|44007|FELIPE FRANCO|UNIÃO|2
91|DE|55400|MARTA COSTA|PSD|2
91|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
91|DE|10999|MOLINA|REPUBLICANOS|1
91|DE|11111|DANILO JOAN|PP|1
91|DE|11911|SARGENTO CASTRO|PP|1
91|DE|13110|BARBA|PT|1
91|DE|13190|GIVANILDO GONÇALVES|PT|1
91|DE|13213|MESTRE EDUARDO|PT|1
91|DE|13310|MARCOLINO|PT|1
91|DE|13555|SIMÃO PEDRO|PT|1
91|DE|13633|LEONARDO GRANDINI|PT|1
91|DE|14000|RENATO BATTISTA|MISSÃO|1
91|DE|14714|ADVOGADA PALOMA NADAL|MISSÃO|1
91|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
91|DE|15300|ITAMAR BORGES|MDB|1
91|DE|15456|SANDRA SANTANA|MDB|1
91|DE|20000|LEANDRO BASSON|PODE|1
91|DE|20007|DR. EDSON DA PAIOL|PODE|1
91|DE|20252|ATAIDE TERUEL|PODE|1
91|DE|20259|DR. PAULO SERRA|PODE|1
91|DE|20678|TIAGO PERETTO|PODE|1
91|DE|20777|KAKA DO AUTISMO|PODE|1
91|DE|20800|MADELEINE LACSKO|PODE|1
91|DE|22111|THOMAZ HENRIQUE|PL|1
91|DE|22138|CONTE LOPES|PL|1
91|DE|22255|FILIPE SABARÁ|PL|1
91|DE|22321|NANDO PINHEIRO|PL|1
91|DE|22343|THIAGO AURICCHIO|PL|1
91|DE|22411|RODRIGO MORAES|PL|1
91|DE|25025|THIAGO BUSCARIOLI|PRD|1
91|DE|30123|HENRIQUE KRIGNER|NOVO|1
91|DE|40444|MARINA BRAGANTE|PSB|1
91|DE|40678|DE PAULA|PSB|1
91|DE|43043|ESTHER MORAES|PV|1
91|DE|45179|FEFEL GIMENEZ|PSDB|1
91|DE|50123|FERNANDA SOUTO|PSOL|1
91|DE|50500|DÉBORA CAMILO|PSOL|1
91|DE|50700|SOFIA FAVERO|PSOL|1
91|DE|50789|CARLOS GIANNAZI|PSOL|1
91|DE|50900|MONICA DAS PRETAS|PSOL|1
91|DE|11|legenda|PP|1
96|DF|2277|MIGUEL LOMBARDI|PL|60
96|DF||branco||20
96|DF|1088|BETINHO NEVES|REPUBLICANOS|15
96|DF|1319|PEDRO TOURINHO|PT|13
96|DF|2211|LUCAS PAVANATO|PL|13
96|DF|5070|ERIKA HILTON|PSOL|11
96|DF|1550|JOÃO CURY|MDB|9
96|DF|5000|SÂMIA BOMFIM|PSOL|9
96|DF|5515|SAULO PEDROSO|PSD|9
96|DF|1110|SARGENTO NANTES|PP|8
96|DF|2274|JEFFERSON CAMPOS|PL|8
96|DF||nulo||7
96|DF|2209|ROGÉRIO DE MADUREIRA|PL|5
96|DF|2222|RENATO BOLSONARO|PL|5
96|DF|4000|JONAS DONIZETTE|PSB|5
96|DF|1380|JILMAR TATTO|PT|4
96|DF|2044|MARANGONI|PODE|4
96|DF|4040|TABATA AMARAL|PSB|4
96|DF|5555|ELEUSES PAIVA|PSD|4
96|DF|1358|ALENCAR SANTANA|PT|3
96|DF|2020|RENATA ABREU|PODE|3
96|DF|1022|MARIA ROSAS|REPUBLICANOS|2
96|DF|1368|ZÉ DIRCEU|PT|2
96|DF|1536|ENRICO MISASI|MDB|2
96|DF|2000|DELEGADO PALUMBO|PODE|2
96|DF|2030|DAVID RR SOARES|PODE|2
96|DF|2200|CAPITÃO AUGUSTO|PL|2
96|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
96|DF|2227|ROSANA VALLE|PL|2
96|DF|2292|FELIPE SANCHES|PL|2
96|DF|3007|MARINA HELENA|NOVO|2
96|DF|10|legenda|REPUBLICANOS|2
96|DF|22|legenda|PL|2
96|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
96|DF|1100|CORONEL TELHADA|PP|1
96|DF|1111|MAURICIO NEVES|PP|1
96|DF|1133|VICTOR RUIZ|PP|1
96|DF|1199|VITORIA SOUZA|PP|1
96|DF|1302|LUNA ZARATTINI|PT|1
96|DF|1331|ROSAURA ALMEIDA|PT|1
96|DF|1373|NABIL BONDUKI|PT|1
96|DF|1414|KIM KATAGUIRI|MISSÃO|1
96|DF|2011|DELEGADO BRUNO LIMA|PODE|1
96|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
96|DF|2202|PADRE KELMON|PL|1
96|DF|2220|GIL DINIZ|PL|1
96|DF|2233|PAULO FREIRE|PL|1
96|DF|2234|LUIZ FERNANDO MACHADO|PL|1
96|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|1
96|DF|2244|MOTTA|PL|1
96|DF|2270|PASTOR MARCO FELICIANO|PL|1
96|DF|4010|DATENA|PSB|1
96|DF|4020|ADVOGADO EWERTON|PSB|1
96|DF|4042|ERIK TORQUATO|PSB|1
96|DF|4088|MARIA AIRES|PSB|1
96|DF|4411|FAUSTO PINATO|UNIÃO|1
96|DF|4415|DR. PACHECO|UNIÃO|1
96|DF|4444|TASSIO RENAM|UNIÃO|1
96|DF|4488|BAIANINHO DE MAUÁ|UNIÃO|1
96|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
96|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
96|DF|5512|CARLOS BEZERRA JR.|PSD|1
96|DF|5525|BARJAS NEGRI|PSD|1
96|DF|5553|ELIEL MIRANDA|PSD|1
96|DF|5560|RACHEL SHEHERAZADE|PSD|1
96|DF|7077|GERALDO LUÍS|AVANTE|1
96|DF|11|legenda|PP|1
96|DF|13|legenda|PT|1
96|DE||branco||27
96|DE|22001|FRANCO SARDELLI|PL|18
96|DE|22777|ALEX MADUREIRA|PL|17
96|DE|13123|PROFESSORA BEBEL|PT|15
96|DE|44000|RAFA ZIMBALDI|UNIÃO|14
96|DE|22011|EDUARDA CAMPOPIANO|PL|12
96|DE|22747|LUCAS FLORES|PL|8
96|DE||nulo||8
96|DE|13121|ANA PERUGINI|PT|7
96|DE|13133|EDUARDO SUPLICY|PT|7
96|DE|44007|FELIPE FRANCO|UNIÃO|7
96|DE|11911|SARGENTO CASTRO|PP|6
96|DE|55025|RÔMULO RIPPA|PSD|6
96|DE|10888|DRA. MAYRA|REPUBLICANOS|5
96|DE|22|legenda|PL|5
96|DE|15456|SANDRA SANTANA|MDB|4
96|DE|20077|DU CAZELLATO|PODE|4
96|DE|22577|ELIAS DE MADUREIRA|PL|4
96|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|4
96|DE|55955|GUSTAVO REIS|PSD|4
96|DE|13|legenda|PT|4
96|DE|22111|THOMAZ HENRIQUE|PL|3
96|DE|22999|ROGÉRIO FRANCO|PL|3
96|DE|44111|DANIEL SOARES|UNIÃO|3
96|DE|55015|EVERTON FERREIRA|PSD|3
96|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
96|DE|11111|DANILO JOAN|PP|2
96|DE|13013|ISABELLY CARVALHO|PT|2
96|DE|13310|MARCOLINO|PT|2
96|DE|13633|LEONARDO GRANDINI|PT|2
96|DE|13800|JORGE DO CARMO|PT|2
96|DE|15363|REINALDO ALGUZ|MDB|2
96|DE|15580|DR MARCELO ROSSI|MDB|2
96|DE|20000|LEANDRO BASSON|PODE|2
96|DE|22110|FELIPE SERTANEJO|PL|2
96|DE|22255|FILIPE SABARÁ|PL|2
96|DE|22411|RODRIGO MORAES|PL|2
96|DE|22444|TENENTE COIMBRA|PL|2
96|DE|40014|G DANTAS|PSB|2
96|DE|43043|ESTHER MORAES|PV|2
96|DE|50700|SOFIA FAVERO|PSOL|2
96|DE|50789|CARLOS GIANNAZI|PSOL|2
96|DE|40|legenda|PSB|2
96|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
96|DE|10680|JULINHO FUZARI|REPUBLICANOS|1
96|DE|10999|MOLINA|REPUBLICANOS|1
96|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
96|DE|11222|CANTOR ALISSON SANTOS|PP|1
96|DE|12555|MELISSA MONTEIRO|PDT|1
96|DE|13116|MARIA PAULA|PT|1
96|DE|13180|DUDA HIDALGO|PT|1
96|DE|13900|PROFESSORA JULIANA|PT|1
96|DE|14000|RENATO BATTISTA|MISSÃO|1
96|DE|14443|GIULIA LUNA|MISSÃO|1
96|DE|15050|JULINHO CASARES|MDB|1
96|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
96|DE|15300|ITAMAR BORGES|MDB|1
96|DE|20007|DR. EDSON DA PAIOL|PODE|1
96|DE|20011|PROF. FABIO JORGE|PODE|1
96|DE|20100|RICARDO FRANÇA|PODE|1
96|DE|20700|RAPHAEL FERRIS|PODE|1
96|DE|22000|RODRIGO ASHIUCHI|PL|1
96|DE|22121|STELLA BRAGA|PL|1
96|DE|22190|CORONEL PAGANOTTO|PL|1
96|DE|22322|DANI ALONSO|PL|1
96|DE|22345|JOÃO PAULO|PL|1
96|DE|22380|RENAN PAES|PL|1
96|DE|22422|PAULO MANSUR|PL|1
96|DE|22555|JÉ - JEFERSON MODESTO|PL|1
96|DE|22888|DELEGADA GRACIELA|PL|1
96|DE|22922|VALERIA BOLSONARO|PL|1
96|DE|25678|ALAN LEAL|PRD|1
96|DE|40444|MARINA BRAGANTE|PSB|1
96|DE|40777|MARIANA CALSA|PSB|1
96|DE|44123|CAMILA GODOI|UNIÃO|1
96|DE|45777|DRA. DAMARIS MOURA|PSDB|1
96|DE|50110|EDIANE MARIA|PSOL|1
96|DE|50300|KEIT LIMA|PSOL|1
96|DE|55014|PARDINI|PSD|1
96|DE|55018|MONICA ROSENBERG|PSD|1
96|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
96|DE|55400|MARTA COSTA|PSD|1
96|DE|77777|WALDIR FILÉ|SOLIDARIEDADE|1
96|DE|11|legenda|PP|1
96|DE|12|legenda|PDT|1
96|DE|15|legenda|MDB|1
96|DE|44|legenda|UNIÃO|1
100|DF|2277|MIGUEL LOMBARDI|PL|68
100|DF|2211|LUCAS PAVANATO|PL|27
100|DF|1319|PEDRO TOURINHO|PT|14
100|DF||branco||12
100|DF||nulo||12
100|DF|1088|BETINHO NEVES|REPUBLICANOS|10
100|DF|5070|ERIKA HILTON|PSOL|8
100|DF|1022|MARIA ROSAS|REPUBLICANOS|7
100|DF|2209|ROGÉRIO DE MADUREIRA|PL|7
100|DF|2274|JEFFERSON CAMPOS|PL|7
100|DF|5515|SAULO PEDROSO|PSD|6
100|DF|1111|MAURICIO NEVES|PP|5
100|DF|1550|JOÃO CURY|MDB|5
100|DF|2011|DELEGADO BRUNO LIMA|PODE|5
100|DF|4000|JONAS DONIZETTE|PSB|5
100|DF|5000|SÂMIA BOMFIM|PSOL|5
100|DF|7011|TATIANE LOPES PROTETORA|AVANTE|5
100|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|4
100|DF|1110|SARGENTO NANTES|PP|4
100|DF|2020|RENATA ABREU|PODE|4
100|DF|2270|PASTOR MARCO FELICIANO|PL|4
100|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|4
100|DF|1536|ENRICO MISASI|MDB|3
100|DF|2222|RENATO BOLSONARO|PL|3
100|DF|1353|NILTO TATTO|PT|2
100|DF|1580|FABIO TERUEL|MDB|2
100|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
100|DF|2233|PAULO FREIRE|PL|2
100|DF|1002|MARCO VINHOLI|REPUBLICANOS|1
100|DF|1100|CORONEL TELHADA|PP|1
100|DF|1333|JULIANA CARDOSO|PT|1
100|DF|1345|ANÍBAL MUNHOZ|PT|1
100|DF|1380|JILMAR TATTO|PT|1
100|DF|1399|THIAGO DOS REIS|PT|1
100|DF|1414|KIM KATAGUIRI|MISSÃO|1
100|DF|2030|DAVID RR SOARES|PODE|1
100|DF|2044|MARANGONI|PODE|1
100|DF|2070|FRANK AGUIAR|PODE|1
100|DF|2200|CAPITÃO AUGUSTO|PL|1
100|DF|2210|RITA ZAMBELLI|PL|1
100|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
100|DF|2256|LAIR MOURA|PL|1
100|DF|2288|MAJOR MECCA|PL|1
100|DF|4044|MARINA HELOU|PSB|1
100|DF|4070|PROFESSORA MEIRE|PSB|1
100|DF|4415|DR. PACHECO|UNIÃO|1
100|DF|4444|TASSIO RENAM|UNIÃO|1
100|DF|4519|GUSTAVO DO DONA MARIA|PSDB|1
100|DF|5005|GUILHERME CORTEZ|PSOL|1
100|DF|5512|CARLOS BEZERRA JR.|PSD|1
100|DF|5525|BARJAS NEGRI|PSD|1
100|DF|5555|ELEUSES PAIVA|PSD|1
100|DF|7077|GERALDO LUÍS|AVANTE|1
100|DF|13|legenda|PT|1
100|DF|18|legenda|REDE|1
100|DF|43|legenda|PV|1
100|DF|65|legenda|PCDOB|1
100|DE|44000|RAFA ZIMBALDI|UNIÃO|25
100|DE|22001|FRANCO SARDELLI|PL|24
100|DE|13123|PROFESSORA BEBEL|PT|18
100|DE||branco||18
100|DE|22011|EDUARDA CAMPOPIANO|PL|17
100|DE|22577|ELIAS DE MADUREIRA|PL|14
100|DE||nulo||13
100|DE|22777|ALEX MADUREIRA|PL|12
100|DE|10888|DRA. MAYRA|REPUBLICANOS|8
100|DE|22747|LUCAS FLORES|PL|8
100|DE|10123|GILMACI SANTOS|REPUBLICANOS|7
100|DE|55015|EVERTON FERREIRA|PSD|7
100|DE|11911|SARGENTO CASTRO|PP|6
100|DE|44007|FELIPE FRANCO|UNIÃO|6
100|DE|11111|DANILO JOAN|PP|5
100|DE|13121|ANA PERUGINI|PT|5
100|DE|15456|SANDRA SANTANA|MDB|5
100|DE|13133|EDUARDO SUPLICY|PT|4
100|DE|55955|GUSTAVO REIS|PSD|4
100|DE|18|legenda|REDE|4
100|DE|22|legenda|PL|4
100|DE|13310|MARCOLINO|PT|3
100|DE|15363|REINALDO ALGUZ|MDB|3
100|DE|22444|TENENTE COIMBRA|PL|3
100|DE|50789|CARLOS GIANNAZI|PSOL|3
100|DE|55025|RÔMULO RIPPA|PSD|3
100|DE|10999|MOLINA|REPUBLICANOS|2
100|DE|15580|DR MARCELO ROSSI|MDB|2
100|DE|22111|THOMAZ HENRIQUE|PL|2
100|DE|22222|MARCOS DAMASIO|PL|2
100|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|2
100|DE|13|legenda|PT|2
100|DE|10234|PAULO MIYASIRO|REPUBLICANOS|1
100|DE|11123|SANTIAGO ANGELO|PP|1
100|DE|13013|ISABELLY CARVALHO|PT|1
100|DE|13290|LEANDRO SOARES|PT|1
100|DE|15017|CAIO DO VOVÔ ANÉSIO|MDB|1
100|DE|15300|ITAMAR BORGES|MDB|1
100|DE|20007|DR. EDSON DA PAIOL|PODE|1
100|DE|20077|DU CAZELLATO|PODE|1
100|DE|20100|RICARDO FRANÇA|PODE|1
100|DE|22025|CORONEL AMÉRICO|PL|1
100|DE|22051|FABIANA BOLSONARO|PL|1
100|DE|22100|BRUNO ZAMBELLI|PL|1
100|DE|22110|FELIPE SERTANEJO|PL|1
100|DE|22380|RENAN PAES|PL|1
100|DE|22422|PAULO MANSUR|PL|1
100|DE|25678|ALAN LEAL|PRD|1
100|DE|30123|HENRIQUE KRIGNER|NOVO|1
100|DE|43043|ESTHER MORAES|PV|1
100|DE|44010|JOÃO DONIZETI LÍDER DO MANGA|UNIÃO|1
100|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
100|DE|44077|RAFAEL SARAIVA|UNIÃO|1
100|DE|45000|ANDRÉ BANDEIRA|PSDB|1
100|DE|50013|JR. FREITAS|PSOL|1
100|DE|50100|MARIANA CONTI|PSOL|1
100|DE|50110|EDIANE MARIA|PSOL|1
100|DE|55088|CLOVIS VOLPI|PSD|1
100|DE|55400|MARTA COSTA|PSD|1
100|DE|10|legenda|REPUBLICANOS|1
100|DE|40|legenda|PSB|1
100|DE|44|legenda|UNIÃO|1
101|DF|2277|MIGUEL LOMBARDI|PL|75
101|DF|2211|LUCAS PAVANATO|PL|19
101|DF|1088|BETINHO NEVES|REPUBLICANOS|16
101|DF||branco||12
101|DF|1319|PEDRO TOURINHO|PT|10
101|DF|1550|JOÃO CURY|MDB|8
101|DF|1110|SARGENTO NANTES|PP|7
101|DF|2011|DELEGADO BRUNO LIMA|PODE|7
101|DF||nulo||7
101|DF|5070|ERIKA HILTON|PSOL|6
101|DF|2274|JEFFERSON CAMPOS|PL|5
101|DF|2044|MARANGONI|PODE|4
101|DF|5000|SÂMIA BOMFIM|PSOL|4
101|DF|1414|KIM KATAGUIRI|MISSÃO|3
101|DF|2209|ROGÉRIO DE MADUREIRA|PL|3
101|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|3
101|DF|4040|TABATA AMARAL|PSB|3
101|DF|7011|TATIANE LOPES PROTETORA|AVANTE|3
101|DF|22|legenda|PL|3
101|DF|1580|FABIO TERUEL|MDB|2
101|DF|2000|DELEGADO PALUMBO|PODE|2
101|DF|2007|FELIPE BECARI|PODE|2
101|DF|2020|RENATA ABREU|PODE|2
101|DF|2220|GIL DINIZ|PL|2
101|DF|2222|RENATO BOLSONARO|PL|2
101|DF|2233|PAULO FREIRE|PL|2
101|DF|2270|PASTOR MARCO FELICIANO|PL|2
101|DF|4000|JONAS DONIZETTE|PSB|2
101|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
101|DF|7077|GERALDO LUÍS|AVANTE|2
101|DF|13|legenda|PT|2
101|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
101|DF|1111|MAURICIO NEVES|PP|1
101|DF|1117|ESNAR RIBEIRO|PP|1
101|DF|1363|RAI DE ALMEIDA|PT|1
101|DF|1368|ZÉ DIRCEU|PT|1
101|DF|1398|PAULO TEIXEIRA|PT|1
101|DF|1400|ANA HERING|MISSÃO|1
101|DF|1477|GUTO ZACARIAS|MISSÃO|1
101|DF|1536|ENRICO MISASI|MDB|1
101|DF|1564|GIULIANE NERI|MDB|1
101|DF|1888|THIAGO ÁVILA|REDE|1
101|DF|2015|PAULO SOARES|PODE|1
101|DF|2206|BABI MENDES|PL|1
101|DF|3007|MARINA HELENA|NOVO|1
101|DF|3012|DOUTOR GEARHEAD|NOVO|1
101|DF|3022|PEDRO PÔNCIO - EX MST|NOVO|1
101|DF|4004|ANDREA WERNER|PSB|1
101|DF|4343|NANCY THAME|PV|1
101|DF|4444|TASSIO RENAM|UNIÃO|1
101|DF|5005|GUILHERME CORTEZ|PSOL|1
101|DF|5512|CARLOS BEZERRA JR.|PSD|1
101|DF|5515|SAULO PEDROSO|PSD|1
101|DF|5553|ELIEL MIRANDA|PSD|1
101|DF|11|legenda|PP|1
101|DF|15|legenda|MDB|1
101|DF|29|legenda|PCO|1
101|DE|22001|FRANCO SARDELLI|PL|21
101|DE|44000|RAFA ZIMBALDI|UNIÃO|20
101|DE|22011|EDUARDA CAMPOPIANO|PL|18
101|DE||branco||16
101|DE|10888|DRA. MAYRA|REPUBLICANOS|15
101|DE|55025|RÔMULO RIPPA|PSD|12
101|DE||nulo||9
101|DE|22|legenda|PL|8
101|DE|11911|SARGENTO CASTRO|PP|7
101|DE|22777|ALEX MADUREIRA|PL|7
101|DE|13123|PROFESSORA BEBEL|PT|6
101|DE|22747|LUCAS FLORES|PL|6
101|DE|22444|TENENTE COIMBRA|PL|5
101|DE|44007|FELIPE FRANCO|UNIÃO|5
101|DE|15456|SANDRA SANTANA|MDB|4
101|DE|15580|DR MARCELO ROSSI|MDB|4
101|DE|20077|DU CAZELLATO|PODE|4
101|DE|11111|DANILO JOAN|PP|3
101|DE|13121|ANA PERUGINI|PT|3
101|DE|13133|EDUARDO SUPLICY|PT|3
101|DE|13310|MARCOLINO|PT|3
101|DE|44123|CAMILA GODOI|UNIÃO|3
101|DE|55015|EVERTON FERREIRA|PSD|3
101|DE|10999|MOLINA|REPUBLICANOS|2
101|DE|12345|ISADORA BRIZOLA|PDT|2
101|DE|14014|RAFA MINATO|MISSÃO|2
101|DE|20007|DR. EDSON DA PAIOL|PODE|2
101|DE|22138|CONTE LOPES|PL|2
101|DE|22380|RENAN PAES|PL|2
101|DE|22522|LETICIA AGUIAR|PL|2
101|DE|22577|ELIAS DE MADUREIRA|PL|2
101|DE|22700|MARCELO AGUIAR|PL|2
101|DE|44077|RAFAEL SARAIVA|UNIÃO|2
101|DE|55400|MARTA COSTA|PSD|2
101|DE|12|legenda|PDT|2
101|DE|13|legenda|PT|2
101|DE|18|legenda|REDE|2
101|DE|12123|ROBINHO OLIVEIRA|PDT|1
101|DE|13555|SIMÃO PEDRO|PT|1
101|DE|14123|ENGENHEIRO LEO|MISSÃO|1
101|DE|14443|GIULIA LUNA|MISSÃO|1
101|DE|15007|WALLACE BRUNO|MDB|1
101|DE|15300|ITAMAR BORGES|MDB|1
101|DE|15363|REINALDO ALGUZ|MDB|1
101|DE|20000|LEANDRO BASSON|PODE|1
101|DE|20011|PROF. FABIO JORGE|PODE|1
101|DE|20101|CLARICE GANEM|PODE|1
101|DE|22038|PAULO KOGOS|PL|1
101|DE|22077|DANILO MORGADO|PL|1
101|DE|22100|BRUNO ZAMBELLI|PL|1
101|DE|22110|FELIPE SERTANEJO|PL|1
101|DE|22111|THOMAZ HENRIQUE|PL|1
101|DE|22190|CORONEL PAGANOTTO|PL|1
101|DE|22300|LISBOA|PL|1
101|DE|30030|MONICA CURY DO NOVO|NOVO|1
101|DE|30123|HENRIQUE KRIGNER|NOVO|1
101|DE|40012|TALITA CADEIRANTE|PSB|1
101|DE|40040|VANESSA ZIOTTI|PSB|1
101|DE|40111|FÁBIO JABA|PSB|1
101|DE|40340|REBECA CRISTINA|PSB|1
101|DE|40678|DE PAULA|PSB|1
101|DE|44555|DOUGLAS GARCIA|UNIÃO|1
101|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
101|DE|50700|SOFIA FAVERO|PSOL|1
101|DE|50789|CARLOS GIANNAZI|PSOL|1
101|DE|50900|MONICA DAS PRETAS|PSOL|1
101|DE|55155|CARLA MORANDO|PSD|1
101|DE|55955|GUSTAVO REIS|PSD|1
101|DE|65000|GUILHERME BIANCO|PCDOB|1
101|DE|14|legenda|MISSÃO|1
101|DE|29|legenda|PCO|1
101|DE|40|legenda|PSB|1
103|DF|2277|MIGUEL LOMBARDI|PL|51
103|DF|1319|PEDRO TOURINHO|PT|22
103|DF|1088|BETINHO NEVES|REPUBLICANOS|17
103|DF||branco||16
103|DF|2211|LUCAS PAVANATO|PL|15
103|DF|5000|SÂMIA BOMFIM|PSOL|11
103|DF|5070|ERIKA HILTON|PSOL|10
103|DF|1110|SARGENTO NANTES|PP|9
103|DF|2274|JEFFERSON CAMPOS|PL|9
103|DF||nulo||8
103|DF|1414|KIM KATAGUIRI|MISSÃO|6
103|DF|2209|ROGÉRIO DE MADUREIRA|PL|5
103|DF|1380|JILMAR TATTO|PT|4
103|DF|2011|DELEGADO BRUNO LIMA|PODE|4
103|DF|2222|RENATO BOLSONARO|PL|4
103|DF|4000|JONAS DONIZETTE|PSB|4
103|DF|5515|SAULO PEDROSO|PSD|4
103|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|3
103|DF|1111|MAURICIO NEVES|PP|3
103|DF|2044|MARANGONI|PODE|3
103|DF|2270|PASTOR MARCO FELICIANO|PL|3
103|DF|4040|TABATA AMARAL|PSB|3
103|DF|5005|GUILHERME CORTEZ|PSOL|3
103|DF|1022|MARIA ROSAS|REPUBLICANOS|2
103|DF|1353|NILTO TATTO|PT|2
103|DF|1358|ALENCAR SANTANA|PT|2
103|DF|1536|ENRICO MISASI|MDB|2
103|DF|2020|RENATA ABREU|PODE|2
103|DF|2200|CAPITÃO AUGUSTO|PL|2
103|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
103|DF|2233|PAULO FREIRE|PL|2
103|DF|3007|MARINA HELENA|NOVO|2
103|DF|4010|DATENA|PSB|2
103|DF|4411|FAUSTO PINATO|UNIÃO|2
103|DF|5555|ELEUSES PAIVA|PSD|2
103|DF|22|legenda|PL|2
103|DF|1303|LUCAS PENTEADO|PT|1
103|DF|1312|ALEX MINDUIN|PT|1
103|DF|1331|ROSAURA ALMEIDA|PT|1
103|DF|1370|CARLOS ZARATTINI|PT|1
103|DF|1398|PAULO TEIXEIRA|PT|1
103|DF|1399|THIAGO DOS REIS|PT|1
103|DF|1401|DIEGO BENTIM|MISSÃO|1
103|DF|1477|GUTO ZACARIAS|MISSÃO|1
103|DF|1526|RICHARD SELVAGEM|MDB|1
103|DF|1550|JOÃO CURY|MDB|1
103|DF|2000|DELEGADO PALUMBO|PODE|1
103|DF|2034|DOUGLAS VIEGAS|PODE|1
103|DF|2220|GIL DINIZ|PL|1
103|DF|2292|FELIPE SANCHES|PL|1
103|DF|3030|ADRIANA VENTURA|NOVO|1
103|DF|4001|SAMUEL ENFERMEIRO|PSB|1
103|DF|4004|ANDREA WERNER|PSB|1
103|DF|4344|PROF JEANGRAFIA|PV|1
103|DF|4415|DR. PACHECO|UNIÃO|1
103|DF|4488|BAIANINHO DE MAUÁ|UNIÃO|1
103|DF|5088|SÔNIA GUAJAJARA|PSOL|1
103|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
103|DF|5510|RODRIGO SPADA|PSD|1
103|DF|5512|CARLOS BEZERRA JR.|PSD|1
103|DF|5525|BARJAS NEGRI|PSD|1
103|DF|5544|MC GUI|PSD|1
103|DF|7077|GERALDO LUÍS|AVANTE|1
103|DF|13|legenda|PT|1
103|DF|35|legenda|DEMOCRATA|1
103|DF|70|legenda|AVANTE|1
103|DE||branco||22
103|DE|44000|RAFA ZIMBALDI|UNIÃO|21
103|DE|13123|PROFESSORA BEBEL|PT|20
103|DE|22001|FRANCO SARDELLI|PL|18
103|DE|22011|EDUARDA CAMPOPIANO|PL|14
103|DE|22777|ALEX MADUREIRA|PL|13
103|DE|10888|DRA. MAYRA|REPUBLICANOS|9
103|DE|13133|EDUARDO SUPLICY|PT|9
103|DE|22747|LUCAS FLORES|PL|9
103|DE||nulo||9
103|DE|13121|ANA PERUGINI|PT|7
103|DE|44007|FELIPE FRANCO|UNIÃO|6
103|DE|14014|RAFA MINATO|MISSÃO|5
103|DE|22577|ELIAS DE MADUREIRA|PL|5
103|DE|15456|SANDRA SANTANA|MDB|4
103|DE|50110|EDIANE MARIA|PSOL|4
103|DE|50700|SOFIA FAVERO|PSOL|4
103|DE|13|legenda|PT|4
103|DE|11111|DANILO JOAN|PP|3
103|DE|11911|SARGENTO CASTRO|PP|3
103|DE|20077|DU CAZELLATO|PODE|3
103|DE|22038|PAULO KOGOS|PL|3
103|DE|22222|MARCOS DAMASIO|PL|3
103|DE|22380|RENAN PAES|PL|3
103|DE|22444|TENENTE COIMBRA|PL|3
103|DE|55025|RÔMULO RIPPA|PSD|3
103|DE|22|legenda|PL|3
103|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
103|DE|13013|ISABELLY CARVALHO|PT|2
103|DE|13290|LEANDRO SOARES|PT|2
103|DE|13310|MARCOLINO|PT|2
103|DE|13913|NEON CUNHA|PT|2
103|DE|15363|REINALDO ALGUZ|MDB|2
103|DE|22190|CORONEL PAGANOTTO|PL|2
103|DE|22678|ANDRÉA SOUZA|PL|2
103|DE|22922|VALERIA BOLSONARO|PL|2
103|DE|44555|DOUGLAS GARCIA|UNIÃO|2
103|DE|50123|FERNANDA SOUTO|PSOL|2
103|DE|50500|DÉBORA CAMILO|PSOL|2
103|DE|55400|MARTA COSTA|PSD|2
103|DE|55955|GUSTAVO REIS|PSD|2
103|DE|10300|RODRIGO NOVELLI|REPUBLICANOS|1
103|DE|10999|MOLINA|REPUBLICANOS|1
103|DE|13101|WILLIAN SOUZA|PT|1
103|DE|13114|ENIO TATTO|PT|1
103|DE|13116|MARIA PAULA|PT|1
103|DE|13131|EMÍDIO|PT|1
103|DE|13134|LUIZ FERNANDO|PT|1
103|DE|13180|DUDA HIDALGO|PT|1
103|DE|13555|SIMÃO PEDRO|PT|1
103|DE|13633|LEONARDO GRANDINI|PT|1
103|DE|15300|ITAMAR BORGES|MDB|1
103|DE|20100|RICARDO FRANÇA|PODE|1
103|DE|20200|ROGERIO LINS|PODE|1
103|DE|22110|FELIPE SERTANEJO|PL|1
103|DE|22111|THOMAZ HENRIQUE|PL|1
103|DE|22211|MARCIA DO PL|PL|1
103|DE|22220|SONAIRA FERNANDES|PL|1
103|DE|22300|LISBOA|PL|1
103|DE|22321|NANDO PINHEIRO|PL|1
103|DE|22422|PAULO MANSUR|PL|1
103|DE|22722|THIAGO COLPANI|PL|1
103|DE|30800|ANSELMO DUARTE|NOVO|1
103|DE|40012|TALITA CADEIRANTE|PSB|1
103|DE|40040|VANESSA ZIOTTI|PSB|1
103|DE|45000|ANDRÉ BANDEIRA|PSDB|1
103|DE|50100|MARIANA CONTI|PSOL|1
103|DE|50300|KEIT LIMA|PSOL|1
103|DE|50555|LUIZA ERUNDINA|PSOL|1
103|DE|50789|CARLOS GIANNAZI|PSOL|1
103|DE|50888|CHIRLEY PANKARÁ|PSOL|1
103|DE|50900|MONICA DAS PRETAS|PSOL|1
103|DE|55015|EVERTON FERREIRA|PSD|1
103|DE|65035|LECI BRANDÃO|PCDOB|1
103|DE|18|legenda|REDE|1
103|DE|23|legenda|CIDADANIA|1
107|DF|2277|MIGUEL LOMBARDI|PL|74
107|DF|1319|PEDRO TOURINHO|PT|24
107|DF||branco||18
107|DF||nulo||16
107|DF|1088|BETINHO NEVES|REPUBLICANOS|15
107|DF|2211|LUCAS PAVANATO|PL|15
107|DF|2209|ROGÉRIO DE MADUREIRA|PL|13
107|DF|2044|MARANGONI|PODE|10
107|DF|5070|ERIKA HILTON|PSOL|10
107|DF|2274|JEFFERSON CAMPOS|PL|8
107|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|6
107|DF|1110|SARGENTO NANTES|PP|6
107|DF|1550|JOÃO CURY|MDB|5
107|DF|2011|DELEGADO BRUNO LIMA|PODE|5
107|DF|4004|ANDREA WERNER|PSB|4
107|DF|1111|MAURICIO NEVES|PP|3
107|DF|1399|THIAGO DOS REIS|PT|3
107|DF|2026|ANA CAROLINA OLIVEIRA|PODE|3
107|DF|4000|JONAS DONIZETTE|PSB|3
107|DF|4040|TABATA AMARAL|PSB|3
107|DF|4343|NANCY THAME|PV|3
107|DF|1022|MARIA ROSAS|REPUBLICANOS|2
107|DF|1313|RUI FALCÃO|PT|2
107|DF|1355|MOISES SELERGES|PT|2
107|DF|1380|JILMAR TATTO|PT|2
107|DF|1414|KIM KATAGUIRI|MISSÃO|2
107|DF|1536|ENRICO MISASI|MDB|2
107|DF|2020|RENATA ABREU|PODE|2
107|DF|2203|VITORIA REIS|PL|2
107|DF|2234|LUIZ FERNANDO MACHADO|PL|2
107|DF|2270|PASTOR MARCO FELICIANO|PL|2
107|DF|5515|SAULO PEDROSO|PSD|2
107|DF|5555|ELEUSES PAIVA|PSD|2
107|DF|7788|PROF. REGINA CORROCHEL|SOLIDARIEDADE|2
107|DF|1070|SIKERA JR|REPUBLICANOS|1
107|DF|1199|VITORIA SOUZA|PP|1
107|DF|1302|LUNA ZARATTINI|PT|1
107|DF|1318|RAQUEL AUXILIADORA|PT|1
107|DF|1330|MAYARA PROFESSORA|PT|1
107|DF|1353|NILTO TATTO|PT|1
107|DF|1358|ALENCAR SANTANA|PT|1
107|DF|1390|VICENTINHO|PT|1
107|DF|1477|GUTO ZACARIAS|MISSÃO|1
107|DF|1580|FABIO TERUEL|MDB|1
107|DF|2000|DELEGADO PALUMBO|PODE|1
107|DF|2007|FELIPE BECARI|PODE|1
107|DF|2010|BRUNO GANEM|PODE|1
107|DF|2204|DIOGO FORJAZ|PL|1
107|DF|2208|MARIO FRIAS|PL|1
107|DF|2215|JULIANA FABRE|PL|1
107|DF|2220|GIL DINIZ|PL|1
107|DF|2222|RENATO BOLSONARO|PL|1
107|DF|2232|TIEMI NEVOEIRO|PL|1
107|DF|2244|MOTTA|PL|1
107|DF|2260|SARGENTO CAVALCANTI|PL|1
107|DF|4099|SARGENTO NERI|PSB|1
107|DF|4400|PASTORA SANDRA ALVES|UNIÃO|1
107|DF|4410|SIRLANGE MANGA|UNIÃO|1
107|DF|4415|DR. PACHECO|UNIÃO|1
107|DF|4477|ELI CORRÊA FILHO|UNIÃO|1
107|DF|4522|VANILDA BORDIERI|PSDB|1
107|DF|5000|SÂMIA BOMFIM|PSOL|1
107|DF|5005|GUILHERME CORTEZ|PSOL|1
107|DF|5510|RODRIGO SPADA|PSD|1
107|DF|5553|ELIEL MIRANDA|PSD|1
107|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
107|DF|12|legenda|PDT|1
107|DF|13|legenda|PT|1
107|DE|22001|FRANCO SARDELLI|PL|25
107|DE||branco||23
107|DE|44000|RAFA ZIMBALDI|UNIÃO|21
107|DE||nulo||18
107|DE|13123|PROFESSORA BEBEL|PT|17
107|DE|13121|ANA PERUGINI|PT|16
107|DE|22577|ELIAS DE MADUREIRA|PL|16
107|DE|20077|DU CAZELLATO|PODE|12
107|DE|22777|ALEX MADUREIRA|PL|9
107|DE|22011|EDUARDA CAMPOPIANO|PL|8
107|DE|22747|LUCAS FLORES|PL|8
107|DE|22|legenda|PL|8
107|DE|55025|RÔMULO RIPPA|PSD|6
107|DE|10888|DRA. MAYRA|REPUBLICANOS|5
107|DE|44007|FELIPE FRANCO|UNIÃO|5
107|DE|11111|DANILO JOAN|PP|4
107|DE|12345|ISADORA BRIZOLA|PDT|4
107|DE|18|legenda|REDE|4
107|DE|40|legenda|PSB|4
107|DE|10999|MOLINA|REPUBLICANOS|3
107|DE|11911|SARGENTO CASTRO|PP|3
107|DE|13133|EDUARDO SUPLICY|PT|3
107|DE|13290|LEANDRO SOARES|PT|3
107|DE|13633|LEONARDO GRANDINI|PT|3
107|DE|40040|VANESSA ZIOTTI|PSB|3
107|DE|45777|DRA. DAMARIS MOURA|PSDB|3
107|DE|55192|DR AGNALDO PISCOPO|PSD|3
107|DE|13|legenda|PT|3
107|DE|10000|JORGE WILSON XERIFE CONSUMIDOR|REPUBLICANOS|2
107|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
107|DE|13310|MARCOLINO|PT|2
107|DE|15300|ITAMAR BORGES|MDB|2
107|DE|15363|REINALDO ALGUZ|MDB|2
107|DE|15456|SANDRA SANTANA|MDB|2
107|DE|15580|DR MARCELO ROSSI|MDB|2
107|DE|22110|FELIPE SERTANEJO|PL|2
107|DE|22922|VALERIA BOLSONARO|PL|2
107|DE|25678|ALAN LEAL|PRD|2
107|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|2
107|DE|50500|DÉBORA CAMILO|PSOL|2
107|DE|50700|SOFIA FAVERO|PSOL|2
107|DE|55015|EVERTON FERREIRA|PSD|2
107|DE|55444|BRUNA PERISSINOTTO|PSD|2
107|DE|55550|DELEGADA RAQUEL|PSD|2
107|DE|55955|GUSTAVO REIS|PSD|2
107|DE|11|legenda|PP|2
107|DE|12|legenda|PDT|2
107|DE|10122|FELIPE CARMONA|REPUBLICANOS|1
107|DE|13013|ISABELLY CARVALHO|PT|1
107|DE|13116|MARIA PAULA|PT|1
107|DE|13222|JULIANA FRAGA|PT|1
107|DE|13456|BETH SAHAO|PT|1
107|DE|14000|RENATO BATTISTA|MISSÃO|1
107|DE|14014|RAFA MINATO|MISSÃO|1
107|DE|14110|ISIS DELBONI|MISSÃO|1
107|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|1
107|DE|20100|RICARDO FRANÇA|PODE|1
107|DE|20200|ROGERIO LINS|PODE|1
107|DE|20700|RAPHAEL FERRIS|PODE|1
107|DE|20777|KAKA DO AUTISMO|PODE|1
107|DE|22322|DANI ALONSO|PL|1
107|DE|22345|JOÃO PAULO|PL|1
107|DE|22380|RENAN PAES|PL|1
107|DE|22422|PAULO MANSUR|PL|1
107|DE|22444|TENENTE COIMBRA|PL|1
107|DE|22822|PUGINA|PL|1
107|DE|30777|ENG. CATHARINA DONATO|NOVO|1
107|DE|44111|DANIEL SOARES|UNIÃO|1
107|DE|44555|DOUGLAS GARCIA|UNIÃO|1
107|DE|45000|ANDRÉ BANDEIRA|PSDB|1
107|DE|50555|LUIZA ERUNDINA|PSOL|1
107|DE|65035|LECI BRANDÃO|PCDOB|1
107|DE|23|legenda|CIDADANIA|1
107|DE|27|legenda|DC|1
107|DE|55|legenda|PSD|1
107|DE|70|legenda|AVANTE|1
108|DF|2277|MIGUEL LOMBARDI|PL|66
108|DF|2211|LUCAS PAVANATO|PL|23
108|DF|2209|ROGÉRIO DE MADUREIRA|PL|16
108|DF||branco||12
108|DF|1088|BETINHO NEVES|REPUBLICANOS|8
108|DF|1319|PEDRO TOURINHO|PT|7
108|DF|1550|JOÃO CURY|MDB|7
108|DF|2274|JEFFERSON CAMPOS|PL|7
108|DF|5070|ERIKA HILTON|PSOL|7
108|DF|1414|KIM KATAGUIRI|MISSÃO|6
108|DF|5515|SAULO PEDROSO|PSD|6
108|DF||nulo||6
108|DF|1110|SARGENTO NANTES|PP|3
108|DF|1111|MAURICIO NEVES|PP|3
108|DF|1380|JILMAR TATTO|PT|3
108|DF|2020|RENATA ABREU|PODE|3
108|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|3
108|DF|2270|PASTOR MARCO FELICIANO|PL|3
108|DF|3007|MARINA HELENA|NOVO|3
108|DF|5555|ELEUSES PAIVA|PSD|3
108|DF|1100|CORONEL TELHADA|PP|2
108|DF|1234|DR. RAPHAEL OLIVEIRA|PDT|2
108|DF|2011|DELEGADO BRUNO LIMA|PODE|2
108|DF|2044|MARANGONI|PODE|2
108|DF|2208|MARIO FRIAS|PL|2
108|DF|2222|RENATO BOLSONARO|PL|2
108|DF|2233|PAULO FREIRE|PL|2
108|DF|4000|JONAS DONIZETTE|PSB|2
108|DF|5000|SÂMIA BOMFIM|PSOL|2
108|DF|5560|RACHEL SHEHERAZADE|PSD|2
108|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
108|DF|1001|TOME ABDUCH|REPUBLICANOS|1
108|DF|1316|EDINHO SILVA|PT|1
108|DF|1353|NILTO TATTO|PT|1
108|DF|1355|MOISES SELERGES|PT|1
108|DF|1358|ALENCAR SANTANA|PT|1
108|DF|1390|VICENTINHO|PT|1
108|DF|1526|RICHARD SELVAGEM|MDB|1
108|DF|1580|FABIO TERUEL|MDB|1
108|DF|2009|MARCELO ORTEGA|PODE|1
108|DF|2030|DAVID RR SOARES|PODE|1
108|DF|2200|CAPITÃO AUGUSTO|PL|1
108|DF|2201|FAROFA|PL|1
108|DF|2214|FHRAN MARÇAL|PL|1
108|DF|2220|GIL DINIZ|PL|1
108|DF|2227|ROSANA VALLE|PL|1
108|DF|2238|TENENTE NASCIMENTO|PL|1
108|DF|4411|FAUSTO PINATO|UNIÃO|1
108|DF|4456|ALINE TEIXEIRA|UNIÃO|1
108|DF|5080|ADERITO DUTRA|PSOL|1
108|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
108|DF|5512|CARLOS BEZERRA JR.|PSD|1
108|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
108|DF|22|legenda|PL|1
108|DE|22001|FRANCO SARDELLI|PL|28
108|DE|22577|ELIAS DE MADUREIRA|PL|21
108|DE|22011|EDUARDA CAMPOPIANO|PL|18
108|DE|44000|RAFA ZIMBALDI|UNIÃO|18
108|DE||branco||17
108|DE|22777|ALEX MADUREIRA|PL|15
108|DE|22|legenda|PL|10
108|DE|13123|PROFESSORA BEBEL|PT|8
108|DE|10888|DRA. MAYRA|REPUBLICANOS|7
108|DE|22411|RODRIGO MORAES|PL|7
108|DE|13121|ANA PERUGINI|PT|6
108|DE|22747|LUCAS FLORES|PL|6
108|DE||nulo||5
108|DE|44007|FELIPE FRANCO|UNIÃO|4
108|DE|55015|EVERTON FERREIRA|PSD|4
108|DE|13290|LEANDRO SOARES|PT|3
108|DE|14014|RAFA MINATO|MISSÃO|3
108|DE|14777|RAFAEL MACRIS|MISSÃO|3
108|DE|15456|SANDRA SANTANA|MDB|3
108|DE|22422|PAULO MANSUR|PL|3
108|DE|55025|RÔMULO RIPPA|PSD|3
108|DE|55955|GUSTAVO REIS|PSD|3
108|DE|10680|JULINHO FUZARI|REPUBLICANOS|2
108|DE|13133|EDUARDO SUPLICY|PT|2
108|DE|13180|DUDA HIDALGO|PT|2
108|DE|20077|DU CAZELLATO|PODE|2
108|DE|22380|RENAN PAES|PL|2
108|DE|50700|SOFIA FAVERO|PSOL|2
108|DE|11|legenda|PP|2
108|DE|20|legenda|PODE|2
108|DE|40|legenda|PSB|2
108|DE|11000|DELEGADO MESQUITA|PP|1
108|DE|11111|DANILO JOAN|PP|1
108|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
108|DE|13013|ISABELLY CARVALHO|PT|1
108|DE|13130|CAMPOS|PT|1
108|DE|13310|MARCOLINO|PT|1
108|DE|15017|CAIO DO VOVÔ ANÉSIO|MDB|1
108|DE|15580|DR MARCELO ROSSI|MDB|1
108|DE|20000|LEANDRO BASSON|PODE|1
108|DE|20200|ROGERIO LINS|PODE|1
108|DE|20650|IVAN SILVA|PODE|1
108|DE|22051|FABIANA BOLSONARO|PL|1
108|DE|22100|BRUNO ZAMBELLI|PL|1
108|DE|22110|FELIPE SERTANEJO|PL|1
108|DE|22111|THOMAZ HENRIQUE|PL|1
108|DE|22190|CORONEL PAGANOTTO|PL|1
108|DE|22888|DELEGADA GRACIELA|PL|1
108|DE|30123|HENRIQUE KRIGNER|NOVO|1
108|DE|40777|MARIANA CALSA|PSB|1
108|DE|44111|DANIEL SOARES|UNIÃO|1
108|DE|44567|MARLON LUZ|UNIÃO|1
108|DE|50100|MARIANA CONTI|PSOL|1
108|DE|50789|CARLOS GIANNAZI|PSOL|1
108|DE|50900|MONICA DAS PRETAS|PSOL|1
108|DE|55400|MARTA COSTA|PSD|1
108|DE|13|legenda|PT|1
109|DF|2277|MIGUEL LOMBARDI|PL|79
109|DF|2211|LUCAS PAVANATO|PL|26
109|DF||branco||18
109|DF|1110|SARGENTO NANTES|PP|16
109|DF|1319|PEDRO TOURINHO|PT|15
109|DF|2274|JEFFERSON CAMPOS|PL|10
109|DF|2209|ROGÉRIO DE MADUREIRA|PL|9
109|DF||nulo||9
109|DF|1088|BETINHO NEVES|REPUBLICANOS|8
109|DF|4000|JONAS DONIZETTE|PSB|8
109|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|7
109|DF|5000|SÂMIA BOMFIM|PSOL|5
109|DF|1353|NILTO TATTO|PT|4
109|DF|5070|ERIKA HILTON|PSOL|4
109|DF|1380|JILMAR TATTO|PT|3
109|DF|1414|KIM KATAGUIRI|MISSÃO|3
109|DF|2000|DELEGADO PALUMBO|PODE|3
109|DF|2222|RENATO BOLSONARO|PL|3
109|DF|2233|PAULO FREIRE|PL|3
109|DF|1302|LUNA ZARATTINI|PT|2
109|DF|1550|JOÃO CURY|MDB|2
109|DF|1566|PROFESSOR MARCO ANTONIO VILLA|MDB|2
109|DF|1580|FABIO TERUEL|MDB|2
109|DF|2010|BRUNO GANEM|PODE|2
109|DF|2030|DAVID RR SOARES|PODE|2
109|DF|2044|MARANGONI|PODE|2
109|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|2
109|DF|2288|MAJOR MECCA|PL|2
109|DF|4043|VILAR|PSB|2
109|DF|5525|BARJAS NEGRI|PSD|2
109|DF|5555|ELEUSES PAIVA|PSD|2
109|DF|7077|GERALDO LUÍS|AVANTE|2
109|DF|22|legenda|PL|2
109|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
109|DF|1022|MARIA ROSAS|REPUBLICANOS|1
109|DF|1111|MAURICIO NEVES|PP|1
109|DF|1312|ALEX MINDUIN|PT|1
109|DF|1313|RUI FALCÃO|PT|1
109|DF|1320|GUIDA CALIXTO|PT|1
109|DF|1333|JULIANA CARDOSO|PT|1
109|DF|1377|RUTH LOPES|PT|1
109|DF|1526|RICHARD SELVAGEM|MDB|1
109|DF|1536|ENRICO MISASI|MDB|1
109|DF|2011|DELEGADO BRUNO LIMA|PODE|1
109|DF|2020|RENATA ABREU|PODE|1
109|DF|2201|FAROFA|PL|1
109|DF|2208|MARIO FRIAS|PL|1
109|DF|2210|RITA ZAMBELLI|PL|1
109|DF|2240|POLICIAL KATIA SASTRE|PL|1
109|DF|2250|MAJOR VITOR SANTOS|PL|1
109|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
109|DF|2255|DRA. SANDRA TADEU|PL|1
109|DF|2559|DR. NOEL AXCAR|PRD|1
109|DF|3007|MARINA HELENA|NOVO|1
109|DF|3030|ADRIANA VENTURA|NOVO|1
109|DF|3036|BISPO LÉO ASSIS|NOVO|1
109|DF|3040|LUIZ CAMARGO|NOVO|1
109|DF|4007|SHEYLLI|PSB|1
109|DF|4067|DELEGADO ADOLPHO HENRIQUE|PSB|1
109|DF|4410|SIRLANGE MANGA|UNIÃO|1
109|DF|5005|GUILHERME CORTEZ|PSOL|1
109|DF|5010|NATÁLIA BOULOS|PSOL|1
109|DF|5512|CARLOS BEZERRA JR.|PSD|1
109|DF|5515|SAULO PEDROSO|PSD|1
109|DF|7030|CANETA AZUL - MANOEL GOMES|AVANTE|1
109|DF|7070|PADRE SILVIO ANDREI|AVANTE|1
109|DE|22001|FRANCO SARDELLI|PL|28
109|DE|44000|RAFA ZIMBALDI|UNIÃO|27
109|DE||branco||21
109|DE|22011|EDUARDA CAMPOPIANO|PL|19
109|DE|13123|PROFESSORA BEBEL|PT|14
109|DE||nulo||14
109|DE|22777|ALEX MADUREIRA|PL|12
109|DE|22577|ELIAS DE MADUREIRA|PL|11
109|DE|22747|LUCAS FLORES|PL|10
109|DE|11911|SARGENTO CASTRO|PP|7
109|DE|44007|FELIPE FRANCO|UNIÃO|7
109|DE|13121|ANA PERUGINI|PT|6
109|DE|13310|MARCOLINO|PT|6
109|DE|40777|MARIANA CALSA|PSB|6
109|DE|10888|DRA. MAYRA|REPUBLICANOS|5
109|DE|22|legenda|PL|5
109|DE|50700|SOFIA FAVERO|PSOL|4
109|DE|13133|EDUARDO SUPLICY|PT|3
109|DE|20077|DU CAZELLATO|PODE|3
109|DE|50110|EDIANE MARIA|PSOL|3
109|DE|55025|RÔMULO RIPPA|PSD|3
109|DE|55955|GUSTAVO REIS|PSD|3
109|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|2
109|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|2
109|DE|13114|ENIO TATTO|PT|2
109|DE|14014|RAFA MINATO|MISSÃO|2
109|DE|15180|DELEGADA OLÍVIA FONSECA|MDB|2
109|DE|20000|LEANDRO BASSON|PODE|2
109|DE|20101|CLARICE GANEM|PODE|2
109|DE|22100|BRUNO ZAMBELLI|PL|2
109|DE|22322|DANI ALONSO|PL|2
109|DE|22444|TENENTE COIMBRA|PL|2
109|DE|50100|MARIANA CONTI|PSOL|2
109|DE|50500|DÉBORA CAMILO|PSOL|2
109|DE|55015|EVERTON FERREIRA|PSD|2
109|DE|55192|DR AGNALDO PISCOPO|PSD|2
109|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|2
109|DE|55400|MARTA COSTA|PSD|2
109|DE|11|legenda|PP|2
109|DE|18|legenda|REDE|2
109|DE|10000|JORGE WILSON XERIFE CONSUMIDOR|REPUBLICANOS|1
109|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
109|DE|11111|DANILO JOAN|PP|1
109|DE|12345|ISADORA BRIZOLA|PDT|1
109|DE|13131|EMÍDIO|PT|1
109|DE|13222|JULIANA FRAGA|PT|1
109|DE|13290|LEANDRO SOARES|PT|1
109|DE|13555|SIMÃO PEDRO|PT|1
109|DE|13777|CLAUDINHO OUVIDOR|PT|1
109|DE|13800|JORGE DO CARMO|PT|1
109|DE|14000|RENATO BATTISTA|MISSÃO|1
109|DE|15050|JULINHO CASARES|MDB|1
109|DE|15363|REINALDO ALGUZ|MDB|1
109|DE|15456|SANDRA SANTANA|MDB|1
109|DE|15580|DR MARCELO ROSSI|MDB|1
109|DE|20200|ROGERIO LINS|PODE|1
109|DE|20650|IVAN SILVA|PODE|1
109|DE|20700|RAPHAEL FERRIS|PODE|1
109|DE|22022|CAPITÃO MOSART|PL|1
109|DE|22038|PAULO KOGOS|PL|1
109|DE|22051|FABIANA BOLSONARO|PL|1
109|DE|22110|FELIPE SERTANEJO|PL|1
109|DE|22138|CONTE LOPES|PL|1
109|DE|22211|MARCIA DO PL|PL|1
109|DE|22220|SONAIRA FERNANDES|PL|1
109|DE|22221|VAL DEMARCHI|PL|1
109|DE|22321|NANDO PINHEIRO|PL|1
109|DE|22380|RENAN PAES|PL|1
109|DE|22922|VALERIA BOLSONARO|PL|1
109|DE|25678|ALAN LEAL|PRD|1
109|DE|40678|DE PAULA|PSB|1
109|DE|44111|DANIEL SOARES|UNIÃO|1
109|DE|44190|MÁRCIA REBESCHINI|UNIÃO|1
109|DE|45450|RAUL VICENTINI|PSDB|1
109|DE|50789|CARLOS GIANNAZI|PSOL|1
109|DE|55055|RAFAEL SILVA JR|PSD|1
109|DE|55123|GEÓRGIA SALES|PSD|1
109|DE|55321|JUNIOR RODRIGUES|PSD|1
109|DE|10|legenda|REPUBLICANOS|1
109|DE|23|legenda|CIDADANIA|1
109|DE|44|legenda|UNIÃO|1
164|DF|2277|MIGUEL LOMBARDI|PL|53
164|DF|2211|LUCAS PAVANATO|PL|18
164|DF||branco||14
164|DF|1088|BETINHO NEVES|REPUBLICANOS|11
164|DF|5070|ERIKA HILTON|PSOL|11
164|DF|2274|JEFFERSON CAMPOS|PL|10
164|DF|1550|JOÃO CURY|MDB|9
164|DF|2209|ROGÉRIO DE MADUREIRA|PL|8
164|DF||nulo||7
164|DF|1319|PEDRO TOURINHO|PT|6
164|DF|1110|SARGENTO NANTES|PP|4
164|DF|1414|KIM KATAGUIRI|MISSÃO|4
164|DF|2011|DELEGADO BRUNO LIMA|PODE|4
164|DF|2044|MARANGONI|PODE|4
164|DF|4000|JONAS DONIZETTE|PSB|4
164|DF|5005|GUILHERME CORTEZ|PSOL|4
164|DF|1111|MAURICIO NEVES|PP|3
164|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|3
164|DF|5000|SÂMIA BOMFIM|PSOL|3
164|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
164|DF|1012|VIVI DA RÁDIO|REPUBLICANOS|2
164|DF|1022|MARIA ROSAS|REPUBLICANOS|2
164|DF|1353|NILTO TATTO|PT|2
164|DF|1358|ALENCAR SANTANA|PT|2
164|DF|1380|JILMAR TATTO|PT|2
164|DF|1526|RICHARD SELVAGEM|MDB|2
164|DF|1536|ENRICO MISASI|MDB|2
164|DF|1580|FABIO TERUEL|MDB|2
164|DF|4004|ANDREA WERNER|PSB|2
164|DF|4488|BAIANINHO DE MAUÁ|UNIÃO|2
164|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
164|DF|5515|SAULO PEDROSO|PSD|2
164|DF|5555|ELEUSES PAIVA|PSD|2
164|DF|1150|JANAINA PASCHOAL|PP|1
164|DF|1199|VITORIA SOUZA|PP|1
164|DF|1302|LUNA ZARATTINI|PT|1
164|DF|1323|MARCIA LIA|PT|1
164|DF|1399|THIAGO DOS REIS|PT|1
164|DF|1477|GUTO ZACARIAS|MISSÃO|1
164|DF|1587|SARGENTO GERMANO|MDB|1
164|DF|2020|RENATA ABREU|PODE|1
164|DF|2030|DAVID RR SOARES|PODE|1
164|DF|2202|PADRE KELMON|PL|1
164|DF|2220|GIL DINIZ|PL|1
164|DF|2222|RENATO BOLSONARO|PL|1
164|DF|2233|PAULO FREIRE|PL|1
164|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
164|DF|2270|PASTOR MARCO FELICIANO|PL|1
164|DF|2278|WESLEY CEZAR LELINHO|PL|1
164|DF|4094|PESCADOR LUCAS DA ORLANDINA|PSB|1
164|DF|4343|NANCY THAME|PV|1
164|DF|4545|PAULO SERRA|PSDB|1
164|DF|13|legenda|PT|1
164|DF|22|legenda|PL|1
164|DE||branco||15
164|DE||nulo||14
164|DE|22001|FRANCO SARDELLI|PL|13
164|DE|22011|EDUARDA CAMPOPIANO|PL|12
164|DE|22747|LUCAS FLORES|PL|12
164|DE|13123|PROFESSORA BEBEL|PT|11
164|DE|22577|ELIAS DE MADUREIRA|PL|10
164|DE|44000|RAFA ZIMBALDI|UNIÃO|10
164|DE|22777|ALEX MADUREIRA|PL|8
164|DE|55015|EVERTON FERREIRA|PSD|8
164|DE|50700|SOFIA FAVERO|PSOL|6
164|DE|55025|RÔMULO RIPPA|PSD|6
164|DE|10888|DRA. MAYRA|REPUBLICANOS|5
164|DE|15456|SANDRA SANTANA|MDB|4
164|DE|20077|DU CAZELLATO|PODE|4
164|DE|44007|FELIPE FRANCO|UNIÃO|4
164|DE|22|legenda|PL|4
164|DE|10123|GILMACI SANTOS|REPUBLICANOS|3
164|DE|10999|MOLINA|REPUBLICANOS|3
164|DE|11111|DANILO JOAN|PP|3
164|DE|13121|ANA PERUGINI|PT|3
164|DE|13310|MARCOLINO|PT|3
164|DE|20100|RICARDO FRANÇA|PODE|3
164|DE|22411|RODRIGO MORAES|PL|3
164|DE|22444|TENENTE COIMBRA|PL|3
164|DE|55955|GUSTAVO REIS|PSD|3
164|DE|11911|SARGENTO CASTRO|PP|2
164|DE|13116|MARIA PAULA|PT|2
164|DE|14014|RAFA MINATO|MISSÃO|2
164|DE|15363|REINALDO ALGUZ|MDB|2
164|DE|22220|SONAIRA FERNANDES|PL|2
164|DE|25678|ALAN LEAL|PRD|2
164|DE|25777|LEO RODRIGUES|PRD|2
164|DE|40040|VANESSA ZIOTTI|PSB|2
164|DE|10|legenda|REPUBLICANOS|2
164|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
164|DE|11222|CANTOR ALISSON SANTOS|PP|1
164|DE|12345|ISADORA BRIZOLA|PDT|1
164|DE|13013|ISABELLY CARVALHO|PT|1
164|DE|13114|ENIO TATTO|PT|1
164|DE|13290|LEANDRO SOARES|PT|1
164|DE|13633|LEONARDO GRANDINI|PT|1
164|DE|14777|RAFAEL MACRIS|MISSÃO|1
164|DE|20000|LEANDRO BASSON|PODE|1
164|DE|20200|ROGERIO LINS|PODE|1
164|DE|20259|DR. PAULO SERRA|PODE|1
164|DE|20700|RAPHAEL FERRIS|PODE|1
164|DE|22000|RODRIGO ASHIUCHI|PL|1
164|DE|22038|PAULO KOGOS|PL|1
164|DE|22111|THOMAZ HENRIQUE|PL|1
164|DE|22190|CORONEL PAGANOTTO|PL|1
164|DE|22211|MARCIA DO PL|PL|1
164|DE|22221|VAL DEMARCHI|PL|1
164|DE|22222|MARCOS DAMASIO|PL|1
164|DE|22255|FILIPE SABARÁ|PL|1
164|DE|22300|LISBOA|PL|1
164|DE|22380|RENAN PAES|PL|1
164|DE|22922|VALERIA BOLSONARO|PL|1
164|DE|40014|G DANTAS|PSB|1
164|DE|43043|ESTHER MORAES|PV|1
164|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|1
164|DE|44111|DANIEL SOARES|UNIÃO|1
164|DE|44789|VANDERLEI DA PENAL|UNIÃO|1
164|DE|45045|ANA CAROLINA SERRA|PSDB|1
164|DE|45777|DRA. DAMARIS MOURA|PSDB|1
164|DE|50110|EDIANE MARIA|PSOL|1
164|DE|50789|CARLOS GIANNAZI|PSOL|1
164|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
164|DE|55400|MARTA COSTA|PSD|1
164|DE|55444|BRUNA PERISSINOTTO|PSD|1
164|DE|65035|LECI BRANDÃO|PCDOB|1
164|DE|11|legenda|PP|1
164|DE|12|legenda|PDT|1
165|DF|2277|MIGUEL LOMBARDI|PL|45
165|DF|2211|LUCAS PAVANATO|PL|30
165|DF|5070|ERIKA HILTON|PSOL|13
165|DF|1319|PEDRO TOURINHO|PT|12
165|DF||branco||11
165|DF||nulo||9
165|DF|1088|BETINHO NEVES|REPUBLICANOS|6
165|DF|2274|JEFFERSON CAMPOS|PL|5
165|DF|1380|JILMAR TATTO|PT|4
165|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
165|DF|1055|MILTON VIEIRA|REPUBLICANOS|3
165|DF|1550|JOÃO CURY|MDB|3
165|DF|2044|MARANGONI|PODE|3
165|DF|2222|RENATO BOLSONARO|PL|3
165|DF|5000|SÂMIA BOMFIM|PSOL|3
165|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|3
165|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|2
165|DF|1477|GUTO ZACARIAS|MISSÃO|2
165|DF|2010|BRUNO GANEM|PODE|2
165|DF|2270|PASTOR MARCO FELICIANO|PL|2
165|DF|3022|PEDRO PÔNCIO - EX MST|NOVO|2
165|DF|5555|ELEUSES PAIVA|PSD|2
165|DF|13|legenda|PT|2
165|DF|22|legenda|PL|2
165|DF|1001|TOME ABDUCH|REPUBLICANOS|1
165|DF|1290|TAMIR FELIPE|PDT|1
165|DF|1302|LUNA ZARATTINI|PT|1
165|DF|1355|MOISES SELERGES|PT|1
165|DF|1358|ALENCAR SANTANA|PT|1
165|DF|1414|KIM KATAGUIRI|MISSÃO|1
165|DF|1580|FABIO TERUEL|MDB|1
165|DF|2000|DELEGADO PALUMBO|PODE|1
165|DF|2011|DELEGADO BRUNO LIMA|PODE|1
165|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
165|DF|2030|DAVID RR SOARES|PODE|1
165|DF|2080|DRA. WANESSA BOMFIM|PODE|1
165|DF|2217|PRETO DE DIREITA|PL|1
165|DF|2233|PAULO FREIRE|PL|1
165|DF|2240|POLICIAL KATIA SASTRE|PL|1
165|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
165|DF|3099|BARBARA KOGOS|NOVO|1
165|DF|4000|JONAS DONIZETTE|PSB|1
165|DF|4040|TABATA AMARAL|PSB|1
165|DF|4044|MARINA HELOU|PSB|1
165|DF|4343|NANCY THAME|PV|1
165|DF|4415|DR. PACHECO|UNIÃO|1
165|DF|4424|CAMILA CARDOSO|UNIÃO|1
165|DF|5005|GUILHERME CORTEZ|PSOL|1
165|DF|7081|MILLER GOMES|AVANTE|1
165|DF|7788|PROF. REGINA CORROCHEL|SOLIDARIEDADE|1
165|DF|15|legenda|MDB|1
165|DE|22011|EDUARDA CAMPOPIANO|PL|18
165|DE|22001|FRANCO SARDELLI|PL|16
165|DE|44000|RAFA ZIMBALDI|UNIÃO|14
165|DE||branco||13
165|DE|13121|ANA PERUGINI|PT|9
165|DE||nulo||9
165|DE|13123|PROFESSORA BEBEL|PT|8
165|DE|22777|ALEX MADUREIRA|PL|8
165|DE|50700|SOFIA FAVERO|PSOL|8
165|DE|10888|DRA. MAYRA|REPUBLICANOS|5
165|DE|22111|THOMAZ HENRIQUE|PL|5
165|DE|22577|ELIAS DE MADUREIRA|PL|5
165|DE|55015|EVERTON FERREIRA|PSD|5
165|DE|22747|LUCAS FLORES|PL|4
165|DE|13013|ISABELLY CARVALHO|PT|3
165|DE|15456|SANDRA SANTANA|MDB|3
165|DE|20077|DU CAZELLATO|PODE|3
165|DE|22138|CONTE LOPES|PL|3
165|DE|22411|RODRIGO MORAES|PL|3
165|DE|22444|TENENTE COIMBRA|PL|3
165|DE|44007|FELIPE FRANCO|UNIÃO|3
165|DE|22|legenda|PL|3
165|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
165|DE|13180|DUDA HIDALGO|PT|2
165|DE|22051|FABIANA BOLSONARO|PL|2
165|DE|22322|DANI ALONSO|PL|2
165|DE|22456|ANTONIA DE JESUS|PL|2
165|DE|22800|GIOVANNI SANCHES|PL|2
165|DE|50789|CARLOS GIANNAZI|PSOL|2
165|DE|55400|MARTA COSTA|PSD|2
165|DE|55955|GUSTAVO REIS|PSD|2
165|DE|13|legenda|PT|2
165|DE|18|legenda|REDE|2
165|DE|44|legenda|UNIÃO|2
165|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
165|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
165|DE|10321|SEBASTIÃO SANTOS|REPUBLICANOS|1
165|DE|12345|ISADORA BRIZOLA|PDT|1
165|DE|13133|EDUARDO SUPLICY|PT|1
165|DE|13290|LEANDRO SOARES|PT|1
165|DE|13310|MARCOLINO|PT|1
165|DE|13800|JORGE DO CARMO|PT|1
165|DE|15156|IVA BATISTA|MDB|1
165|DE|20200|ROGERIO LINS|PODE|1
165|DE|22090|NINA BRAGA|PL|1
165|DE|22110|FELIPE SERTANEJO|PL|1
165|DE|22221|VAL DEMARCHI|PL|1
165|DE|22380|RENAN PAES|PL|1
165|DE|40444|MARINA BRAGANTE|PSB|1
165|DE|43043|ESTHER MORAES|PV|1
165|DE|44077|RAFAEL SARAIVA|UNIÃO|1
165|DE|44111|DANIEL SOARES|UNIÃO|1
165|DE|44240|ENFERMEIRO WAGNER BATISTA|UNIÃO|1
165|DE|44400|DULCE RITA|UNIÃO|1
165|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
165|DE|50110|EDIANE MARIA|PSOL|1
165|DE|55444|BRUNA PERISSINOTTO|PSD|1
165|DE|40|legenda|PSB|1
165|DE|50|legenda|PSOL|1
167|DF|2277|MIGUEL LOMBARDI|PL|77
167|DF|2211|LUCAS PAVANATO|PL|26
167|DF||branco||12
167|DF||nulo||8
167|DF|1088|BETINHO NEVES|REPUBLICANOS|6
167|DF|1110|SARGENTO NANTES|PP|6
167|DF|5070|ERIKA HILTON|PSOL|6
167|DF|1414|KIM KATAGUIRI|MISSÃO|5
167|DF|2044|MARANGONI|PODE|5
167|DF|2233|PAULO FREIRE|PL|5
167|DF|2274|JEFFERSON CAMPOS|PL|5
167|DF|1111|MAURICIO NEVES|PP|4
167|DF|1319|PEDRO TOURINHO|PT|4
167|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
167|DF|3007|MARINA HELENA|NOVO|4
167|DF|1550|JOÃO CURY|MDB|3
167|DF|2011|DELEGADO BRUNO LIMA|PODE|3
167|DF|2222|RENATO BOLSONARO|PL|3
167|DF|5000|SÂMIA BOMFIM|PSOL|3
167|DF|1199|VITORIA SOUZA|PP|2
167|DF|1358|ALENCAR SANTANA|PT|2
167|DF|1380|JILMAR TATTO|PT|2
167|DF|2020|RENATA ABREU|PODE|2
167|DF|2204|DIOGO FORJAZ|PL|2
167|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|2
167|DF|4444|TASSIO RENAM|UNIÃO|2
167|DF|5010|NATÁLIA BOULOS|PSOL|2
167|DF|13|legenda|PT|2
167|DF|1133|VICTOR RUIZ|PP|1
167|DF|1140|CRISTIANO BERALDO|PP|1
167|DF|1311|DR. CASEIRO|PT|1
167|DF|1398|PAULO TEIXEIRA|PT|1
167|DF|1399|THIAGO DOS REIS|PT|1
167|DF|1400|ANA HERING|MISSÃO|1
167|DF|1587|SARGENTO GERMANO|MDB|1
167|DF|2200|CAPITÃO AUGUSTO|PL|1
167|DF|2206|BABI MENDES|PL|1
167|DF|2288|MAJOR MECCA|PL|1
167|DF|3010|FABIO PAGNOZZI|NOVO|1
167|DF|4040|TABATA AMARAL|PSB|1
167|DF|4042|ERIK TORQUATO|PSB|1
167|DF|4044|MARINA HELOU|PSB|1
167|DF|4070|PROFESSORA MEIRE|PSB|1
167|DF|4411|FAUSTO PINATO|UNIÃO|1
167|DF|4415|DR. PACHECO|UNIÃO|1
167|DF|4456|ALINE TEIXEIRA|UNIÃO|1
167|DF|5005|GUILHERME CORTEZ|PSOL|1
167|DF|5515|SAULO PEDROSO|PSD|1
167|DF|5544|MC GUI|PSD|1
167|DF|5555|ELEUSES PAIVA|PSD|1
167|DF|5599|WALTER IHOSHI|PSD|1
167|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
167|DF|7788|PROF. REGINA CORROCHEL|SOLIDARIEDADE|1
167|DF|8000|RICARDO SENESE|UP|1
167|DF|10|legenda|REPUBLICANOS|1
167|DF|14|legenda|MISSÃO|1
167|DF|22|legenda|PL|1
167|DF|25|legenda|PRD|1
167|DF|50|legenda|PSOL|1
167|DF|70|legenda|AVANTE|1
167|DE|22011|EDUARDA CAMPOPIANO|PL|22
167|DE|22001|FRANCO SARDELLI|PL|20
167|DE|44000|RAFA ZIMBALDI|UNIÃO|17
167|DE||branco||16
167|DE|22777|ALEX MADUREIRA|PL|10
167|DE|10888|DRA. MAYRA|REPUBLICANOS|8
167|DE||nulo||8
167|DE|20077|DU CAZELLATO|PODE|6
167|DE|13123|PROFESSORA BEBEL|PT|5
167|DE|22444|TENENTE COIMBRA|PL|5
167|DE|22577|ELIAS DE MADUREIRA|PL|5
167|DE|22747|LUCAS FLORES|PL|5
167|DE|13121|ANA PERUGINI|PT|4
167|DE|22190|CORONEL PAGANOTTO|PL|4
167|DE|40777|MARIANA CALSA|PSB|4
167|DE|55025|RÔMULO RIPPA|PSD|4
167|DE|55400|MARTA COSTA|PSD|4
167|DE|22|legenda|PL|4
167|DE|13133|EDUARDO SUPLICY|PT|3
167|DE|15300|ITAMAR BORGES|MDB|3
167|DE|22220|SONAIRA FERNANDES|PL|3
167|DE|22222|MARCOS DAMASIO|PL|3
167|DE|11911|SARGENTO CASTRO|PP|2
167|DE|13290|LEANDRO SOARES|PT|2
167|DE|14014|RAFA MINATO|MISSÃO|2
167|DE|15580|DR MARCELO ROSSI|MDB|2
167|DE|22110|FELIPE SERTANEJO|PL|2
167|DE|22111|THOMAZ HENRIQUE|PL|2
167|DE|22138|CONTE LOPES|PL|2
167|DE|22255|FILIPE SABARÁ|PL|2
167|DE|22999|ROGÉRIO FRANCO|PL|2
167|DE|43043|ESTHER MORAES|PV|2
167|DE|44007|FELIPE FRANCO|UNIÃO|2
167|DE|55015|EVERTON FERREIRA|PSD|2
167|DE|55192|DR AGNALDO PISCOPO|PSD|2
167|DE|10|legenda|REPUBLICANOS|2
167|DE|11|legenda|PP|2
167|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
167|DE|11777|DELEGADO OLIM|PP|1
167|DE|12345|ISADORA BRIZOLA|PDT|1
167|DE|13013|ISABELLY CARVALHO|PT|1
167|DE|13110|BARBA|PT|1
167|DE|13555|SIMÃO PEDRO|PT|1
167|DE|13800|JORGE DO CARMO|PT|1
167|DE|14000|RENATO BATTISTA|MISSÃO|1
167|DE|15007|WALLACE BRUNO|MDB|1
167|DE|15017|CAIO DO VOVÔ ANÉSIO|MDB|1
167|DE|15456|SANDRA SANTANA|MDB|1
167|DE|20200|ROGERIO LINS|PODE|1
167|DE|22000|RODRIGO ASHIUCHI|PL|1
167|DE|22022|CAPITÃO MOSART|PL|1
167|DE|22051|FABIANA BOLSONARO|PL|1
167|DE|22100|BRUNO ZAMBELLI|PL|1
167|DE|22322|DANI ALONSO|PL|1
167|DE|22380|RENAN PAES|PL|1
167|DE|22500|LUCAS BOVE|PL|1
167|DE|22800|GIOVANNI SANCHES|PL|1
167|DE|25678|ALAN LEAL|PRD|1
167|DE|30011|MARCOS HOMSI|NOVO|1
167|DE|30030|MONICA CURY DO NOVO|NOVO|1
167|DE|30800|ANSELMO DUARTE|NOVO|1
167|DE|40444|MARINA BRAGANTE|PSB|1
167|DE|40640|CAIO FRANÇA|PSB|1
167|DE|40700|LÉO ÁQUILLA|PSB|1
167|DE|44004|DELEGADA MARIA CORSATO|UNIÃO|1
167|DE|44250|ALEXANDRE LEITE|UNIÃO|1
167|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
167|DE|50110|EDIANE MARIA|PSOL|1
167|DE|50300|KEIT LIMA|PSOL|1
167|DE|50500|DÉBORA CAMILO|PSOL|1
167|DE|50700|SOFIA FAVERO|PSOL|1
167|DE|50900|MONICA DAS PRETAS|PSOL|1
167|DE|55000|THAMMY MIRANDA|PSD|1
167|DE|55444|BRUNA PERISSINOTTO|PSD|1
167|DE|55955|GUSTAVO REIS|PSD|1
167|DE|80123|LUCAS DA FRENTE OPERÁRIA|UP|1
167|DE|13|legenda|PT|1
167|DE|14|legenda|MISSÃO|1
167|DE|18|legenda|REDE|1
167|DE|23|legenda|CIDADANIA|1
167|DE|36|legenda|AGIR|1
167|DE|44|legenda|UNIÃO|1
167|DE|50|legenda|PSOL|1
172|DF|2277|MIGUEL LOMBARDI|PL|58
172|DF|2211|LUCAS PAVANATO|PL|23
172|DF||branco||17
172|DF|1088|BETINHO NEVES|REPUBLICANOS|11
172|DF|1319|PEDRO TOURINHO|PT|10
172|DF|1110|SARGENTO NANTES|PP|8
172|DF|5070|ERIKA HILTON|PSOL|8
172|DF||nulo||7
172|DF|2274|JEFFERSON CAMPOS|PL|6
172|DF|1022|MARIA ROSAS|REPUBLICANOS|4
172|DF|1550|JOÃO CURY|MDB|4
172|DF|5553|ELIEL MIRANDA|PSD|4
172|DF|1398|PAULO TEIXEIRA|PT|3
172|DF|2222|RENATO BOLSONARO|PL|3
172|DF|2233|PAULO FREIRE|PL|3
172|DF|3007|MARINA HELENA|NOVO|3
172|DF|1414|KIM KATAGUIRI|MISSÃO|2
172|DF|1526|RICHARD SELVAGEM|MDB|2
172|DF|2000|DELEGADO PALUMBO|PODE|2
172|DF|2209|ROGÉRIO DE MADUREIRA|PL|2
172|DF|4000|JONAS DONIZETTE|PSB|2
172|DF|5000|SÂMIA BOMFIM|PSOL|2
172|DF|13|legenda|PT|2
172|DF|1001|TOME ABDUCH|REPUBLICANOS|1
172|DF|1111|MAURICIO NEVES|PP|1
172|DF|1117|ESNAR RIBEIRO|PP|1
172|DF|1322|ARLINDO CHINAGLIA|PT|1
172|DF|1368|ZÉ DIRCEU|PT|1
172|DF|1380|JILMAR TATTO|PT|1
172|DF|1399|THIAGO DOS REIS|PT|1
172|DF|1400|ANA HERING|MISSÃO|1
172|DF|1536|ENRICO MISASI|MDB|1
172|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
172|DF|2044|MARANGONI|PODE|1
172|DF|2200|CAPITÃO AUGUSTO|PL|1
172|DF|2208|MARIO FRIAS|PL|1
172|DF|2210|RITA ZAMBELLI|PL|1
172|DF|2220|GIL DINIZ|PL|1
172|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
172|DF|2270|PASTOR MARCO FELICIANO|PL|1
172|DF|3050|PROFESSOR CHRISTIAN LOHBAUER|NOVO|1
172|DF|4004|ANDREA WERNER|PSB|1
172|DF|4010|DATENA|PSB|1
172|DF|4040|TABATA AMARAL|PSB|1
172|DF|4094|PESCADOR LUCAS DA ORLANDINA|PSB|1
172|DF|5005|GUILHERME CORTEZ|PSOL|1
172|DF|5010|NATÁLIA BOULOS|PSOL|1
172|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
172|DF|5515|SAULO PEDROSO|PSD|1
172|DF|5525|BARJAS NEGRI|PSD|1
172|DF|7001|TEN. TORRES PÇA DE CARREIRA|AVANTE|1
172|DF|7011|TATIANE LOPES PROTETORA|AVANTE|1
172|DF|7022|ANDRÉ DO VIVA|AVANTE|1
172|DF|7077|GERALDO LUÍS|AVANTE|1
172|DF|7788|PROF. REGINA CORROCHEL|SOLIDARIEDADE|1
172|DF|8008|KARLA ALBUQUERQUE|UP|1
172|DF|10|legenda|REPUBLICANOS|1
172|DF|22|legenda|PL|1
172|DF|40|legenda|PSB|1
172|DE||branco||22
172|DE|22011|EDUARDA CAMPOPIANO|PL|17
172|DE|13123|PROFESSORA BEBEL|PT|15
172|DE|44000|RAFA ZIMBALDI|UNIÃO|15
172|DE|22001|FRANCO SARDELLI|PL|14
172|DE|22777|ALEX MADUREIRA|PL|14
172|DE|10888|DRA. MAYRA|REPUBLICANOS|7
172|DE|22444|TENENTE COIMBRA|PL|7
172|DE|22747|LUCAS FLORES|PL|7
172|DE||nulo||6
172|DE|10123|GILMACI SANTOS|REPUBLICANOS|5
172|DE|11911|SARGENTO CASTRO|PP|5
172|DE|13121|ANA PERUGINI|PT|5
172|DE|14014|RAFA MINATO|MISSÃO|4
172|DE|22222|MARCOS DAMASIO|PL|4
172|DE|44007|FELIPE FRANCO|UNIÃO|4
172|DE|55025|RÔMULO RIPPA|PSD|4
172|DE|13555|SIMÃO PEDRO|PT|3
172|DE|15300|ITAMAR BORGES|MDB|3
172|DE|55400|MARTA COSTA|PSD|3
172|DE|10153|LUCAS CARDOSO|REPUBLICANOS|2
172|DE|13133|EDUARDO SUPLICY|PT|2
172|DE|15580|DR MARCELO ROSSI|MDB|2
172|DE|20650|IVAN SILVA|PODE|2
172|DE|22380|RENAN PAES|PL|2
172|DE|22577|ELIAS DE MADUREIRA|PL|2
172|DE|50110|EDIANE MARIA|PSOL|2
172|DE|50700|SOFIA FAVERO|PSOL|2
172|DE|55015|EVERTON FERREIRA|PSD|2
172|DE|55555|ROGERIO NOGUEIRA|PSD|2
172|DE|22|legenda|PL|2
172|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
172|DE|11111|DANILO JOAN|PP|1
172|DE|11123|SANTIAGO ANGELO|PP|1
172|DE|13180|DUDA HIDALGO|PT|1
172|DE|13310|MARCOLINO|PT|1
172|DE|13713|JESSY DAYANE|PT|1
172|DE|13800|JORGE DO CARMO|PT|1
172|DE|15007|WALLACE BRUNO|MDB|1
172|DE|15363|REINALDO ALGUZ|MDB|1
172|DE|15456|SANDRA SANTANA|MDB|1
172|DE|20254|EVERSON MARCOS|PODE|1
172|DE|22022|CAPITÃO MOSART|PL|1
172|DE|22051|FABIANA BOLSONARO|PL|1
172|DE|22100|BRUNO ZAMBELLI|PL|1
172|DE|22111|THOMAZ HENRIQUE|PL|1
172|DE|22220|SONAIRA FERNANDES|PL|1
172|DE|22221|VAL DEMARCHI|PL|1
172|DE|22744|SUÉLEI GONÇALVES|PL|1
172|DE|22900|TENENTE BAHIA|PL|1
172|DE|22922|VALERIA BOLSONARO|PL|1
172|DE|23234|VINI OLIVEIRA|CIDADANIA|1
172|DE|25777|LEO RODRIGUES|PRD|1
172|DE|25800|DU VENTURINI|PRD|1
172|DE|30123|HENRIQUE KRIGNER|NOVO|1
172|DE|40040|VANESSA ZIOTTI|PSB|1
172|DE|40111|FÁBIO JABA|PSB|1
172|DE|40777|MARIANA CALSA|PSB|1
172|DE|44567|MARLON LUZ|UNIÃO|1
172|DE|50789|CARLOS GIANNAZI|PSOL|1
172|DE|55192|DR AGNALDO PISCOPO|PSD|1
172|DE|55955|GUSTAVO REIS|PSD|1
172|DE|70012|NEZINHO BERRANTE O RÉCO|AVANTE|1
172|DE|77700|CELSO ÁVILA|SOLIDARIEDADE|1
172|DE|10|legenda|REPUBLICANOS|1
172|DE|13|legenda|PT|1
172|DE|44|legenda|UNIÃO|1
173|DF|2277|MIGUEL LOMBARDI|PL|70
173|DF|2211|LUCAS PAVANATO|PL|20
173|DF||nulo||20
173|DF|2209|ROGÉRIO DE MADUREIRA|PL|17
173|DF||branco||13
173|DF|1088|BETINHO NEVES|REPUBLICANOS|11
173|DF|1319|PEDRO TOURINHO|PT|11
173|DF|2222|RENATO BOLSONARO|PL|9
173|DF|1110|SARGENTO NANTES|PP|8
173|DF|1550|JOÃO CURY|MDB|7
173|DF|2274|JEFFERSON CAMPOS|PL|6
173|DF|5070|ERIKA HILTON|PSOL|6
173|DF|1111|MAURICIO NEVES|PP|5
173|DF|2011|DELEGADO BRUNO LIMA|PODE|5
173|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|4
173|DF|1022|MARIA ROSAS|REPUBLICANOS|4
173|DF|2233|PAULO FREIRE|PL|4
173|DF|4000|JONAS DONIZETTE|PSB|4
173|DF|5000|SÂMIA BOMFIM|PSOL|4
173|DF|1380|JILMAR TATTO|PT|3
173|DF|4040|TABATA AMARAL|PSB|3
173|DF|1358|ALENCAR SANTANA|PT|2
173|DF|2007|FELIPE BECARI|PODE|2
173|DF|2020|RENATA ABREU|PODE|2
173|DF|2044|MARANGONI|PODE|2
173|DF|2270|PASTOR MARCO FELICIANO|PL|2
173|DF|4043|VILAR|PSB|2
173|DF|5515|SAULO PEDROSO|PSD|2
173|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
173|DF|7077|GERALDO LUÍS|AVANTE|2
173|DF|40|legenda|PSB|2
173|DF|1177|MAJOR PALUMBO|PP|1
173|DF|1313|RUI FALCÃO|PT|1
173|DF|1315|KERLLYN OLIVEIRA|PT|1
173|DF|1536|ENRICO MISASI|MDB|1
173|DF|1888|THIAGO ÁVILA|REDE|1
173|DF|2000|DELEGADO PALUMBO|PODE|1
173|DF|2030|DAVID RR SOARES|PODE|1
173|DF|2207|DR CÉLIO, LULA DO BEM|PL|1
173|DF|2208|MARIO FRIAS|PL|1
173|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|1
173|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|1
173|DF|2256|LAIR MOURA|PL|1
173|DF|2555|ÉRICA GORGA|PRD|1
173|DF|4044|MARINA HELOU|PSB|1
173|DF|4404|SILVIO NAVARRO JORNALISTA|UNIÃO|1
173|DF|4410|SIRLANGE MANGA|UNIÃO|1
173|DF|4415|DR. PACHECO|UNIÃO|1
173|DF|5005|GUILHERME CORTEZ|PSOL|1
173|DF|5510|RODRIGO SPADA|PSD|1
173|DF|5522|GUTI|PSD|1
173|DF|5550|CASSIO NAVARRO|PSD|1
173|DF|5590|SILVIA ABRAVANEL|PSD|1
173|DF|7090|MADALHANO|AVANTE|1
173|DF|22|legenda|PL|1
173|DE||nulo||22
173|DE|22577|ELIAS DE MADUREIRA|PL|21
173|DE|44000|RAFA ZIMBALDI|UNIÃO|20
173|DE|22001|FRANCO SARDELLI|PL|19
173|DE||branco||18
173|DE|22011|EDUARDA CAMPOPIANO|PL|17
173|DE|22777|ALEX MADUREIRA|PL|16
173|DE|13123|PROFESSORA BEBEL|PT|10
173|DE|10888|DRA. MAYRA|REPUBLICANOS|7
173|DE|22747|LUCAS FLORES|PL|7
173|DE|55015|EVERTON FERREIRA|PSD|7
173|DE|10123|GILMACI SANTOS|REPUBLICANOS|6
173|DE|13310|MARCOLINO|PT|6
173|DE|44007|FELIPE FRANCO|UNIÃO|6
173|DE|11111|DANILO JOAN|PP|4
173|DE|13013|ISABELLY CARVALHO|PT|4
173|DE|13121|ANA PERUGINI|PT|4
173|DE|22411|RODRIGO MORAES|PL|4
173|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|3
173|DE|11911|SARGENTO CASTRO|PP|3
173|DE|13133|EDUARDO SUPLICY|PT|3
173|DE|15456|SANDRA SANTANA|MDB|3
173|DE|20077|DU CAZELLATO|PODE|3
173|DE|22444|TENENTE COIMBRA|PL|3
173|DE|55025|RÔMULO RIPPA|PSD|3
173|DE|40|legenda|PSB|3
173|DE|10444|DRA CRISTIANY|REPUBLICANOS|2
173|DE|10680|JULINHO FUZARI|REPUBLICANOS|2
173|DE|15300|ITAMAR BORGES|MDB|2
173|DE|15777|PR ANDRE BUENO|MDB|2
173|DE|22110|FELIPE SERTANEJO|PL|2
173|DE|22999|ROGÉRIO FRANCO|PL|2
173|DE|50700|SOFIA FAVERO|PSOL|2
173|DE|55400|MARTA COSTA|PSD|2
173|DE|55855|BARROS MUNHOZ|PSD|2
173|DE|13|legenda|PT|2
173|DE|22|legenda|PL|2
173|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
173|DE|10222|DANILO CAMPETTI|REPUBLICANOS|1
173|DE|11222|CANTOR ALISSON SANTOS|PP|1
173|DE|13258|ESTELA ALMAGRO|PT|1
173|DE|14400|SOLDADO MACIEL|MISSÃO|1
173|DE|15363|REINALDO ALGUZ|MDB|1
173|DE|15580|DR MARCELO ROSSI|MDB|1
173|DE|20100|RICARDO FRANÇA|PODE|1
173|DE|20101|CLARICE GANEM|PODE|1
173|DE|22100|BRUNO ZAMBELLI|PL|1
173|DE|22111|THOMAZ HENRIQUE|PL|1
173|DE|22138|CONTE LOPES|PL|1
173|DE|22190|CORONEL PAGANOTTO|PL|1
173|DE|22200|DELEGADO HUGO|PL|1
173|DE|22202|MARCELO BOLSONARO|PL|1
173|DE|22222|MARCOS DAMASIO|PL|1
173|DE|22232|DEBORA ROMANI|PL|1
173|DE|22255|FILIPE SABARÁ|PL|1
173|DE|22300|LISBOA|PL|1
173|DE|22700|MARCELO AGUIAR|PL|1
173|DE|22888|DELEGADA GRACIELA|PL|1
173|DE|22922|VALERIA BOLSONARO|PL|1
173|DE|25678|ALAN LEAL|PRD|1
173|DE|30123|HENRIQUE KRIGNER|NOVO|1
173|DE|30800|ANSELMO DUARTE|NOVO|1
173|DE|40444|MARINA BRAGANTE|PSB|1
173|DE|40777|MARIANA CALSA|PSB|1
173|DE|44111|DANIEL SOARES|UNIÃO|1
173|DE|44123|CAMILA GODOI|UNIÃO|1
173|DE|45777|DRA. DAMARIS MOURA|PSDB|1
173|DE|50013|JR. FREITAS|PSOL|1
173|DE|50500|DÉBORA CAMILO|PSOL|1
173|DE|50900|MONICA DAS PRETAS|PSOL|1
173|DE|18|legenda|REDE|1
179|DF|2277|MIGUEL LOMBARDI|PL|49
179|DF||branco||19
179|DF|1319|PEDRO TOURINHO|PT|10
179|DF|2211|LUCAS PAVANATO|PL|10
179|DF|5070|ERIKA HILTON|PSOL|10
179|DF|2274|JEFFERSON CAMPOS|PL|8
179|DF|1088|BETINHO NEVES|REPUBLICANOS|7
179|DF|1414|KIM KATAGUIRI|MISSÃO|6
179|DF|1550|JOÃO CURY|MDB|5
179|DF||nulo||5
179|DF|1110|SARGENTO NANTES|PP|4
179|DF|2209|ROGÉRIO DE MADUREIRA|PL|4
179|DF|2222|RENATO BOLSONARO|PL|4
179|DF|2044|MARANGONI|PODE|3
179|DF|5553|ELIEL MIRANDA|PSD|3
179|DF|1022|MARIA ROSAS|REPUBLICANOS|2
179|DF|1526|RICHARD SELVAGEM|MDB|2
179|DF|2011|DELEGADO BRUNO LIMA|PODE|2
179|DF|4004|ANDREA WERNER|PSB|2
179|DF|5005|GUILHERME CORTEZ|PSOL|2
179|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|2
179|DF|5515|SAULO PEDROSO|PSD|2
179|DF|13|legenda|PT|2
179|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
179|DF|1033|ALTAIR MORAES|REPUBLICANOS|1
179|DF|1199|VITORIA SOUZA|PP|1
179|DF|1355|MOISES SELERGES|PT|1
179|DF|1398|PAULO TEIXEIRA|PT|1
179|DF|1400|ANA HERING|MISSÃO|1
179|DF|1580|FABIO TERUEL|MDB|1
179|DF|2007|FELIPE BECARI|PODE|1
179|DF|2030|DAVID RR SOARES|PODE|1
179|DF|2070|FRANK AGUIAR|PODE|1
179|DF|2080|DRA. WANESSA BOMFIM|PODE|1
179|DF|2208|MARIO FRIAS|PL|1
179|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
179|DF|2270|PASTOR MARCO FELICIANO|PL|1
179|DF|2507|CABO RENATO ABDALA|PRD|1
179|DF|3022|PEDRO PÔNCIO - EX MST|NOVO|1
179|DF|3099|BARBARA KOGOS|NOVO|1
179|DF|4042|ERIK TORQUATO|PSB|1
179|DF|4424|CAMILA CARDOSO|UNIÃO|1
179|DF|5000|SÂMIA BOMFIM|PSOL|1
179|DF|5010|NATÁLIA BOULOS|PSOL|1
179|DF|5501|VITOR LIPPI|PSD|1
179|DF|5555|ELEUSES PAIVA|PSD|1
179|DF|7077|GERALDO LUÍS|AVANTE|1
179|DF|8080|DANY OLIVEIRA|UP|1
179|DF|10|legenda|REPUBLICANOS|1
179|DF|11|legenda|PP|1
179|DF|23|legenda|CIDADANIA|1
179|DE||branco||21
179|DE|44000|RAFA ZIMBALDI|UNIÃO|15
179|DE|22011|EDUARDA CAMPOPIANO|PL|10
179|DE||nulo||9
179|DE|22747|LUCAS FLORES|PL|8
179|DE|11911|SARGENTO CASTRO|PP|7
179|DE|13121|ANA PERUGINI|PT|7
179|DE|22001|FRANCO SARDELLI|PL|7
179|DE|22577|ELIAS DE MADUREIRA|PL|7
179|DE|22777|ALEX MADUREIRA|PL|7
179|DE|44007|FELIPE FRANCO|UNIÃO|7
179|DE|22444|TENENTE COIMBRA|PL|6
179|DE|55015|EVERTON FERREIRA|PSD|6
179|DE|10888|DRA. MAYRA|REPUBLICANOS|5
179|DE|13123|PROFESSORA BEBEL|PT|5
179|DE|22|legenda|PL|4
179|DE|13133|EDUARDO SUPLICY|PT|3
179|DE|14014|RAFA MINATO|MISSÃO|3
179|DE|20077|DU CAZELLATO|PODE|3
179|DE|13|legenda|PT|3
179|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
179|DE|13813|FERNANDA CURTI|PT|2
179|DE|14000|RENATO BATTISTA|MISSÃO|2
179|DE|22411|RODRIGO MORAES|PL|2
179|DE|44011|FUINHA ROBSON CALABIANQUI|UNIÃO|2
179|DE|50110|EDIANE MARIA|PSOL|2
179|DE|55955|GUSTAVO REIS|PSD|2
179|DE|10153|LUCAS CARDOSO|REPUBLICANOS|1
179|DE|10999|MOLINA|REPUBLICANOS|1
179|DE|11222|CANTOR ALISSON SANTOS|PP|1
179|DE|12345|ISADORA BRIZOLA|PDT|1
179|DE|13180|DUDA HIDALGO|PT|1
179|DE|13290|LEANDRO SOARES|PT|1
179|DE|13310|MARCOLINO|PT|1
179|DE|15456|SANDRA SANTANA|MDB|1
179|DE|15500|PRADO|MDB|1
179|DE|15780|MARCOS ZERBINI|MDB|1
179|DE|22077|DANILO MORGADO|PL|1
179|DE|22090|NINA BRAGA|PL|1
179|DE|22138|CONTE LOPES|PL|1
179|DE|22190|CORONEL PAGANOTTO|PL|1
179|DE|22210|ZÉ CARNEIRO|PL|1
179|DE|22222|MARCOS DAMASIO|PL|1
179|DE|22380|RENAN PAES|PL|1
179|DE|22800|GIOVANNI SANCHES|PL|1
179|DE|25678|ALAN LEAL|PRD|1
179|DE|25777|LEO RODRIGUES|PRD|1
179|DE|30700|ALEXANDRA DE ABREU|NOVO|1
179|DE|40444|MARINA BRAGANTE|PSB|1
179|DE|44123|CAMILA GODOI|UNIÃO|1
179|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
179|DE|50500|DÉBORA CAMILO|PSOL|1
179|DE|50555|LUIZA ERUNDINA|PSOL|1
179|DE|50700|SOFIA FAVERO|PSOL|1
179|DE|50789|CARLOS GIANNAZI|PSOL|1
179|DE|55025|RÔMULO RIPPA|PSD|1
179|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
179|DE|55550|DELEGADA RAQUEL|PSD|1
179|DE|40|legenda|PSB|1
179|DE|45|legenda|PSDB|1
179|DE|55|legenda|PSD|1
181|DF|2277|MIGUEL LOMBARDI|PL|46
181|DF|2211|LUCAS PAVANATO|PL|33
181|DF||branco||17
181|DF|5070|ERIKA HILTON|PSOL|9
181|DF|1110|SARGENTO NANTES|PP|8
181|DF|1414|KIM KATAGUIRI|MISSÃO|8
181|DF|1088|BETINHO NEVES|REPUBLICANOS|7
181|DF||nulo||7
181|DF|1319|PEDRO TOURINHO|PT|6
181|DF|1550|JOÃO CURY|MDB|6
181|DF|2222|RENATO BOLSONARO|PL|6
181|DF|2274|JEFFERSON CAMPOS|PL|6
181|DF|1111|MAURICIO NEVES|PP|4
181|DF|2044|MARANGONI|PODE|4
181|DF|4040|TABATA AMARAL|PSB|4
181|DF|2011|DELEGADO BRUNO LIMA|PODE|3
181|DF|5515|SAULO PEDROSO|PSD|3
181|DF|13|legenda|PT|3
181|DF|1022|MARIA ROSAS|REPUBLICANOS|2
181|DF|1358|ALENCAR SANTANA|PT|2
181|DF|2000|DELEGADO PALUMBO|PODE|2
181|DF|3007|MARINA HELENA|NOVO|2
181|DF|4000|JONAS DONIZETTE|PSB|2
181|DF|4042|ERIK TORQUATO|PSB|2
181|DF|5000|SÂMIA BOMFIM|PSOL|2
181|DF|5088|SÔNIA GUAJAJARA|PSOL|2
181|DF|5525|BARJAS NEGRI|PSD|2
181|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
181|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
181|DF|1100|CORONEL TELHADA|PP|1
181|DF|1133|VICTOR RUIZ|PP|1
181|DF|1150|JANAINA PASCHOAL|PP|1
181|DF|1233|GLAUCE LIMA|PDT|1
181|DF|1290|TAMIR FELIPE|PDT|1
181|DF|1302|LUNA ZARATTINI|PT|1
181|DF|1316|EDINHO SILVA|PT|1
181|DF|1370|CARLOS ZARATTINI|PT|1
181|DF|1380|JILMAR TATTO|PT|1
181|DF|1401|DIEGO BENTIM|MISSÃO|1
181|DF|1536|ENRICO MISASI|MDB|1
181|DF|1555|ORLANDO MORANDO|MDB|1
181|DF|1580|FABIO TERUEL|MDB|1
181|DF|1888|THIAGO ÁVILA|REDE|1
181|DF|2007|FELIPE BECARI|PODE|1
181|DF|2010|BRUNO GANEM|PODE|1
181|DF|2020|RENATA ABREU|PODE|1
181|DF|2026|ANA CAROLINA OLIVEIRA|PODE|1
181|DF|2030|DAVID RR SOARES|PODE|1
181|DF|2077|RODRIGO GAMBALE|PODE|1
181|DF|2208|MARIO FRIAS|PL|1
181|DF|2209|ROGÉRIO DE MADUREIRA|PL|1
181|DF|2233|PAULO FREIRE|PL|1
181|DF|2241|MISSIONÁRIO JOSÉ OLIMPIO|PL|1
181|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
181|DF|2270|PASTOR MARCO FELICIANO|PL|1
181|DF|2570|WANDERLEY PEDROSO|PRD|1
181|DF|3000|ALEXIS FONTEYNE|NOVO|1
181|DF|3006|VIDAL|NOVO|1
181|DF|3030|ADRIANA VENTURA|NOVO|1
181|DF|4004|ANDREA WERNER|PSB|1
181|DF|4010|DATENA|PSB|1
181|DF|4411|FAUSTO PINATO|UNIÃO|1
181|DF|5512|CARLOS BEZERRA JR.|PSD|1
181|DF|5555|ELEUSES PAIVA|PSD|1
181|DF|5588|VINICIUS MARCHESE|PSD|1
181|DF|7050|LUIZ ESCOBAR PROTEÇÃO ANIMAL|AVANTE|1
181|DF|22|legenda|PL|1
181|DE|22011|EDUARDA CAMPOPIANO|PL|19
181|DE|44000|RAFA ZIMBALDI|UNIÃO|16
181|DE||branco||15
181|DE|22777|ALEX MADUREIRA|PL|14
181|DE|10888|DRA. MAYRA|REPUBLICANOS|10
181|DE|22001|FRANCO SARDELLI|PL|10
181|DE|22747|LUCAS FLORES|PL|10
181|DE||nulo||9
181|DE|55025|RÔMULO RIPPA|PSD|8
181|DE|13123|PROFESSORA BEBEL|PT|7
181|DE|44007|FELIPE FRANCO|UNIÃO|7
181|DE|11911|SARGENTO CASTRO|PP|5
181|DE|22|legenda|PL|5
181|DE|13121|ANA PERUGINI|PT|4
181|DE|20077|DU CAZELLATO|PODE|4
181|DE|55015|EVERTON FERREIRA|PSD|4
181|DE|13|legenda|PT|4
181|DE|12345|ISADORA BRIZOLA|PDT|3
181|DE|14014|RAFA MINATO|MISSÃO|3
181|DE|22110|FELIPE SERTANEJO|PL|3
181|DE|22222|MARCOS DAMASIO|PL|3
181|DE|22444|TENENTE COIMBRA|PL|3
181|DE|50700|SOFIA FAVERO|PSOL|3
181|DE|40|legenda|PSB|3
181|DE|10123|GILMACI SANTOS|REPUBLICANOS|2
181|DE|11111|DANILO JOAN|PP|2
181|DE|13013|ISABELLY CARVALHO|PT|2
181|DE|13133|EDUARDO SUPLICY|PT|2
181|DE|20100|RICARDO FRANÇA|PODE|2
181|DE|22111|THOMAZ HENRIQUE|PL|2
181|DE|22190|CORONEL PAGANOTTO|PL|2
181|DE|22380|RENAN PAES|PL|2
181|DE|22411|RODRIGO MORAES|PL|2
181|DE|40640|CAIO FRANÇA|PSB|2
181|DE|40777|MARIANA CALSA|PSB|2
181|DE|50789|CARLOS GIANNAZI|PSOL|2
181|DE|50900|MONICA DAS PRETAS|PSOL|2
181|DE|77800|DOUTOR FRAN|SOLIDARIEDADE|2
181|DE|10001|TENENTE CELSINHO RUSSOMANNO|REPUBLICANOS|1
181|DE|10118|ALESSANDRA MATTOS|REPUBLICANOS|1
181|DE|10234|PAULO MIYASIRO|REPUBLICANOS|1
181|DE|10987|ROBSON CRISTIANO|REPUBLICANOS|1
181|DE|10999|MOLINA|REPUBLICANOS|1
181|DE|11777|DELEGADO OLIM|PP|1
181|DE|13114|ENIO TATTO|PT|1
181|DE|13310|MARCOLINO|PT|1
181|DE|15017|CAIO DO VOVÔ ANÉSIO|MDB|1
181|DE|15300|ITAMAR BORGES|MDB|1
181|DE|15363|REINALDO ALGUZ|MDB|1
181|DE|20000|LEANDRO BASSON|PODE|1
181|DE|20007|DR. EDSON DA PAIOL|PODE|1
181|DE|22038|PAULO KOGOS|PL|1
181|DE|22051|FABIANA BOLSONARO|PL|1
181|DE|22138|CONTE LOPES|PL|1
181|DE|22300|LISBOA|PL|1
181|DE|22321|NANDO PINHEIRO|PL|1
181|DE|22577|ELIAS DE MADUREIRA|PL|1
181|DE|22744|SUÉLEI GONÇALVES|PL|1
181|DE|22999|ROGÉRIO FRANCO|PL|1
181|DE|30030|MONICA CURY DO NOVO|NOVO|1
181|DE|30111|GERSON PIRES|NOVO|1
181|DE|30800|ANSELMO DUARTE|NOVO|1
181|DE|40000|ABIDAN HENRIQUE|PSB|1
181|DE|44111|DANIEL SOARES|UNIÃO|1
181|DE|44555|DOUGLAS GARCIA|UNIÃO|1
181|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
181|DE|50110|EDIANE MARIA|PSOL|1
181|DE|50300|KEIT LIMA|PSOL|1
181|DE|55000|THAMMY MIRANDA|PSD|1
181|DE|55333|DR. ADRIANO SANTOS|PSD|1
181|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
181|DE|55400|MARTA COSTA|PSD|1
181|DE|55850|NEGO|PSD|1
181|DE|55955|GUSTAVO REIS|PSD|1
181|DE|18|legenda|REDE|1
181|DE|30|legenda|NOVO|1
182|DF|2277|MIGUEL LOMBARDI|PL|53
182|DF|2211|LUCAS PAVANATO|PL|31
182|DF||branco||24
182|DF|2209|ROGÉRIO DE MADUREIRA|PL|14
182|DF|5070|ERIKA HILTON|PSOL|13
182|DF|1088|BETINHO NEVES|REPUBLICANOS|11
182|DF|1319|PEDRO TOURINHO|PT|9
182|DF|1414|KIM KATAGUIRI|MISSÃO|7
182|DF|2044|MARANGONI|PODE|7
182|DF|5000|SÂMIA BOMFIM|PSOL|6
182|DF||nulo||6
182|DF|2274|JEFFERSON CAMPOS|PL|5
182|DF|1110|SARGENTO NANTES|PP|4
182|DF|2222|RENATO BOLSONARO|PL|4
182|DF|4000|JONAS DONIZETTE|PSB|4
182|DF|1111|MAURICIO NEVES|PP|3
182|DF|1550|JOÃO CURY|MDB|3
182|DF|2011|DELEGADO BRUNO LIMA|PODE|3
182|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|3
182|DF|4040|TABATA AMARAL|PSB|3
182|DF|1313|RUI FALCÃO|PT|2
182|DF|2000|DELEGADO PALUMBO|PODE|2
182|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
182|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|2
182|DF|2288|MAJOR MECCA|PL|2
182|DF|5005|GUILHERME CORTEZ|PSOL|2
182|DF|5515|SAULO PEDROSO|PSD|2
182|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
182|DF|1022|MARIA ROSAS|REPUBLICANOS|1
182|DF|1133|VICTOR RUIZ|PP|1
182|DF|1302|LUNA ZARATTINI|PT|1
182|DF|1308|PROFESSOR DOUGLAS IZZO|PT|1
182|DF|1368|ZÉ DIRCEU|PT|1
182|DF|2004|CABO DEYCON SILVA|PODE|1
182|DF|2010|BRUNO GANEM|PODE|1
182|DF|2030|DAVID RR SOARES|PODE|1
182|DF|2220|GIL DINIZ|PL|1
182|DF|2251|ADILSON BARROSO BOLSONARISTA|PL|1
182|DF|2270|PASTOR MARCO FELICIANO|PL|1
182|DF|3007|MARINA HELENA|NOVO|1
182|DF|3022|PEDRO PÔNCIO - EX MST|NOVO|1
182|DF|4043|VILAR|PSB|1
182|DF|4422|DELEGADO DA CUNHA|UNIÃO|1
182|DF|4456|ALINE TEIXEIRA|UNIÃO|1
182|DF|5055|RAUL MARCELO|PSOL|1
182|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|1
182|DF|5525|BARJAS NEGRI|PSD|1
182|DF|5544|MC GUI|PSD|1
182|DF|8008|KARLA ALBUQUERQUE|UP|1
182|DF|11|legenda|PP|1
182|DF|13|legenda|PT|1
182|DF|22|legenda|PL|1
182|DE||branco||32
182|DE|44000|RAFA ZIMBALDI|UNIÃO|25
182|DE|22011|EDUARDA CAMPOPIANO|PL|21
182|DE|22001|FRANCO SARDELLI|PL|15
182|DE|22577|ELIAS DE MADUREIRA|PL|13
182|DE|22777|ALEX MADUREIRA|PL|12
182|DE|13123|PROFESSORA BEBEL|PT|10
182|DE||nulo||9
182|DE|10888|DRA. MAYRA|REPUBLICANOS|8
182|DE|20077|DU CAZELLATO|PODE|8
182|DE|50700|SOFIA FAVERO|PSOL|7
182|DE|22747|LUCAS FLORES|PL|6
182|DE|22110|FELIPE SERTANEJO|PL|5
182|DE|44007|FELIPE FRANCO|UNIÃO|5
182|DE|55015|EVERTON FERREIRA|PSD|4
182|DE|13121|ANA PERUGINI|PT|3
182|DE|14014|RAFA MINATO|MISSÃO|3
182|DE|50300|KEIT LIMA|PSOL|3
182|DE|13|legenda|PT|3
182|DE|11010|CABO MULLER|PP|2
182|DE|12345|ISADORA BRIZOLA|PDT|2
182|DE|13013|ISABELLY CARVALHO|PT|2
182|DE|13310|MARCOLINO|PT|2
182|DE|44555|DOUGLAS GARCIA|UNIÃO|2
182|DE|55025|RÔMULO RIPPA|PSD|2
182|DE|22|legenda|PL|2
182|DE|10010|BRUNA FURLAN|REPUBLICANOS|1
182|DE|10123|GILMACI SANTOS|REPUBLICANOS|1
182|DE|10999|MOLINA|REPUBLICANOS|1
182|DE|11000|DELEGADO MESQUITA|PP|1
182|DE|11111|DANILO JOAN|PP|1
182|DE|11222|CANTOR ALISSON SANTOS|PP|1
182|DE|11911|SARGENTO CASTRO|PP|1
182|DE|13133|EDUARDO SUPLICY|PT|1
182|DE|13180|DUDA HIDALGO|PT|1
182|DE|13333|CHELL OLIVEIRA|PT|1
182|DE|13913|NEON CUNHA|PT|1
182|DE|14000|RENATO BATTISTA|MISSÃO|1
182|DE|14441|TAMIRIS GODOY|MISSÃO|1
182|DE|15363|REINALDO ALGUZ|MDB|1
182|DE|15456|SANDRA SANTANA|MDB|1
182|DE|22044|BRUNO MOURA|PL|1
182|DE|22051|FABIANA BOLSONARO|PL|1
182|DE|22190|CORONEL PAGANOTTO|PL|1
182|DE|22222|MARCOS DAMASIO|PL|1
182|DE|22223|OSEIAS DE MADUREIRA|PL|1
182|DE|22300|LISBOA|PL|1
182|DE|22321|NANDO PINHEIRO|PL|1
182|DE|22411|RODRIGO MORAES|PL|1
182|DE|22444|TENENTE COIMBRA|PL|1
182|DE|22700|MARCELO AGUIAR|PL|1
182|DE|25678|ALAN LEAL|PRD|1
182|DE|30123|HENRIQUE KRIGNER|NOVO|1
182|DE|30800|ANSELMO DUARTE|NOVO|1
182|DE|40340|REBECA CRISTINA|PSB|1
182|DE|40433|VILAR|PSB|1
182|DE|44111|DANIEL SOARES|UNIÃO|1
182|DE|44300|LUCIANA LIPPI|UNIÃO|1
182|DE|45000|ANDRÉ BANDEIRA|PSDB|1
182|DE|50000|PAULA DA BANCADA FEMINISTA|PSOL|1
182|DE|50100|MARIANA CONTI|PSOL|1
182|DE|50507|FÁBIO PEREIRA DOS SANTOS|PSOL|1
182|DE|50555|LUIZA ERUNDINA|PSOL|1
182|DE|50789|CARLOS GIANNAZI|PSOL|1
182|DE|50888|CHIRLEY PANKARÁ|PSOL|1
182|DE|50900|MONICA DAS PRETAS|PSOL|1
182|DE|55000|THAMMY MIRANDA|PSD|1
182|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
182|DE|55400|MARTA COSTA|PSD|1
182|DE|55955|GUSTAVO REIS|PSD|1
182|DE|80000|JULIA CACHOS|UP|1
182|DE|11|legenda|PP|1
182|DE|40|legenda|PSB|1
185|DF|2277|MIGUEL LOMBARDI|PL|46
185|DF|2211|LUCAS PAVANATO|PL|29
185|DF||branco||20
185|DF|5070|ERIKA HILTON|PSOL|17
185|DF|1550|JOÃO CURY|MDB|16
185|DF|2209|ROGÉRIO DE MADUREIRA|PL|13
185|DF|1088|BETINHO NEVES|REPUBLICANOS|9
185|DF||nulo||8
185|DF|1414|KIM KATAGUIRI|MISSÃO|7
185|DF|2222|RENATO BOLSONARO|PL|6
185|DF|1319|PEDRO TOURINHO|PT|5
185|DF|1110|SARGENTO NANTES|PP|4
185|DF|2044|MARANGONI|PODE|4
185|DF|2247|DELEGADO PAULO BILYNSKYJ|PL|4
185|DF|2274|JEFFERSON CAMPOS|PL|4
185|DF|5000|SÂMIA BOMFIM|PSOL|4
185|DF|5005|GUILHERME CORTEZ|PSOL|4
185|DF|5555|ELEUSES PAIVA|PSD|4
185|DF|2225|LUIZ PHILIPPE DE O E BRAGANÇA|PL|3
185|DF|5089|PROFESSORA LUCIENE CAVALCANTE|PSOL|3
185|DF|2010|BRUNO GANEM|PODE|2
185|DF|2011|DELEGADO BRUNO LIMA|PODE|2
185|DF|2026|ANA CAROLINA OLIVEIRA|PODE|2
185|DF|2233|PAULO FREIRE|PL|2
185|DF|2244|MOTTA|PL|2
185|DF|2270|PASTOR MARCO FELICIANO|PL|2
185|DF|3012|DOUTOR GEARHEAD|NOVO|2
185|DF|4000|JONAS DONIZETTE|PSB|2
185|DF|5515|SAULO PEDROSO|PSD|2
185|DF|7011|TATIANE LOPES PROTETORA|AVANTE|2
185|DF|1000|CELSO RUSSOMANNO|REPUBLICANOS|1
185|DF|1011|GUILHERME PIAI|REPUBLICANOS|1
185|DF|1022|MARIA ROSAS|REPUBLICANOS|1
185|DF|1100|CORONEL TELHADA|PP|1
185|DF|1211|EDUARDO XAROPINHO|PDT|1
185|DF|1331|ROSAURA ALMEIDA|PT|1
185|DF|1380|JILMAR TATTO|PT|1
185|DF|1477|GUTO ZACARIAS|MISSÃO|1
185|DF|1536|ENRICO MISASI|MDB|1
185|DF|1545|PROF SERGIO|MDB|1
185|DF|2000|DELEGADO PALUMBO|PODE|1
185|DF|2020|RENATA ABREU|PODE|1
185|DF|2034|DOUGLAS VIEGAS|PODE|1
185|DF|2202|PADRE KELMON|PL|1
185|DF|2206|BABI MENDES|PL|1
185|DF|2208|MARIO FRIAS|PL|1
185|DF|2253|VAL GIRIOLI|PL|1
185|DF|3000|ALEXIS FONTEYNE|NOVO|1
185|DF|3003|EDUARDO BORGO|NOVO|1
185|DF|3007|MARINA HELENA|NOVO|1
185|DF|3030|ADRIANA VENTURA|NOVO|1
185|DF|4343|NANCY THAME|PV|1
185|DF|5525|BARJAS NEGRI|PSD|1
185|DF|7777|ALEXANDRE PEREIRA|SOLIDARIEDADE|1
185|DF|13|legenda|PT|1
185|DF|15|legenda|MDB|1
185|DE||branco||26
185|DE|22011|EDUARDA CAMPOPIANO|PL|20
185|DE|22001|FRANCO SARDELLI|PL|18
185|DE|44000|RAFA ZIMBALDI|UNIÃO|16
185|DE|22577|ELIAS DE MADUREIRA|PL|15
185|DE|44007|FELIPE FRANCO|UNIÃO|13
185|DE||nulo||11
185|DE|13123|PROFESSORA BEBEL|PT|10
185|DE|22777|ALEX MADUREIRA|PL|9
185|DE|50700|SOFIA FAVERO|PSOL|8
185|DE|10888|DRA. MAYRA|REPUBLICANOS|7
185|DE|55955|GUSTAVO REIS|PSD|7
185|DE|22747|LUCAS FLORES|PL|6
185|DE|55025|RÔMULO RIPPA|PSD|6
185|DE|11911|SARGENTO CASTRO|PP|5
185|DE|13633|LEONARDO GRANDINI|PT|4
185|DE|20077|DU CAZELLATO|PODE|4
185|DE|30007|CARLO CAUTI|NOVO|4
185|DE|55015|EVERTON FERREIRA|PSD|4
185|DE|13121|ANA PERUGINI|PT|3
185|DE|22110|FELIPE SERTANEJO|PL|3
185|DE|22223|OSEIAS DE MADUREIRA|PL|3
185|DE|50789|CARLOS GIANNAZI|PSOL|3
185|DE|12345|ISADORA BRIZOLA|PDT|2
185|DE|13133|EDUARDO SUPLICY|PT|2
185|DE|14014|RAFA MINATO|MISSÃO|2
185|DE|14123|ENGENHEIRO LEO|MISSÃO|2
185|DE|15456|SANDRA SANTANA|MDB|2
185|DE|22321|NANDO PINHEIRO|PL|2
185|DE|22380|RENAN PAES|PL|2
185|DE|40777|MARIANA CALSA|PSB|2
185|DE|55400|MARTA COSTA|PSD|2
185|DE|10200|HIGOR DIEGO|REPUBLICANOS|1
185|DE|10999|MOLINA|REPUBLICANOS|1
185|DE|11111|DANILO JOAN|PP|1
185|DE|11190|TELHADINHA - CAPITÃO TELHADA|PP|1
185|DE|11777|DELEGADO OLIM|PP|1
185|DE|13013|ISABELLY CARVALHO|PT|1
185|DE|13310|MARCOLINO|PT|1
185|DE|13456|BETH SAHAO|PT|1
185|DE|14000|RENATO BATTISTA|MISSÃO|1
185|DE|15050|JULINHO CASARES|MDB|1
185|DE|15300|ITAMAR BORGES|MDB|1
185|DE|15363|REINALDO ALGUZ|MDB|1
185|DE|15580|DR MARCELO ROSSI|MDB|1
185|DE|20101|CLARICE GANEM|PODE|1
185|DE|20700|RAPHAEL FERRIS|PODE|1
185|DE|22007|DANILO BALAS|PL|1
185|DE|22100|BRUNO ZAMBELLI|PL|1
185|DE|22190|CORONEL PAGANOTTO|PL|1
185|DE|22221|VAL DEMARCHI|PL|1
185|DE|22300|LISBOA|PL|1
185|DE|22411|RODRIGO MORAES|PL|1
185|DE|22500|LUCAS BOVE|PL|1
185|DE|22922|VALERIA BOLSONARO|PL|1
185|DE|30111|GERSON PIRES|NOVO|1
185|DE|50100|MARIANA CONTI|PSOL|1
185|DE|50300|KEIT LIMA|PSOL|1
185|DE|55357|SAMURAI CAÇADOR -DR MARDQUEU|PSD|1
185|DE|65180|PROFESSORA NAJARA COSTA|PCDOB|1
185|DE|77777|WALDIR FILÉ|SOLIDARIEDADE|1
185|DE|77800|DOUTOR FRAN|SOLIDARIEDADE|1
185|DE|11|legenda|PP|1
185|DE|22|legenda|PL|1
185|DE|44|legenda|UNIÃO|1
```

## Apêndice B: votos de vereador por seção (2024)

Formato compacto: `seção | número | nome | partido | tipo | votos`.

```
16|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|15
16|95|VOTO BRANCO||branco|11
16|15123|JOÃO CLEBER DA SILVA|MDB|nominal|9
16|22222|VITOR MATHEUS MICHEL|PL|nominal|9
16|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|9
16|20123|DANIEL FRASSON|PODE|nominal|8
16|15456|JEAN CARLOS FERREIRA|MDB|nominal|8
16|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|7
16|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|7
16|22123|MARCOS CESAR GOMES|PL|nominal|7
16|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
16|96|VOTO NULO||nulo|6
16|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|5
16|55550|KATIA REGINA JORGE|PSD|nominal|5
16|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|5
16|13000|LUCIANO CEREGATO|PT|nominal|5
16|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
16|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|4
16|15622|JOSE ZANARDO|MDB|nominal|4
16|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|4
16|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|4
16|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|4
16|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|4
16|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|3
16|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|3
16|22|Partido Liberal|PL|legenda|3
16|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|3
16|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
16|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|2
16|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|2
16|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
16|55000|ADÃO ESPERTI|PSD|nominal|2
16|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|2
16|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|2
16|25777|ANA BEATRIZ TOSIN|PRD|nominal|2
16|55111|ROSANA APARECIDA XAVIER|PSD|nominal|2
16|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|2
16|15789|SILVIA HELENA PIRES|MDB|nominal|2
16|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
16|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
16|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|2
16|25200|RUBENS FRANCISCO|PRD|nominal|2
16|20|Podemos|PODE|legenda|2
16|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
16|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|1
16|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
16|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
16|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
16|25999|ADRIANA MATEUS|PRD|nominal|1
16|55|Partido Social Democrático|PSD|legenda|1
16|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
16|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
16|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
16|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
16|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
16|11333|MILENA FRANCO MELLO|PP|nominal|1
16|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
16|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
16|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
16|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
16|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
16|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
16|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
16|11122|CLECIMO APARECIDO LOPES|PP|nominal|1
16|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
17|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|16
17|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|11
17|15456|JEAN CARLOS FERREIRA|MDB|nominal|11
17|20123|DANIEL FRASSON|PODE|nominal|9
17|96|VOTO NULO||nulo|7
17|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|7
17|15123|JOÃO CLEBER DA SILVA|MDB|nominal|7
17|22123|MARCOS CESAR GOMES|PL|nominal|7
17|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|6
17|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
17|15622|JOSE ZANARDO|MDB|nominal|6
17|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|5
17|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|5
17|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|5
17|11000|ANDRE LUIZ MARTINATTI|PP|nominal|5
17|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
17|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|4
17|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
17|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|4
17|15789|SILVIA HELENA PIRES|MDB|nominal|4
17|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|3
17|95|VOTO BRANCO||branco|3
17|11333|MILENA FRANCO MELLO|PP|nominal|3
17|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|3
17|55550|KATIA REGINA JORGE|PSD|nominal|3
17|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
17|20777|WILLIAM RICARDO MANTZ|PODE|nominal|3
17|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
17|15555|LUIZ SALVINO DA SILVA|MDB|nominal|3
17|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|3
17|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|3
17|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|3
17|13000|LUCIANO CEREGATO|PT|nominal|2
17|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
17|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|2
17|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|2
17|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|2
17|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|2
17|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
17|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|2
17|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
17|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|2
17|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|2
17|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|2
17|11122|CLECIMO APARECIDO LOPES|PP|nominal|2
17|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|2
17|22222|VITOR MATHEUS MICHEL|PL|nominal|2
17|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
17|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|1
17|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
17|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
17|20024|MAURO SHIGEROBU|PODE|nominal|1
17|25200|RUBENS FRANCISCO|PRD|nominal|1
17|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
17|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
17|55000|ADÃO ESPERTI|PSD|nominal|1
17|55|Partido Social Democrático|PSD|legenda|1
17|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
17|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
17|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
17|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
17|20033|ROSA MARIA PENTEADO|PODE|nominal|1
17|22022|SAMANTA FERNANDES|PL|nominal|1
17|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
18|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|17
18|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|12
18|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|12
18|15123|JOÃO CLEBER DA SILVA|MDB|nominal|10
18|22123|MARCOS CESAR GOMES|PL|nominal|9
18|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|9
18|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|7
18|55550|KATIA REGINA JORGE|PSD|nominal|6
18|15456|JEAN CARLOS FERREIRA|MDB|nominal|6
18|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|5
18|22|Partido Liberal|PL|legenda|5
18|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
18|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|4
18|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|4
18|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|4
18|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|4
18|95|VOTO BRANCO||branco|4
18|15789|SILVIA HELENA PIRES|MDB|nominal|4
18|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|4
18|20123|DANIEL FRASSON|PODE|nominal|4
18|13000|LUCIANO CEREGATO|PT|nominal|3
18|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|3
18|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|3
18|55000|ADÃO ESPERTI|PSD|nominal|3
18|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
18|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
18|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|3
18|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
18|96|VOTO NULO||nulo|2
18|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|2
18|55|Partido Social Democrático|PSD|legenda|2
18|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
18|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
18|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
18|22222|VITOR MATHEUS MICHEL|PL|nominal|2
18|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|2
18|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
18|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
18|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
18|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|2
18|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
18|15622|JOSE ZANARDO|MDB|nominal|2
18|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
18|20033|ROSA MARIA PENTEADO|PODE|nominal|1
18|11111|LEANDRO STEIN|PP|nominal|1
18|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
18|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|1
18|20024|MAURO SHIGEROBU|PODE|nominal|1
18|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
18|44139|DIRCE REIS BUENO DE MORAES|UNIÃO|nominal|1
18|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
18|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
18|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
18|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|1
18|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
18|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
18|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
18|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
18|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
18|15|Movimento Democrático Brasileiro|MDB|legenda|1
18|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
19|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|16
19|95|VOTO BRANCO||branco|13
19|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|9
19|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|9
19|20123|DANIEL FRASSON|PODE|nominal|8
19|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|7
19|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|7
19|15456|JEAN CARLOS FERREIRA|MDB|nominal|7
19|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|7
19|96|VOTO NULO||nulo|7
19|15622|JOSE ZANARDO|MDB|nominal|7
19|22222|VITOR MATHEUS MICHEL|PL|nominal|6
19|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|6
19|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
19|22|Partido Liberal|PL|legenda|5
19|15123|JOÃO CLEBER DA SILVA|MDB|nominal|5
19|11100|IDENEZIO FREDERICO FERRO|PP|nominal|5
19|15789|SILVIA HELENA PIRES|MDB|nominal|4
19|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
19|55550|KATIA REGINA JORGE|PSD|nominal|4
19|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|3
19|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
19|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|3
19|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|3
19|22123|MARCOS CESAR GOMES|PL|nominal|3
19|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|3
19|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
19|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|2
19|13160|ELIEDE APARECIDA FRAGA|PT|nominal|2
19|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
19|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|2
19|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
19|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
19|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
19|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|2
19|25200|RUBENS FRANCISCO|PRD|nominal|2
19|55000|ADÃO ESPERTI|PSD|nominal|2
19|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
19|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
19|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|2
19|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|2
19|25777|ANA BEATRIZ TOSIN|PRD|nominal|1
19|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
19|11333|MILENA FRANCO MELLO|PP|nominal|1
19|44|União Brasil|UNIÃO|legenda|1
19|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|1
19|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
19|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
19|20033|ROSA MARIA PENTEADO|PODE|nominal|1
19|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
19|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
19|55|Partido Social Democrático|PSD|legenda|1
19|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
19|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
19|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
19|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
19|25999|ADRIANA MATEUS|PRD|nominal|1
19|25|Partido Renovação Democrática|PRD|legenda|1
19|22022|SAMANTA FERNANDES|PL|nominal|1
19|13|Partido dos Trabalhadores|PT|legenda|1
19|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
20|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|15
20|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|11
20|95|VOTO BRANCO||branco|10
20|11122|CLECIMO APARECIDO LOPES|PP|nominal|8
20|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|8
20|15622|JOSE ZANARDO|MDB|nominal|8
20|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
20|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|6
20|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|6
20|15456|JEAN CARLOS FERREIRA|MDB|nominal|6
20|22222|VITOR MATHEUS MICHEL|PL|nominal|6
20|15123|JOÃO CLEBER DA SILVA|MDB|nominal|6
20|13000|LUCIANO CEREGATO|PT|nominal|5
20|20123|DANIEL FRASSON|PODE|nominal|5
20|22|Partido Liberal|PL|legenda|5
20|22123|MARCOS CESAR GOMES|PL|nominal|5
20|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|5
20|55550|KATIA REGINA JORGE|PSD|nominal|4
20|11000|ANDRE LUIZ MARTINATTI|PP|nominal|4
20|55|Partido Social Democrático|PSD|legenda|4
20|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|4
20|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|3
20|11333|MILENA FRANCO MELLO|PP|nominal|3
20|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|3
20|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|3
20|11111|LEANDRO STEIN|PP|nominal|3
20|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|2
20|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|2
20|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|2
20|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
20|20777|WILLIAM RICARDO MANTZ|PODE|nominal|2
20|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
20|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
20|15789|SILVIA HELENA PIRES|MDB|nominal|2
20|22022|SAMANTA FERNANDES|PL|nominal|2
20|15555|LUIZ SALVINO DA SILVA|MDB|nominal|2
20|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|2
20|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|2
20|55000|ADÃO ESPERTI|PSD|nominal|2
20|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
20|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|2
20|96|VOTO NULO||nulo|2
20|11|PROGRESSISTAS|PP|legenda|1
20|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
20|25200|RUBENS FRANCISCO|PRD|nominal|1
20|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
20|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
20|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
20|20|Podemos|PODE|legenda|1
20|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
20|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
20|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
20|20024|MAURO SHIGEROBU|PODE|nominal|1
20|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
20|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
20|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
20|20033|ROSA MARIA PENTEADO|PODE|nominal|1
20|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
20|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
20|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
20|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
20|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
20|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
20|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|1
20|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
20|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
20|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
20|43|Partido Verde|PV|legenda|1
20|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
20|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
21|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|19
21|15622|JOSE ZANARDO|MDB|nominal|10
21|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|9
21|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|9
21|22222|VITOR MATHEUS MICHEL|PL|nominal|9
21|22123|MARCOS CESAR GOMES|PL|nominal|8
21|15456|JEAN CARLOS FERREIRA|MDB|nominal|8
21|95|VOTO BRANCO||branco|7
21|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|6
21|20123|DANIEL FRASSON|PODE|nominal|6
21|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
21|96|VOTO NULO||nulo|6
21|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|5
21|15123|JOÃO CLEBER DA SILVA|MDB|nominal|5
21|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|5
21|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
21|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|4
21|55550|KATIA REGINA JORGE|PSD|nominal|4
21|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|4
21|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|4
21|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
21|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
21|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
21|11333|MILENA FRANCO MELLO|PP|nominal|3
21|20777|WILLIAM RICARDO MANTZ|PODE|nominal|3
21|15789|SILVIA HELENA PIRES|MDB|nominal|3
21|55000|ADÃO ESPERTI|PSD|nominal|3
21|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|3
21|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|3
21|13000|LUCIANO CEREGATO|PT|nominal|2
21|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|2
21|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
21|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
21|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
21|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
21|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|2
21|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|2
21|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
21|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
21|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
21|11111|LEANDRO STEIN|PP|nominal|1
21|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
21|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|1
21|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
21|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
21|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
21|13|Partido dos Trabalhadores|PT|legenda|1
21|20|Podemos|PODE|legenda|1
21|22|Partido Liberal|PL|legenda|1
21|11122|CLECIMO APARECIDO LOPES|PP|nominal|1
21|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
21|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
21|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
21|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
21|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
21|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
21|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
21|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
22|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|17
22|15622|JOSE ZANARDO|MDB|nominal|14
22|20123|DANIEL FRASSON|PODE|nominal|10
22|95|VOTO BRANCO||branco|9
22|15456|JEAN CARLOS FERREIRA|MDB|nominal|9
22|15123|JOÃO CLEBER DA SILVA|MDB|nominal|8
22|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|8
22|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|7
22|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|7
22|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
22|11333|MILENA FRANCO MELLO|PP|nominal|6
22|15789|SILVIA HELENA PIRES|MDB|nominal|6
22|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|5
22|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
22|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|5
22|11100|IDENEZIO FREDERICO FERRO|PP|nominal|5
22|22222|VITOR MATHEUS MICHEL|PL|nominal|5
22|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
22|96|VOTO NULO||nulo|5
22|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|4
22|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
22|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|4
22|55|Partido Social Democrático|PSD|legenda|4
22|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|4
22|22123|MARCOS CESAR GOMES|PL|nominal|4
22|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|3
22|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|3
22|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|3
22|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
22|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
22|55550|KATIA REGINA JORGE|PSD|nominal|3
22|22|Partido Liberal|PL|legenda|2
22|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
22|25200|RUBENS FRANCISCO|PRD|nominal|2
22|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|2
22|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
22|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
22|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
22|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
22|15022|ANDRESA BORTOLAN|MDB|nominal|1
22|13000|LUCIANO CEREGATO|PT|nominal|1
22|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
22|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
22|22022|SAMANTA FERNANDES|PL|nominal|1
22|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
22|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
22|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
22|55000|ADÃO ESPERTI|PSD|nominal|1
22|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
22|11|PROGRESSISTAS|PP|legenda|1
22|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
22|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
22|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
22|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
22|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
22|20024|MAURO SHIGEROBU|PODE|nominal|1
22|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|1
22|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
22|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
22|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
22|15|Movimento Democrático Brasileiro|MDB|legenda|1
22|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|1
22|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
22|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
23|20123|DANIEL FRASSON|PODE|nominal|14
23|15123|JOÃO CLEBER DA SILVA|MDB|nominal|13
23|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|12
23|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|10
23|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
23|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|9
23|95|VOTO BRANCO||branco|9
23|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
23|15456|JEAN CARLOS FERREIRA|MDB|nominal|7
23|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
23|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
23|22123|MARCOS CESAR GOMES|PL|nominal|6
23|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
23|96|VOTO NULO||nulo|5
23|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|5
23|11122|CLECIMO APARECIDO LOPES|PP|nominal|5
23|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
23|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|4
23|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|4
23|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|4
23|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
23|11100|IDENEZIO FREDERICO FERRO|PP|nominal|4
23|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
23|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|4
23|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|3
23|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|3
23|20033|ROSA MARIA PENTEADO|PODE|nominal|3
23|22|Partido Liberal|PL|legenda|3
23|15622|JOSE ZANARDO|MDB|nominal|3
23|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
23|55550|KATIA REGINA JORGE|PSD|nominal|3
23|22022|SAMANTA FERNANDES|PL|nominal|3
23|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|2
23|22222|VITOR MATHEUS MICHEL|PL|nominal|2
23|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
23|55000|ADÃO ESPERTI|PSD|nominal|2
23|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|2
23|11333|MILENA FRANCO MELLO|PP|nominal|2
23|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
23|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
23|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|2
23|25200|RUBENS FRANCISCO|PRD|nominal|2
23|13000|LUCIANO CEREGATO|PT|nominal|2
23|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
23|44139|DIRCE REIS BUENO DE MORAES|UNIÃO|nominal|1
23|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
23|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
23|13|Partido dos Trabalhadores|PT|legenda|1
23|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
23|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
23|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
23|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
23|25999|ADRIANA MATEUS|PRD|nominal|1
23|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
23|55|Partido Social Democrático|PSD|legenda|1
23|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
23|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
23|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
23|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
23|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
23|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
23|15789|SILVIA HELENA PIRES|MDB|nominal|1
23|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|1
23|20024|MAURO SHIGEROBU|PODE|nominal|1
24|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|34
24|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|13
24|15622|JOSE ZANARDO|MDB|nominal|10
24|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|9
24|95|VOTO BRANCO||branco|9
24|22123|MARCOS CESAR GOMES|PL|nominal|9
24|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|8
24|22222|VITOR MATHEUS MICHEL|PL|nominal|7
24|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|7
24|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
24|96|VOTO NULO||nulo|6
24|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
24|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|6
24|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|6
24|20123|DANIEL FRASSON|PODE|nominal|5
24|55550|KATIA REGINA JORGE|PSD|nominal|5
24|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|5
24|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|5
24|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
24|11000|ANDRE LUIZ MARTINATTI|PP|nominal|4
24|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|4
24|15123|JOÃO CLEBER DA SILVA|MDB|nominal|4
24|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|4
24|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|4
24|15456|JEAN CARLOS FERREIRA|MDB|nominal|4
24|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
24|15789|SILVIA HELENA PIRES|MDB|nominal|4
24|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
24|13000|LUCIANO CEREGATO|PT|nominal|3
24|11333|MILENA FRANCO MELLO|PP|nominal|3
24|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|3
24|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|3
24|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|3
24|22|Partido Liberal|PL|legenda|3
24|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
24|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
24|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|2
24|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|2
24|22022|SAMANTA FERNANDES|PL|nominal|2
24|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
24|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
24|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
24|11111|LEANDRO STEIN|PP|nominal|2
24|55000|ADÃO ESPERTI|PSD|nominal|2
24|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
24|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
24|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
24|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
24|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
24|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
24|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
24|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
24|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
24|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
24|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
24|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
24|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
24|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
24|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
24|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
24|55|Partido Social Democrático|PSD|legenda|1
24|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
24|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
24|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
25|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|11
25|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|11
25|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
25|95|VOTO BRANCO||branco|9
25|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|9
25|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
25|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|7
25|96|VOTO NULO||nulo|6
25|20123|DANIEL FRASSON|PODE|nominal|6
25|11100|IDENEZIO FREDERICO FERRO|PP|nominal|6
25|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
25|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|6
25|15456|JEAN CARLOS FERREIRA|MDB|nominal|6
25|11333|MILENA FRANCO MELLO|PP|nominal|5
25|22222|VITOR MATHEUS MICHEL|PL|nominal|5
25|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|5
25|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|4
25|55550|KATIA REGINA JORGE|PSD|nominal|4
25|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|4
25|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|4
25|22|Partido Liberal|PL|legenda|4
25|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
25|15123|JOÃO CLEBER DA SILVA|MDB|nominal|3
25|13000|LUCIANO CEREGATO|PT|nominal|3
25|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|3
25|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|3
25|22123|MARCOS CESAR GOMES|PL|nominal|3
25|20024|MAURO SHIGEROBU|PODE|nominal|3
25|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
25|22022|SAMANTA FERNANDES|PL|nominal|3
25|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|3
25|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
25|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|3
25|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|3
25|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
25|20033|ROSA MARIA PENTEADO|PODE|nominal|2
25|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
25|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|2
25|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
25|11122|CLECIMO APARECIDO LOPES|PP|nominal|2
25|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
25|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|2
25|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
25|55000|ADÃO ESPERTI|PSD|nominal|2
25|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|2
25|15622|JOSE ZANARDO|MDB|nominal|2
25|25777|ANA BEATRIZ TOSIN|PRD|nominal|2
25|55|Partido Social Democrático|PSD|legenda|2
25|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
25|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
25|25200|RUBENS FRANCISCO|PRD|nominal|1
25|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
25|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
25|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
25|25|Partido Renovação Democrática|PRD|legenda|1
25|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
25|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
25|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
25|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
25|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|1
25|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
25|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
26|20123|DANIEL FRASSON|PODE|nominal|13
26|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|11
26|22|Partido Liberal|PL|legenda|10
26|20777|WILLIAM RICARDO MANTZ|PODE|nominal|10
26|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|9
26|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|8
26|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
26|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|7
26|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|7
26|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|7
26|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|6
26|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|6
26|55|Partido Social Democrático|PSD|legenda|6
26|15622|JOSE ZANARDO|MDB|nominal|5
26|15789|SILVIA HELENA PIRES|MDB|nominal|5
26|13000|LUCIANO CEREGATO|PT|nominal|5
26|22222|VITOR MATHEUS MICHEL|PL|nominal|4
26|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
26|22123|MARCOS CESAR GOMES|PL|nominal|4
26|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
26|95|VOTO BRANCO||branco|4
26|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
26|11333|MILENA FRANCO MELLO|PP|nominal|3
26|20024|MAURO SHIGEROBU|PODE|nominal|3
26|22022|SAMANTA FERNANDES|PL|nominal|3
26|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
26|15456|JEAN CARLOS FERREIRA|MDB|nominal|3
26|96|VOTO NULO||nulo|3
26|55000|ADÃO ESPERTI|PSD|nominal|3
26|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
26|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
26|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
26|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
26|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|2
26|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
26|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
26|55550|KATIA REGINA JORGE|PSD|nominal|2
26|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
26|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
26|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
26|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
26|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
26|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|1
26|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
26|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
26|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
26|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
26|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
26|11111|LEANDRO STEIN|PP|nominal|1
26|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
26|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
26|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
26|20033|ROSA MARIA PENTEADO|PODE|nominal|1
26|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
26|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
26|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
26|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|1
26|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
26|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|1
26|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
26|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
27|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|17
27|15456|JEAN CARLOS FERREIRA|MDB|nominal|14
27|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
27|20123|DANIEL FRASSON|PODE|nominal|10
27|22|Partido Liberal|PL|legenda|9
27|20777|WILLIAM RICARDO MANTZ|PODE|nominal|9
27|22123|MARCOS CESAR GOMES|PL|nominal|8
27|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|7
27|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
27|15622|JOSE ZANARDO|MDB|nominal|6
27|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|6
27|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
27|96|VOTO NULO||nulo|6
27|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
27|95|VOTO BRANCO||branco|6
27|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|5
27|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|5
27|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|4
27|11100|IDENEZIO FREDERICO FERRO|PP|nominal|4
27|22222|VITOR MATHEUS MICHEL|PL|nominal|4
27|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|3
27|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|3
27|20024|MAURO SHIGEROBU|PODE|nominal|3
27|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|3
27|11118|ADRIANA KARINA DO AMARAL|PP|nominal|3
27|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
27|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|2
27|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|2
27|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|2
27|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|2
27|15123|JOÃO CLEBER DA SILVA|MDB|nominal|2
27|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
27|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
27|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
27|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|2
27|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|2
27|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
27|55|Partido Social Democrático|PSD|legenda|1
27|15789|SILVIA HELENA PIRES|MDB|nominal|1
27|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
27|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
27|13000|LUCIANO CEREGATO|PT|nominal|1
27|55000|ADÃO ESPERTI|PSD|nominal|1
27|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
27|22022|SAMANTA FERNANDES|PL|nominal|1
27|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
27|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|1
27|44|União Brasil|UNIÃO|legenda|1
27|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
27|11333|MILENA FRANCO MELLO|PP|nominal|1
27|20033|ROSA MARIA PENTEADO|PODE|nominal|1
27|55550|KATIA REGINA JORGE|PSD|nominal|1
27|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
27|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
27|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
27|10|REPUBLICANOS|REPUBLICANOS|legenda|1
27|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
27|13|Partido dos Trabalhadores|PT|legenda|1
27|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
27|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
27|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
27|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
27|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
28|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|16
28|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|13
28|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|9
28|15456|JEAN CARLOS FERREIRA|MDB|nominal|9
28|22123|MARCOS CESAR GOMES|PL|nominal|9
28|15789|SILVIA HELENA PIRES|MDB|nominal|8
28|20777|WILLIAM RICARDO MANTZ|PODE|nominal|8
28|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|8
28|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|7
28|15123|JOÃO CLEBER DA SILVA|MDB|nominal|7
28|55550|KATIA REGINA JORGE|PSD|nominal|7
28|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|7
28|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|6
28|22222|VITOR MATHEUS MICHEL|PL|nominal|6
28|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
28|95|VOTO BRANCO||branco|6
28|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|5
28|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|5
28|96|VOTO NULO||nulo|5
28|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
28|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
28|20123|DANIEL FRASSON|PODE|nominal|5
28|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|5
28|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
28|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|4
28|11333|MILENA FRANCO MELLO|PP|nominal|4
28|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
28|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|4
28|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
28|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
28|55|Partido Social Democrático|PSD|legenda|3
28|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|3
28|22022|SAMANTA FERNANDES|PL|nominal|3
28|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|3
28|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|3
28|11118|ADRIANA KARINA DO AMARAL|PP|nominal|3
28|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|3
28|11111|LEANDRO STEIN|PP|nominal|2
28|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
28|25999|ADRIANA MATEUS|PRD|nominal|2
28|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
28|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
28|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
28|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
28|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
28|22|Partido Liberal|PL|legenda|1
28|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
28|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
28|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
28|10|REPUBLICANOS|REPUBLICANOS|legenda|1
28|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
28|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
28|15|Movimento Democrático Brasileiro|MDB|legenda|1
28|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
28|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
28|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
28|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
28|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
28|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
28|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
28|15622|JOSE ZANARDO|MDB|nominal|1
29|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|17
29|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|16
29|15456|JEAN CARLOS FERREIRA|MDB|nominal|14
29|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|13
29|15123|JOÃO CLEBER DA SILVA|MDB|nominal|13
29|11122|CLECIMO APARECIDO LOPES|PP|nominal|9
29|11333|MILENA FRANCO MELLO|PP|nominal|9
29|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|8
29|22|Partido Liberal|PL|legenda|8
29|55550|KATIA REGINA JORGE|PSD|nominal|7
29|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|7
29|96|VOTO NULO||nulo|7
29|11100|IDENEZIO FREDERICO FERRO|PP|nominal|6
29|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
29|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
29|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|5
29|15622|JOSE ZANARDO|MDB|nominal|5
29|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
29|22123|MARCOS CESAR GOMES|PL|nominal|5
29|22222|VITOR MATHEUS MICHEL|PL|nominal|5
29|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|5
29|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|5
29|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
29|55|Partido Social Democrático|PSD|legenda|4
29|22266|LILIAN AJEJE DA SILVA|PL|nominal|4
29|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|4
29|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
29|95|VOTO BRANCO||branco|3
29|15789|SILVIA HELENA PIRES|MDB|nominal|3
29|20123|DANIEL FRASSON|PODE|nominal|3
29|13000|LUCIANO CEREGATO|PT|nominal|3
29|11111|LEANDRO STEIN|PP|nominal|3
29|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|3
29|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
29|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|3
29|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|3
29|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|2
29|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|2
29|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
29|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
29|20024|MAURO SHIGEROBU|PODE|nominal|2
29|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
29|22022|SAMANTA FERNANDES|PL|nominal|2
29|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
29|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
29|15|Movimento Democrático Brasileiro|MDB|legenda|1
29|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
29|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
29|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
29|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
29|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
29|43|Partido Verde|PV|legenda|1
29|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
29|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
29|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
29|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
29|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
29|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
29|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
29|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
29|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
29|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
29|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
29|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
32|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|21
32|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|13
32|95|VOTO BRANCO||branco|10
32|20777|WILLIAM RICARDO MANTZ|PODE|nominal|10
32|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|10
32|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|8
32|11122|CLECIMO APARECIDO LOPES|PP|nominal|8
32|20123|DANIEL FRASSON|PODE|nominal|8
32|96|VOTO NULO||nulo|8
32|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|8
32|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|8
32|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
32|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|7
32|11000|ANDRE LUIZ MARTINATTI|PP|nominal|7
32|22123|MARCOS CESAR GOMES|PL|nominal|7
32|11100|IDENEZIO FREDERICO FERRO|PP|nominal|5
32|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
32|15123|JOÃO CLEBER DA SILVA|MDB|nominal|5
32|15456|JEAN CARLOS FERREIRA|MDB|nominal|5
32|55550|KATIA REGINA JORGE|PSD|nominal|4
32|15789|SILVIA HELENA PIRES|MDB|nominal|4
32|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
32|20024|MAURO SHIGEROBU|PODE|nominal|3
32|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|3
32|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|3
32|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
32|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|3
32|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|3
32|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|3
32|22222|VITOR MATHEUS MICHEL|PL|nominal|3
32|55000|ADÃO ESPERTI|PSD|nominal|3
32|15622|JOSE ZANARDO|MDB|nominal|3
32|22|Partido Liberal|PL|legenda|2
32|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|2
32|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
32|15555|LUIZ SALVINO DA SILVA|MDB|nominal|2
32|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|2
32|15|Movimento Democrático Brasileiro|MDB|legenda|2
32|11333|MILENA FRANCO MELLO|PP|nominal|2
32|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
32|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|2
32|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|2
32|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
32|20033|ROSA MARIA PENTEADO|PODE|nominal|1
32|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
32|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
32|25|Partido Renovação Democrática|PRD|legenda|1
32|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
32|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
32|25200|RUBENS FRANCISCO|PRD|nominal|1
32|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
32|44|União Brasil|UNIÃO|legenda|1
32|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
32|13000|LUCIANO CEREGATO|PT|nominal|1
32|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|1
32|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
32|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
32|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
32|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
32|11111|LEANDRO STEIN|PP|nominal|1
32|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
32|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
33|20777|WILLIAM RICARDO MANTZ|PODE|nominal|20
33|15123|JOÃO CLEBER DA SILVA|MDB|nominal|13
33|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|13
33|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|12
33|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|10
33|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|9
33|95|VOTO BRANCO||branco|9
33|20123|DANIEL FRASSON|PODE|nominal|8
33|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|8
33|55550|KATIA REGINA JORGE|PSD|nominal|8
33|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|7
33|96|VOTO NULO||nulo|7
33|15456|JEAN CARLOS FERREIRA|MDB|nominal|7
33|11122|CLECIMO APARECIDO LOPES|PP|nominal|7
33|11100|IDENEZIO FREDERICO FERRO|PP|nominal|7
33|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|7
33|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|6
33|15789|SILVIA HELENA PIRES|MDB|nominal|6
33|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
33|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|6
33|55|Partido Social Democrático|PSD|legenda|5
33|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|5
33|15622|JOSE ZANARDO|MDB|nominal|5
33|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|4
33|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|4
33|11333|MILENA FRANCO MELLO|PP|nominal|4
33|22|Partido Liberal|PL|legenda|4
33|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|4
33|22123|MARCOS CESAR GOMES|PL|nominal|4
33|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|4
33|11111|LEANDRO STEIN|PP|nominal|4
33|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
33|13000|LUCIANO CEREGATO|PT|nominal|3
33|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|3
33|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
33|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|3
33|15555|LUIZ SALVINO DA SILVA|MDB|nominal|3
33|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
33|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|3
33|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
33|55000|ADÃO ESPERTI|PSD|nominal|2
33|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|2
33|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|2
33|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
33|22222|VITOR MATHEUS MICHEL|PL|nominal|2
33|22022|SAMANTA FERNANDES|PL|nominal|2
33|15678|ARILEIDE APARECIDA MACHADO|MDB|nominal|1
33|25999|ADRIANA MATEUS|PRD|nominal|1
33|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
33|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
33|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
33|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
33|13|Partido dos Trabalhadores|PT|legenda|1
33|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
33|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
33|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
33|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|1
33|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
33|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
33|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
33|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
33|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
33|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
33|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
33|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
33|55300|ROBSON LUCIO DOS SANTOS|PSD|nominal|1
34|95|VOTO BRANCO||branco|15
34|20123|DANIEL FRASSON|PODE|nominal|13
34|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|13
34|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|11
34|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|11
34|15622|JOSE ZANARDO|MDB|nominal|10
34|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
34|20777|WILLIAM RICARDO MANTZ|PODE|nominal|9
34|96|VOTO NULO||nulo|9
34|15456|JEAN CARLOS FERREIRA|MDB|nominal|8
34|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|7
34|22222|VITOR MATHEUS MICHEL|PL|nominal|6
34|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|6
34|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
34|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|5
34|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
34|15123|JOÃO CLEBER DA SILVA|MDB|nominal|4
34|11118|ADRIANA KARINA DO AMARAL|PP|nominal|4
34|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
34|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|4
34|11333|MILENA FRANCO MELLO|PP|nominal|4
34|15789|SILVIA HELENA PIRES|MDB|nominal|4
34|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
34|20024|MAURO SHIGEROBU|PODE|nominal|3
34|22|Partido Liberal|PL|legenda|3
34|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|3
34|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
34|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|3
34|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
34|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
34|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|3
34|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|3
34|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|3
34|55|Partido Social Democrático|PSD|legenda|3
34|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|3
34|22123|MARCOS CESAR GOMES|PL|nominal|2
34|13000|LUCIANO CEREGATO|PT|nominal|2
34|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
34|55550|KATIA REGINA JORGE|PSD|nominal|2
34|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
34|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
34|44139|DIRCE REIS BUENO DE MORAES|UNIÃO|nominal|2
34|55000|ADÃO ESPERTI|PSD|nominal|2
34|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|2
34|11|PROGRESSISTAS|PP|legenda|1
34|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
34|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
34|10|REPUBLICANOS|REPUBLICANOS|legenda|1
34|44|União Brasil|UNIÃO|legenda|1
34|22022|SAMANTA FERNANDES|PL|nominal|1
34|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
34|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
34|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
34|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
34|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
34|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
34|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|1
34|25999|ADRIANA MATEUS|PRD|nominal|1
34|55300|ROBSON LUCIO DOS SANTOS|PSD|nominal|1
34|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
34|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
34|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
34|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
34|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
36|15123|JOÃO CLEBER DA SILVA|MDB|nominal|19
36|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|18
36|15456|JEAN CARLOS FERREIRA|MDB|nominal|13
36|22222|VITOR MATHEUS MICHEL|PL|nominal|9
36|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
36|95|VOTO BRANCO||branco|7
36|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|7
36|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|6
36|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
36|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|6
36|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
36|15622|JOSE ZANARDO|MDB|nominal|5
36|55550|KATIA REGINA JORGE|PSD|nominal|5
36|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|4
36|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
36|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|4
36|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|4
36|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|4
36|96|VOTO NULO||nulo|4
36|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
36|55000|ADÃO ESPERTI|PSD|nominal|4
36|15789|SILVIA HELENA PIRES|MDB|nominal|4
36|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
36|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
36|11111|LEANDRO STEIN|PP|nominal|3
36|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|3
36|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
36|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
36|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|3
36|20123|DANIEL FRASSON|PODE|nominal|3
36|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
36|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
36|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|3
36|11118|ADRIANA KARINA DO AMARAL|PP|nominal|3
36|22123|MARCOS CESAR GOMES|PL|nominal|3
36|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|3
36|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
36|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|2
36|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
36|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|2
36|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
36|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
36|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
36|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|2
36|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
36|13000|LUCIANO CEREGATO|PT|nominal|1
36|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
36|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
36|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
36|13|Partido dos Trabalhadores|PT|legenda|1
36|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
36|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
36|20024|MAURO SHIGEROBU|PODE|nominal|1
36|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
36|22|Partido Liberal|PL|legenda|1
36|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
36|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
36|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
36|55|Partido Social Democrático|PSD|legenda|1
36|11333|MILENA FRANCO MELLO|PP|nominal|1
36|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
36|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
36|20|Podemos|PODE|legenda|1
36|22022|SAMANTA FERNANDES|PL|nominal|1
36|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
39|15456|JEAN CARLOS FERREIRA|MDB|nominal|14
39|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|12
39|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|11
39|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|10
39|20123|DANIEL FRASSON|PODE|nominal|10
39|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|9
39|20777|WILLIAM RICARDO MANTZ|PODE|nominal|9
39|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|8
39|15123|JOÃO CLEBER DA SILVA|MDB|nominal|8
39|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|8
39|95|VOTO BRANCO||branco|7
39|22022|SAMANTA FERNANDES|PL|nominal|6
39|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
39|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|6
39|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|5
39|96|VOTO NULO||nulo|5
39|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
39|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|4
39|55|Partido Social Democrático|PSD|legenda|4
39|22222|VITOR MATHEUS MICHEL|PL|nominal|4
39|22|Partido Liberal|PL|legenda|4
39|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
39|15622|JOSE ZANARDO|MDB|nominal|4
39|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
39|22123|MARCOS CESAR GOMES|PL|nominal|4
39|55000|ADÃO ESPERTI|PSD|nominal|4
39|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|3
39|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
39|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|3
39|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|3
39|15789|SILVIA HELENA PIRES|MDB|nominal|3
39|55550|KATIA REGINA JORGE|PSD|nominal|3
39|13160|ELIEDE APARECIDA FRAGA|PT|nominal|3
39|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
39|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
39|11122|CLECIMO APARECIDO LOPES|PP|nominal|2
39|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
39|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
39|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
39|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
39|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
39|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
39|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
39|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
39|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
39|10|REPUBLICANOS|REPUBLICANOS|legenda|1
39|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
39|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
39|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
39|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
39|11|PROGRESSISTAS|PP|legenda|1
39|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
39|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
39|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
39|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
39|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
39|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
39|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
39|11111|LEANDRO STEIN|PP|nominal|1
39|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
39|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
39|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
39|11333|MILENA FRANCO MELLO|PP|nominal|1
40|20777|WILLIAM RICARDO MANTZ|PODE|nominal|12
40|15456|JEAN CARLOS FERREIRA|MDB|nominal|12
40|20123|DANIEL FRASSON|PODE|nominal|11
40|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|11
40|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|9
40|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|8
40|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|7
40|96|VOTO NULO||nulo|6
40|55550|KATIA REGINA JORGE|PSD|nominal|6
40|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|6
40|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|5
40|15123|JOÃO CLEBER DA SILVA|MDB|nominal|5
40|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
40|22123|MARCOS CESAR GOMES|PL|nominal|5
40|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
40|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|5
40|11333|MILENA FRANCO MELLO|PP|nominal|5
40|95|VOTO BRANCO||branco|5
40|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|4
40|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|4
40|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
40|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|4
40|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
40|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|4
40|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|4
40|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|3
40|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
40|11118|ADRIANA KARINA DO AMARAL|PP|nominal|3
40|15789|SILVIA HELENA PIRES|MDB|nominal|3
40|15622|JOSE ZANARDO|MDB|nominal|3
40|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
40|13000|LUCIANO CEREGATO|PT|nominal|3
40|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|3
40|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
40|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
40|55300|ROBSON LUCIO DOS SANTOS|PSD|nominal|2
40|22222|VITOR MATHEUS MICHEL|PL|nominal|2
40|22|Partido Liberal|PL|legenda|2
40|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
40|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
40|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
40|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
40|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
40|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
40|25777|ANA BEATRIZ TOSIN|PRD|nominal|1
40|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
40|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
40|55|Partido Social Democrático|PSD|legenda|1
40|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
40|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
40|13|Partido dos Trabalhadores|PT|legenda|1
40|10|REPUBLICANOS|REPUBLICANOS|legenda|1
40|25200|RUBENS FRANCISCO|PRD|nominal|1
40|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
40|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
40|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
40|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
40|55000|ADÃO ESPERTI|PSD|nominal|1
40|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
40|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
40|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
41|15123|JOÃO CLEBER DA SILVA|MDB|nominal|23
41|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|18
41|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|16
41|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|14
41|15456|JEAN CARLOS FERREIRA|MDB|nominal|13
41|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|12
41|95|VOTO BRANCO||branco|11
41|20777|WILLIAM RICARDO MANTZ|PODE|nominal|9
41|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|9
41|22123|MARCOS CESAR GOMES|PL|nominal|9
41|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|8
41|15789|SILVIA HELENA PIRES|MDB|nominal|7
41|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|6
41|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
41|22|Partido Liberal|PL|legenda|5
41|22222|VITOR MATHEUS MICHEL|PL|nominal|5
41|22022|SAMANTA FERNANDES|PL|nominal|5
41|20123|DANIEL FRASSON|PODE|nominal|4
41|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|4
41|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|4
41|55550|KATIA REGINA JORGE|PSD|nominal|4
41|15622|JOSE ZANARDO|MDB|nominal|4
41|96|VOTO NULO||nulo|4
41|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|4
41|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
41|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|3
41|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|3
41|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|3
41|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
41|11333|MILENA FRANCO MELLO|PP|nominal|3
41|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|2
41|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|2
41|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
41|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|2
41|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
41|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|2
41|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
41|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
41|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
41|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
41|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
41|55|Partido Social Democrático|PSD|legenda|2
41|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|2
41|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|2
41|11111|LEANDRO STEIN|PP|nominal|2
41|25200|RUBENS FRANCISCO|PRD|nominal|1
41|15678|ARILEIDE APARECIDA MACHADO|MDB|nominal|1
41|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
41|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
41|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
41|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
41|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|1
41|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
41|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
41|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
41|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
41|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
41|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
41|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
41|13000|LUCIANO CEREGATO|PT|nominal|1
41|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
41|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
41|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
41|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
41|20024|MAURO SHIGEROBU|PODE|nominal|1
41|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|1
41|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
41|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
41|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
41|20|Podemos|PODE|legenda|1
41|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
45|20123|DANIEL FRASSON|PODE|nominal|16
45|20777|WILLIAM RICARDO MANTZ|PODE|nominal|14
45|95|VOTO BRANCO||branco|11
45|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|11
45|96|VOTO NULO||nulo|11
45|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|10
45|15123|JOÃO CLEBER DA SILVA|MDB|nominal|10
45|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|9
45|15456|JEAN CARLOS FERREIRA|MDB|nominal|9
45|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|8
45|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|7
45|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
45|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
45|55550|KATIA REGINA JORGE|PSD|nominal|5
45|15622|JOSE ZANARDO|MDB|nominal|5
45|15789|SILVIA HELENA PIRES|MDB|nominal|5
45|22222|VITOR MATHEUS MICHEL|PL|nominal|5
45|22123|MARCOS CESAR GOMES|PL|nominal|4
45|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|4
45|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|4
45|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
45|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
45|55|Partido Social Democrático|PSD|legenda|4
45|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
45|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|4
45|22|Partido Liberal|PL|legenda|3
45|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
45|11333|MILENA FRANCO MELLO|PP|nominal|3
45|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
45|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|3
45|13000|LUCIANO CEREGATO|PT|nominal|2
45|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
45|43161|AGDA TUSIKAS SCHUTZ|PV|nominal|2
45|22022|SAMANTA FERNANDES|PL|nominal|2
45|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|2
45|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|2
45|13160|ELIEDE APARECIDA FRAGA|PT|nominal|2
45|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|2
45|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
45|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
45|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
45|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|2
45|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
45|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
45|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
45|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
45|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
45|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
45|11122|CLECIMO APARECIDO LOPES|PP|nominal|1
45|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
45|55000|ADÃO ESPERTI|PSD|nominal|1
45|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
45|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
45|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
45|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
45|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
45|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
45|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
45|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
45|25200|RUBENS FRANCISCO|PRD|nominal|1
45|20024|MAURO SHIGEROBU|PODE|nominal|1
45|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
45|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
45|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
46|15456|JEAN CARLOS FERREIRA|MDB|nominal|17
46|15123|JOÃO CLEBER DA SILVA|MDB|nominal|13
46|95|VOTO BRANCO||branco|11
46|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|10
46|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|10
46|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|10
46|11100|IDENEZIO FREDERICO FERRO|PP|nominal|9
46|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|9
46|22123|MARCOS CESAR GOMES|PL|nominal|8
46|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|7
46|96|VOTO NULO||nulo|7
46|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|6
46|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|6
46|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|6
46|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
46|15622|JOSE ZANARDO|MDB|nominal|5
46|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|5
46|55550|KATIA REGINA JORGE|PSD|nominal|5
46|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|5
46|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
46|15789|SILVIA HELENA PIRES|MDB|nominal|4
46|13000|LUCIANO CEREGATO|PT|nominal|4
46|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
46|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|4
46|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
46|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
46|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|3
46|20777|WILLIAM RICARDO MANTZ|PODE|nominal|3
46|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|3
46|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
46|11333|MILENA FRANCO MELLO|PP|nominal|3
46|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
46|55|Partido Social Democrático|PSD|legenda|3
46|20123|DANIEL FRASSON|PODE|nominal|2
46|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|2
46|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
46|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|2
46|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|2
46|13|Partido dos Trabalhadores|PT|legenda|2
46|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
46|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
46|11111|LEANDRO STEIN|PP|nominal|2
46|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
46|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
46|22222|VITOR MATHEUS MICHEL|PL|nominal|1
46|22|Partido Liberal|PL|legenda|1
46|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
46|20024|MAURO SHIGEROBU|PODE|nominal|1
46|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|1
46|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
46|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
46|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
46|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
46|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
46|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
46|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
46|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
46|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
46|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
47|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|16
47|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|16
47|96|VOTO NULO||nulo|13
47|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|12
47|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|11
47|15123|JOÃO CLEBER DA SILVA|MDB|nominal|11
47|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|10
47|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|9
47|95|VOTO BRANCO||branco|8
47|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|8
47|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|7
47|15456|JEAN CARLOS FERREIRA|MDB|nominal|7
47|22266|LILIAN AJEJE DA SILVA|PL|nominal|7
47|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|6
47|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|6
47|25200|RUBENS FRANCISCO|PRD|nominal|6
47|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
47|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
47|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
47|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|5
47|20123|DANIEL FRASSON|PODE|nominal|5
47|55550|KATIA REGINA JORGE|PSD|nominal|5
47|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|4
47|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|4
47|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
47|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|4
47|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|3
47|55|Partido Social Democrático|PSD|legenda|3
47|11111|LEANDRO STEIN|PP|nominal|3
47|15622|JOSE ZANARDO|MDB|nominal|3
47|22123|MARCOS CESAR GOMES|PL|nominal|3
47|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
47|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|3
47|22022|SAMANTA FERNANDES|PL|nominal|3
47|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
47|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
47|11122|CLECIMO APARECIDO LOPES|PP|nominal|2
47|22222|VITOR MATHEUS MICHEL|PL|nominal|2
47|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
47|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
47|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|2
47|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|2
47|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
47|11333|MILENA FRANCO MELLO|PP|nominal|2
47|22|Partido Liberal|PL|legenda|2
47|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|2
47|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
47|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|2
47|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
47|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
47|55000|ADÃO ESPERTI|PSD|nominal|1
47|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
47|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
47|20|Podemos|PODE|legenda|1
47|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
47|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
47|15789|SILVIA HELENA PIRES|MDB|nominal|1
47|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
47|10|REPUBLICANOS|REPUBLICANOS|legenda|1
47|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
47|25999|ADRIANA MATEUS|PRD|nominal|1
47|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
47|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
47|25777|ANA BEATRIZ TOSIN|PRD|nominal|1
47|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
55|15123|JOÃO CLEBER DA SILVA|MDB|nominal|15
55|15456|JEAN CARLOS FERREIRA|MDB|nominal|13
55|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|12
55|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|12
55|20777|WILLIAM RICARDO MANTZ|PODE|nominal|11
55|11122|CLECIMO APARECIDO LOPES|PP|nominal|10
55|96|VOTO NULO||nulo|10
55|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|10
55|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|8
55|95|VOTO BRANCO||branco|8
55|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|8
55|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|8
55|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|8
55|15789|SILVIA HELENA PIRES|MDB|nominal|8
55|20123|DANIEL FRASSON|PODE|nominal|7
55|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|7
55|11333|MILENA FRANCO MELLO|PP|nominal|7
55|22222|VITOR MATHEUS MICHEL|PL|nominal|6
55|55550|KATIA REGINA JORGE|PSD|nominal|6
55|11100|IDENEZIO FREDERICO FERRO|PP|nominal|5
55|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
55|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|4
55|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|4
55|55|Partido Social Democrático|PSD|legenda|4
55|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
55|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|4
55|22123|MARCOS CESAR GOMES|PL|nominal|4
55|22022|SAMANTA FERNANDES|PL|nominal|3
55|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
55|11111|LEANDRO STEIN|PP|nominal|3
55|15555|LUIZ SALVINO DA SILVA|MDB|nominal|3
55|22|Partido Liberal|PL|legenda|3
55|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
55|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
55|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
55|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|2
55|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
55|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|2
55|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
55|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
55|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
55|25999|ADRIANA MATEUS|PRD|nominal|2
55|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
55|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|2
55|15678|ARILEIDE APARECIDA MACHADO|MDB|nominal|2
55|15622|JOSE ZANARDO|MDB|nominal|2
55|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
55|44|União Brasil|UNIÃO|legenda|1
55|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
55|55000|ADÃO ESPERTI|PSD|nominal|1
55|13000|LUCIANO CEREGATO|PT|nominal|1
55|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
55|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
55|10|REPUBLICANOS|REPUBLICANOS|legenda|1
55|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
55|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
55|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
55|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
55|15|Movimento Democrático Brasileiro|MDB|legenda|1
55|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|1
55|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
55|20024|MAURO SHIGEROBU|PODE|nominal|1
55|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
55|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
55|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
55|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|1
55|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
56|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|19
56|95|VOTO BRANCO||branco|17
56|15456|JEAN CARLOS FERREIRA|MDB|nominal|15
56|96|VOTO NULO||nulo|14
56|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|14
56|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|13
56|15123|JOÃO CLEBER DA SILVA|MDB|nominal|10
56|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|10
56|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|10
56|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|10
56|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|9
56|22123|MARCOS CESAR GOMES|PL|nominal|7
56|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
56|55550|KATIA REGINA JORGE|PSD|nominal|6
56|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|5
56|22022|SAMANTA FERNANDES|PL|nominal|5
56|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
56|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|5
56|15789|SILVIA HELENA PIRES|MDB|nominal|5
56|22|Partido Liberal|PL|legenda|5
56|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|5
56|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|5
56|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|5
56|11100|IDENEZIO FREDERICO FERRO|PP|nominal|5
56|11333|MILENA FRANCO MELLO|PP|nominal|4
56|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|4
56|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
56|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
56|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
56|20123|DANIEL FRASSON|PODE|nominal|3
56|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|2
56|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
56|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|2
56|55|Partido Social Democrático|PSD|legenda|2
56|20024|MAURO SHIGEROBU|PODE|nominal|2
56|22222|VITOR MATHEUS MICHEL|PL|nominal|2
56|15622|JOSE ZANARDO|MDB|nominal|2
56|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
56|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
56|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
56|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
56|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
56|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
56|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|1
56|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
56|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
56|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
56|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|1
56|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
56|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
56|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
56|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|1
56|25200|RUBENS FRANCISCO|PRD|nominal|1
56|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
56|11|PROGRESSISTAS|PP|legenda|1
56|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
56|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
56|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
56|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|1
56|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
56|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
56|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
57|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|14
57|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|14
57|15456|JEAN CARLOS FERREIRA|MDB|nominal|12
57|20777|WILLIAM RICARDO MANTZ|PODE|nominal|10
57|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|9
57|15123|JOÃO CLEBER DA SILVA|MDB|nominal|9
57|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|9
57|96|VOTO NULO||nulo|9
57|95|VOTO BRANCO||branco|8
57|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|8
57|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|7
57|20123|DANIEL FRASSON|PODE|nominal|7
57|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|6
57|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
57|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
57|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
57|11122|CLECIMO APARECIDO LOPES|PP|nominal|5
57|22123|MARCOS CESAR GOMES|PL|nominal|5
57|22|Partido Liberal|PL|legenda|4
57|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
57|15789|SILVIA HELENA PIRES|MDB|nominal|4
57|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|4
57|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
57|55|Partido Social Democrático|PSD|legenda|4
57|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|4
57|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|3
57|11333|MILENA FRANCO MELLO|PP|nominal|3
57|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|3
57|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|3
57|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|3
57|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
57|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|2
57|22222|VITOR MATHEUS MICHEL|PL|nominal|2
57|13160|ELIEDE APARECIDA FRAGA|PT|nominal|2
57|55550|KATIA REGINA JORGE|PSD|nominal|2
57|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
57|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|2
57|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|2
57|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
57|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
57|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
57|15622|JOSE ZANARDO|MDB|nominal|1
57|11|PROGRESSISTAS|PP|legenda|1
57|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
57|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
57|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
57|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
57|13000|LUCIANO CEREGATO|PT|nominal|1
57|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
57|22022|SAMANTA FERNANDES|PL|nominal|1
57|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
57|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
57|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
57|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
57|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|1
57|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
57|20033|ROSA MARIA PENTEADO|PODE|nominal|1
57|11111|LEANDRO STEIN|PP|nominal|1
57|43161|AGDA TUSIKAS SCHUTZ|PV|nominal|1
57|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
57|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
57|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
57|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
59|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|19
59|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|17
59|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|16
59|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|14
59|20777|WILLIAM RICARDO MANTZ|PODE|nominal|13
59|95|VOTO BRANCO||branco|12
59|96|VOTO NULO||nulo|12
59|15456|JEAN CARLOS FERREIRA|MDB|nominal|11
59|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|11
59|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|10
59|15123|JOÃO CLEBER DA SILVA|MDB|nominal|8
59|20123|DANIEL FRASSON|PODE|nominal|8
59|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|8
59|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|8
59|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|7
59|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
59|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|6
59|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
59|22123|MARCOS CESAR GOMES|PL|nominal|5
59|13123|JOÃO BATISTA BARBOSA|PT|nominal|5
59|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
59|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|4
59|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
59|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|3
59|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|3
59|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|3
59|55550|KATIA REGINA JORGE|PSD|nominal|3
59|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|3
59|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
59|11111|LEANDRO STEIN|PP|nominal|3
59|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|3
59|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|3
59|22|Partido Liberal|PL|legenda|2
59|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|2
59|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|2
59|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|2
59|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|2
59|22022|SAMANTA FERNANDES|PL|nominal|2
59|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|2
59|55111|ROSANA APARECIDA XAVIER|PSD|nominal|2
59|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
59|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|2
59|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
59|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|2
59|15622|JOSE ZANARDO|MDB|nominal|2
59|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
59|15789|SILVIA HELENA PIRES|MDB|nominal|2
59|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
59|22222|VITOR MATHEUS MICHEL|PL|nominal|1
59|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
59|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
59|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
59|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
59|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
59|20|Podemos|PODE|legenda|1
59|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
59|25777|ANA BEATRIZ TOSIN|PRD|nominal|1
59|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
59|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
59|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
59|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
59|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
59|11333|MILENA FRANCO MELLO|PP|nominal|1
59|55|Partido Social Democrático|PSD|legenda|1
59|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
59|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
59|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
59|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
59|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
59|55000|ADÃO ESPERTI|PSD|nominal|1
59|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
61|15456|JEAN CARLOS FERREIRA|MDB|nominal|15
61|95|VOTO BRANCO||branco|15
61|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|13
61|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|13
61|96|VOTO NULO||nulo|12
61|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|9
61|22123|MARCOS CESAR GOMES|PL|nominal|8
61|15123|JOÃO CLEBER DA SILVA|MDB|nominal|8
61|55550|KATIA REGINA JORGE|PSD|nominal|7
61|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|6
61|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
61|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
61|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
61|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|6
61|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|6
61|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
61|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|6
61|11122|CLECIMO APARECIDO LOPES|PP|nominal|5
61|11100|IDENEZIO FREDERICO FERRO|PP|nominal|5
61|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|5
61|22022|SAMANTA FERNANDES|PL|nominal|5
61|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
61|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|4
61|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|4
61|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|4
61|11000|ANDRE LUIZ MARTINATTI|PP|nominal|4
61|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|3
61|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|3
61|22222|VITOR MATHEUS MICHEL|PL|nominal|3
61|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|3
61|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|3
61|20123|DANIEL FRASSON|PODE|nominal|3
61|55|Partido Social Democrático|PSD|legenda|2
61|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
61|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
61|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|2
61|55000|ADÃO ESPERTI|PSD|nominal|2
61|25999|ADRIANA MATEUS|PRD|nominal|2
61|15678|ARILEIDE APARECIDA MACHADO|MDB|nominal|2
61|15789|SILVIA HELENA PIRES|MDB|nominal|2
61|13000|LUCIANO CEREGATO|PT|nominal|2
61|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|2
61|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
61|15622|JOSE ZANARDO|MDB|nominal|2
61|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
61|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
61|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
61|20024|MAURO SHIGEROBU|PODE|nominal|1
61|22|Partido Liberal|PL|legenda|1
61|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|1
61|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
61|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|1
61|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
61|11333|MILENA FRANCO MELLO|PP|nominal|1
61|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
61|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
61|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
61|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
61|25|Partido Renovação Democrática|PRD|legenda|1
61|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
61|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
61|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
61|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
64|15456|JEAN CARLOS FERREIRA|MDB|nominal|17
64|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|13
64|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|12
64|95|VOTO BRANCO||branco|10
64|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
64|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|9
64|20123|DANIEL FRASSON|PODE|nominal|9
64|96|VOTO NULO||nulo|8
64|20777|WILLIAM RICARDO MANTZ|PODE|nominal|8
64|15123|JOÃO CLEBER DA SILVA|MDB|nominal|7
64|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|7
64|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|6
64|13000|LUCIANO CEREGATO|PT|nominal|6
64|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|6
64|55550|KATIA REGINA JORGE|PSD|nominal|5
64|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|5
64|22022|SAMANTA FERNANDES|PL|nominal|4
64|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|4
64|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|4
64|22123|MARCOS CESAR GOMES|PL|nominal|4
64|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
64|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
64|25777|ANA BEATRIZ TOSIN|PRD|nominal|3
64|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
64|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|3
64|11118|ADRIANA KARINA DO AMARAL|PP|nominal|3
64|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|3
64|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|3
64|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|3
64|11333|MILENA FRANCO MELLO|PP|nominal|3
64|22222|VITOR MATHEUS MICHEL|PL|nominal|3
64|22|Partido Liberal|PL|legenda|3
64|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
64|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
64|20033|ROSA MARIA PENTEADO|PODE|nominal|2
64|15622|JOSE ZANARDO|MDB|nominal|2
64|43333|LILIAN SANTOS OLIVEIRA|PV|nominal|2
64|15789|SILVIA HELENA PIRES|MDB|nominal|2
64|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
64|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
64|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|2
64|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|2
64|11122|CLECIMO APARECIDO LOPES|PP|nominal|2
64|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
64|55000|ADÃO ESPERTI|PSD|nominal|1
64|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
64|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
64|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
64|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
64|13|Partido dos Trabalhadores|PT|legenda|1
64|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
64|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
64|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
64|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
64|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
64|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
64|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
64|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
64|15022|ANDRESA BORTOLAN|MDB|nominal|1
64|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
64|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
64|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
64|25200|RUBENS FRANCISCO|PRD|nominal|1
64|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
66|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|22
66|95|VOTO BRANCO||branco|17
66|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|17
66|15456|JEAN CARLOS FERREIRA|MDB|nominal|16
66|15123|JOÃO CLEBER DA SILVA|MDB|nominal|14
66|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|14
66|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|13
66|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|10
66|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|10
66|20777|WILLIAM RICARDO MANTZ|PODE|nominal|9
66|96|VOTO NULO||nulo|9
66|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|8
66|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|7
66|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|7
66|22123|MARCOS CESAR GOMES|PL|nominal|7
66|55550|KATIA REGINA JORGE|PSD|nominal|6
66|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|6
66|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|6
66|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|6
66|11122|CLECIMO APARECIDO LOPES|PP|nominal|5
66|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
66|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
66|55|Partido Social Democrático|PSD|legenda|3
66|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|3
66|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|3
66|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|3
66|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|3
66|22022|SAMANTA FERNANDES|PL|nominal|3
66|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
66|55000|ADÃO ESPERTI|PSD|nominal|2
66|20123|DANIEL FRASSON|PODE|nominal|2
66|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|2
66|15555|LUIZ SALVINO DA SILVA|MDB|nominal|2
66|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
66|22|Partido Liberal|PL|legenda|2
66|15622|JOSE ZANARDO|MDB|nominal|2
66|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
66|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
66|11333|MILENA FRANCO MELLO|PP|nominal|2
66|13000|LUCIANO CEREGATO|PT|nominal|2
66|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
66|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
66|11|PROGRESSISTAS|PP|legenda|1
66|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
66|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
66|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
66|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
66|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
66|15789|SILVIA HELENA PIRES|MDB|nominal|1
66|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
66|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
66|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
66|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|1
66|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
66|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
66|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
66|10|REPUBLICANOS|REPUBLICANOS|legenda|1
66|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
66|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
66|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
66|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
66|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
66|25999|ADRIANA MATEUS|PRD|nominal|1
68|95|VOTO BRANCO||branco|17
68|15456|JEAN CARLOS FERREIRA|MDB|nominal|13
68|15123|JOÃO CLEBER DA SILVA|MDB|nominal|13
68|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|10
68|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|9
68|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|9
68|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|6
68|15622|JOSE ZANARDO|MDB|nominal|6
68|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
68|15789|SILVIA HELENA PIRES|MDB|nominal|6
68|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
68|22222|VITOR MATHEUS MICHEL|PL|nominal|5
68|55|Partido Social Democrático|PSD|legenda|5
68|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
68|55550|KATIA REGINA JORGE|PSD|nominal|5
68|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|5
68|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|5
68|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|5
68|22123|MARCOS CESAR GOMES|PL|nominal|5
68|11333|MILENA FRANCO MELLO|PP|nominal|4
68|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
68|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
68|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
68|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|4
68|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|4
68|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|3
68|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
68|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|3
68|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|3
68|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|3
68|11111|LEANDRO STEIN|PP|nominal|2
68|96|VOTO NULO||nulo|2
68|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
68|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
68|11122|CLECIMO APARECIDO LOPES|PP|nominal|2
68|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
68|20123|DANIEL FRASSON|PODE|nominal|2
68|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
68|55000|ADÃO ESPERTI|PSD|nominal|2
68|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
68|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
68|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
68|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
68|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|1
68|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
68|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
68|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
68|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
68|43161|AGDA TUSIKAS SCHUTZ|PV|nominal|1
68|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
68|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
68|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
68|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
68|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
68|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
68|44139|DIRCE REIS BUENO DE MORAES|UNIÃO|nominal|1
68|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
68|20024|MAURO SHIGEROBU|PODE|nominal|1
68|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
68|20|Podemos|PODE|legenda|1
68|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
68|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
68|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
68|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
72|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|24
72|15456|JEAN CARLOS FERREIRA|MDB|nominal|16
72|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|15
72|22123|MARCOS CESAR GOMES|PL|nominal|14
72|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|13
72|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|11
72|95|VOTO BRANCO||branco|10
72|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|10
72|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|9
72|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|9
72|96|VOTO NULO||nulo|8
72|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
72|55550|KATIA REGINA JORGE|PSD|nominal|8
72|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
72|11100|IDENEZIO FREDERICO FERRO|PP|nominal|7
72|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|6
72|15123|JOÃO CLEBER DA SILVA|MDB|nominal|5
72|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|4
72|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
72|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
72|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|4
72|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|4
72|55|Partido Social Democrático|PSD|legenda|3
72|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|3
72|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|3
72|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
72|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
72|22222|VITOR MATHEUS MICHEL|PL|nominal|3
72|15789|SILVIA HELENA PIRES|MDB|nominal|2
72|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
72|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
72|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
72|20123|DANIEL FRASSON|PODE|nominal|2
72|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|2
72|11122|CLECIMO APARECIDO LOPES|PP|nominal|2
72|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
72|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
72|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
72|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|2
72|22|Partido Liberal|PL|legenda|2
72|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|2
72|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
72|25250|EDUARDO DONIZETI KUHL PARRIAL|PRD|nominal|1
72|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
72|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
72|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
72|22022|SAMANTA FERNANDES|PL|nominal|1
72|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
72|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
72|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
72|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
72|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
72|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
72|25200|RUBENS FRANCISCO|PRD|nominal|1
72|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
72|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
72|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
72|13000|LUCIANO CEREGATO|PT|nominal|1
72|11333|MILENA FRANCO MELLO|PP|nominal|1
72|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
73|15456|JEAN CARLOS FERREIRA|MDB|nominal|13
73|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|12
73|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|12
73|95|VOTO BRANCO||branco|10
73|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|10
73|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|10
73|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|10
73|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|9
73|96|VOTO NULO||nulo|8
73|15123|JOÃO CLEBER DA SILVA|MDB|nominal|8
73|11100|IDENEZIO FREDERICO FERRO|PP|nominal|8
73|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|8
73|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
73|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
73|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|6
73|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|6
73|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|5
73|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|5
73|22222|VITOR MATHEUS MICHEL|PL|nominal|4
73|55550|KATIA REGINA JORGE|PSD|nominal|4
73|22123|MARCOS CESAR GOMES|PL|nominal|4
73|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|4
73|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|3
73|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
73|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
73|13000|LUCIANO CEREGATO|PT|nominal|2
73|22|Partido Liberal|PL|legenda|2
73|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
73|15789|SILVIA HELENA PIRES|MDB|nominal|2
73|22022|SAMANTA FERNANDES|PL|nominal|2
73|15622|JOSE ZANARDO|MDB|nominal|2
73|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
73|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
73|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
73|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
73|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
73|20123|DANIEL FRASSON|PODE|nominal|1
73|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
73|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|1
73|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
73|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
73|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
73|25200|RUBENS FRANCISCO|PRD|nominal|1
73|55|Partido Social Democrático|PSD|legenda|1
73|55000|ADÃO ESPERTI|PSD|nominal|1
73|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
73|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
73|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
73|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|1
73|20|Podemos|PODE|legenda|1
73|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
73|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
73|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|1
73|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
73|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
73|11333|MILENA FRANCO MELLO|PP|nominal|1
73|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
75|96|VOTO NULO||nulo|16
75|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|13
75|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|12
75|95|VOTO BRANCO||branco|11
75|15456|JEAN CARLOS FERREIRA|MDB|nominal|10
75|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|10
75|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|9
75|15123|JOÃO CLEBER DA SILVA|MDB|nominal|8
75|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|8
75|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|8
75|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|8
75|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
75|20123|DANIEL FRASSON|PODE|nominal|6
75|55550|KATIA REGINA JORGE|PSD|nominal|6
75|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
75|11122|CLECIMO APARECIDO LOPES|PP|nominal|5
75|15789|SILVIA HELENA PIRES|MDB|nominal|5
75|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|4
75|11100|IDENEZIO FREDERICO FERRO|PP|nominal|4
75|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|4
75|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|4
75|22123|MARCOS CESAR GOMES|PL|nominal|4
75|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|4
75|22266|LILIAN AJEJE DA SILVA|PL|nominal|4
75|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|4
75|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
75|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|3
75|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
75|55|Partido Social Democrático|PSD|legenda|2
75|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
75|25777|ANA BEATRIZ TOSIN|PRD|nominal|2
75|13000|LUCIANO CEREGATO|PT|nominal|2
75|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
75|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
75|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|2
75|11333|MILENA FRANCO MELLO|PP|nominal|2
75|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|2
75|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|2
75|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
75|22|Partido Liberal|PL|legenda|2
75|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
75|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|2
75|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
75|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
75|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
75|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
75|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
75|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
75|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
75|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
75|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
75|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
75|22022|SAMANTA FERNANDES|PL|nominal|1
76|15456|JEAN CARLOS FERREIRA|MDB|nominal|16
76|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|13
76|96|VOTO NULO||nulo|12
76|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
76|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|9
76|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|8
76|22123|MARCOS CESAR GOMES|PL|nominal|8
76|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|8
76|95|VOTO BRANCO||branco|8
76|15123|JOÃO CLEBER DA SILVA|MDB|nominal|7
76|20123|DANIEL FRASSON|PODE|nominal|7
76|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
76|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
76|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|5
76|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|5
76|11100|IDENEZIO FREDERICO FERRO|PP|nominal|5
76|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
76|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|5
76|55550|KATIA REGINA JORGE|PSD|nominal|5
76|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
76|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|5
76|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|4
76|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
76|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|4
76|22|Partido Liberal|PL|legenda|3
76|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|3
76|25200|RUBENS FRANCISCO|PRD|nominal|3
76|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
76|15789|SILVIA HELENA PIRES|MDB|nominal|3
76|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|3
76|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
76|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
76|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
76|22022|SAMANTA FERNANDES|PL|nominal|2
76|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
76|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
76|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
76|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|2
76|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
76|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
76|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
76|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
76|20024|MAURO SHIGEROBU|PODE|nominal|1
76|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
76|55|Partido Social Democrático|PSD|legenda|1
76|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
76|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
76|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
76|11333|MILENA FRANCO MELLO|PP|nominal|1
76|20|Podemos|PODE|legenda|1
76|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
76|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
76|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
76|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
76|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
76|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
76|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
76|25777|ANA BEATRIZ TOSIN|PRD|nominal|1
76|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
76|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|1
76|11111|LEANDRO STEIN|PP|nominal|1
76|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
76|22222|VITOR MATHEUS MICHEL|PL|nominal|1
76|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
76|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
76|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
78|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|19
78|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|17
78|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|17
78|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|15
78|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|14
78|15123|JOÃO CLEBER DA SILVA|MDB|nominal|14
78|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|10
78|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|8
78|96|VOTO NULO||nulo|8
78|95|VOTO BRANCO||branco|7
78|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
78|15456|JEAN CARLOS FERREIRA|MDB|nominal|6
78|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|6
78|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
78|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
78|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|4
78|20777|WILLIAM RICARDO MANTZ|PODE|nominal|4
78|55550|KATIA REGINA JORGE|PSD|nominal|4
78|11100|IDENEZIO FREDERICO FERRO|PP|nominal|4
78|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|4
78|11111|LEANDRO STEIN|PP|nominal|4
78|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|4
78|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|4
78|22|Partido Liberal|PL|legenda|4
78|11000|ANDRE LUIZ MARTINATTI|PP|nominal|4
78|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
78|22022|SAMANTA FERNANDES|PL|nominal|3
78|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|3
78|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|3
78|20123|DANIEL FRASSON|PODE|nominal|3
78|22222|VITOR MATHEUS MICHEL|PL|nominal|3
78|15789|SILVIA HELENA PIRES|MDB|nominal|3
78|25200|RUBENS FRANCISCO|PRD|nominal|3
78|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
78|22123|MARCOS CESAR GOMES|PL|nominal|3
78|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|3
78|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|2
78|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|2
78|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
78|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|2
78|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|2
78|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|2
78|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|2
78|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
78|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|2
78|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|2
78|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|2
78|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|2
78|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|2
78|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
78|55|Partido Social Democrático|PSD|legenda|1
78|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
78|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
78|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
78|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
78|11333|MILENA FRANCO MELLO|PP|nominal|1
78|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
78|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
78|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
78|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
78|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
78|15|Movimento Democrático Brasileiro|MDB|legenda|1
78|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
78|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
78|15622|JOSE ZANARDO|MDB|nominal|1
78|25|Partido Renovação Democrática|PRD|legenda|1
78|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
78|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
78|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
78|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
79|15456|JEAN CARLOS FERREIRA|MDB|nominal|16
79|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|15
79|15123|JOÃO CLEBER DA SILVA|MDB|nominal|11
79|15622|JOSE ZANARDO|MDB|nominal|10
79|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|10
79|95|VOTO BRANCO||branco|9
79|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|8
79|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|8
79|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
79|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|8
79|22123|MARCOS CESAR GOMES|PL|nominal|7
79|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|7
79|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
79|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|6
79|96|VOTO NULO||nulo|6
79|13000|LUCIANO CEREGATO|PT|nominal|5
79|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|5
79|11100|IDENEZIO FREDERICO FERRO|PP|nominal|4
79|15789|SILVIA HELENA PIRES|MDB|nominal|4
79|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|4
79|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
79|55550|KATIA REGINA JORGE|PSD|nominal|4
79|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|3
79|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
79|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|3
79|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|3
79|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|3
79|22222|VITOR MATHEUS MICHEL|PL|nominal|3
79|22022|SAMANTA FERNANDES|PL|nominal|3
79|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
79|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|2
79|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|2
79|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|2
79|11333|MILENA FRANCO MELLO|PP|nominal|2
79|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
79|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
79|55|Partido Social Democrático|PSD|legenda|2
79|11111|LEANDRO STEIN|PP|nominal|2
79|20123|DANIEL FRASSON|PODE|nominal|2
79|15555|LUIZ SALVINO DA SILVA|MDB|nominal|2
79|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
79|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|2
79|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
79|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|2
79|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|2
79|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
79|22|Partido Liberal|PL|legenda|1
79|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
79|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
79|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
79|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
79|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
79|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
79|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
79|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
79|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
79|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
79|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
79|13|Partido dos Trabalhadores|PT|legenda|1
79|43|Partido Verde|PV|legenda|1
79|25250|EDUARDO DONIZETI KUHL PARRIAL|PRD|nominal|1
79|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
85|15456|JEAN CARLOS FERREIRA|MDB|nominal|21
85|95|VOTO BRANCO||branco|18
85|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|10
85|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|8
85|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
85|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|8
85|15123|JOÃO CLEBER DA SILVA|MDB|nominal|7
85|22|Partido Liberal|PL|legenda|7
85|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|6
85|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
85|96|VOTO NULO||nulo|6
85|20123|DANIEL FRASSON|PODE|nominal|5
85|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|5
85|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|5
85|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|5
85|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
85|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|5
85|55550|KATIA REGINA JORGE|PSD|nominal|4
85|13000|LUCIANO CEREGATO|PT|nominal|4
85|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|4
85|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
85|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|4
85|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|4
85|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|4
85|15789|SILVIA HELENA PIRES|MDB|nominal|4
85|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
85|22222|VITOR MATHEUS MICHEL|PL|nominal|3
85|13123|JOÃO BATISTA BARBOSA|PT|nominal|3
85|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|3
85|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
85|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|3
85|15622|JOSE ZANARDO|MDB|nominal|3
85|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|3
85|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|3
85|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
85|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|2
85|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|2
85|11333|MILENA FRANCO MELLO|PP|nominal|2
85|22123|MARCOS CESAR GOMES|PL|nominal|2
85|13160|ELIEDE APARECIDA FRAGA|PT|nominal|2
85|55000|ADÃO ESPERTI|PSD|nominal|2
85|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
85|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|2
85|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
85|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
85|11111|LEANDRO STEIN|PP|nominal|1
85|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
85|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
85|15022|ANDRESA BORTOLAN|MDB|nominal|1
85|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
85|20024|MAURO SHIGEROBU|PODE|nominal|1
85|11122|CLECIMO APARECIDO LOPES|PP|nominal|1
85|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
85|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
85|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
85|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
85|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
85|55|Partido Social Democrático|PSD|legenda|1
85|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
85|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
85|20033|ROSA MARIA PENTEADO|PODE|nominal|1
85|13|Partido dos Trabalhadores|PT|legenda|1
85|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
86|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|22
86|96|VOTO NULO||nulo|16
86|20777|WILLIAM RICARDO MANTZ|PODE|nominal|16
86|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|14
86|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|11
86|95|VOTO BRANCO||branco|11
86|15123|JOÃO CLEBER DA SILVA|MDB|nominal|11
86|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|10
86|55550|KATIA REGINA JORGE|PSD|nominal|10
86|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|9
86|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|9
86|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
86|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|7
86|13123|JOÃO BATISTA BARBOSA|PT|nominal|7
86|15456|JEAN CARLOS FERREIRA|MDB|nominal|7
86|22123|MARCOS CESAR GOMES|PL|nominal|6
86|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
86|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|6
86|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
86|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|5
86|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|4
86|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
86|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|3
86|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|3
86|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
86|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|3
86|15622|JOSE ZANARDO|MDB|nominal|3
86|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|3
86|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
86|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|2
86|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|2
86|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
86|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
86|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|2
86|20123|DANIEL FRASSON|PODE|nominal|2
86|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|2
86|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|2
86|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
86|11111|LEANDRO STEIN|PP|nominal|2
86|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
86|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
86|22222|VITOR MATHEUS MICHEL|PL|nominal|1
86|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
86|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
86|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
86|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
86|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
86|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
86|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
86|22|Partido Liberal|PL|legenda|1
86|20024|MAURO SHIGEROBU|PODE|nominal|1
86|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
86|11333|MILENA FRANCO MELLO|PP|nominal|1
86|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
86|15789|SILVIA HELENA PIRES|MDB|nominal|1
86|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
86|44139|DIRCE REIS BUENO DE MORAES|UNIÃO|nominal|1
86|11|PROGRESSISTAS|PP|legenda|1
86|55|Partido Social Democrático|PSD|legenda|1
86|22022|SAMANTA FERNANDES|PL|nominal|1
86|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
86|25200|RUBENS FRANCISCO|PRD|nominal|1
86|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
88|95|VOTO BRANCO||branco|15
88|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|14
88|15123|JOÃO CLEBER DA SILVA|MDB|nominal|14
88|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|9
88|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|9
88|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|9
88|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|8
88|15456|JEAN CARLOS FERREIRA|MDB|nominal|8
88|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|8
88|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|8
88|11100|IDENEZIO FREDERICO FERRO|PP|nominal|7
88|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
88|22123|MARCOS CESAR GOMES|PL|nominal|6
88|96|VOTO NULO||nulo|6
88|20123|DANIEL FRASSON|PODE|nominal|5
88|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|5
88|55550|KATIA REGINA JORGE|PSD|nominal|5
88|11333|MILENA FRANCO MELLO|PP|nominal|4
88|22266|LILIAN AJEJE DA SILVA|PL|nominal|4
88|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
88|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
88|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|4
88|15789|SILVIA HELENA PIRES|MDB|nominal|4
88|55|Partido Social Democrático|PSD|legenda|3
88|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|3
88|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|3
88|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
88|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
88|15555|LUIZ SALVINO DA SILVA|MDB|nominal|2
88|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|2
88|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|2
88|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
88|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|2
88|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|2
88|13000|LUCIANO CEREGATO|PT|nominal|2
88|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|2
88|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|2
88|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
88|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
88|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
88|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|2
88|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|2
88|25200|RUBENS FRANCISCO|PRD|nominal|2
88|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
88|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
88|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
88|22|Partido Liberal|PL|legenda|1
88|22222|VITOR MATHEUS MICHEL|PL|nominal|1
88|13|Partido dos Trabalhadores|PT|legenda|1
88|25777|ANA BEATRIZ TOSIN|PRD|nominal|1
88|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
88|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
88|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
88|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
88|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
88|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
88|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
88|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
88|22022|SAMANTA FERNANDES|PL|nominal|1
88|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
88|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|1
88|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
88|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
88|44|União Brasil|UNIÃO|legenda|1
88|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
88|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
89|20123|DANIEL FRASSON|PODE|nominal|16
89|15123|JOÃO CLEBER DA SILVA|MDB|nominal|16
89|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|13
89|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|12
89|95|VOTO BRANCO||branco|12
89|15456|JEAN CARLOS FERREIRA|MDB|nominal|9
89|96|VOTO NULO||nulo|9
89|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|6
89|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|6
89|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|5
89|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|5
89|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|5
89|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|4
89|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
89|22266|LILIAN AJEJE DA SILVA|PL|nominal|4
89|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
89|20777|WILLIAM RICARDO MANTZ|PODE|nominal|4
89|55550|KATIA REGINA JORGE|PSD|nominal|4
89|15622|JOSE ZANARDO|MDB|nominal|4
89|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|3
89|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|3
89|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|3
89|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|2
89|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|2
89|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
89|22022|SAMANTA FERNANDES|PL|nominal|2
89|11333|MILENA FRANCO MELLO|PP|nominal|2
89|15789|SILVIA HELENA PIRES|MDB|nominal|2
89|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|2
89|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
89|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|2
89|22123|MARCOS CESAR GOMES|PL|nominal|2
89|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
89|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|2
89|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|2
89|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
89|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
89|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
89|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|1
89|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
89|11122|CLECIMO APARECIDO LOPES|PP|nominal|1
89|11111|LEANDRO STEIN|PP|nominal|1
89|44139|DIRCE REIS BUENO DE MORAES|UNIÃO|nominal|1
89|22222|VITOR MATHEUS MICHEL|PL|nominal|1
89|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
89|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
89|55000|ADÃO ESPERTI|PSD|nominal|1
89|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
89|22|Partido Liberal|PL|legenda|1
89|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
89|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
89|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
89|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
89|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
89|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
89|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
89|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|1
90|95|VOTO BRANCO||branco|13
90|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|11
90|96|VOTO NULO||nulo|11
90|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|10
90|20123|DANIEL FRASSON|PODE|nominal|9
90|15456|JEAN CARLOS FERREIRA|MDB|nominal|9
90|15123|JOÃO CLEBER DA SILVA|MDB|nominal|9
90|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|8
90|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|7
90|15622|JOSE ZANARDO|MDB|nominal|7
90|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
90|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|5
90|22123|MARCOS CESAR GOMES|PL|nominal|5
90|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
90|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
90|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
90|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|4
90|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|3
90|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|3
90|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|3
90|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
90|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|3
90|55|Partido Social Democrático|PSD|legenda|3
90|22222|VITOR MATHEUS MICHEL|PL|nominal|3
90|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|3
90|20777|WILLIAM RICARDO MANTZ|PODE|nominal|3
90|11111|LEANDRO STEIN|PP|nominal|3
90|55550|KATIA REGINA JORGE|PSD|nominal|3
90|22022|SAMANTA FERNANDES|PL|nominal|2
90|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
90|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
90|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
90|13000|LUCIANO CEREGATO|PT|nominal|2
90|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
90|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
90|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
90|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
90|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
90|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
90|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
90|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|2
90|55000|ADÃO ESPERTI|PSD|nominal|2
90|22|Partido Liberal|PL|legenda|2
90|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
90|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
90|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
90|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
90|15|Movimento Democrático Brasileiro|MDB|legenda|1
90|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
90|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
90|15789|SILVIA HELENA PIRES|MDB|nominal|1
90|11333|MILENA FRANCO MELLO|PP|nominal|1
90|20033|ROSA MARIA PENTEADO|PODE|nominal|1
90|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
90|20024|MAURO SHIGEROBU|PODE|nominal|1
90|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|1
90|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
90|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
90|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
90|25226|LORINALDO PINHEIRO DA COSTA|PRD|nominal|1
90|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|1
90|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|1
91|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|19
91|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|14
91|15456|JEAN CARLOS FERREIRA|MDB|nominal|12
91|55550|KATIA REGINA JORGE|PSD|nominal|12
91|22123|MARCOS CESAR GOMES|PL|nominal|11
91|20777|WILLIAM RICARDO MANTZ|PODE|nominal|9
91|15622|JOSE ZANARDO|MDB|nominal|8
91|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|8
91|15123|JOÃO CLEBER DA SILVA|MDB|nominal|7
91|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|7
91|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|7
91|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|7
91|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|7
91|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|6
91|95|VOTO BRANCO||branco|6
91|11100|IDENEZIO FREDERICO FERRO|PP|nominal|6
91|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|5
91|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|4
91|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|4
91|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
91|11333|MILENA FRANCO MELLO|PP|nominal|3
91|15789|SILVIA HELENA PIRES|MDB|nominal|3
91|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
91|22222|VITOR MATHEUS MICHEL|PL|nominal|2
91|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
91|20123|DANIEL FRASSON|PODE|nominal|2
91|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|2
91|15555|LUIZ SALVINO DA SILVA|MDB|nominal|2
91|96|VOTO NULO||nulo|2
91|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|2
91|22022|SAMANTA FERNANDES|PL|nominal|1
91|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
91|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
91|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
91|22|Partido Liberal|PL|legenda|1
91|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
91|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
91|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
91|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|1
91|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
91|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
91|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|1
91|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
91|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
91|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
91|44|União Brasil|UNIÃO|legenda|1
91|15678|ARILEIDE APARECIDA MACHADO|MDB|nominal|1
91|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
91|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
91|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
91|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
91|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
91|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
91|55|Partido Social Democrático|PSD|legenda|1
91|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
91|25250|EDUARDO DONIZETI KUHL PARRIAL|PRD|nominal|1
91|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
96|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|20
96|15123|JOÃO CLEBER DA SILVA|MDB|nominal|17
96|95|VOTO BRANCO||branco|17
96|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|14
96|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|14
96|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|13
96|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|13
96|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|10
96|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|8
96|96|VOTO NULO||nulo|7
96|22123|MARCOS CESAR GOMES|PL|nominal|7
96|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|6
96|15456|JEAN CARLOS FERREIRA|MDB|nominal|6
96|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|6
96|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|5
96|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|5
96|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
96|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|5
96|11122|CLECIMO APARECIDO LOPES|PP|nominal|5
96|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|5
96|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|5
96|55550|KATIA REGINA JORGE|PSD|nominal|4
96|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|4
96|11100|IDENEZIO FREDERICO FERRO|PP|nominal|4
96|11333|MILENA FRANCO MELLO|PP|nominal|3
96|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|3
96|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|3
96|15789|SILVIA HELENA PIRES|MDB|nominal|3
96|55000|ADÃO ESPERTI|PSD|nominal|3
96|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|3
96|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|3
96|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
96|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|2
96|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
96|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|2
96|11111|LEANDRO STEIN|PP|nominal|2
96|20123|DANIEL FRASSON|PODE|nominal|2
96|55|Partido Social Democrático|PSD|legenda|2
96|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
96|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
96|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|2
96|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|2
96|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
96|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|2
96|22222|VITOR MATHEUS MICHEL|PL|nominal|2
96|13160|ELIEDE APARECIDA FRAGA|PT|nominal|2
96|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
96|15|Movimento Democrático Brasileiro|MDB|legenda|1
96|22022|SAMANTA FERNANDES|PL|nominal|1
96|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
96|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
96|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
96|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
96|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|1
96|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
96|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
96|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
96|13000|LUCIANO CEREGATO|PT|nominal|1
96|25200|RUBENS FRANCISCO|PRD|nominal|1
96|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
96|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
96|22|Partido Liberal|PL|legenda|1
96|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
96|15678|ARILEIDE APARECIDA MACHADO|MDB|nominal|1
96|15622|JOSE ZANARDO|MDB|nominal|1
96|25777|ANA BEATRIZ TOSIN|PRD|nominal|1
100|15123|JOÃO CLEBER DA SILVA|MDB|nominal|17
100|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|17
100|96|VOTO NULO||nulo|12
100|20123|DANIEL FRASSON|PODE|nominal|12
100|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|11
100|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|10
100|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|9
100|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|9
100|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|7
100|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|7
100|95|VOTO BRANCO||branco|6
100|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|6
100|11000|ANDRE LUIZ MARTINATTI|PP|nominal|6
100|22123|MARCOS CESAR GOMES|PL|nominal|6
100|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
100|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
100|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|5
100|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|5
100|15789|SILVIA HELENA PIRES|MDB|nominal|5
100|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|5
100|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|5
100|55550|KATIA REGINA JORGE|PSD|nominal|4
100|15622|JOSE ZANARDO|MDB|nominal|4
100|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|4
100|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|4
100|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|4
100|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|4
100|11333|MILENA FRANCO MELLO|PP|nominal|4
100|11100|IDENEZIO FREDERICO FERRO|PP|nominal|4
100|15456|JEAN CARLOS FERREIRA|MDB|nominal|4
100|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|3
100|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|3
100|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|3
100|22222|VITOR MATHEUS MICHEL|PL|nominal|3
100|22266|LILIAN AJEJE DA SILVA|PL|nominal|3
100|20024|MAURO SHIGEROBU|PODE|nominal|2
100|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|2
100|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
100|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
100|25200|RUBENS FRANCISCO|PRD|nominal|2
100|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|2
100|13000|LUCIANO CEREGATO|PT|nominal|2
100|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
100|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
100|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|2
100|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|2
100|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|2
100|11111|LEANDRO STEIN|PP|nominal|2
100|55|Partido Social Democrático|PSD|legenda|2
100|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|2
100|10|REPUBLICANOS|REPUBLICANOS|legenda|2
100|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
100|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
100|11122|CLECIMO APARECIDO LOPES|PP|nominal|1
100|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
100|20033|ROSA MARIA PENTEADO|PODE|nominal|1
100|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
100|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
100|22|Partido Liberal|PL|legenda|1
100|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|1
100|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
100|22022|SAMANTA FERNANDES|PL|nominal|1
100|13|Partido dos Trabalhadores|PT|legenda|1
100|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
100|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
100|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
100|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
100|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
101|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|16
101|15456|JEAN CARLOS FERREIRA|MDB|nominal|16
101|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|13
101|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|13
101|95|VOTO BRANCO||branco|12
101|15123|JOÃO CLEBER DA SILVA|MDB|nominal|12
101|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|11
101|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|10
101|96|VOTO NULO||nulo|10
101|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|9
101|11100|IDENEZIO FREDERICO FERRO|PP|nominal|8
101|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
101|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
101|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|6
101|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|6
101|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|6
101|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|6
101|22123|MARCOS CESAR GOMES|PL|nominal|5
101|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|5
101|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
101|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|4
101|55|Partido Social Democrático|PSD|legenda|4
101|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|4
101|15622|JOSE ZANARDO|MDB|nominal|3
101|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
101|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|3
101|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|3
101|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|3
101|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|3
101|55550|KATIA REGINA JORGE|PSD|nominal|2
101|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|2
101|20024|MAURO SHIGEROBU|PODE|nominal|2
101|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
101|22022|SAMANTA FERNANDES|PL|nominal|2
101|15789|SILVIA HELENA PIRES|MDB|nominal|2
101|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
101|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|2
101|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|2
101|11333|MILENA FRANCO MELLO|PP|nominal|2
101|55000|ADÃO ESPERTI|PSD|nominal|2
101|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
101|44139|DIRCE REIS BUENO DE MORAES|UNIÃO|nominal|1
101|13000|LUCIANO CEREGATO|PT|nominal|1
101|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
101|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
101|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
101|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
101|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
101|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
101|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
101|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
101|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
101|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
101|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
101|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
101|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
101|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
101|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
101|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
101|22222|VITOR MATHEUS MICHEL|PL|nominal|1
101|22|Partido Liberal|PL|legenda|1
101|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
101|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
103|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|19
103|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|15
103|15123|JOÃO CLEBER DA SILVA|MDB|nominal|15
103|95|VOTO BRANCO||branco|15
103|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|13
103|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|12
103|96|VOTO NULO||nulo|11
103|20777|WILLIAM RICARDO MANTZ|PODE|nominal|11
103|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|11
103|55550|KATIA REGINA JORGE|PSD|nominal|8
103|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|8
103|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|7
103|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
103|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|5
103|20123|DANIEL FRASSON|PODE|nominal|5
103|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|5
103|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|4
103|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|4
103|22123|MARCOS CESAR GOMES|PL|nominal|4
103|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|4
103|15456|JEAN CARLOS FERREIRA|MDB|nominal|4
103|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
103|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|3
103|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
103|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|3
103|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
103|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|3
103|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|3
103|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
103|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|2
103|13123|JOÃO BATISTA BARBOSA|PT|nominal|2
103|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
103|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|2
103|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|2
103|22022|SAMANTA FERNANDES|PL|nominal|2
103|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|2
103|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
103|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
103|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|2
103|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
103|15789|SILVIA HELENA PIRES|MDB|nominal|2
103|13160|ELIEDE APARECIDA FRAGA|PT|nominal|2
103|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
103|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
103|22|Partido Liberal|PL|legenda|1
103|55|Partido Social Democrático|PSD|legenda|1
103|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
103|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
103|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
103|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
103|11111|LEANDRO STEIN|PP|nominal|1
103|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
103|20024|MAURO SHIGEROBU|PODE|nominal|1
103|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
103|25250|EDUARDO DONIZETI KUHL PARRIAL|PRD|nominal|1
103|13|Partido dos Trabalhadores|PT|legenda|1
103|55000|ADÃO ESPERTI|PSD|nominal|1
103|25999|ADRIANA MATEUS|PRD|nominal|1
103|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
103|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
103|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
103|20|Podemos|PODE|legenda|1
103|25|Partido Renovação Democrática|PRD|legenda|1
103|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
103|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
103|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
103|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|1
103|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|1
107|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|21
107|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|21
107|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|16
107|55550|KATIA REGINA JORGE|PSD|nominal|14
107|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|14
107|20777|WILLIAM RICARDO MANTZ|PODE|nominal|13
107|96|VOTO NULO||nulo|12
107|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|12
107|55|Partido Social Democrático|PSD|legenda|11
107|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|10
107|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|9
107|20123|DANIEL FRASSON|PODE|nominal|9
107|15456|JEAN CARLOS FERREIRA|MDB|nominal|8
107|15123|JOÃO CLEBER DA SILVA|MDB|nominal|8
107|22123|MARCOS CESAR GOMES|PL|nominal|8
107|95|VOTO BRANCO||branco|7
107|25200|RUBENS FRANCISCO|PRD|nominal|6
107|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|6
107|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
107|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
107|11333|MILENA FRANCO MELLO|PP|nominal|6
107|22|Partido Liberal|PL|legenda|5
107|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|5
107|13123|JOÃO BATISTA BARBOSA|PT|nominal|5
107|25250|EDUARDO DONIZETI KUHL PARRIAL|PRD|nominal|4
107|22022|SAMANTA FERNANDES|PL|nominal|3
107|22222|VITOR MATHEUS MICHEL|PL|nominal|3
107|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|3
107|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|3
107|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|3
107|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|3
107|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|3
107|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
107|15555|LUIZ SALVINO DA SILVA|MDB|nominal|3
107|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|2
107|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|2
107|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|2
107|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
107|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
107|15622|JOSE ZANARDO|MDB|nominal|2
107|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
107|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
107|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|2
107|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
107|15789|SILVIA HELENA PIRES|MDB|nominal|2
107|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
107|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
107|25849|ELI FREITAS DE ARAUJO LIMA|PRD|nominal|1
107|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
107|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
107|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
107|55000|ADÃO ESPERTI|PSD|nominal|1
107|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
107|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
107|10|REPUBLICANOS|REPUBLICANOS|legenda|1
107|25|Partido Renovação Democrática|PRD|legenda|1
107|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
107|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
107|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
107|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|1
107|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
107|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
107|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|1
107|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
107|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
107|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
107|43|Partido Verde|PV|legenda|1
107|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|1
107|25999|ADRIANA MATEUS|PRD|nominal|1
107|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
108|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|20
108|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|15
108|20123|DANIEL FRASSON|PODE|nominal|13
108|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|11
108|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|9
108|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|9
108|22123|MARCOS CESAR GOMES|PL|nominal|8
108|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|7
108|95|VOTO BRANCO||branco|7
108|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|7
108|15123|JOÃO CLEBER DA SILVA|MDB|nominal|6
108|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
108|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|6
108|22|Partido Liberal|PL|legenda|6
108|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|5
108|20777|WILLIAM RICARDO MANTZ|PODE|nominal|5
108|15456|JEAN CARLOS FERREIRA|MDB|nominal|5
108|55|Partido Social Democrático|PSD|legenda|4
108|13123|JOÃO BATISTA BARBOSA|PT|nominal|4
108|15789|SILVIA HELENA PIRES|MDB|nominal|4
108|15622|JOSE ZANARDO|MDB|nominal|3
108|11333|MILENA FRANCO MELLO|PP|nominal|3
108|11100|IDENEZIO FREDERICO FERRO|PP|nominal|3
108|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
108|15555|LUIZ SALVINO DA SILVA|MDB|nominal|3
108|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
108|43333|LILIAN SANTOS OLIVEIRA|PV|nominal|3
108|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|3
108|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|3
108|96|VOTO NULO||nulo|3
108|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|3
108|22266|LILIAN AJEJE DA SILVA|PL|nominal|3
108|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
108|55550|KATIA REGINA JORGE|PSD|nominal|2
108|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
108|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
108|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
108|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
108|13000|LUCIANO CEREGATO|PT|nominal|2
108|22022|SAMANTA FERNANDES|PL|nominal|2
108|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
108|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|2
108|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|2
108|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
108|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
108|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|1
108|22222|VITOR MATHEUS MICHEL|PL|nominal|1
108|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
108|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
108|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
108|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|1
108|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|1
108|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
108|11111|LEANDRO STEIN|PP|nominal|1
108|43|Partido Verde|PV|legenda|1
108|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
108|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
108|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
108|44|União Brasil|UNIÃO|legenda|1
108|25999|ADRIANA MATEUS|PRD|nominal|1
108|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|1
108|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
108|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
108|10|REPUBLICANOS|REPUBLICANOS|legenda|1
108|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
109|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|18
109|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|16
109|22123|MARCOS CESAR GOMES|PL|nominal|14
109|95|VOTO BRANCO||branco|13
109|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|13
109|15123|JOÃO CLEBER DA SILVA|MDB|nominal|13
109|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|13
109|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|12
109|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|12
109|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|9
109|55550|KATIA REGINA JORGE|PSD|nominal|9
109|20777|WILLIAM RICARDO MANTZ|PODE|nominal|8
109|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|8
109|96|VOTO NULO||nulo|8
109|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|8
109|15456|JEAN CARLOS FERREIRA|MDB|nominal|8
109|11100|IDENEZIO FREDERICO FERRO|PP|nominal|6
109|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|6
109|15622|JOSE ZANARDO|MDB|nominal|5
109|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
109|11333|MILENA FRANCO MELLO|PP|nominal|4
109|22266|LILIAN AJEJE DA SILVA|PL|nominal|4
109|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|4
109|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|4
109|15789|SILVIA HELENA PIRES|MDB|nominal|4
109|22|Partido Liberal|PL|legenda|3
109|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|3
109|15555|LUIZ SALVINO DA SILVA|MDB|nominal|3
109|11000|ANDRE LUIZ MARTINATTI|PP|nominal|3
109|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|3
109|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
109|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|2
109|22222|VITOR MATHEUS MICHEL|PL|nominal|2
109|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|2
109|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
109|11118|ADRIANA KARINA DO AMARAL|PP|nominal|2
109|22022|SAMANTA FERNANDES|PL|nominal|2
109|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|2
109|13160|ELIEDE APARECIDA FRAGA|PT|nominal|2
109|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|2
109|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|2
109|55|Partido Social Democrático|PSD|legenda|2
109|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|2
109|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
109|11111|LEANDRO STEIN|PP|nominal|2
109|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
109|20024|MAURO SHIGEROBU|PODE|nominal|2
109|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|2
109|20123|DANIEL FRASSON|PODE|nominal|2
109|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|2
109|20|Podemos|PODE|legenda|1
109|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
109|25999|ADRIANA MATEUS|PRD|nominal|1
109|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|1
109|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
109|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
109|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
109|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
109|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|1
109|25200|RUBENS FRANCISCO|PRD|nominal|1
109|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
109|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
109|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
109|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
109|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|1
109|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|1
109|55000|ADÃO ESPERTI|PSD|nominal|1
109|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|1
164|95|VOTO BRANCO||branco|15
164|15456|JEAN CARLOS FERREIRA|MDB|nominal|12
164|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|12
164|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|11
164|15123|JOÃO CLEBER DA SILVA|MDB|nominal|10
164|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|9
164|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|7
164|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|7
164|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|7
164|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
164|55550|KATIA REGINA JORGE|PSD|nominal|7
164|20123|DANIEL FRASSON|PODE|nominal|6
164|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|6
164|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
164|15789|SILVIA HELENA PIRES|MDB|nominal|6
164|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|5
164|96|VOTO NULO||nulo|5
164|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|5
164|13123|JOÃO BATISTA BARBOSA|PT|nominal|5
164|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|4
164|11122|CLECIMO APARECIDO LOPES|PP|nominal|4
164|15622|JOSE ZANARDO|MDB|nominal|4
164|22123|MARCOS CESAR GOMES|PL|nominal|3
164|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|3
164|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
164|25200|RUBENS FRANCISCO|PRD|nominal|2
164|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|2
164|13000|LUCIANO CEREGATO|PT|nominal|2
164|11111|LEANDRO STEIN|PP|nominal|2
164|11333|MILENA FRANCO MELLO|PP|nominal|2
164|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|2
164|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
164|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
164|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
164|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
164|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
164|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
164|44|União Brasil|UNIÃO|legenda|1
164|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
164|22222|VITOR MATHEUS MICHEL|PL|nominal|1
164|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
164|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
164|25|Partido Renovação Democrática|PRD|legenda|1
164|55|Partido Social Democrático|PSD|legenda|1
164|22|Partido Liberal|PL|legenda|1
164|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
164|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|1
164|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
164|15|Movimento Democrático Brasileiro|MDB|legenda|1
164|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
164|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
164|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
164|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
164|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
164|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
164|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
164|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
164|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
164|22022|SAMANTA FERNANDES|PL|nominal|1
164|11|PROGRESSISTAS|PP|legenda|1
164|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
165|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|16
165|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|15
165|15456|JEAN CARLOS FERREIRA|MDB|nominal|12
165|20777|WILLIAM RICARDO MANTZ|PODE|nominal|8
165|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
165|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|6
165|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|5
165|22022|SAMANTA FERNANDES|PL|nominal|5
165|96|VOTO NULO||nulo|5
165|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
165|11100|IDENEZIO FREDERICO FERRO|PP|nominal|5
165|95|VOTO BRANCO||branco|5
165|15123|JOÃO CLEBER DA SILVA|MDB|nominal|5
165|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|5
165|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|4
165|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|4
165|22266|LILIAN AJEJE DA SILVA|PL|nominal|4
165|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|4
165|13123|JOÃO BATISTA BARBOSA|PT|nominal|3
165|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|3
165|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
165|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
165|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|3
165|11111|LEANDRO STEIN|PP|nominal|3
165|55550|KATIA REGINA JORGE|PSD|nominal|3
165|25200|RUBENS FRANCISCO|PRD|nominal|2
165|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|2
165|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|2
165|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|2
165|15789|SILVIA HELENA PIRES|MDB|nominal|2
165|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|2
165|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
165|13000|LUCIANO CEREGATO|PT|nominal|2
165|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|2
165|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
165|44007|IAISA APARECIDA DA SILVA SANTOS GILLES|UNIÃO|nominal|1
165|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
165|20123|DANIEL FRASSON|PODE|nominal|1
165|11333|MILENA FRANCO MELLO|PP|nominal|1
165|44139|DIRCE REIS BUENO DE MORAES|UNIÃO|nominal|1
165|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
165|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
165|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|1
165|22222|VITOR MATHEUS MICHEL|PL|nominal|1
165|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
165|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
165|13|Partido dos Trabalhadores|PT|legenda|1
165|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|1
165|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
165|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|1
165|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
165|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
165|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
165|20033|ROSA MARIA PENTEADO|PODE|nominal|1
165|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
165|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
167|15123|JOÃO CLEBER DA SILVA|MDB|nominal|14
167|15456|JEAN CARLOS FERREIRA|MDB|nominal|13
167|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|11
167|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|11
167|96|VOTO NULO||nulo|11
167|95|VOTO BRANCO||branco|10
167|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
167|22123|MARCOS CESAR GOMES|PL|nominal|9
167|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|9
167|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|7
167|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|7
167|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|7
167|11122|CLECIMO APARECIDO LOPES|PP|nominal|7
167|55550|KATIA REGINA JORGE|PSD|nominal|6
167|15789|SILVIA HELENA PIRES|MDB|nominal|6
167|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
167|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
167|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|6
167|22222|VITOR MATHEUS MICHEL|PL|nominal|5
167|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|5
167|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|4
167|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|4
167|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|4
167|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|4
167|22|Partido Liberal|PL|legenda|4
167|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|4
167|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|3
167|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
167|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|3
167|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|3
167|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
167|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|3
167|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
167|15622|JOSE ZANARDO|MDB|nominal|2
167|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
167|11333|MILENA FRANCO MELLO|PP|nominal|2
167|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|2
167|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|2
167|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|1
167|13333|FRANCIELI CRISTINA ROMUALDO GUARTIERI|PT|nominal|1
167|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|1
167|11111|LEANDRO STEIN|PP|nominal|1
167|55|Partido Social Democrático|PSD|legenda|1
167|25999|ADRIANA MATEUS|PRD|nominal|1
167|13000|LUCIANO CEREGATO|PT|nominal|1
167|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
167|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
167|44100|MARLUCE DA SILVA BARRETO DE SOUZA|UNIÃO|nominal|1
167|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
167|15|Movimento Democrático Brasileiro|MDB|legenda|1
167|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
167|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
167|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
167|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|1
167|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|1
167|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
167|55000|ADÃO ESPERTI|PSD|nominal|1
167|20123|DANIEL FRASSON|PODE|nominal|1
167|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
167|20|Podemos|PODE|legenda|1
167|13|Partido dos Trabalhadores|PT|legenda|1
167|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
167|20024|MAURO SHIGEROBU|PODE|nominal|1
167|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
172|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|15
172|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
172|20123|DANIEL FRASSON|PODE|nominal|9
172|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|8
172|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|8
172|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|8
172|15123|JOÃO CLEBER DA SILVA|MDB|nominal|7
172|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|7
172|95|VOTO BRANCO||branco|7
172|15456|JEAN CARLOS FERREIRA|MDB|nominal|7
172|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|7
172|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|6
172|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
172|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|6
172|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|6
172|13000|LUCIANO CEREGATO|PT|nominal|6
172|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
172|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|5
172|22123|MARCOS CESAR GOMES|PL|nominal|5
172|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|5
172|11000|ANDRE LUIZ MARTINATTI|PP|nominal|4
172|15622|JOSE ZANARDO|MDB|nominal|4
172|20777|WILLIAM RICARDO MANTZ|PODE|nominal|4
172|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|4
172|55550|KATIA REGINA JORGE|PSD|nominal|3
172|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
172|13123|JOÃO BATISTA BARBOSA|PT|nominal|3
172|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|3
172|22266|LILIAN AJEJE DA SILVA|PL|nominal|3
172|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|3
172|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
172|96|VOTO NULO||nulo|3
172|25200|RUBENS FRANCISCO|PRD|nominal|2
172|22222|VITOR MATHEUS MICHEL|PL|nominal|2
172|43333|LILIAN SANTOS OLIVEIRA|PV|nominal|2
172|15789|SILVIA HELENA PIRES|MDB|nominal|2
172|55|Partido Social Democrático|PSD|legenda|2
172|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|2
172|22022|SAMANTA FERNANDES|PL|nominal|2
172|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|2
172|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|2
172|11333|MILENA FRANCO MELLO|PP|nominal|1
172|25250|EDUARDO DONIZETI KUHL PARRIAL|PRD|nominal|1
172|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
172|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
172|20033|ROSA MARIA PENTEADO|PODE|nominal|1
172|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|1
172|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|1
172|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
172|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
172|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
172|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
172|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
172|20024|MAURO SHIGEROBU|PODE|nominal|1
172|55300|ROBSON LUCIO DOS SANTOS|PSD|nominal|1
172|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
172|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
172|20|Podemos|PODE|legenda|1
172|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
172|10691|ELIANE ALVES DE OLIVEIRA FEDATO|REPUBLICANOS|nominal|1
172|55000|ADÃO ESPERTI|PSD|nominal|1
172|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
172|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
172|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|1
172|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
173|96|VOTO NULO||nulo|25
173|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|23
173|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|20
173|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|13
173|15123|JOÃO CLEBER DA SILVA|MDB|nominal|12
173|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|12
173|15456|JEAN CARLOS FERREIRA|MDB|nominal|12
173|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|12
173|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|11
173|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|10
173|95|VOTO BRANCO||branco|9
173|22123|MARCOS CESAR GOMES|PL|nominal|9
173|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|8
173|20777|WILLIAM RICARDO MANTZ|PODE|nominal|7
173|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|6
173|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|5
173|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|5
173|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|5
173|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|4
173|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|3
173|55550|KATIA REGINA JORGE|PSD|nominal|3
173|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
173|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|3
173|11111|LEANDRO STEIN|PP|nominal|3
173|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|2
173|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|2
173|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
173|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|2
173|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|2
173|22|Partido Liberal|PL|legenda|2
173|43043|LUIZ GUSTAVO DA SILVA|PV|nominal|2
173|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
173|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
173|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|2
173|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
173|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
173|25777|ANA BEATRIZ TOSIN|PRD|nominal|1
173|22222|VITOR MATHEUS MICHEL|PL|nominal|1
173|55|Partido Social Democrático|PSD|legenda|1
173|11122|CLECIMO APARECIDO LOPES|PP|nominal|1
173|44777|MARCIA REGINA DE TOLEDO BLUMER|UNIÃO|nominal|1
173|44001|ARI APARECIDO FERREIRA|UNIÃO|nominal|1
173|10777|MARLUCIA MARIA ALVES DE OLIVEIRA|REPUBLICANOS|nominal|1
173|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
173|55999|PATRÍCIA VIVIANE MACEDO DINIZ|PSD|nominal|1
173|22022|SAMANTA FERNANDES|PL|nominal|1
173|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
173|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
173|11000|ANDRE LUIZ MARTINATTI|PP|nominal|1
173|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
173|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
173|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
173|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
173|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
173|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
173|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
173|20024|MAURO SHIGEROBU|PODE|nominal|1
173|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
173|20|Podemos|PODE|legenda|1
173|55300|ROBSON LUCIO DOS SANTOS|PSD|nominal|1
179|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|14
179|20777|WILLIAM RICARDO MANTZ|PODE|nominal|11
179|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|10
179|15456|JEAN CARLOS FERREIRA|MDB|nominal|9
179|95|VOTO BRANCO||branco|9
179|20123|DANIEL FRASSON|PODE|nominal|7
179|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|6
179|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
179|15123|JOÃO CLEBER DA SILVA|MDB|nominal|6
179|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|6
179|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|6
179|22123|MARCOS CESAR GOMES|PL|nominal|5
179|96|VOTO NULO||nulo|5
179|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|5
179|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|4
179|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|4
179|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|4
179|22|Partido Liberal|PL|legenda|4
179|55550|KATIA REGINA JORGE|PSD|nominal|4
179|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|3
179|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|3
179|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
179|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|3
179|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|2
179|13000|LUCIANO CEREGATO|PT|nominal|2
179|22222|VITOR MATHEUS MICHEL|PL|nominal|2
179|55000|ADÃO ESPERTI|PSD|nominal|2
179|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
179|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
179|44|União Brasil|UNIÃO|legenda|2
179|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|2
179|15789|SILVIA HELENA PIRES|MDB|nominal|2
179|15622|JOSE ZANARDO|MDB|nominal|2
179|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|2
179|22022|SAMANTA FERNANDES|PL|nominal|2
179|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
179|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|1
179|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|1
179|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
179|10111|CLAUDINEI ROCHA AMORIM|REPUBLICANOS|nominal|1
179|11111|LEANDRO STEIN|PP|nominal|1
179|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
179|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
179|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
179|10551|ANDRE LUIZ BERTANHA|REPUBLICANOS|nominal|1
181|15123|JOÃO CLEBER DA SILVA|MDB|nominal|14
181|15456|JEAN CARLOS FERREIRA|MDB|nominal|13
181|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|12
181|96|VOTO NULO||nulo|12
181|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|10
181|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|8
181|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|8
181|95|VOTO BRANCO||branco|8
181|11100|IDENEZIO FREDERICO FERRO|PP|nominal|8
181|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|7
181|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|6
181|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|6
181|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|6
181|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|6
181|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
181|22123|MARCOS CESAR GOMES|PL|nominal|6
181|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|4
181|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|4
181|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|4
181|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|4
181|11122|CLECIMO APARECIDO LOPES|PP|nominal|3
181|20123|DANIEL FRASSON|PODE|nominal|3
181|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|3
181|55122|NATHALIA DE MELLO COLOMBO|PSD|nominal|3
181|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
181|22|Partido Liberal|PL|legenda|2
181|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|2
181|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
181|22022|SAMANTA FERNANDES|PL|nominal|2
181|11000|ANDRE LUIZ MARTINATTI|PP|nominal|2
181|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|2
181|13000|LUCIANO CEREGATO|PT|nominal|2
181|11333|MILENA FRANCO MELLO|PP|nominal|2
181|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|2
181|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
181|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
181|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|2
181|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|2
181|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|2
181|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
181|20024|MAURO SHIGEROBU|PODE|nominal|1
181|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
181|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|1
181|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|1
181|15622|JOSE ZANARDO|MDB|nominal|1
181|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
181|13123|JOÃO BATISTA BARBOSA|PT|nominal|1
181|20033|ROSA MARIA PENTEADO|PODE|nominal|1
181|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
181|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|1
181|11|PROGRESSISTAS|PP|legenda|1
181|25200|RUBENS FRANCISCO|PRD|nominal|1
181|55123|MARCELO ROBERTO DE MENEZES|PSD|nominal|1
181|55550|KATIA REGINA JORGE|PSD|nominal|1
181|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
181|10223|SILVIA CRISTINA DE CAMPOS|REPUBLICANOS|nominal|1
181|20555|FRANCISCA APARECIDA BORGES|PODE|nominal|1
181|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|1
181|15789|SILVIA HELENA PIRES|MDB|nominal|1
181|15555|LUIZ SALVINO DA SILVA|MDB|nominal|1
181|10|REPUBLICANOS|REPUBLICANOS|legenda|1
181|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
181|55000|ADÃO ESPERTI|PSD|nominal|1
181|55|Partido Social Democrático|PSD|legenda|1
182|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|22
182|95|VOTO BRANCO||branco|20
182|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|18
182|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|13
182|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|12
182|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|10
182|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|9
182|15456|JEAN CARLOS FERREIRA|MDB|nominal|8
182|15123|JOÃO CLEBER DA SILVA|MDB|nominal|8
182|22123|MARCOS CESAR GOMES|PL|nominal|7
182|96|VOTO NULO||nulo|7
182|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
182|22010|RAIMUNDA LEDIMA SILVA SOUZA|PL|nominal|6
182|55550|KATIA REGINA JORGE|PSD|nominal|6
182|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|6
182|20123|DANIEL FRASSON|PODE|nominal|5
182|22|Partido Liberal|PL|legenda|5
182|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|5
182|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|4
182|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|4
182|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|3
182|55700|VINICIUS GONÇALVES NOLASCO|PSD|nominal|3
182|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|3
182|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|3
182|22266|LILIAN AJEJE DA SILVA|PL|nominal|2
182|22456|CRISTIAN GABRIEL DELARIVA|PL|nominal|2
182|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
182|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|2
182|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
182|44999|RODRIGO DOS SANTOS MIRANDA|UNIÃO|nominal|2
182|11100|IDENEZIO FREDERICO FERRO|PP|nominal|2
182|13007|PAULO SILVA DE OLIVEIRA|PT|nominal|2
182|25678|MARIA REGINA GERMANO GRILLO|PRD|nominal|2
182|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|2
182|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|2
182|20022|FERNANDO APARECIDO BARBOSA DA SILVA|PODE|nominal|2
182|13000|LUCIANO CEREGATO|PT|nominal|2
182|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|1
182|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
182|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
182|15622|JOSE ZANARDO|MDB|nominal|1
182|15115|VALTER NEI DE OLIVEIRA|MDB|nominal|1
182|55111|ROSANA APARECIDA XAVIER|PSD|nominal|1
182|44000|SILVIA HELENA CAMARGO|UNIÃO|nominal|1
182|11222|WILLIANS JOAQUIM DENADAI|PP|nominal|1
182|22022|SAMANTA FERNANDES|PL|nominal|1
182|44500|VIRGILIO NATANAEL DA SILVA|UNIÃO|nominal|1
182|22222|VITOR MATHEUS MICHEL|PL|nominal|1
182|11118|ADRIANA KARINA DO AMARAL|PP|nominal|1
182|43333|LILIAN SANTOS OLIVEIRA|PV|nominal|1
182|10007|LUIS APARECIDO MARRAFON FILHO|REPUBLICANOS|nominal|1
182|11333|MILENA FRANCO MELLO|PP|nominal|1
182|11111|LEANDRO STEIN|PP|nominal|1
182|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
182|15789|SILVIA HELENA PIRES|MDB|nominal|1
182|55100|JOSÉ CARLOS BARBOSA|PSD|nominal|1
182|44433|ALBERTO APARECIDO DE CASTRO|UNIÃO|nominal|1
182|15015|CIRLEI DE JESUS BUZETTI|MDB|nominal|1
182|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|1
185|20000|ELAINE APARECIDA DE OLIVEIRA ALVES|PODE|nominal|16
185|15123|JOÃO CLEBER DA SILVA|MDB|nominal|13
185|11124|ALDACIR ROBERTO CASEMIRO|PP|nominal|12
185|55555|ALAILSON GONÇALVES RIOS|PSD|nominal|12
185|55333|VALDENITO GONÇALVES DE ALMEIDA|PSD|nominal|9
185|43000|CARLOS EDUARDO DE SOUZA SILVA|PV|nominal|8
185|96|VOTO NULO||nulo|7
185|95|VOTO BRANCO||branco|7
185|15456|JEAN CARLOS FERREIRA|MDB|nominal|7
185|11122|CLECIMO APARECIDO LOPES|PP|nominal|6
185|11333|MILENA FRANCO MELLO|PP|nominal|6
185|20777|WILLIAM RICARDO MANTZ|PODE|nominal|6
185|22122|DANIEL GIOVANNI DA SILVA|PL|nominal|5
185|22123|MARCOS CESAR GOMES|PL|nominal|5
185|13000|LUCIANO CEREGATO|PT|nominal|4
185|22777|BRÁULIO ROSSETTI JUNIOR|PL|nominal|3
185|11600|LUCIENE BLUMER BOSCHIERO|PP|nominal|3
185|11500|VERANILSE MARIA DE MEDEIROS|PP|nominal|3
185|55378|ALCIMAR CELESTINO DO NASCIMENTO|PSD|nominal|3
185|10500|JOSÉ CARLOS ALMEIDA SANTOS|REPUBLICANOS|nominal|3
185|10123|JULIANA ROCHA PIRES|REPUBLICANOS|nominal|2
185|11123|ELAINE FABIANA CAPOBIANCO CASTELLARI|PP|nominal|2
185|22322|TIAGO RAFAEL RUIZ MORALES|PL|nominal|2
185|10555|JOSÉ ROBERTO MODENESI|REPUBLICANOS|nominal|2
185|43123|ADAILSON DIAS DOS SANTOS|PV|nominal|2
185|44123|PEDRO MARCELO FRANCO DE CAMPOS|UNIÃO|nominal|2
185|15789|SILVIA HELENA PIRES|MDB|nominal|2
185|20123|DANIEL FRASSON|PODE|nominal|2
185|22000|JOSIANE APARECIDA NOLASCO|PL|nominal|2
185|10222|EMERSON ROGERIO FEDATO|REPUBLICANOS|nominal|2
185|10000|FABIO DA CRUZ MARINHO|REPUBLICANOS|nominal|2
185|10121|SAMUEL PIRES DE MORAES|REPUBLICANOS|nominal|2
185|44444|ROBERTO WAGNER ZUZA|UNIÃO|nominal|2
185|20333|GERALDO PEREIRA MONTEIRO|PODE|nominal|1
185|22266|LILIAN AJEJE DA SILVA|PL|nominal|1
185|15622|JOSE ZANARDO|MDB|nominal|1
185|15000|SILMARA APARECIDA FRASNELLI SIQUEIRA|MDB|nominal|1
185|25222|IDELVANY CONCEIÇÃO SILVA|PRD|nominal|1
185|22225|ROQUELINO SOUZA NASCIMENTO|PL|nominal|1
185|11100|IDENEZIO FREDERICO FERRO|PP|nominal|1
185|55550|KATIA REGINA JORGE|PSD|nominal|1
185|25200|RUBENS FRANCISCO|PRD|nominal|1
185|13160|ELIEDE APARECIDA FRAGA|PT|nominal|1
185|25000|ADEALIS FELIPE DE ALMEIDA|PRD|nominal|1
185|20999|JOSE DE SOUZA SILVA NETO|PODE|nominal|1
185|11011|MARCIO APARECIDO TEIXEIRA|PP|nominal|1
185|20024|MAURO SHIGEROBU|PODE|nominal|1
185|22403|ALEXANDRE ANTONIO HARTUNG JUNIOR|PL|nominal|1
185|55|Partido Social Democrático|PSD|legenda|1
185|20222|RAIMUNDO FREITAS DOS SANTOS|PODE|nominal|1
185|25123|VANESSA DE OLIVEIRA METELMANN SOARES|PRD|nominal|1
```
