import { notFound } from 'next/navigation';
import { Simulador } from '@/components/cadeiras/Simulador';
import { contextoOrg } from '@/lib/dados/orgs';
import { dadosCadeiras } from '@/lib/dados/eleitoral';
import { pode } from '@/lib/permissoes';

export const metadata = { title: 'Cadeiras' };

export default async function PaginaCadeiras({ params }: { params: Promise<{ id: string }> }) {
  const { u, org } = await contextoOrg(params);
  if (!pode(org.papel, 'ver_cadeiras')) notFound();
  const cad = await dadosCadeiras(u.id, org.municipio_id);
  if (!cad.eleicao) return <p className="cartao text-apagado">Os dados eleitorais desta cidade ainda não foram carregados.</p>;
  return (
    <div>
      <h2 className="mb-1 text-lg font-bold">Conta de cadeiras e simulador</h2>
      <p className="mb-3 max-w-3xl text-sm text-apagado">
        Resultado de vereador da última municipal em {org.municipio}. Mude votos, federações e a regra das sobras para
        ver as cadeiras mudarem. Nada aqui altera os dados oficiais.
      </p>
      <Simulador
        cadeirasMunicipio={cad.cadeiras}
        ano={cad.eleicao.split('-')[1]}
        votosPorPartido={cad.votosPorPartido}
        candidatosPorPartido={cad.candidatosPorPartido}
        federacoes={cad.federacoes}
        federacoesNaoVigentes={cad.federacoesNaoVigentes}
        oficiais={cad.oficiais}
        partidoOrg={org.partido}
      />
    </div>
  );
}
