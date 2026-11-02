import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// No modo Supabase, renova o token de sessão a cada requisição. No modo local, não faz nada.
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const modo = process.env.AUTH_MODE ?? (url ? 'supabase' : 'local');
  if (modo !== 'supabase' || !url) return NextResponse.next();

  let resposta = NextResponse.next({ request });
  const sb = createServerClient(url, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (lista) => {
        lista.forEach(({ name, value }) => request.cookies.set(name, value));
        resposta = NextResponse.next({ request });
        lista.forEach(({ name, value, options }) => resposta.cookies.set(name, value, options));
      },
    },
  });
  // Renova o token quando venceu; com o token válido, a conferência é local (sem ir ao Supabase).
  await sb.auth.getClaims();
  return resposta;
}

export const config = {
  // Arquivos estáticos, ícones, manifesto e o service worker não precisam de sessão.
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icone|manifest.webmanifest|sw.js|offline|api/saude|api/despertar).*)'],
};
