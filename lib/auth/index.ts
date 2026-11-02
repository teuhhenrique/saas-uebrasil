import 'server-only';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { modoAuth } from '@/lib/config';
import { comoSistema } from '@/lib/db';
import { conferirSenha, criarTokenSessao, gerarHash, lerTokenSessao } from './senha';
import { clienteSupabase } from './supabase';

export const COOKIE_SESSAO = 'mc_sessao';

export type Usuario = { id: string; email: string };

export const usuarioAtual = cache(async (): Promise<Usuario | null> => {
  if (modoAuth() === 'supabase') {
    // getClaims confere a assinatura do token no próprio servidor (chaves públicas do projeto, guardadas
    // em memória), sem ir ao Supabase a cada página como o getUser fazia.
    const sb = await clienteSupabase();
    const { data } = await sb.auth.getClaims();
    const c = data?.claims;
    return c?.sub ? { id: c.sub, email: (c.email as string | undefined) ?? '' } : null;
  }
  const uid = lerTokenSessao((await cookies()).get(COOKIE_SESSAO)?.value);
  if (!uid) return null;
  return comoSistema(async (db) => {
    const r = await db.query('select id, email from auth.users where id = $1', [uid]);
    return r.rows[0] ?? null;
  });
});

export async function exigirUsuario(): Promise<Usuario> {
  const u = await usuarioAtual();
  if (!u) redirect('/entrar');
  return u;
}

async function gravarSessaoLocal(uid: string) {
  (await cookies()).set(COOKIE_SESSAO, criarTokenSessao(uid), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 14 * 86400,
  });
}

export type Resultado = { erro?: string; aviso?: string };

export async function entrarComSenha(email: string, senha: string): Promise<Resultado> {
  if (modoAuth() === 'supabase') {
    const sb = await clienteSupabase();
    const { error } = await sb.auth.signInWithPassword({ email, password: senha });
    return error ? { erro: 'E-mail ou senha incorretos, ou e-mail ainda não confirmado.' } : {};
  }
  const linha = await comoSistema(async (db) =>
    (await db.query('select id, encrypted_password from auth.users where lower(email) = lower($1)', [email])).rows[0],
  );
  if (!linha || !conferirSenha(senha, linha.encrypted_password)) return { erro: 'E-mail ou senha incorretos.' };
  await gravarSessaoLocal(linha.id);
  return {};
}

export async function cadastrar(nome: string, email: string, senha: string): Promise<Resultado> {
  if (modoAuth() === 'supabase') {
    const sb = await clienteSupabase();
    const h = await headers();
    const origem = h.get('origin') ?? `https://${h.get('host')}`;
    const { data, error } = await sb.auth.signUp({
      email,
      password: senha,
      options: { data: { nome }, emailRedirectTo: `${origem}/auth/confirmar` },
    });
    if (error) return { erro: 'Não foi possível criar a conta. Confira o e-mail e tente uma senha mais forte.' };
    if (!data.session) return { aviso: 'Enviamos um link de confirmação para o seu e-mail.' };
    return {};
  }
  const existe = await comoSistema(async (db) =>
    (await db.query('select 1 from auth.users where lower(email) = lower($1)', [email])).rowCount,
  );
  if (existe) return { erro: 'Já existe uma conta com este e-mail. Use "Entrar".' };
  const uid = await comoSistema(async (db) =>
    (
      await db.query(
        `insert into auth.users (email, encrypted_password, raw_user_meta_data)
         values (lower($1), $2, jsonb_build_object('nome', $3::text)) returning id`,
        [email, gerarHash(senha), nome],
      )
    ).rows[0].id as string,
  );
  await gravarSessaoLocal(uid);
  return {};
}

export async function sair() {
  if (modoAuth() === 'supabase') {
    await (await clienteSupabase()).auth.signOut();
    return;
  }
  (await cookies()).delete(COOKIE_SESSAO);
}
