import Link from 'next/link';
import { redirect } from 'next/navigation';
import { usuarioAtual } from '@/lib/auth';
import { PRODUTO } from '@/lib/config';

export default async function Inicio() {
  if (await usuarioAtual()) redirect('/inicio');
  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-6 px-4 py-10">
      <p className="text-sm text-apagado">Inteligência e gestão eleitoral para diretórios e candidatos</p>
      <h1 className="text-3xl font-bold tracking-tight">{PRODUTO.nome}</h1>
      <p className="text-lg">{PRODUTO.slogan}</p>
      <ul className="list-disc space-y-1 pl-5 text-apagado">
        <li>Votos de cada seção eleitoral da cidade, com dados públicos do TSE.</li>
        <li>Conta de cadeiras com federação, sobras e barreiras.</li>
        <li>Tarefas e agenda de rua para a equipe, no celular.</li>
      </ul>
      <div className="flex flex-wrap gap-3">
        <Link href="/entrar" className="botao">
          Entrar
        </Link>
        <Link href="/entrar?modo=cadastro" className="botao-secundario">
          Criar conta
        </Link>
      </div>
      <p className="text-xs text-apagado">
        Trabalhamos só com dados agregados por seção. O app não guarda dados pessoais de eleitores.
      </p>
    </main>
  );
}
