import { notFound } from 'next/navigation';
import { FormAcao } from '@/components/FormAcao';
import { SeletorTerritorio } from '@/components/chapa/SeletorTerritorio';
import { bancoDeTalentos, pessoasVinculaveis, preCandidatos, secoesDaChapa } from '@/lib/dados/chapa';
import { dadosCadeiras } from '@/lib/dados/eleitoral';
import { campanhasDaChapa, contextoOrg } from '@/lib/dados/orgs';
import { lugaresDaCidade } from '@/lib/dados/tarefas';
import { calcularCadeiras, montarUnidades } from '@/lib/eleitoral/cadeiras';
import { cotaDeGenero, resumoChapa, semaforoTerritorio, sobreposicoes, type Semaforo } from '@/lib/eleitoral/chapa';
import { decimal, inteiro, pct } from '@/lib/formato';
import { nomeLocal, nomeProprio, siglaExibicao } from '@/lib/nomes';
import { pode } from '@/lib/permissoes';
import { acaoApagarPreCandidato, acaoMetaCadeiras, acaoSalvarPreCandidato } from './acoes';

export const metadata = { title: 'Chapa' };

const COR: Record<Semaforo, string> = {
  coberto: 'var(--forte)',
  fraco: 'color-mix(in srgb, var(--alerta) 70%, var(--grade))',
  vazio: 'var(--grade)',
};
const ROT: Record<Semaforo, string> = { coberto: 'Coberto', fraco: 'Fraco', vazio: 'Vazio' };

export default async function PaginaChapa({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ editar?: string }>;
}) {
  const { u, org, id } = await contextoOrg(params);
  if (!pode(org.papel, 'ver_chapa')) notFound();
  const sp = await searchParams;
  const chapaId = org.tipo === 'campanha' && org.pai_id ? org.pai_id : id;
  const editor = pode(org.papel, 'editar_metas');
  const presidente = org.papel === 'presidente';

  const [pcs, secoes, cad, lugares, talentos, campanhas, pessoas] = await Promise.all([
    preCandidatos(u.id, id),
    secoesDaChapa(u.id, org.municipio_id),
    dadosCadeiras(u.id, org.municipio_id),
    lugaresDaCidade(u.id, org.municipio_id),
    presidente ? bancoDeTalentos(u.id, org.municipio_id) : Promise.resolve([]),
    org.tipo === 'diretorio' && presidente ? campanhasDaChapa(u.id, id) : Promise.resolve([]),
    editor ? pessoasVinculaveis(u.id, chapaId) : Promise.resolve([]),
  ]);
  const qe = calcularCadeiras({ cadeiras: cad.cadeiras, unidades: montarUnidades(cad.votosPorPartido, cad.federacoes) }).quocienteEleitoral;
  const lista = pcs.map((p) => ({ id: p.id, nome: p.nome, genero: p.genero, meta: p.meta_votos, secoes: p.secoes }));
  const resumo = resumoChapa(lista, qe, org.meta_cadeiras);
  const cota = cotaDeGenero(lista, cad.cadeiras);
  const situacao = semaforoTerritorio(lista, secoes, resumo.votosNecessarios);
  const pares = sobreposicoes(lista);
  const editando = sp.editar ? pcs.find((p) => p.id === sp.editar) : undefined;
  const contagem = { coberto: 0, fraco: 0, vazio: 0 } as Record<Semaforo, number>;
  situacao.forEach((s) => contagem[s.semaforo]++);
  const visaoParcial = !presidente;

  if (org.papel === 'candidato') {
    const meu = pcs.find((p) => p.user_id === u.id);
    return (
      <div className="cartao max-w-xl space-y-2">
        <h2 className="font-semibold">Sua meta</h2>
        {meu ? (
          <>
            <p className="text-3xl font-bold tabular-nums">{inteiro(meu.meta_votos)} votos</p>
            <p className="text-sm text-apagado">
              Território: {meu.secoes.length} seções. Para a chapa eleger {org.meta_cadeiras} cadeira(s), ela precisa
              de cerca de {inteiro(resumo.votosNecessarios)} votos (quociente de {inteiro(qe)}).
            </p>
            <p className="text-sm">
              Seções do seu território:{' '}
              {situacao.filter((s) => meu.secoes.includes(s.id)).map((s) => s.numero).join(', ') || '—'}
            </p>
            <p className="text-xs text-apagado">A agenda de rua já sugere locais dentro do seu território.</p>
          </>
        ) : (
          <p className="text-sm text-apagado">O presidente ou o chefe de campanha ainda não vinculou você a um pré-candidato.</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {visaoParcial && <p className="aviso">Você vê só os pré-candidatos da sua campanha. O presidente vê a chapa inteira.</p>}

      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="cartao">
          <p className="text-xs text-apagado">Metas somadas × necessário</p>
          <p className="text-xl font-bold tabular-nums">
            {inteiro(resumo.somaMetas)} / {inteiro(resumo.votosNecessarios)}
          </p>
          <div className="mt-1 h-2.5 overflow-hidden rounded bg-grade">
            <i className={`block h-full ${resumo.cobertura >= 1 ? 'bg-forte' : 'bg-alerta'}`} style={{ width: `${Math.min(100, 100 * resumo.cobertura)}%` }} />
          </div>
          <p className="mt-1 text-xs text-apagado">
            {resumo.faltam > 0 ? `Faltam ${inteiro(resumo.faltam)} votos nas metas.` : 'As metas cobrem a conta.'} Quociente de {inteiro(qe)}; piso de 80% = {inteiro(resumo.piso80)}.
          </p>
        </div>
        <div className="cartao">
          <p className="text-xs text-apagado">Meta de cadeiras</p>
          {presidente ? (
            <FormAcao acao={acaoMetaCadeiras.bind(null, chapaId)} botao="Salvar" botaoSecundario className="flex items-end gap-2">
              <input name="meta_cadeiras" type="number" min={1} max={cad.cadeiras} defaultValue={org.meta_cadeiras} className="campo w-20" aria-label="Meta de cadeiras" />
            </FormAcao>
          ) : (
            <p className="text-xl font-bold">{org.meta_cadeiras}</p>
          )}
        </div>
        <div className={`cartao ${cota.ok ? '' : 'border-alerta'}`}>
          <p className="text-xs text-apagado">Cota de gênero (mínimo 30% de cada)</p>
          <p className="text-xl font-bold tabular-nums">
            {cota.feminino} mulheres · {cota.masculino} homens
          </p>
          <p className={`text-xs ${cota.ok ? 'text-apagado' : 'font-semibold text-alerta'}`}>
            {cota.alerta ?? (cota.total ? 'Cota cumprida.' : `Chapa cheia (${cota.maximoCandidatos}) precisa de ${cota.minimoMulheresChapaCheia} mulheres.`)}
          </p>
        </div>
        <div className="cartao">
          <p className="text-xs text-apagado">Vagas abertas na chapa</p>
          <p className="text-xl font-bold tabular-nums">
            {cota.vagasAbertas} de {cota.maximoCandidatos}
          </p>
          <p className="text-xs text-apagado">Limite: cadeiras + 1 (Lei 9.504, art. 10).</p>
        </div>
      </section>

      <section className="cartao">
        <h2 className="font-semibold">Semáforo do território</h2>
        <p className="mb-2 text-sm text-apagado">
          A meta de cada pré-candidato é dividida pelas seções do seu território, conforme o tamanho de cada uma, e
          comparada com o quanto aquela seção pesa nos {inteiro(resumo.votosNecessarios)} votos necessários.
        </p>
        <div className="mb-3 flex flex-wrap gap-3 text-xs">
          {(['coberto', 'fraco', 'vazio'] as Semaforo[]).map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <i className="inline-block h-3 w-3 rounded" style={{ background: COR[k] }} /> {ROT[k]}: {contagem[k]} seções
            </span>
          ))}
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {lugares.locais.map((l) => {
            const ss = situacao.filter((s) => s.local === l.codigo);
            if (!ss.length) return null;
            return (
              <li key={l.codigo}>
                <p className="mb-1 text-xs font-semibold leading-tight">{nomeLocal(l.nome)}</p>
                <div className="flex flex-wrap gap-1">
                  {ss.map((s) => (
                    <span
                      key={s.id}
                      title={`Seção ${s.numero}: ${ROT[s.semaforo]} · alocado ${inteiro(s.alocado)} de ${inteiro(s.alvo)}${s.candidatos.length ? ` · ${s.candidatos.join(', ')}` : ''}`}
                      aria-label={`Seção ${s.numero}: ${ROT[s.semaforo]}`}
                      className="flex h-9 w-9 items-center justify-center rounded text-xs font-semibold tabular-nums"
                      style={{ background: COR[s.semaforo], color: s.semaforo === 'coberto' ? 'var(--forte-tinta)' : 'var(--tinta)' }}
                    >
                      {s.numero}
                    </span>
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_400px]">
        <section>
          <h2 className="mb-2 font-semibold">Pré-candidatos ({pcs.length})</h2>
          {pcs.length === 0 ? (
            <p className="cartao text-sm text-apagado">Nenhum pré-candidato ainda.</p>
          ) : (
            <ul className="space-y-2">
              {pcs.map((p) => (
                <li key={p.id} className="cartao flex flex-wrap items-center gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{p.nome}</p>
                    <p className="text-xs text-apagado">
                      {p.genero === 'feminino' ? 'Mulher' : 'Homem'} · meta {inteiro(p.meta_votos)} votos · {p.secoes.length} seções
                      {p.campanha_nome ? ` · ${p.campanha_nome}` : ''}
                      {p.usuario_nome ? ` · conta: ${p.usuario_nome}` : ''}
                    </p>
                  </div>
                  {editor && (
                    <>
                      <a href={`?editar=${p.id}#form-pc`} className="chip min-h-11">Editar</a>
                      <form action={acaoApagarPreCandidato.bind(null, id, p.id)}>
                        <button type="submit" className="chip min-h-11">Tirar</button>
                      </form>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}

          {pares.length > 0 && (
            <div className="mt-5">
              <h2 className="mb-2 font-semibold">Quem divide território</h2>
              <ul className="space-y-1 text-sm">
                {pares.slice(0, 12).map((x) => (
                  <li key={`${x.a}-${x.b}`} className={`rounded border-l-4 bg-superficie px-3 py-2 ${x.forte ? 'border-alerta' : 'border-linha'}`}>
                    <b>{x.a}</b> e <b>{x.b}</b>: {x.comuns} seção(ões) em comum ({pct(100 * x.fracao, 0)} do menor território)
                    {x.forte && <span className="block text-xs text-alerta">Sobreposição alta: os dois disputam o mesmo eleitor.</span>}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {editor && (
          <aside id="form-pc" className="h-fit scroll-mt-4">
            <FormAcao
              key={editando?.id ?? 'novo'}
              acao={acaoSalvarPreCandidato.bind(null, id, chapaId, editando?.id ?? null)}
              botao={editando ? 'Salvar alterações' : 'Adicionar à chapa'}
              className="cartao space-y-3"
            >
              <h2 className="font-semibold">{editando ? `Editar ${editando.nome}` : 'Novo pré-candidato'}</h2>
              <label className="block">
                <span className="rotulo">Nome</span>
                <input name="nome" className="campo" required maxLength={120} defaultValue={editando?.nome} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="rotulo">Gênero (cota)</span>
                  <select name="genero" className="campo" defaultValue={editando?.genero ?? ''} required>
                    <option value="" disabled>Escolha…</option>
                    <option value="feminino">Mulher</option>
                    <option value="masculino">Homem</option>
                  </select>
                </label>
                <label className="block">
                  <span className="rotulo">Meta de votos</span>
                  <input name="meta" inputMode="numeric" className="campo" defaultValue={editando?.meta_votos ?? ''} />
                </label>
              </div>
              {org.tipo === 'diretorio' && campanhas.length > 0 && (
                <label className="block">
                  <span className="rotulo">Campanha</span>
                  <select name="campanha" className="campo" defaultValue={editando?.campanha_id ?? ''}>
                    <option value="">Sem campanha própria</option>
                    {campanhas.map((c) => (
                      <option key={c.id} value={c.id}>{c.nome}</option>
                    ))}
                  </select>
                </label>
              )}
              {org.tipo === 'campanha' && org.pai_id && <input type="hidden" name="campanha" value={id} />}
              <label className="block">
                <span className="rotulo">Conta do candidato no app (opcional)</span>
                <select name="pessoa" className="campo" defaultValue={editando?.user_id ?? ''}>
                  <option value="">Ainda não tem conta</option>
                  {pessoas.map((p) => (
                    <option key={p.user_id} value={p.user_id}>{p.nome}</option>
                  ))}
                </select>
              </label>
              <SeletorTerritorio locais={lugares.locais} secoes={lugares.secoes} inicial={editando?.secoes} />
              {editando && <a href="?" className="block text-sm text-apagado underline">Cancelar edição</a>}
            </FormAcao>
          </aside>
        )}
      </div>

      {presidente && (
        <section className="cartao overflow-x-auto">
          <h2 className="font-semibold">Banco de talentos</h2>
          <p className="mb-2 text-sm text-apagado">
            Candidatos a vereador da última municipal, de qualquer partido, sem mandato e com voto concentrado (escore
            z acima de 2,6: rede local organizada). É um ponto de partida para conversa, não uma garantia de voto.
          </p>
          <table className="tabela min-w-[520px]">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Partido</th>
                <th className="num">Votos</th>
                <th className="num">Concentração (z)</th>
                <th className="num">Seções efetivas</th>
              </tr>
            </thead>
            <tbody>
              {talentos.map((t) => (
                <tr key={t.numero}>
                  <td>{nomeProprio(t.nome)}</td>
                  <td>{siglaExibicao(t.partido)}</td>
                  <td className="num">{inteiro(t.votos)}</td>
                  <td className="num">{decimal(t.z, 1)}</td>
                  <td className="num">{decimal(t.secoes_efetivas, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}
