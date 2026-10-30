import Link from 'next/link';
import { FormAcao } from '@/components/FormAcao';
import { usuarioAtual } from '@/lib/auth';
import { PRODUTO } from '@/lib/config';
import { comoUsuario } from '@/lib/db';
import { ROTULO_PAPEL, ROTULO_TIPO, type Papel, type TipoOrg } from '@/lib/permissoes';
import { acaoAceitar } from './acoes';

export const metadata = { title: 'Convite' };

export default async function PaginaConvite({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const u = await usuarioAtual();
  const proximo = `/convite/${token}`;

  if (!u) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-4">
        <p className="text-sm font-semibold">{PRODUTO.nome}</p>
        <div className="cartao space-y-3">
          <h1 className="text-lg font-bold">Você recebeu um convite</h1>
          <p className="text-sm">Entre ou crie sua conta para ver de quem é o convite e aceitá-lo.</p>
          <div className="flex flex-wrap gap-2">
            <Link className="botao" href={`/entrar?modo=cadastro&proximo=${encodeURIComponent(proximo)}`}>
              Criar conta
            </Link>
            <Link className="botao-secundario" href={`/entrar?proximo=${encodeURIComponent(proximo)}`}>
              Já tenho conta
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const c = /^[0-9a-f]{48}$/.test(token)
    ? await comoUsuario(u.id, async (db) => (await db.query('select * from ver_convite($1)', [token])).rows[0])
    : undefined;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-4">
      <p className="text-sm font-semibold">{PRODUTO.nome}</p>
      <div className="cartao space-y-3">
        {!c ? (
          <>
            <h1 className="text-lg font-bold">Convite não encontrado</h1>
            <p className="text-sm">Confira se o link está completo ou peça um novo para quem convidou você.</p>
          </>
        ) : !c.valido ? (
          <>
            <h1 className="text-lg font-bold">Convite indisponível</h1>
            <p className="text-sm">{c.motivo} Peça um novo link para quem convidou você.</p>
          </>
        ) : (
          <>
            <h1 className="text-lg font-bold">Entrar em {c.org_nome}</h1>
            <p className="text-sm">
              {ROTULO_TIPO[c.org_tipo as TipoOrg]} do {c.partido}. Você vai entrar como{' '}
              <b>{ROTULO_PAPEL[c.papel as Papel]}</b>.
            </p>
            <FormAcao acao={acaoAceitar.bind(null, token)} botao="Aceitar convite" />
          </>
        )}
        <Link href="/inicio" className="block text-sm text-apagado underline">
          Ir para o início
        </Link>
      </div>
    </main>
  );
}
