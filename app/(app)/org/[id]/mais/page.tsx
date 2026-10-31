import Link from 'next/link';
import { contextoOrg, minhasOrgs } from '@/lib/dados/orgs';
import { ROTULO_PAPEL, ROTULO_TIPO, pode } from '@/lib/permissoes';

export const metadata = { title: 'Mais' };

function Linha({ href, titulo, texto }: { href: string; titulo: string; texto?: string }) {
  return (
    <li>
      <Link href={href} className="flex min-h-14 items-center gap-3 border-b border-grade px-4 py-2 hover:bg-suave">
        <span className="flex-1">
          <span className="block font-semibold">{titulo}</span>
          {texto && <span className="block text-xs text-apagado">{texto}</span>}
        </span>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" className="text-apagado">
          <path d="M9 6l6 6-6 6" />
        </svg>
      </Link>
    </li>
  );
}

export default async function Mais({ params }: { params: Promise<{ id: string }> }) {
  const { u, org, id } = await contextoOrg(params);
  const orgs = await minhasOrgs(u.id);
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-apagado">Você está em</h2>
        <ul className="overflow-hidden rounded border border-linha bg-superficie">
          {orgs.map((o) => (
            <li key={o.id}>
              <Link
                href={`/org/${o.id}`}
                aria-current={o.id === id ? 'true' : undefined}
                className={`flex min-h-14 items-center gap-3 border-b border-grade px-4 py-2 ${o.id === id ? 'bg-suave' : ''}`}
              >
                <span className="flex-1">
                  <span className="block font-semibold">{o.nome}</span>
                  <span className="block text-xs text-apagado">
                    {ROTULO_TIPO[o.tipo]} · {o.papel ? ROTULO_PAPEL[o.papel] : '—'}
                  </span>
                </span>
                {o.id === id && <span className="text-sm font-bold text-forte">atual</span>}
              </Link>
            </li>
          ))}
        </ul>
        <Link href="/inicio?todas=1" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-forte">
          Criar outra organização
        </Link>
      </section>

      <section>
        <h2 className="mb-2 text-xs font-semibold uppercase tracking-wide text-apagado">Ferramentas</h2>
        <ul className="overflow-hidden rounded border border-linha bg-superficie">
          {pode(org.papel, 'ver_mapa') && <Linha href={`/org/${id}/agenda`} titulo="Agenda de rua" texto="Roteiro da semana e registro de visitas" />}
          {pode(org.papel, 'ver_cadeiras') && <Linha href={`/org/${id}/cadeiras`} titulo="Conta de cadeiras e simulador" texto="Quociente, sobras e quantos votos faltam" />}
          <Linha href={`/org/${id}/equipe`} titulo="Equipe e convites" texto="Membros, papéis e convite pelo WhatsApp" />
        </ul>
        <form action="/sair" method="post" className="mt-4">
          <button type="submit" className="botao-secundario w-full text-perigo">
            Sair
          </button>
        </form>
      </section>
    </div>
  );
}
