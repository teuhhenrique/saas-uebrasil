import { execSync } from 'node:child_process';

// Banco limpo para os testes de ponta a ponta, com a cidade piloto carregada pela esteira.
export default function () {
  const base = process.env.PG_BASE_URL ?? 'postgres://postgres:postgres@localhost:5432';
  execSync('bash scripts/db_local.sh mapa_da_chapa_e2e --zerar', { stdio: 'pipe' });
  execSync('python3 -m esteira.ativar --municipio 65293 --fonte seed --pasta seed/iracemapolis --simulacoes 300', {
    stdio: 'pipe',
    env: { ...process.env, DATABASE_URL: `${base}/mapa_da_chapa_e2e` },
  });
}
