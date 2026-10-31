import 'server-only';
import { comoUsuario } from '@/lib/db';

export type PreCandidatoLinha = {
  id: string;
  org_id: string;
  campanha_id: string | null;
  campanha_nome: string | null;
  user_id: string | null;
  usuario_nome: string | null;
  nome: string;
  genero: 'feminino' | 'masculino';
  meta_votos: number;
  secoes: number[];
};

/** Pré-candidatos visíveis na organização: na chapa, todos dela; numa campanha, os ligados a ela. */
export async function preCandidatos(uid: string, orgId: string): Promise<PreCandidatoLinha[]> {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select p.id, p.org_id, p.campanha_id, c.nome as campanha_nome, p.user_id,
                coalesce(nullif(u.nome, ''), u.email) as usuario_nome, p.nome, p.genero, p.meta_votos, p.secoes
         from pre_candidatos p
         left join organizacoes c on c.id = p.campanha_id
         left join perfis u on u.id = p.user_id
         where p.ativo and (p.org_id = $1 or p.campanha_id = $1)
         order by p.nome`,
        [orgId],
      )
    ).rows.map((r) => ({ ...r, secoes: (r.secoes as string[]).map(Number) })),
  );
}

export async function territorioDoCandidato(uid: string, orgId: string): Promise<Set<number> | null> {
  return comoUsuario(uid, async (db) => {
    const r = await db.query(
      `select secoes from pre_candidatos where user_id = auth.uid() and ativo and (org_id = $1 or campanha_id = $1)`,
      [orgId],
    );
    if (!r.rowCount) return null;
    return new Set(r.rows.flatMap((x) => (x.secoes as string[]).map(Number)));
  });
}

export async function secoesDaChapa(uid: string, municipio: number) {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select s.id, s.numero, s.local_codigo as local, coalesce(m.comparecimento_ger, m.comparecimento_mun, 0) as comparecimento
         from secoes s join metricas_secao m on m.secao_id = s.id
         where s.municipio_id = $1 order by s.local_codigo, s.numero`,
        [municipio],
      )
    ).rows.map((r) => ({ id: Number(r.id), numero: r.numero, local: r.local, comparecimento: r.comparecimento })),
  );
}

export const CORTE_TALENTO_Z = 2.6;

/** Banco de talentos: candidatos da última municipal com voto concentrado (z > 2,6) e sem mandato. */
export async function bancoDeTalentos(uid: string, municipio: number) {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select c.numero, c.nome, c.partido, c.votos, k.z, k.secoes_efetivas
         from candidatos c
         join concentracao_candidatos k on k.eleicao_id = c.eleicao_id and k.municipio_id = c.municipio_id
              and k.cargo = c.cargo and k.numero = c.numero
         where c.municipio_id = $1 and c.cargo = 'vereador' and c.eleito is not true and k.z > $2
           and c.eleicao_id = (select max(eleicao_municipal) from metricas_secao where municipio_id = $1)
         order by c.votos desc limit 30`,
        [municipio, CORTE_TALENTO_Z],
      )
    ).rows.map((r) => ({ ...r, z: Number(r.z), secoes_efetivas: Number(r.secoes_efetivas) })) as {
      numero: number;
      nome: string;
      partido: string;
      votos: number;
      z: number;
      secoes_efetivas: number;
    }[],
  );
}

/** Pessoas que podem ser vinculadas a um pré-candidato: membros da chapa e das campanhas dela. */
export async function pessoasVinculaveis(uid: string, orgId: string) {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select distinct m.user_id, coalesce(nullif(p.nome, ''), p.email) as nome
         from membros m left join perfis p on p.id = m.user_id
         where m.org_id = $1 or m.org_id in (select filha_id from conexoes where pai_id = $1)
         order by nome`,
        [orgId],
      )
    ).rows as { user_id: string; nome: string }[],
  );
}
