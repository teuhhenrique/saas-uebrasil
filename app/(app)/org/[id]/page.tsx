import Link from 'next/link';
import { acaoMudarStatus } from './tarefas/acoes';
import { diaDaSemana, hojeSP, somarDias } from '@/lib/datas';
import { preCandidatos, territorioDoCandidato } from '@/lib/dados/chapa';
import { dadosCadeiras } from '@/lib/dados/eleitoral';
import { contextoOrg, meuNome } from '@/lib/dados/orgs';
import { listarTarefas, lugaresDaCidade, scoresDaCidade, visitasRecentes } from '@/lib/dados/tarefas';
import { sugerirAgenda } from '@/lib/eleitoral/agenda';
import { calcularCadeiras, montarUnidades } from '@/lib/eleitoral/cadeiras';
import { cotaDeGenero, resumoChapa } from '@/lib/eleitoral/chapa';
import { dataBR, inteiro } from '@/lib/formato';
import { nomeLocal } from '@/lib/nomes';
import { pode } from '@/lib/permissoes';
import { saudacao } from '@/lib/saudacao';

export const metadata = { title: 'Hoje' };

export default async function Hoje({ params }: { params: Promise<{ id: string }> }) {
  const { u, org, id } = await contextoOrg(params);
  const hoje = hojeSP();
  const veMapa = pode(org.papel, 'ver_mapa');
  const gestor = org.papel === 'presidente' || org.papel === 'chefe_campanha';

  const [nome, tarefas, scores, visitas, lugares, territorio, pcs, cad] = await Promise.all([
    meuNome(u.id),
    listarTarefas(u.id, id, 'minhas', hoje),
    veMapa ? scoresDaCidade(u.id, org.municipio_id, org.partido) : Promise.resolve([]),
    veMapa ? visitasRecentes(u.id, id, somarDias(hoje, -7)) : Promise.resolve([]),
    veMapa ? lugaresDaCidade(u.id, org.municipio_id) : Promise.resolve({ secoes: [], locais: [] }),
    org.papel === 'candidato' ? territorioDoCandidato(u.id, id) : Promise.resolve(null),
    gestor ? preCandidatos(u.id, id) : Promise.resolve([]),
    gestor ? dadosCadeiras(u.id, org.municipio_id) : Promise.resolve(null),
  ]);

  const rota = veMapa
    ? sugerirAgenda({
        secoes: scores,
        inicio: hoje,
        dias: 1,
        visitas: visitas.map((v) => ({ secaoId: v.secao_id, local: v.local_codigo, data: v.data })),
        territorio: territorio && territorio.size ? territorio : null,
      })[0]
    : undefined;
  const nomeDoLocal = (c: number) => nomeLocal(lugares.locais.find((l) => l.codigo === c)?.nome ?? `Local ${c}`);
  const deHoje = tarefas.filter((t) => !t.prazo || t.prazo <= hoje).slice(0, 4);

  let chapa: null | { resumo: ReturnType<typeof resumoChapa>; cota: ReturnType<typeof cotaDeGenero>; total: number } = null;
  if (gestor && cad?.eleicao) {
    const lista = pcs.map((p) => ({ id: p.id, nome: p.nome, genero: p.genero, meta: p.meta_votos, secoes: p.secoes }));
    const qe = calcularCadeiras({ cadeiras: cad.cadeiras, unidades: montarUnidades(cad.votosPorPartido, cad.federacoes) }).quocienteEleitoral;
    chapa = { resumo: resumoChapa(lista, qe, org.meta_cadeiras), cota: cotaDeGenero(lista, cad.cadeiras), total: lista.length };
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <p className="text-lg font-semibold lg:col-span-2">
        {saudacao()}, {nome.split(' ')[0]}
      </p>

      {rota && (
        <section className="rounded-xl bg-forte p-4 text-forte-tinta">
          <p className="text-xs font-semibold uppercase tracking-wide opacity-80">
            Rua hoje · {diaDaSemana(hoje)}, {dataBR(hoje).slice(0, 5)}
          </p>
          <p className="mt-1 text-xl font-bold leading-tight">{nomeDoLocal(rota.local)}</p>
          <p className="mt-1 text-sm opacity-90">
            Seções {rota.secoes.map((s) => s.numero).join(', ')}: {rota.secoes[0]?.motivo}.
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <Link href={`/org/${id}/agenda`} className="inline-flex min-h-11 items-center justify-center rounded bg-superficie px-3 text-sm font-bold text-forte">
              Ver roteiro
            </Link>
            <Link href={`/org/${id}/agenda?lugar=l:${rota.local}#visita`} className="inline-flex min-h-11 items-center justify-center rounded border border-current px-3 text-sm font-semibold">
              Registrar visita
            </Link>
          </div>
        </section>
      )}

      <section className="cartao">
        <div className="mb-1 flex items-center justify-between">
          <h2 className="font-semibold">Suas tarefas para hoje</h2>
          <Link href={`/org/${id}/tarefas`} className="inline-flex min-h-11 items-center text-sm font-semibold text-forte">
            Ver todas
          </Link>
        </div>
        {deHoje.length === 0 ? (
          <p className="text-sm text-apagado">Nada pendente para hoje.</p>
        ) : (
          <ul>
            {deHoje.map((t) => (
              <li key={t.id} className="flex items-center gap-3 border-t border-grade py-2">
                <form action={acaoMudarStatus.bind(null, id, t.id, 'concluida')}>
                  <button type="submit" aria-label={`Concluir: ${t.titulo}`} className="flex h-11 w-11 items-center justify-center">
                    <span className="h-6 w-6 rounded-md border-2 border-apagado" />
                  </button>
                </form>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{t.titulo}</p>
                  <p className="text-xs text-apagado">
                    {t.prazo && t.prazo < hoje ? `Atrasada desde ${dataBR(t.prazo)}` : t.local_nome ? nomeLocal(t.local_nome) : 'Sem lugar definido'}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {chapa && (
        <Link href={`/org/${id}/chapa`} className="cartao block space-y-2 hover:border-forte">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Chapa</h2>
            {!chapa.cota.ok && <span className="rounded-full bg-alerta px-2 py-0.5 text-xs font-bold text-white">1 alerta</span>}
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-apagado">Metas somadas</span>
            <b className="tabular-nums">
              {inteiro(chapa.resumo.somaMetas)} de {inteiro(chapa.resumo.votosNecessarios)} votos
            </b>
          </div>
          <div className="h-2.5 overflow-hidden rounded bg-grade">
            <i className="block h-full bg-forte" style={{ width: `${Math.min(100, 100 * chapa.resumo.cobertura)}%` }} />
          </div>
          <p className={`text-sm ${chapa.cota.ok ? 'text-apagado' : 'font-semibold text-alerta'}`}>
            {chapa.total === 0 ? 'Nenhum pré-candidato cadastrado ainda.' : chapa.cota.alerta ?? `${chapa.total} pré-candidatos · cota de gênero cumprida.`}
          </p>
        </Link>
      )}

      {(veMapa || org.papel === 'equipe') && (
        <Link href={`/org/${id}/mapa`} className="cartao block hover:border-forte">
          <h2 className="font-semibold">Mapa de ruas</h2>
          <p className="text-sm text-apagado">
            Veja onde vota quem mora em cada rua e use “Onde estou” na rua para saber de qual escola é o quarteirão.
          </p>
        </Link>
      )}
    </div>
  );
}
