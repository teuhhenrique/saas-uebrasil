import 'server-only';
import { comoUsuario } from '@/lib/db';
import type { SecaoMapa } from '@/lib/eleitoral/territorio';

export type Local = { codigo: number; nome: string; endereco: string | null };
export type CandidatoMapa = { numero: number; nome: string; partido: string; votos: number; eleito: boolean | null; z: number | null };

export type DadosMapa = {
  eleicaoMunicipal: string | null;
  eleicaoGeral: string | null;
  locais: Local[];
  secoes: SecaoMapa[];
  // extras por seção, alinhados com `secoes`
  abstGer: (number | null)[];
  partidos: string[];
  votosPartidoSecao: number[][]; // [partido][seção], vereador municipal
  candidatos: CandidatoMapa[];
  votosCandidatoSecao: Record<number, number[]>;
};

const n = (v: unknown) => (v === null || v === undefined ? null : Number(v));

export async function dadosDoMapa(uid: string, municipio: number, partido: string): Promise<DadosMapa> {
  return comoUsuario(uid, async (db) => {
    const sec = await db.query(
      `select s.id, s.numero, s.local_codigo as local, m.aptos_mun, m.comparecimento_mun, m.ausentes_mun,
              m.validos_vereador, m.aptos_ger, m.comparecimento_ger, m.abstencao_ger, m.eleicao_municipal, m.eleicao_geral,
              p.idade_media, p.pct_superior, p.pct_feminino, p.pct_ate_29, p.pct_60_mais,
              coalesce(f.votos_mun, 0) as votos_mun, coalesce(f.votos_ger, 0) as votos_ger, f.score
       from secoes s
       join metricas_secao m on m.secao_id = s.id
       left join perfil_secao p on p.secao_id = s.id
       left join forca_partido_secao f on f.secao_id = s.id and f.partido = $2
       where s.municipio_id = $1
       order by s.local_codigo, s.numero`,
      [municipio, partido.toUpperCase()],
    );
    const secoes: SecaoMapa[] = sec.rows.map((r) => ({
      id: Number(r.id),
      numero: r.numero,
      local: r.local,
      aptosMun: r.aptos_mun ?? 0,
      compMun: r.comparecimento_mun ?? 0,
      ausMun: r.ausentes_mun ?? 0,
      validos: r.validos_vereador ?? 0,
      aptosGer: r.aptos_ger ?? 0,
      compGer: r.comparecimento_ger ?? 0,
      idade: n(r.idade_media),
      superior: n(r.pct_superior),
      feminino: n(r.pct_feminino),
      ate29: n(r.pct_ate_29),
      mais60: n(r.pct_60_mais),
      votosPartido: r.votos_mun,
      votosGer: r.votos_ger,
      score: n(r.score),
    }));
    const pos = new Map(secoes.map((s, i) => [s.id, i]));

    const locais = (
      await db.query('select codigo, nome, endereco from locais_votacao where municipio_id = $1 order by nome', [municipio])
    ).rows as Local[];

    const fp = await db.query(
      `select secao_id, partido, votos_mun from forca_partido_secao where municipio_id = $1 and votos_mun > 0`,
      [municipio],
    );
    const partidos = [...new Set(fp.rows.map((r) => r.partido as string))].sort();
    const votosPartidoSecao = partidos.map(() => secoes.map(() => 0));
    for (const r of fp.rows) {
      const i = pos.get(Number(r.secao_id));
      if (i !== undefined) votosPartidoSecao[partidos.indexOf(r.partido)][i] = r.votos_mun;
    }

    const eMun = sec.rows[0]?.eleicao_municipal ?? null;
    const cand = await db.query(
      `select c.numero, c.nome, c.partido, c.votos, c.eleito, k.z
       from candidatos c
       left join concentracao_candidatos k on k.eleicao_id = c.eleicao_id and k.municipio_id = c.municipio_id
            and k.cargo = c.cargo and k.numero = c.numero
       where c.municipio_id = $1 and c.eleicao_id = $2 and c.cargo = 'vereador'
       order by c.votos desc`,
      [municipio, eMun],
    );
    const vc = await db.query(
      `select secao_id, nr_votavel, votos from resultados_secao
       where municipio_id = $1 and eleicao_id = $2 and cargo = 'vereador' and tipo = 'nominal'`,
      [municipio, eMun],
    );
    const votosCandidatoSecao: Record<number, number[]> = {};
    for (const r of vc.rows) {
      const i = pos.get(Number(r.secao_id));
      if (i === undefined) continue;
      (votosCandidatoSecao[r.nr_votavel] ??= secoes.map(() => 0))[i] = r.votos;
    }

    return {
      eleicaoMunicipal: eMun,
      eleicaoGeral: sec.rows[0]?.eleicao_geral ?? null,
      locais,
      secoes,
      abstGer: sec.rows.map((r) => n(r.abstencao_ger)),
      partidos,
      votosPartidoSecao,
      candidatos: cand.rows.map((r) => ({ ...r, z: n(r.z) })),
      votosCandidatoSecao,
    };
  });
}

export type DadosCadeiras = {
  eleicao: string | null;
  cadeiras: number;
  votosPorPartido: Record<string, number>;
  candidatosPorPartido: Record<string, number[]>;
  nomesCandidatos: Record<string, { nome: string; votos: number }[]>;
  federacoes: { sigla: string; nome: string; partidos: string[] }[];
  federacoesNaoVigentes: { sigla: string; nome: string; partidos: string[]; situacao: string }[];
  oficiais: { unidade: string; partidos: string[]; votos: number; cadeiras: number }[];
};

export async function dadosCadeiras(uid: string, municipio: number): Promise<DadosCadeiras> {
  return comoUsuario(uid, async (db) => {
    const m = (await db.query('select cadeiras from municipios where codigo_tse = $1', [municipio])).rows[0];
    const e = (
      await db.query(
        `select eleicao_municipal from metricas_secao where municipio_id = $1 and eleicao_municipal is not null limit 1`,
        [municipio],
      )
    ).rows[0]?.eleicao_municipal ?? null;
    const votos = await db.query(
      `select partido, sum(votos)::int as votos from resultados_secao
       where municipio_id = $1 and eleicao_id = $2 and cargo = 'vereador' and tipo in ('nominal', 'legenda')
       group by partido`,
      [municipio, e],
    );
    const cand = await db.query(
      `select partido, nome, votos from candidatos where municipio_id = $1 and eleicao_id = $2 and cargo = 'vereador'
       order by votos desc`,
      [municipio, e],
    );
    const fed = (await db.query('select sigla, nome, partidos, situacao from federacoes order by sigla')).rows;
    const of = await db.query(
      'select unidade, partidos, votos, cadeiras from cadeiras_oficiais where municipio_id = $1 and eleicao_id = $2 order by votos desc',
      [municipio, e],
    );
    const candidatosPorPartido: Record<string, number[]> = {};
    const nomesCandidatos: Record<string, { nome: string; votos: number }[]> = {};
    for (const r of cand.rows) {
      (candidatosPorPartido[r.partido] ??= []).push(r.votos);
      (nomesCandidatos[r.partido] ??= []).push({ nome: r.nome, votos: r.votos });
    }
    return {
      eleicao: e,
      cadeiras: m?.cadeiras ?? 0,
      votosPorPartido: Object.fromEntries(votos.rows.map((r) => [r.partido, r.votos])),
      candidatosPorPartido,
      nomesCandidatos,
      federacoes: fed.filter((f) => /^vigente/i.test(f.situacao)),
      federacoesNaoVigentes: fed.filter((f) => !/^vigente/i.test(f.situacao)),
      oficiais: of.rows,
    };
  });
}
