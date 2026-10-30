import { describe, expect, it } from 'vitest';
import { configConexao } from '@/lib/db';

describe('configuração da conexão', () => {
  it('sem certificado, usa a URL como veio', () => {
    expect(configConexao('postgres://u:s@localhost:5432/db', undefined)).toEqual({ connectionString: 'postgres://u:s@localhost:5432/db' });
  });
  it('com o certificado do Supabase, verifica o servidor e tira os parâmetros que o pg trataria de outro jeito', () => {
    const c = configConexao('postgres://u:s@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?sslmode=require&supa=base-pooler.x', 'LINHA1\\nLINHA2');
    expect(c.connectionString).toBe('postgres://u:s@aws-0-sa-east-1.pooler.supabase.com:6543/postgres');
    expect(c.ssl).toEqual({ ca: 'LINHA1\nLINHA2', rejectUnauthorized: true });
  });
  it('exige a URL', () => {
    expect(() => configConexao(undefined, undefined)).toThrow(/DATABASE_URL/);
  });
});
