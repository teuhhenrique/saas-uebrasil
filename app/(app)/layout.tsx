import Link from 'next/link';
import { Avisos } from '@/components/Avisos';
import { BotaoSair } from '@/components/BotaoSair';
import { FilaOffline } from '@/components/FilaOffline';
import { exigirUsuario } from '@/lib/auth';
import { PRODUTO } from '@/lib/config';

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const u = await exigirUsuario();
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-30 border-b border-linha bg-superficie/85 pt-[env(safe-area-inset-top)] backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2.5">
          <Link href="/inicio" className="font-bold" prefetch>
            {PRODUTO.nome}
          </Link>
          <span className="flex-1" />
          <span className="hidden truncate text-xs text-apagado sm:inline">{u.email}</span>
          <BotaoSair />
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-5">
        <FilaOffline />
        {children}
      </div>
      <Avisos />
    </div>
  );
}
