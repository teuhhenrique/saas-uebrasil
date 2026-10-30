// Aplica as migrações de supabase/migrations em ordem, registrando o que já rodou.
// Uso: DATABASE_URL=... node scripts/migrar.mjs [--simular-supabase]
// --simular-supabase aplica antes db/local/00_simula_supabase.sql (só em Postgres local).
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) {
  console.error('Defina DATABASE_URL (veja .env.example).');
  process.exit(1);
}
const simular = process.argv.includes('--simular-supabase');
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const cliente = new pg.Client({ connectionString: url });
await cliente.connect();

try {
  if (simular) {
    await cliente.query(fs.readFileSync(path.join(raiz, 'db/local/00_simula_supabase.sql'), 'utf8'));
  }
  await cliente.query(`create table if not exists public._migracoes (nome text primary key, em timestamptz not null default now())`);
  await cliente.query(`alter table public._migracoes enable row level security`);
  const feitas = new Set((await cliente.query('select nome from public._migracoes')).rows.map((r) => r.nome));
  const pasta = path.join(raiz, 'supabase/migrations');
  const arquivos = fs.readdirSync(pasta).filter((f) => f.endsWith('.sql')).sort();
  for (const arquivo of arquivos) {
    if (feitas.has(arquivo)) continue;
    process.stdout.write(`aplicando ${arquivo} ... `);
    await cliente.query('begin');
    try {
      await cliente.query(fs.readFileSync(path.join(pasta, arquivo), 'utf8'));
      await cliente.query('insert into public._migracoes (nome) values ($1)', [arquivo]);
      await cliente.query('commit');
      console.log('ok');
    } catch (e) {
      await cliente.query('rollback');
      console.log('ERRO');
      throw e;
    }
  }
  console.log('banco em dia');
} finally {
  await cliente.end();
}
