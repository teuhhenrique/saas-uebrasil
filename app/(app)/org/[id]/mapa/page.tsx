import { notFound } from 'next/navigation';
import { DiagnosticoPartido } from '@/components/mapa/DiagnosticoPartido';
import { MapaCidade } from '@/components/mapa/MapaCidade';
import { contextoOrg } from '@/lib/dados/orgs';
import { dadosCadeiras, dadosDoMapa } from '@/lib/dados/eleitoral';
import { tarefasPorSecao } from '@/lib/dados/tarefas';
import { pode } from '@/lib/permissoes';

export const metadata = { title: 'Mapa' };

export default async function PaginaMapa({ params }: { params: Promise<{ id: string }> }) {
  const { u, org, id } = await contextoOrg(params);
  if (!pode(org.papel, 'ver_mapa') && org.papel !== 'equipe') notFound();
  const [dados, cad, tarefas] = await Promise.all([
    dadosDoMapa(u.id, org.municipio_id, org.partido),
    pode(org.papel, 'ver_cadeiras') ? dadosCadeiras(u.id, org.municipio_id) : Promise.resolve(null),
    tarefasPorSecao(u.id, id),
  ]);
  if (!dados.secoes.length) {
    return (
      <p className="cartao text-apagado">
        {org.papel === 'equipe'
          ? 'Você ainda não tem tarefas ligadas a seções. Quando receber uma, a seção aparece aqui.'
          : 'Os dados eleitorais desta cidade ainda não foram carregados.'}
      </p>
    );
  }
  const usaGeral = dados.secoes.every((s) => s.votosPartido === 0);
  return (
    <div className="space-y-4">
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
      {org.papel === 'equipe' && (
        <p className="aviso">Você vê só as seções ligadas às suas tarefas.</p>
      )}
      <MapaCidade
        dados={dados}
        partido={org.partido}
        usaGeral={usaGeral}
        tarefasPorSecao={tarefas}
        linkTarefas={pode(org.papel, 'criar_tarefas') ? `/org/${id}/tarefas` : undefined}
      />
    </div>
  );
}
