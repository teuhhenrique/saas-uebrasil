import { execSync } from 'node:child_process';

// Banco limpo para os testes de ponta a ponta, com a cidade piloto carregada.
export default function () {
  const base = process.env.PG_BASE_URL ?? 'postgres://postgres:postgres@localhost:5432';
  execSync('bash scripts/db_local.sh mapa_da_chapa_e2e --zerar', { stdio: 'pipe' });
  execSync(`psql ${base}/mapa_da_chapa_e2e -qc "insert into municipios values (65293,'Iracemápolis','SP',11) on conflict do nothing"`);
}
