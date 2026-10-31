import { execSync } from 'node:child_process';

// Recria um banco só para os testes e carrega Iracemápolis pela esteira.
export default function () {
  const base = process.env.PG_BASE_URL ?? 'postgres://postgres:postgres@localhost:5432';
  const url = `${base}/mapa_da_chapa_teste`;
  execSync('bash scripts/db_local.sh mapa_da_chapa_teste --zerar', { stdio: 'pipe' });
  execSync('python3 -m esteira.ativar --municipio 65293 --fonte seed --pasta seed/iracemapolis --simulacoes 300', {
    stdio: 'pipe',
    env: { ...process.env, DATABASE_URL: url },
  });
  process.env.DATABASE_URL = url;
}
