import { Pool, types, type PoolClient } from 'pg';

// Colunas `date` chegam como texto 'AAAA-MM-DD' (sem fuso), para não mudar de dia.
types.setTypeParser(1082, (v) => v);
// Contagens e somas grandes (bigint/numeric) viram number: aqui nunca passam de milhões.
types.setTypeParser(20, (v) => Number(v));
types.setTypeParser(1700, (v) => Number(v));

// Uma conexão compartilhada por processo (no Supabase, use a URL do pooler).
const global_ = globalThis as unknown as { __mcPool?: Pool };

/**
 * Lê a conexão de DATABASE_URL (ou POSTGRES_URL, nome usado pela integração Supabase ↔ Vercel).
 * O pooler do Supabase usa certificado emitido pela autoridade do próprio Supabase, que o Node não
 * conhece. Com DATABASE_CA_CERT (o certificado raiz baixado no painel do Supabase, em formato PEM),
 * a conexão é criptografada e o certificado do servidor é verificado.
 */
export function configConexao(bruta = process.env.DATABASE_URL ?? process.env.POSTGRES_URL, ca = process.env.DATABASE_CA_CERT) {
  if (!bruta) throw new Error('DATABASE_URL não configurada. Veja .env.example.');
  if (!ca) return { connectionString: bruta };
  const url = new URL(bruta);
  for (const k of ['sslmode', 'sslrootcert', 'supa', 'pgbouncer']) url.searchParams.delete(k);
  return { connectionString: url.toString(), ssl: { ca: ca.replace(/\\n/g, '\n'), rejectUnauthorized: true } };
}

export function pool(): Pool {
  if (!global_.__mcPool) {
    // Conexões ficam abertas entre requisições da mesma função (abrir uma com TLS custa ~4 viagens ao banco).
    global_.__mcPool = new Pool({
      ...configConexao(),
      max: Number(process.env.DB_POOL_MAX ?? 10),
      idleTimeoutMillis: 60_000,
      keepAlive: true,
    });
  }
  return global_.__mcPool;
}

export type Db = PoolClient;

/**
 * Executa `fn` numa transação com o papel `authenticated` e o id do usuário no JWT,
 * exatamente como o Supabase faz. Assim as políticas de RLS valem para todo o app.
 */
export async function comoUsuario<T>(userId: string, fn: (db: Db) => Promise<T>): Promise<T> {
  if (!UUID.test(userId)) throw new Error('Usuário inválido.');
  const db = await pool().connect();
  try {
    // Abertura, papel e identidade numa viagem só ao banco (antes eram três).
    await db.query(inicioTransacao(userId));
    const resultado = await fn(db);
    await db.query('commit');
    return resultado;
  } catch (e) {
    await db.query('rollback').catch(() => {});
    throw e;
  } finally {
    db.release();
  }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Comandos que abrem a transação como o usuário. O id já foi validado como UUID, então não há o que escapar. */
export function inicioTransacao(userId: string) {
  if (!UUID.test(userId)) throw new Error('Usuário inválido.');
  const claims = JSON.stringify({ sub: userId.toLowerCase(), role: 'authenticated' });
  return `begin; set local role authenticated; select set_config('request.jwt.claims', '${claims}', true);`;
}

/**
 * Acesso sem RLS. Só para o login local (tabela auth.users) e tarefas de sistema.
 * Nunca use para ler ou gravar dado de organização.
 */
export async function comoSistema<T>(fn: (db: Db) => Promise<T>): Promise<T> {
  const db = await pool().connect();
  try {
    return await fn(db);
  } finally {
    db.release();
  }
}
