import { notFound } from 'next/navigation';
import { NavOrg } from '@/components/NavOrg';
import { exigirUsuario } from '@/lib/auth';
import { obterOrg } from '@/lib/dados/orgs';
import { ROTULO_PAPEL, ROTULO_TIPO, pode } from '@/lib/permissoes';

export default async function LayoutOrg({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await exigirUsuario();
  const org = await obterOrg(u.id, id);
  if (!org) notFound();

  const itens = [
    { href: `/org/${id}`, rotulo: 'Visão geral', mostrar: true },
    { href: `/org/${id}/mapa`, rotulo: 'Mapa', mostrar: pode(org.papel, 'ver_mapa') || org.papel === 'equipe' },
    { href: `/org/${id}/cadeiras`, rotulo: 'Cadeiras', mostrar: pode(org.papel, 'ver_cadeiras') },
    { href: `/org/${id}/chapa`, rotulo: 'Chapa', mostrar: pode(org.papel, 'ver_chapa') },
    { href: `/org/${id}/tarefas`, rotulo: 'Tarefas', mostrar: true },
    { href: `/org/${id}/agenda`, rotulo: 'Agenda', mostrar: pode(org.papel, 'ver_mapa') },
    { href: `/org/${id}/equipe`, rotulo: 'Equipe', mostrar: true },
  ].filter((i) => i.mostrar);

  return (
    <div>
      <div className="mb-3">
        <p className="text-xs text-apagado">
          {ROTULO_TIPO[org.tipo]} · {org.partido} · {org.municipio}-{org.uf}
          {org.pai_nome ? ` · chapa de ${org.pai_nome}` : ''} · você é {org.papel ? ROTULO_PAPEL[org.papel] : '—'}
        </p>
        <h1 className="text-xl font-bold leading-tight">{org.nome}</h1>
      </div>
      <NavOrg itens={itens.map(({ href, rotulo }) => ({ href, rotulo }))} />
      <div className="mt-4">{children}</div>
    </div>
  );
}
