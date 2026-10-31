'use client';

import { useMemo, useState } from 'react';
import {
  DESCRICAO_REGRA,
  calcularCadeiras,
  montarUnidades,
  votosParaMaisUmaCadeira,
  type Entrada,
  type RegraSobras,
} from '@/lib/eleitoral/cadeiras';
import { decimal, inteiro } from '@/lib/formato';
import { siglaExibicao } from '@/lib/nomes';

type Federacao = { sigla: string; nome: string; partidos: string[]; situacao?: string };

export function Simulador({
  cadeirasMunicipio,
  ano,
  votosPorPartido,
  candidatosPorPartido,
  federacoes,
  federacoesNaoVigentes,
  oficiais,
  partidoOrg,
}: {
  cadeirasMunicipio: number;
  ano: string;
  votosPorPartido: Record<string, number>;
  candidatosPorPartido: Record<string, number[]>;
  federacoes: Federacao[];
  federacoesNaoVigentes: Federacao[];
  oficiais: { unidade: string; partidos: string[]; votos: number; cadeiras: number }[];
  partidoOrg: string;
}) {
  const todas = [...federacoes, ...federacoesNaoVigentes];
  const [regra, setRegra] = useState<RegraSobras>('stf_2024');
  const [cadeiras, setCadeiras] = useState(cadeirasMunicipio);
  const [oficialTxt, setOficialTxt] = useState('');
  const [ativas, setAtivas] = useState<Set<string>>(new Set(federacoes.map((f) => f.sigla)));
  const [ajustes, setAjustes] = useState<Record<string, number>>({});
  const [extras, setExtras] = useState<{ partido: string; votos: number }[]>([]);
  const [novoPartido, setNovoPartido] = useState(votosPorPartido[partidoOrg.toUpperCase()] ? '' : partidoOrg.toUpperCase());
  const [novoVotos, setNovoVotos] = useState('');

  const entrada: Entrada = useMemo(() => {
    const votos: Record<string, number> = { ...votosPorPartido };
    for (const x of extras) votos[x.partido] = (votos[x.partido] ?? 0) + x.votos;
    const unidades = montarUnidades(
      votos,
      todas.filter((f) => ativas.has(f.sigla)),
      candidatosPorPartido,
    ).map((u) => ({
      ...u,
      votos: Math.max(0, u.votos + (ajustes[u.id] ?? 0)),
      // unidade sem lista conhecida (hipotética) não tem limite de candidatos
      candidatos: u.candidatos && u.candidatos.length ? u.candidatos : undefined,
    }));
    const soma = Object.values(ajustes).reduce((a, b) => a + b, 0) + extras.reduce((a, x) => a + x.votos, 0);
    const oficial = Number(oficialTxt.replace(/\D/g, ''));
    return { cadeiras, unidades, regra, votosValidos: oficial > 0 ? oficial + soma : undefined };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [votosPorPartido, candidatosPorPartido, extras, ativas, ajustes, oficialTxt, cadeiras, regra]);

  const r = useMemo(() => calcularCadeiras(entrada), [entrada]);
  const faltas = useMemo(
    () => Object.fromEntries(r.unidades.map((u) => [u.id, votosParaMaisUmaCadeira(entrada, u.id)])),
    [r, entrada],
  );
  const mudou = Object.values(ajustes).some((v) => v !== 0) || extras.length > 0 || cadeiras !== cadeirasMunicipio;
  const divergeOficial =
    oficiais.length > 0 && !mudou && oficiais.some((o) => (r.unidades.find((u) => u.id === o.unidade)?.cadeiras ?? 0) !== o.cadeiras);
  const minha = r.unidades.find((u) => u.partidos.includes(partidoOrg.toUpperCase()));

  const ajustar = (id: string, v: number) => setAjustes({ ...ajustes, [id]: v });

  return (
    <div className="space-y-4">
      <p className="aviso">
        A regra das sobras para 2028 precisa de validação de um advogado eleitoral. As duas leituras estão disponíveis
        abaixo.
      </p>

      <section className="cartao grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block">
          <span className="rotulo">Cadeiras na Câmara</span>
          <input type="number" min={1} max={55} className="campo" value={cadeiras} onChange={(e) => setCadeiras(Math.max(1, Number(e.target.value) || 1))} />
        </label>
        <label className="block">
          <span className="rotulo">Votos válidos oficiais (ata) — opcional</span>
          <input inputMode="numeric" className="campo" placeholder={inteiro(r.votosValidos)} value={oficialTxt} onChange={(e) => setOficialTxt(e.target.value)} />
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="rotulo">Regra das sobras</legend>
          <div className="flex flex-wrap gap-2">
            {(['stf_2024', 'lei_14211'] as RegraSobras[]).map((x) => (
              <label key={x} className={`chip min-h-11 cursor-pointer gap-2 ${regra === x ? 'border-forte font-semibold' : ''}`}>
                <input type="radio" name="regra" checked={regra === x} onChange={() => setRegra(x)} />
                {x === 'stf_2024' ? 'Leitura do STF (2024) — padrão' : 'Lei 14.211 sem a decisão do STF'}
              </label>
            ))}
          </div>
          <p className="mt-1 text-xs text-apagado">{DESCRICAO_REGRA[regra]}</p>
        </fieldset>
        <fieldset className="sm:col-span-2 lg:col-span-4">
          <legend className="rotulo">Federações (partidos federados somam votos)</legend>
          <div className="flex flex-wrap gap-2">
            {todas.map((f) => (
              <label key={f.sigla} className={`chip min-h-11 cursor-pointer gap-2 ${ativas.has(f.sigla) ? 'border-forte' : ''}`}>
                <input
                  type="checkbox"
                  checked={ativas.has(f.sigla)}
                  onChange={() => {
                    const n = new Set(ativas);
                    if (n.has(f.sigla)) n.delete(f.sigla);
                    else n.add(f.sigla);
                    setAtivas(n);
                    setAjustes({});
                  }}
                />
                {f.sigla} ({f.partidos.map(siglaExibicao).join(' + ')})
                {f.situacao && !/^vigente/i.test(f.situacao) && <span className="text-apagado">· {f.situacao}</span>}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      <section className="grid grid-cols-2 gap-px overflow-hidden rounded border border-linha bg-linha text-sm sm:grid-cols-5">
        {[
          ['Votos válidos', inteiro(r.votosValidos)],
          ['Quociente eleitoral', inteiro(r.quocienteEleitoral)],
          ['Piso da unidade (80%)', decimal(r.barreiraUnidade)],
          ['Piso do candidato (20%)', decimal(r.barreiraCandidatoSobras)],
          ['Média da última vaga', r.mediaDeCorte === null ? '—' : decimal(r.mediaDeCorte)],
        ].map(([a, b]) => (
          <div key={a} className="bg-superficie px-3 py-2">
            <p className="text-xs text-apagado">{a}</p>
            <p className="text-lg font-bold tabular-nums">{b}</p>
          </div>
        ))}
      </section>

      {minha && (
        <p className="cartao">
          <b>{minha.id}</b> {mudou ? 'nesta simulação' : `em ${ano}`}: {inteiro(minha.votos)} votos,{' '}
          <b>{minha.cadeiras} cadeira(s)</b>.{' '}
          {faltas[minha.id] !== null && <>Mais uma cadeira pede cerca de <b>{inteiro(faltas[minha.id]!)}</b> votos a mais.</>}
        </p>
      )}

      <section className="cartao overflow-x-auto">
        <h2 className="mb-2 font-semibold">Distribuição das {cadeiras} cadeiras</h2>
        <table className="tabela min-w-[680px]">
          <thead>
            <tr>
              <th>Unidade</th>
              <th className="num">Cadeiras</th>
              <th className="num">Somar votos</th>
              <th className="num">Faltam p/ +1</th>
              <th className="num">Votos</th>
              <th className="num">QP</th>
              <th className="num">Por quociente</th>
              <th className="num">Por sobra</th>
            </tr>
          </thead>
          <tbody>
            {r.unidades.map((u) => (
              <tr key={u.id} className={u.partidos.includes(partidoOrg.toUpperCase()) ? 'bg-suave' : ''}>
                <td>
                  <span className="font-medium">{siglaExibicao(u.id)}</span>
                  {u.partidos.length > 1 && <span className="block text-xs text-apagado">{u.partidos.map(siglaExibicao).join(' + ')}</span>}
                  {!u.passouBarreira80 && <span className="block text-xs text-alerta">abaixo do piso de 80%</span>}
                </td>
                <td className="num text-base font-bold">{u.cadeiras}</td>
                <td className="num">
                  <input
                    aria-label={`Somar votos a ${u.id}`}
                    type="number"
                    step={10}
                    className="campo w-24 py-1 text-right"
                    value={ajustes[u.id] ?? 0}
                    onChange={(e) => ajustar(u.id, Number(e.target.value) || 0)}
                  />
                </td>
                <td className="num">{faltas[u.id] === null ? '—' : inteiro(faltas[u.id]!)}</td>
                <td className="num">{inteiro(u.votos)}</td>
                <td className="num">{decimal(u.quocientePartidario, 2)}</td>
                <td className="num">{u.cadeirasQuociente}</td>
                <td className="num">{u.cadeirasSobras}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="block">
            <span className="rotulo">Simular chapa de outro partido</span>
            <input className="campo w-28" placeholder="Sigla" value={novoPartido} onChange={(e) => setNovoPartido(e.target.value.toUpperCase())} />
          </label>
          <label className="block">
            <span className="rotulo">Votos</span>
            <input className="campo w-28" inputMode="numeric" value={novoVotos} onChange={(e) => setNovoVotos(e.target.value)} />
          </label>
          <button
            type="button"
            className="botao-secundario"
            onClick={() => {
              const v = Number(novoVotos.replace(/\D/g, ''));
              if (novoPartido.length >= 2 && v > 0) {
                setExtras([...extras, { partido: novoPartido, votos: v }]);
                setNovoVotos('');
              }
            }}
          >
            Adicionar
          </button>
          {mudou && (
            <button type="button" className="chip min-h-11" onClick={() => { setAjustes({}); setExtras([]); setCadeiras(cadeirasMunicipio); }}>
              Voltar ao resultado de {ano}
            </button>
          )}
        </div>
        <p className="mt-2 text-xs text-apagado">
          Votos somados entram como votos da unidade (legenda); a conta é refeita inteira, inclusive o quociente.
          &quot;Faltam p/ +1&quot; é calculado do mesmo jeito.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="cartao">
          <h2 className="mb-2 font-semibold">Ordem das vagas</h2>
          <ol className="space-y-1 text-sm">
            {r.passos.map((p) => (
              <li key={p.ordem} className="flex justify-between gap-2 border-b border-grade py-1">
                <span>
                  {p.ordem}ª · {siglaExibicao(p.unidade)}
                </span>
                <span className="text-apagado">
                  {p.fase === 'quociente' ? 'quociente partidário' : p.fase === 'sobras' ? `sobra · média ${decimal(p.media!)}` : `etapa final · média ${decimal(p.media!)}`}
                </span>
              </li>
            ))}
          </ol>
          {r.avisos.map((a) => (
            <p key={a} className="aviso mt-2">
              {a}
            </p>
          ))}
        </div>
        {oficiais.length > 0 && (
          <div className="cartao">
            <h2 className="mb-2 font-semibold">Resultado oficial de {ano}</h2>
            <table className="tabela">
              <thead>
                <tr>
                  <th>Unidade</th>
                  <th className="num">Votos</th>
                  <th className="num">Oficial</th>
                  <th className="num">Simulação</th>
                </tr>
              </thead>
              <tbody>
                {oficiais.map((o) => {
                  const sim = r.unidades.find((u) => u.id === o.unidade)?.cadeiras ?? 0;
                  return (
                    <tr key={o.unidade}>
                      <td>{siglaExibicao(o.unidade)}</td>
                      <td className="num">{inteiro(o.votos)}</td>
                      <td className="num font-semibold">{o.cadeiras}</td>
                      <td className={`num ${sim !== o.cadeiras ? 'font-bold text-alerta' : ''}`}>{sim}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {divergeOficial && (
              <p className="aviso mt-2">
                Com os votos somados por seção, a conta não reproduz o resultado oficial (linhas em destaque). Isso indica
                diferença nos votos válidos da totalização oficial e está pendente de conferência na ata da apuração.
                Digite os votos válidos da ata acima para refazer a conta.
              </p>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
