#!/usr/bin/env bash
# Cria (ou recria, com --zerar) um banco local que imita o Supabase e aplica as migrações.
# Requer Postgres 16 instalado e rodando. Uso: bash scripts/db_local.sh [nome_do_banco] [--zerar]
set -euo pipefail
BANCO="${1:-mapa_da_chapa}"
BASE="${PG_BASE_URL:-postgres://postgres:postgres@localhost:5432}"
if [[ " $* " == *" --zerar "* ]]; then
  psql "$BASE/postgres" -qc "drop database if exists $BANCO with (force)"
fi
psql "$BASE/postgres" -tAc "select 1 from pg_database where datname='$BANCO'" | grep -q 1 \
  || psql "$BASE/postgres" -qc "create database $BANCO"
DATABASE_URL="$BASE/$BANCO" node "$(dirname "$0")/migrar.mjs" --simular-supabase
