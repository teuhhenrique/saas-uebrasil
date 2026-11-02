import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { comoSistema, inicioTransacao } from '@/lib/db';

// Diagnóstico de velocidade: onde a função roda, em que região está o banco e quanto demora uma ida e volta.
// Em produção só responde com o segredo CARGA_TOKEN; na prévia, a Vercel já exige login da equipe. Não devolve a URL nem a senha do banco, só o nome da região.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function confere(recebido: string, esperado: string) {
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: NextRequest) {
  const esperado = process.env.CARGA_TOKEN ?? '';
  const previa = process.env.VERCEL_ENV === 'preview';
  if (!previa && (esperado.length < 32 || !confere(request.nextUrl.searchParams.get('token') ?? '', esperado))) {
    return NextResponse.json({ erro: 'não encontrado' }, { status: 404 });
  }
  let regiaoBanco = 'desconhecida';
  try {
    const host = new URL(process.env.DATABASE_URL ?? process.env.POSTGRES_URL ?? '').hostname;
    regiaoBanco = /aws-\d+-([a-z]+-[a-z]+-\d+)/.exec(host)?.[1] ?? (host.endsWith('supabase.co') ? 'conexão direta (sem região no nome)' : 'outra');
  } catch {}
  const t0 = performance.now();
  const viagens = await comoSistema(async (db) => {
    const conectou = performance.now() - t0;
    const tempos: number[] = [];
    for (let i = 0; i < 5; i++) {
      const t = performance.now();
      await db.query('select 1');
      tempos.push(Math.round(performance.now() - t));
    }
    // Uma transação típica de tela (3 consultas): do jeito antigo (begin, papel e identidade em comandos
    // separados) e do jeito novo (tudo num comando só). Usuário fictício, nada é gravado.
    const uid = crypto.randomUUID();
    const consultas = async () => {
      for (let i = 0; i < 3; i++) await db.query('select 1');
    };
    let t = performance.now();
    await db.query('begin');
    await db.query('set local role authenticated');
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: uid, role: 'authenticated' })]);
    await consultas();
    await db.query('rollback');
    const antiga = Math.round(performance.now() - t);
    t = performance.now();
    await db.query(inicioTransacao(uid));
    await consultas();
    await db.query('rollback');
    const nova = Math.round(performance.now() - t);
    return { conectar_ms: Math.round(conectou), select1_ms: tempos, transacao_antiga_ms: antiga, transacao_nova_ms: nova };
  });
  let auth_ms: number | null = null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (url) {
    const t = performance.now();
    await fetch(`${url}/auth/v1/health`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '' }, cache: 'no-store' }).catch(() => null);
    auth_ms = Math.round(performance.now() - t);
  }
  return NextResponse.json({ regiao_funcao: process.env.VERCEL_REGION ?? 'local', regiao_banco: regiaoBanco, ...viagens, auth_ms });
}
