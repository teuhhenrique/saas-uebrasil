import { NextResponse, type NextRequest } from 'next/server';
import { comoSistema } from '@/lib/db';

// "Despertador": a Vercel chama esta rota uma vez por dia (vercel.json, crons) para o Supabase gratuito
// não pausar o projeto depois de 7 dias sem uso (por exemplo, numa semana sem a equipe entrar).
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // A Vercel manda o CRON_SECRET (variável de ambiente) no cabeçalho de cada chamada agendada.
  const segredo = process.env.CRON_SECRET ?? '';
  if (segredo.length < 32 || request.headers.get('authorization') !== `Bearer ${segredo}`) return NextResponse.json({ erro: 'não encontrado' }, { status: 404 });
  await comoSistema((db) => db.query('select count(*) from public.municipios'));
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (url) await fetch(`${url}/auth/v1/health`, { headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '' } }).catch(() => null);
  return NextResponse.json({ acordado: new Date().toISOString() });
}
