import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DiagnosticoPartido } from '@/components/mapa/DiagnosticoPartido';
import { MapaCidade } from '@/components/mapa/MapaCidade';
import { MapaRuas } from '@/components/mapa/MapaRuas';
import { contextoOrg } from '@/lib/dados/orgs';
import { dadosCadeiras, dadosDoMapa } from '@/lib/dados/eleitoral';
import { tarefasPorSecao } from '@/lib/dados/tarefas';
import { pode } from '@/lib/permissoes';

export const metadata = { title: 'Mapa' };

export default async function PaginaMapa({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ vista?: string; local?: string }>;
}) {
  const { u, org, id } = await contextoOrg(params);
  if (!pode(org.papel, 'ver_mapa') && org.papel !== 'equipe') notFound();
  const sp = await searchParams;
  const vista = sp.vista === 'secoes' ? 'secoes' : 'ruas';
  const podeCriar = pode(org.papel, 'criar_tarefas');

  const abas = (
    <div className="mb-3 inline-grid grid-cols-2 gap-1 rounded bg-suave p-1" role="tablist" aria-label="Tipo de mapa">
      {[
        ['ruas', 'Ruas'],
        ['secoes', 'Seções'],
      ].map(([v, rotulo]) => (
        <Link
          key={v}
          href={`/org/${id}/mapa${v === 'secoes' ? '?vista=secoes' : ''}`}
          role="tab"
          aria-selected={vista === v}
          className={`inline-flex min-h-10 items-center justify-center rounded px-5 text-sm font-semibold ${vista === v ? 'bg-superficie text-forte shadow-sm' : 'text-apagado'}`}
        >
          {rotulo}
        </Link>
      ))}
    </div>
  );

  if (vista === 'ruas') {
    return (
      <div>
        {abas}
        <MapaRuas
          municipio={org.municipio_id}
          linkSecoes={`/org/${id}/mapa?vista=secoes`}
          linkTarefas={podeCriar ? `/org/${id}/tarefas` : undefined}
          linkAgenda={pode(org.papel, 'ver_mapa') ? `/org/${id}/agenda` : undefined}
        />
      </div>
    );
  }

  const [dados, cad, tarefas] = await Promise.all([
    dadosDoMapa(u.id, org.municipio_id, org.partido),
    pode(org.papel, 'ver_cadeiras') ? dadosCadeiras(u.id, org.municipio_id) : Promise.resolve(null),
    tarefasPorSecao(u.id, id),
  ]);
  if (!dados.secoes.length) {
    return (
      <div>
        {abas}
        <p className="cartao text-apagado">
          {org.papel === 'equipe'
            ? 'Você ainda não tem tarefas ligadas a seções. Quando receber uma, a seção aparece aqui.'
            : 'Os dados eleitorais desta cidade ainda não foram carregados.'}
        </p>
      </div>
    );
  }
  const usaGeral = dados.secoes.every((s) => s.votosPartido === 0);
  const localInicial = Number(sp.local) || undefined;
  return (
    <div className="space-y-4">
      {abas}
      {cad && (
        <DiagnosticoPartido
          partido={org.partido}
          cad={cad}
          usaGeral={usaGeral}
          metaCadeiras={org.meta_cadeiras}
          votosGeral={dados.secoes.reduce((a, s) => a + s.votosGer, 0)}
          comparecimentoGeral={dados.secoes.reduce((a, s) => a + s.compGer, 0)}
        />
      )}
      {org.papel === 'equipe' && <p className="aviso">Você vê só as seções ligadas às suas tarefas.</p>}
      <MapaCidade
        key={localInicial ?? 'todas'}
        dados={dados}
        partido={org.partido}
        usaGeral={usaGeral}
        tarefasPorSecao={tarefas}
        linkTarefas={podeCriar ? `/org/${id}/tarefas` : undefined}
        localInicial={localInicial}
      />
    </div>
  );
}
