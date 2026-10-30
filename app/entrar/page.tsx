import Link from 'next/link';
import { redirect } from 'next/navigation';
import { FormAcao } from '@/components/FormAcao';
import { usuarioAtual } from '@/lib/auth';
import { PRODUTO } from '@/lib/config';
import { acaoCadastrar, acaoEntrar } from './acoes';

export const metadata = { title: 'Entrar' };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ modo?: string; proximo?: string }> }) {
  const { modo, proximo = '/inicio' } = await searchParams;
  if (await usuarioAtual()) redirect(proximo.startsWith('/') ? proximo : '/inicio');
  const cadastro = modo === 'cadastro';
  const q = (m?: string) => `/entrar?${new URLSearchParams({ ...(m ? { modo: m } : {}), proximo }).toString()}`;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10">
      <Link href="/" className="mb-6 text-sm font-semibold">
        {PRODUTO.nome}
      </Link>
      <div className="cartao">
        <div className="mb-4 flex gap-2" role="tablist">
          <Link href={q()} className={cadastro ? 'chip' : 'chip border-forte font-semibold'} role="tab" aria-selected={!cadastro}>
            Entrar
          </Link>
          <Link href={q('cadastro')} className={cadastro ? 'chip border-forte font-semibold' : 'chip'} role="tab" aria-selected={cadastro}>
            Criar conta
          </Link>
        </div>
        {cadastro ? (
          <FormAcao acao={acaoCadastrar} botao="Criar conta">
            <input type="hidden" name="proximo" value={proximo} />
            <label className="block">
              <span className="rotulo">Seu nome</span>
              <input name="nome" className="campo" autoComplete="name" required />
            </label>
            <label className="block">
              <span className="rotulo">E-mail</span>
              <input name="email" type="email" className="campo" autoComplete="email" required />
            </label>
            <label className="block">
              <span className="rotulo">Senha (mínimo 8 caracteres)</span>
              <input name="senha" type="password" className="campo" autoComplete="new-password" minLength={8} required />
            </label>
            <label className="flex items-start gap-2 text-sm">
              <input name="aceite" type="checkbox" className="mt-1" required />
              <span>
                Concordo que meu nome e e-mail sejam usados só para acessar o app e trabalhar com minha equipe. Posso
                pedir a exclusão da conta a qualquer momento.
              </span>
            </label>
          </FormAcao>
        ) : (
          <FormAcao acao={acaoEntrar} botao="Entrar">
            <input type="hidden" name="proximo" value={proximo} />
            <label className="block">
              <span className="rotulo">E-mail</span>
              <input name="email" type="email" className="campo" autoComplete="email" required />
            </label>
            <label className="block">
              <span className="rotulo">Senha</span>
              <input name="senha" type="password" className="campo" autoComplete="current-password" required />
            </label>
          </FormAcao>
        )}
      </div>
    </main>
  );
}
