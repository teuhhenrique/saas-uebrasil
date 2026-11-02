import { NavOrg, type ItemNav } from '@/components/NavOrg';
import { AquecerAbas } from '@/components/RegistrarSW';
import { contextoOrg } from '@/lib/dados/orgs';
import { ROTULO_PAPEL, ROTULO_TIPO, pode } from '@/lib/permissoes';

export default async function LayoutOrg({ children, params }: { children: React.ReactNode; params: Promise<{ id: string }> }) {
  const { org, id } = await contextoOrg(params);
  const base = `/org/${id}`;
  const itens: ItemNav[] = [
    { href: base, rotulo: 'Hoje', icone: 'hoje' as const },
    ...(pode(org.papel, 'ver_mapa') || org.papel === 'equipe' ? [{ href: `${base}/mapa`, rotulo: 'Mapa', icone: 'mapa' as const }] : []),
    ...(pode(org.papel, 'ver_chapa') ? [{ href: `${base}/chapa`, rotulo: 'Chapa', icone: 'chapa' as const }] : []),
    { href: `${base}/tarefas`, rotulo: 'Tarefas', icone: 'tarefas' as const },
    { href: `${base}/mais`, rotulo: 'Mais', icone: 'mais' as const },
  ];

  return (
    <div className="pb-24 lg:pb-0">
      <div className="mb-3">
        <p className="text-xs text-apagado">
          {ROTULO_TIPO[org.tipo]} · {org.partido} · {org.municipio}-{org.uf}
          {org.pai_nome ? ` · chapa de ${org.pai_nome}` : ''} · você é {org.papel ? ROTULO_PAPEL[org.papel] : '—'}
        </p>
        <h1 className="text-xl font-bold leading-tight">{org.nome}</h1>
      </div>
      <NavOrg itens={itens} base={base} />
      <AquecerAbas urls={[...itens.filter((i) => i.icone !== 'mais').map((i) => i.href), `${base}/agenda`]} />
      <div className="mt-4">{children}</div>
    </div>
  );
}
