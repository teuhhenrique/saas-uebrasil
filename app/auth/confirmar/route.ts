import { NextResponse, type NextRequest } from 'next/server';
import { clienteSupabase } from '@/lib/auth/supabase';

// Link de confirmação de e-mail do Supabase Auth (só no modo supabase).
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  if (code) {
    const sb = await clienteSupabase();
    await sb.auth.exchangeCodeForSession(code);
  }
  return NextResponse.redirect(new URL('/inicio', request.url));
}
