import Link from 'next/link';
import { PRODUTO } from '@/lib/config';

export const metadata = { title: 'Sem internet' };
export const dynamic = 'force-static';

// Página mostrada quando não há sinal e a tela pedida ainda não foi guardada no aparelho.
export default function SemInternet() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-6 text-center">
      <p className="text-4xl" aria-hidden="true">📡</p>
      <h1 className="text-xl font-bold">Sem internet agora</h1>
      <p className="text-apagado">
        As telas que você já abriu no {PRODUTO.nome} continuam disponíveis. Visitas e tarefas registradas sem sinal ficam
        guardadas no celular e são enviadas sozinhas quando a internet voltar.
      </p>
      <Link href="/inicio" className="botao mx-auto">
        Tentar de novo
      </Link>
    </main>
  );
}
