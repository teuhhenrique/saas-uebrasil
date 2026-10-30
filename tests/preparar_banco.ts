import { execSync } from 'node:child_process';

// Recria um banco só para os testes antes de cada rodada.
export default function () {
  const base = process.env.PG_BASE_URL ?? 'postgres://postgres:postgres@localhost:5432';
  execSync('bash scripts/db_local.sh mapa_da_chapa_teste --zerar', { stdio: 'pipe' });
  process.env.DATABASE_URL = `${base}/mapa_da_chapa_teste`;
}
