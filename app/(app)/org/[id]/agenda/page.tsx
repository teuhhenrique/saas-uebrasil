import Link from 'next/link';
import { notFound } from 'next/navigation';
import { FormAcao } from '@/components/FormAcao';
import { CampoLugar } from '@/components/tarefas/CampoLugar';
import { BotaoOndeEstou } from '@/components/tarefas/BotaoOndeEstou';
import { CartaoTarefa } from '@/components/tarefas/CartaoTarefa';
import { dataValida, hojeSP, segundaDaSemana, somarDias } from '@/lib/datas';
import { contextoOrg } from '@/lib/dados/orgs';
import { territorioDoCandidato } from '@/lib/dados/chapa';
import { lugaresDaCidade, scoresDaCidade, tarefasDaSemana, visitasRecentes } from '@/lib/dados/tarefas';
import { sugerirAgenda } from '@/lib/eleitoral/agenda';
import { dataBR, decimal } from '@/lib/formato';
import { nomeLocal } from '@/lib/nomes';
import { pode } from '@/lib/permissoes';
import { acaoApagarVisita, acaoRegistrarVisita, acaoTarefaDaAgenda } from '../tarefas/acoes';

export const metadata = { title: 'Agenda' };

export default async function PaginaAgenda({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ semana?: string; lugar?: string }>;
}) {
  const { u, org, id } = await contextoOrg(params);
  if (!pode(org.papel, 'ver_mapa')) notFound();
  const sp = await searchParams;
  const hoje = hojeSP();
  const inicio = segundaDaSemana(dataValida(sp.semana) ? sp.semana : hoje);
  const fim = somarDias(inicio, 6);
  const gestor = org.papel === 'presidente' || org.papel === 'chefe_campanha';

  const [tarefas, scores, visitas, lugares, territorio] = await Promise.all([
    tarefasDaSemana(u.id, id, inicio, fim),
    scoresDaCidade(u.id, org.municipio_id, org.partido),
    visitasRecentes(u.id, id, somarDias(inicio, -14)),
    lugaresDaCidade(u.id, org.municipio_id),
    org.papel === 'candidato' ? territorioDoCandidato(u.id, id) : Promise.resolve(null),
  ]);
  // Na semana atual, o roteiro começa hoje (não sugere dia que já passou); domingo fica livre.
  const inicioRoteiro = hoje > inicio && hoje <= fim ? hoje : inicio;
  const diasRoteiro = Math.max(0, 6 - Math.round((Date.parse(inicioRoteiro) - Date.parse(inicio)) / 86400000));
  const plano = sugerirAgenda({
    secoes: scores,
    inicio: inicioRoteiro,
    dias: diasRoteiro,
    visitas: visitas.map((v) => ({ secaoId: v.secao_id, local: v.local_codigo, data: v.data })),
    territorio: territorio && territorio.size ? territorio : null,
  });
  const nomeDe = (c: number) => nomeLocal(lugares.locais.find((l) => l.codigo === c)?.nome ?? `Local ${c}`);
  const minhas = tarefas.filter((t) => t.responsavel_id === u.id);
  const equipe = tarefas.filter((t) => t.responsavel_id !== u.id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Link className="chip min-h-11" href={`?semana=${somarDias(inicio, -7)}`} aria-label="Semana anterior">←</Link>
        <p className="text-sm font-semibold">
          {dataBR(inicio).slice(0, 5)} a {dataBR(fim)}
        </p>
        <Link className="chip min-h-11" href={`?semana=${somarDias(inicio, 7)}`} aria-label="Próxima semana">→</Link>
        {inicio !== segundaDaSemana(hoje) && (
          <Link className="chip min-h-11" href="?">Esta semana</Link>
        )}
      </div>

      <section>
        <h2 className="mb-2 font-semibold">Minhas tarefas ({minhas.length})</h2>
        {minhas.length ? (
          <ul className="space-y-2">
            {minhas.map((t) => <CartaoTarefa key={t.id} t={t} orgId={id} hoje={hoje} uid={u.id} podeGerir={gestor} />)}
          </ul>
        ) : (
          <p className="cartao text-sm text-apagado">Nada com prazo nesta semana.</p>
        )}
        {equipe.length > 0 && (
          <details className="mt-3">
            <summary className="cursor-pointer text-sm font-semibold">Tarefas da equipe nesta semana ({equipe.length})</summary>
            <ul className="mt-2 space-y-2">
              {equipe.map((t) => <CartaoTarefa key={t.id} t={t} orgId={id} hoje={hoje} uid={u.id} podeGerir={gestor} />)}
            </ul>
          </details>
        )}
      </section>

      <section>
        <h2 className="font-semibold">Roteiro sugerido</h2>
        <p className="mb-2 text-sm text-apagado">
          Um local por dia, pelas seções com maior prioridade: 60% eleitores que faltaram + 40% força do {org.partido}
          {territorio && territorio.size ? ', dentro do seu território' : ''}. Seção visitada na última semana perde metade da prioridade.
        </p>
        {plano.length === 0 && <p className="cartao text-sm text-apagado">Sem dias de rua restantes nesta semana. Veja a próxima.</p>}
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {plano.map((d) => (
            <li key={d.data} className="cartao">
              <p className="text-xs uppercase tracking-wide text-apagado">{d.dia} · {dataBR(d.data)}</p>
              <p className="font-semibold leading-tight">{nomeDe(d.local)}</p>
              <ul className="my-2 space-y-1 text-sm">
                {d.secoes.map((s) => (
                  <li key={s.id}>
                    <b>Seção {s.numero}</b> <span className="text-xs text-apagado">· prioridade {decimal(100 * s.score, 0)} · {s.motivo}</span>
                  </li>
                ))}
              </ul>
              {pode(org.papel, 'criar_tarefas') && (
                <form action={acaoTarefaDaAgenda.bind(null, id, d.data, d.local, nomeDe(d.local), d.secoes.map((s) => s.numero).join(', '))}>
                  <button className="botao-secundario w-full" type="submit">Virar tarefa minha</button>
                </form>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <div id="visita" className="scroll-mt-4">
        <FormAcao acao={acaoRegistrarVisita.bind(null, id)} offline={{ tipo: 'visita', orgId: id, rotulo: 'Visita' }} botao="Registrar visita" className="cartao space-y-3">
          <h2 className="font-semibold">Registrar visita feita</h2>
          <CampoLugar lugares={lugares} rotulo="Onde foi" obrigatorio id="lugar-visita" padrao={sp.lugar} />
          <BotaoOndeEstou municipio={org.municipio_id} alvo="lugar-visita" />
          <label className="block">
            <span className="rotulo">Quando</span>
            <input type="date" name="data" className="campo" defaultValue={hoje} max={hoje} />
          </label>
          <label className="block">
            <span className="rotulo">Observação (opcional)</span>
            <textarea name="observacao" className="campo" rows={2} maxLength={1000} placeholder="Ex.: feira cheia, pedido de iluminação na praça" />
          </label>
          <p className="text-xs text-apagado">
            Não registre nome, telefone, CPF ou opinião de eleitores. O app guarda só onde, quando, quem foi e o que
            aconteceu (LGPD). A localização do celular só preenche o campo e não é gravada.
          </p>
        </FormAcao>
        </div>
        <div className="cartao">
          <h2 className="mb-2 font-semibold">Visitas recentes</h2>
          {visitas.length === 0 ? (
            <p className="text-sm text-apagado">Nenhuma visita nas últimas semanas.</p>
          ) : (
            <ul className="divide-y divide-grade text-sm">
              {visitas.slice(0, 15).map((v) => (
                <li key={v.id} className="flex items-start gap-2 py-2">
                  <div className="min-w-0 flex-1">
                    <p>
                      <b>{dataBR(v.data)}</b> · {v.secao_numero ? `Seção ${v.secao_numero} · ` : ''}
                      {v.local_nome ? nomeLocal(v.local_nome) : ''}
                    </p>
                    <p className="text-xs text-apagado">{v.autor}{v.observacao ? ` — ${v.observacao}` : ''}</p>
                  </div>
                  {(v.autor_id === u.id || gestor) && (
                    <form action={acaoApagarVisita.bind(null, id, v.id)}>
                      <button type="submit" className="chip" aria-label="Apagar visita">×</button>
                    </form>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
