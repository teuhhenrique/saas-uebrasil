import Link from 'next/link';
import { exigirUsuario } from '@/lib/auth';
import { PRODUTO } from '@/lib/config';

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const u = await exigirUsuario();
  return (
    <div className="min-h-dvh">
      <header className="border-b border-linha bg-superficie">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link href="/inicio" className="font-bold">
            {PRODUTO.nome}
          </Link>
          <span className="ml-auto hidden truncate text-xs text-apagado sm:inline">{u.email}</span>
          <form action="/sair" method="post">
            <button className="chip min-h-9" type="submit">
              Sair
            </button>
          </form>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-5">{children}</div>
    </div>
  );
}
