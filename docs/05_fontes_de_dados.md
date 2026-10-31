# Fontes de dados

## Já disponível no repositório
| Arquivo | Conteúdo | Linhas |
|---|---|---|
| `docs/dados/iracemapolis_consolidado.md` | Documento completo da análise (2024 e 2026), com tabelas e apêndices | — |
| `seed/iracemapolis/locais_votacao.csv` | 8 locais, aptos, comparecimento e abstenção 2024/2026 | 8 |
| `seed/iracemapolis/secoes_comparecimento.csv` | Aptos, comparecimento, abstenção e biometria por seção, 2024 e 2026 | 60 |
| `seed/iracemapolis/perfil_por_secao.csv` | Idade média, % feminino, % até 29, % 60+, escolaridade | 60 |
| `seed/iracemapolis/vereador_2024_secao.csv` | Votos de cada candidato a vereador (e legenda, branco, nulo) em cada seção | 3.768 |
| `seed/iracemapolis/vereador_2024_partido_secao.csv` | Votos por partido em cada seção | 60 |
| `seed/iracemapolis/prefeito_2024_secao.csv` | Prefeito por seção | 60 |
| `seed/iracemapolis/deputados_2026_secao.csv` | Votos de deputado federal e estadual por seção | 7.756 |
| `seed/iracemapolis/concentracao_*.csv` | Escore z e seções efetivas (vereadores 2024, deputados 2026) | 50 / 43 |
| `seed/iracemapolis/secoes_2026_urna.csv` e `secoes_2026_operacao.csv` | Urna, carga e operação (logs) por seção | 60 |
| `seed/iracemapolis/cadeiras_2024_oficial.csv` | Resultado oficial das 11 cadeiras | 9 |
| `seed/referencia/federacoes.csv` | Federações partidárias (a confirmar no TSE) | — |
| `seed/iracemapolis/abrangencia_ruas.json` | Mapa de abrangência: 4.936 trechos de rua do OpenStreetMap (baixados em 31/10/2026) com a escola provável de cada um em dois modelos (só proximidade e ajustado ao eleitorado), 266 ruas com nome, as 8 escolas com coordenadas e o contorno do município. Gerado pelo Matheus no projeto "Análise de UE"; ruas © colaboradores do OpenStreetMap (licença ODbL, exige atribuição). | 4.936 |

Os CSVs foram gerados por `scripts/extrair_seed_do_consolidado.py` e conferidos contra os totais de controle (`docs/04_base_de_conhecimento.md`, seção 9).

## Para baixar (Portal de Dados Abertos do TSE)
O ambiente de trabalho do agente pode não ter acesso ao site do TSE; nesse caso o Matheus baixa e coloca em `dados_tse/` (fora do git).

| Conjunto | Endereço | Uso |
|---|---|---|
| Candidatos 2026 | https://cdn.tse.jus.br/estatistica/sead/odsele/consulta_cand/consulta_cand_2026.zip | Nomes e situação de 2026 |
| Perfil do eleitorado por seção, SP | https://cdn.tse.jus.br/estatistica/sead/odsele/perfil_eleitor_secao/perfil_eleitor_secao_2026_SP.zip | Perfil e aptos por seção |
| Eleitorado por local de votação | https://cdn.tse.jus.br/estatistica/sead/odsele/eleitorado_locais_votacao/eleitorado_local_votacao_2026.zip | Nome e endereço dos locais (verificar coordenadas) |
| Votação por seção (municipal 2024 e geral 2026) | Portal de Dados Abertos do TSE, "Resultados" → votação por seção, por UF | Base do mapa para qualquer cidade |

Formato comum: CSV com `;`, codificação latin-1, campos entre aspas; `#NULO`/`-1` = em branco, `#NE`/`-3` = não registrado.

## Ainda falta
- Tabela de **número de cadeiras por município** (Lei Orgânica de cada Câmara).
- Lista oficial de **federações** vigentes para 2028.
- **Coordenadas** dos locais de votação, se o arquivo do TSE não trouxer.
- **Ata da apuração** de Iracemápolis 2024 para resolver a divergência da UNIÃO.
