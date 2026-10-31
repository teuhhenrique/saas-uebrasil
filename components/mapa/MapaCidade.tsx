'use client';

import { useMemo, useState } from 'react';
import type { DadosMapa } from '@/lib/dados/eleitoral';
import { agregar, indiceTerritorio, veredito, type Agregado } from '@/lib/eleitoral/territorio';
import { decimal, inteiro, pct } from '@/lib/formato';
import { nomeProprio, nomeLocal, siglaExibicao } from '@/lib/nomes';

type Escala = 'seq' | 'seq_inv' | 'div' | 'div_inv';
type Metrica = {
  id: string;
  rotulo: string;
  legenda: string;
  escala: Escala;
  valor: (i: number) => number | null;
  formato: (v: number) => string;
};

const ZERO_DIV: Record<string, number> = { novos: 0, dab: 0, cand: 1 };

export function MapaCidade({
  dados,
  partido,
  usaGeral,
  tarefasPorSecao = {},
  linkTarefas,
  localInicial,
}: {
  /** Código do local de votação já selecionado ao abrir (vindo do mapa de ruas). */
  localInicial?: number;
  dados: DadosMapa;
  partido: string;
  usaGeral: boolean;
  tarefasPorSecao?: Record<number, number>;
  /** Caminho da página de tarefas, quando o usuário pode criar tarefas. */
  linkTarefas?: string;
}) {
  const S = dados.secoes;
  const P = siglaExibicao(partido);
  const [metrica, setMetrica] = useState(usaGeral ? 'd26' : 'pp');
  const [sel, setSel] = useState<Set<number>>(
    () => new Set(localInicial ? S.map((s, i) => (s.local === localInicial ? i : -1)).filter((i) => i >= 0) : []),
  );
  const [candidato, setCandidato] = useState<number | null>(null);
  const [foco, setFoco] = useState<number | null>(null);

  const cidade = useMemo(() => agregar(S), [S]);
  const votosCand = candidato !== null ? dados.votosCandidatoSecao[candidato] ?? S.map(() => 0) : null;
  const totalCand = votosCand?.reduce((a, b) => a + b, 0) ?? 0;

  const metricas: Metrica[] = [
    ...(usaGeral
      ? []
      : [{ id: 'pp', rotulo: `Votos do ${P}`, legenda: `% dos votos válidos de vereador para o ${P}`, escala: 'seq' as Escala,
           valor: (i: number) => (S[i].validos ? (100 * S[i].votosPartido) / S[i].validos : null), formato: (v: number) => pct(v) }]),
    { id: 'd26', rotulo: `Força na eleição geral`, legenda: `% dos votos de deputado para o ${P} (termômetro de marca, não é voto de vereador)`,
      escala: 'seq', valor: (i) => (S[i].compGer ? (100 * S[i].votosGer) / (2 * S[i].compGer) : null), formato: (v) => pct(v) },
    { id: 'sc', rotulo: 'Prioridade de rua', legenda: 'Score: 60% ausentes + 40% força do partido (0 a 100)', escala: 'seq',
      valor: (i) => (S[i].score === null ? null : 100 * S[i].score), formato: (v) => decimal(v, 0) },
    { id: 'ab', rotulo: 'Abstenção', legenda: '% de aptos que não votaram na última municipal', escala: 'seq_inv',
      valor: (i) => (S[i].aptosMun ? (100 * S[i].ausMun) / S[i].aptosMun : null), formato: (v) => pct(v) },
    { id: 'id', rotulo: 'Idade média', legenda: 'Idade média do eleitorado inscrito', escala: 'seq', valor: (i) => S[i].idade,
      formato: (v) => `${decimal(v)} anos` },
    { id: 'su', rotulo: 'Ensino superior', legenda: '% do eleitorado com ensino superior (completo ou incompleto)', escala: 'seq',
      valor: (i) => S[i].superior, formato: (v) => pct(v) },
    { id: 'novos', rotulo: 'Eleitores novos', legenda: 'Aptos a mais (ou a menos) entre a municipal e a geral', escala: 'div',
      valor: (i) => S[i].aptosGer - S[i].aptosMun, formato: (v) => (v > 0 ? `+${inteiro(v)}` : inteiro(v)) },
    { id: 'dab', rotulo: 'Mudança na abstenção', legenda: 'Pontos de abstenção da geral menos a municipal (alta = seção esfriando)',
      escala: 'div_inv', valor: (i) => (dados.abstGer[i] === null || !S[i].aptosMun ? null : (dados.abstGer[i] as number) - (100 * S[i].ausMun) / S[i].aptosMun),
      formato: (v) => `${v > 0 ? '+' : ''}${decimal(v)} p.p.` },
    { id: 'cp', rotulo: 'Tamanho', legenda: 'Eleitores que votaram na última municipal', escala: 'seq', valor: (i) => S[i].compMun,
      formato: (v) => inteiro(v) },
  ];
  if (votosCand) {
    const nome = dados.candidatos.find((c) => c.numero === candidato)?.nome ?? '';
    metricas.push({
      id: 'cand', rotulo: 'Candidato', legenda: `Índice de território de ${nomeProprio(nome)} (1,0 = média da cidade)`, escala: 'div',
      valor: (i) => indiceTerritorio(votosCand[i], S[i].validos, totalCand, cidade.validos), formato: (v) => decimal(v, 2),
    });
  }
  const m = metricas.find((x) => x.id === metrica) ?? metricas[0];
  const valores = S.map((_, i) => m.valor(i));
  const definidos = valores.filter((v): v is number => v !== null);
  const min = Math.min(...definidos);
  const max = Math.max(...definidos);

  function cor(v: number | null): { fundo: string; claro: boolean } {
    if (v === null || !definidos.length) return { fundo: 'var(--suave)', claro: false };
    const escalaDiv = m.escala === 'div' || m.escala === 'div_inv';
    if (escalaDiv) {
      const z = ZERO_DIV[m.id] ?? 0;
      const amp = Math.max(max - z, z - min) || 1;
      const t = (v - z) / amp; // -1..1
      const positivo = m.escala === 'div' ? 'var(--forte)' : 'var(--alerta)';
      const negativo = 'var(--frio)';
      const pctCor = Math.round(Math.min(1, Math.abs(t)) * 85);
      return { fundo: `color-mix(in srgb, ${t >= 0 ? positivo : negativo} ${pctCor}%, var(--grade))`, claro: pctCor > 50 };
    }
    const t = max > min ? (v - min) / (max - min) : 0.5;
    const pctCor = Math.round(8 + t * 82);
    const base = m.escala === 'seq_inv' ? 'var(--alerta)' : 'var(--forte)';
    return { fundo: `color-mix(in srgb, ${base} ${pctCor}%, var(--grade))`, claro: pctCor > 50 };
  }

  const indicesDoLocal = (codigo: number) => S.map((s, i) => (s.local === codigo ? i : -1)).filter((i) => i >= 0);
  const alternar = (i: number) => {
    const n = new Set(sel);
    if (n.has(i)) n.delete(i);
    else n.add(i);
    setSel(n);
    setFoco(i);
  };
  const alternarLocal = (codigo: number) => {
    const ids = indicesDoLocal(codigo);
    const todos = ids.every((i) => sel.has(i));
    const n = new Set(sel);
    ids.forEach((i) => (todos ? n.delete(i) : n.add(i)));
    setSel(n);
  };

  const idxRegiao = sel.size ? [...sel].sort((a, b) => a - b) : S.map((_, i) => i);
  const regiao = agregar(idxRegiao.map((i) => S[i]));
  const localUnico = (() => {
    if (!sel.size) return null;
    const locs = new Set(idxRegiao.map((i) => S[i].local));
    if (locs.size !== 1) return null;
    const [c] = [...locs];
    return indicesDoLocal(c).length === sel.size ? dados.locais.find((l) => l.codigo === c) ?? null : null;
  })();
  const tituloRegiao = !sel.size
    ? 'Cidade inteira'
    : localUnico
      ? nomeLocal(localUnico.nome)
      : `${sel.size} ${sel.size === 1 ? 'seção' : 'seções'} selecionada${sel.size === 1 ? '' : 's'}`;

  return (
    <div>
      <div className="-mx-4 mb-3 overflow-x-auto px-4">
        <div className="flex gap-1.5 whitespace-nowrap" role="group" aria-label="Colorir o mapa por">
          {metricas.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={x.id === m.id}
              onClick={() => setMetrica(x.id)}
              className={`chip min-h-9 ${x.id === m.id ? 'border-forte bg-forte text-forte-tinta' : ''}`}
            >
              {x.rotulo}
            </button>
          ))}
        </div>
      </div>

      <label className="mb-3 block max-w-md">
        <span className="rotulo">Pintar o território de um candidato a vereador da última municipal</span>
        <select
          className="campo"
          value={candidato ?? ''}
          onChange={(e) => {
            const v = e.target.value ? Number(e.target.value) : null;
            setCandidato(v);
            setMetrica(v ? 'cand' : usaGeral ? 'd26' : 'pp');
          }}
        >
          <option value="">— nenhum —</option>
          {dados.candidatos.map((c) => (
            <option key={c.numero} value={c.numero}>
              {nomeProprio(c.nome)} ({siglaExibicao(c.partido)}) · {inteiro(c.votos)} votos{c.eleito ? ' · eleito' : ''}
            </option>
          ))}
        </select>
      </label>

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div>
          <p className="mb-2 text-xs text-apagado">{m.legenda}</p>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {dados.locais
              .filter((l) => indicesDoLocal(l.codigo).length)
              .map((l) => {
                const ids = indicesDoLocal(l.codigo);
                const todos = ids.every((i) => sel.has(i));
                return (
                  <li key={l.codigo} className="cartao p-3">
                    <button
                      type="button"
                      onClick={() => alternarLocal(l.codigo)}
                      aria-pressed={todos}
                      className="mb-2 block w-full text-left text-sm font-semibold leading-tight hover:underline"
                      title="Selecionar todas as seções deste local"
                    >
                      {nomeLocal(l.nome)}
                      <span className="block text-xs font-normal text-apagado">
                        {ids.length} seções · {inteiro(ids.reduce((a, i) => a + S[i].aptosGer, 0))} eleitores
                      </span>
                    </button>
                    <div className="flex flex-wrap gap-1.5">
                      {ids.map((i) => {
                        const v = valores[i];
                        const c = cor(v);
                        const tarefas = tarefasPorSecao[S[i].id] ?? 0;
                        return (
                          <button
                            key={S[i].id}
                            type="button"
                            onClick={() => alternar(i)}
                            aria-pressed={sel.has(i)}
                            aria-label={`Seção ${S[i].numero}: ${v === null ? 'sem dado' : m.formato(v)}${tarefas ? `, ${tarefas} tarefa(s)` : ''}`}
                            title={`Seção ${S[i].numero} · ${v === null ? 'sem dado' : m.formato(v)}`}
                            className={`relative flex h-11 w-11 items-center justify-center rounded text-xs font-semibold tabular-nums ${
                              sel.has(i) ? 'ring-2 ring-tinta ring-offset-1 ring-offset-superficie' : ''
                            }`}
                            style={{ background: c.fundo, color: c.claro ? 'var(--superficie)' : 'var(--tinta)' }}
                          >
                            {S[i].numero}
                            {tarefas > 0 && (
                              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-alerta px-1 text-[10px] text-white">
                                {tarefas}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </li>
                );
              })}
          </ul>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-apagado">
            <span>{definidos.length ? m.formato(min) : '—'}</span>
            <span
              className="h-2.5 w-36 rounded"
              style={{
                background:
                  m.escala === 'div' || m.escala === 'div_inv'
                    ? `linear-gradient(90deg, var(--frio), var(--grade), ${m.escala === 'div' ? 'var(--forte)' : 'var(--alerta)'})`
                    : `linear-gradient(90deg, var(--grade), ${m.escala === 'seq_inv' ? 'var(--alerta)' : 'var(--forte)'})`,
              }}
            />
            <span>{definidos.length ? m.formato(max) : '—'}</span>
            {foco !== null && valores[foco] !== null && (
              <span className="ml-2 text-tinta">
                Seção {S[foco].numero}: <b>{m.formato(valores[foco] as number)}</b>
              </span>
            )}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="chip min-h-9" onClick={() => setSel(new Set(S.map((_, i) => i)))}>
              Selecionar todas
            </button>
            <button type="button" className="chip min-h-9" onClick={() => setSel(new Set())} disabled={!sel.size}>
              Limpar seleção
            </button>
          </div>
        </div>

        <FichaRegiao
          titulo={tituloRegiao}
          secoes={idxRegiao}
          selecionadas={sel}
          remover={alternar}
          dados={dados}
          regiao={regiao}
          cidade={cidade}
          partido={P}
          usaGeral={usaGeral}
          linkTarefa={
            linkTarefas && sel.size === 1
              ? `${linkTarefas}?lugar=s:${S[idxRegiao[0]].id}`
              : linkTarefas && localUnico
                ? `${linkTarefas}?lugar=l:${localUnico.codigo}`
                : undefined
          }
        />
      </div>

      {sel.size > 0 && (
        <a
          href="#ficha"
          className="botao fixed inset-x-4 bottom-4 z-10 shadow-lg lg:hidden"
        >
          Ver ficha da região ({sel.size})
        </a>
      )}
    </div>
  );
}

function Barra({ rotulo, regiao, cidade, formato, maximo }: { rotulo: string; regiao: number | null; cidade: number | null; formato: (v: number) => string; maximo: number }) {
  const w = (v: number | null) => `${v === null || !maximo ? 0 : Math.max(2, Math.min(100, (100 * v) / maximo))}%`;
  return (
    <div className="mb-3">
      <p className="mb-1 text-xs text-apagado">{rotulo}</p>
      {[
        ['Região', regiao, 'var(--forte)'],
        ['Cidade', cidade, 'var(--apagado)'],
      ].map(([t, v, c]) => (
        <div key={t as string} className="grid grid-cols-[52px_1fr_64px] items-center gap-2 text-xs">
          <span className="text-apagado">{t as string}</span>
          <span className="h-2.5 overflow-hidden rounded bg-grade">
            <i className="block h-full" style={{ width: w(v as number | null), background: c as string }} />
          </span>
          <span className="text-right font-semibold tabular-nums">{v === null ? '—' : formato(v as number)}</span>
        </div>
      ))}
    </div>
  );
}

function FichaRegiao({
  titulo,
  secoes,
  selecionadas,
  remover,
  dados,
  regiao,
  cidade,
  partido,
  usaGeral,
  linkTarefa,
}: {
  linkTarefa?: string;
  titulo: string;
  secoes: number[];
  selecionadas: Set<number>;
  remover: (i: number) => void;
  dados: DadosMapa;
  regiao: Agregado;
  cidade: Agregado;
  partido: string;
  usaGeral: boolean;
}) {
  const S = dados.secoes;
  const v = selecionadas.size ? veredito(regiao, cidade, partido, usaGeral) : null;

  const quemVota = dados.partidos
    .map((p, k) => {
      const reg = secoes.reduce((a, i) => a + dados.votosPartidoSecao[k][i], 0);
      const tot = dados.votosPartidoSecao[k].reduce((a, b) => a + b, 0);
      return { p, reg, pctReg: regiao.validos ? (100 * reg) / regiao.validos : 0, ix: indiceTerritorio(reg, regiao.validos, tot, cidade.validos) };
    })
    .filter((x) => x.reg > 0)
    .sort((a, b) => b.pctReg - a.pctReg)
    .slice(0, 6);

  const candidatosFortes = dados.candidatos
    .map((c) => {
      const vs = dados.votosCandidatoSecao[c.numero] ?? [];
      const reg = secoes.reduce((a, i) => a + (vs[i] ?? 0), 0);
      return { ...c, reg, ix: indiceTerritorio(reg, regiao.validos, c.votos, cidade.validos) };
    })
    .filter((c) => c.reg >= 10)
    .sort((a, b) => b.reg - a.reg)
    .slice(0, 5);

  const maxIx = Math.max(1.5, ...quemVota.map((x) => x.ix ?? 0));

  return (
    <aside id="ficha" className="cartao scroll-mt-4 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:overflow-y-auto" aria-live="polite">
      <h2 className="text-xs font-semibold text-apagado">Ficha da região</h2>
      <p className="mb-2 text-base font-semibold leading-tight">{titulo}</p>
      {selecionadas.size > 0 && (
        <div className="mb-3 flex flex-wrap gap-1">
          {[...selecionadas].sort((a, b) => S[a].numero - S[b].numero).map((i) => (
            <button key={i} type="button" className="chip" onClick={() => remover(i)} aria-label={`Tirar a seção ${S[i].numero}`}>
              {S[i].numero} ×
            </button>
          ))}
        </div>
      )}

      {v ? (
        <div className={`mb-3 rounded border-l-4 bg-suave px-3 py-2 text-sm ${v.positivo ? 'border-forte' : 'border-alerta'}`}>
          <p className="font-semibold">{v.titulo}</p>
          <p>{v.texto}</p>
          {v.instavel && <p className="mt-1 text-xs text-apagado">Menos de 4 seções: leitura instável, use com cuidado.</p>}
        </div>
      ) : (
        <p className="mb-3 text-sm text-apagado">Toque nas seções (ou no nome de um local) para montar uma região e ver o veredito.</p>
      )}
      {linkTarefa && (
        <a href={linkTarefa} className="botao-secundario mb-3 w-full">
          Criar tarefa aqui
        </a>
      )}

      {usaGeral ? (
        <Barra rotulo={`Força do ${partido} na eleição geral`} regiao={regiao.participacaoGer} cidade={cidade.participacaoGer} formato={(x) => pct(x)} maximo={Math.max(regiao.participacaoGer, cidade.participacaoGer) * 1.2} />
      ) : (
        <Barra rotulo={`Votos do ${partido} (vereador)`} regiao={regiao.forca} cidade={cidade.forca} formato={(x) => pct(x)} maximo={Math.max(regiao.forca, cidade.forca) * 1.2} />
      )}
      <Barra rotulo="Abstenção" regiao={regiao.abstencao} cidade={cidade.abstencao} formato={(x) => pct(x)} maximo={Math.max(regiao.abstencao, cidade.abstencao) * 1.2} />
      <Barra rotulo="Idade média" regiao={regiao.idade} cidade={cidade.idade} formato={(x) => `${decimal(x)} anos`} maximo={80} />
      <Barra rotulo="Ensino superior" regiao={regiao.superior} cidade={cidade.superior} formato={(x) => pct(x)} maximo={Math.max(regiao.superior ?? 0, cidade.superior ?? 0) * 1.2} />

      <h3 className="mb-1 mt-4 text-xs font-semibold text-apagado">Quem vota ali (vereador, última municipal)</h3>
      <ul className="mb-3 space-y-1">
        {quemVota.map((x) => (
          <li key={x.p} className="grid grid-cols-[1fr_80px_48px] items-center gap-2 text-xs">
            <span className="truncate">{siglaExibicao(x.p)} · {pct(x.pctReg)}</span>
            <span className="h-2 overflow-hidden rounded bg-grade">
              <i className="block h-full bg-forte" style={{ width: `${Math.min(100, (100 * (x.ix ?? 0)) / maxIx)}%` }} />
            </span>
            <span className="text-right font-semibold tabular-nums" title="Índice de território">{x.ix === null ? '—' : decimal(x.ix, 2)}</span>
          </li>
        ))}
      </ul>
      {candidatosFortes.length > 0 && (
        <>
          <h3 className="mb-1 text-xs font-semibold text-apagado">Candidatos mais votados aqui</h3>
          <ul className="mb-3 space-y-1 text-xs">
            {candidatosFortes.map((c) => (
              <li key={c.numero} className="flex justify-between gap-2">
                <span className="truncate">{nomeProprio(c.nome)} ({siglaExibicao(c.partido)})</span>
                <span className="shrink-0 tabular-nums">{inteiro(c.reg)} · índice {c.ix === null ? '—' : decimal(c.ix, 2)}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <details className="border-t border-linha pt-2">
        <summary className="cursor-pointer text-sm font-semibold">Detalhe técnico</summary>
        <table className="tabela mt-2 text-xs">
          <tbody>
            {[
              ['Seções', inteiro(regiao.secoes)],
              ['Aptos (municipal)', inteiro(regiao.aptosMun)],
              ['Votaram (municipal)', inteiro(regiao.compMun)],
              ['Faltaram votar', inteiro(regiao.ausentes)],
              ['Abstenção', pct(regiao.abstencao)],
              ['Votos válidos de vereador', inteiro(regiao.validos)],
              [`Votos do ${partido} (vereador)`, inteiro(regiao.votosPartido)],
              [`Força do ${partido}`, pct(regiao.forca)],
              [`Votos do ${partido} (deputados)`, inteiro(regiao.votosGer)],
              ['Participação na geral', pct(regiao.participacaoGer)],
              ['Eleitores novos', inteiro(regiao.eleitoresNovos)],
            ].map(([a, b]) => (
              <tr key={a}>
                <td className="text-apagado">{a}</td>
                <td className="num font-semibold">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-apagado">
          Tudo é agregado por seção. Perfil é do eleitorado inscrito, inclusive quem faltou. Voto de deputado não se
          transfere para vereador. Atribuir a uma pessoa o padrão da seção é erro de método e viola a LGPD.
        </p>
      </details>
    </aside>
  );
}
