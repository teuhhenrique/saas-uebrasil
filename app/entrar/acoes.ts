'use server';

import { redirect } from 'next/navigation';
import { cadastrar, entrarComSenha } from '@/lib/auth';
import type { EstadoForm } from '@/components/FormAcao';

function destinoSeguro(v: FormDataEntryValue | null): string {
  const s = typeof v === 'string' ? v : '';
  return s.startsWith('/') && !s.startsWith('//') ? s : '/inicio';
}

export async function acaoEntrar(_: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const email = String(dados.get('email') ?? '').trim();
  const senha = String(dados.get('senha') ?? '');
  if (!email || !senha) return { erro: 'Preencha e-mail e senha.' };
  const r = await entrarComSenha(email, senha);
  if (r.erro) return { erro: r.erro };
  redirect(destinoSeguro(dados.get('proximo')));
}

export async function acaoCadastrar(_: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const nome = String(dados.get('nome') ?? '').trim();
  const email = String(dados.get('email') ?? '').trim();
  const senha = String(dados.get('senha') ?? '');
  if (nome.length < 2) return { erro: 'Informe seu nome.' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: 'E-mail inválido.' };
  if (senha.length < 8) return { erro: 'A senha precisa ter pelo menos 8 caracteres.' };
  if (dados.get('aceite') !== 'on') return { erro: 'É preciso aceitar o uso dos seus dados de conta.' };
  const r = await cadastrar(nome, email, senha);
  if (r.erro) return { erro: r.erro };
  if (r.aviso) return { ok: r.aviso };
  redirect(destinoSeguro(dados.get('proximo')));
}
