import 'server-only';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { exigirUsuario } from '@/lib/auth';
import { comoUsuario } from '@/lib/db';
import type { Papel, TipoOrg } from '@/lib/permissoes';

export type OrgResumo = {
  id: string;
  tipo: TipoOrg;
  nome: string;
  partido: string;
  municipio_id: number;
  municipio: string;
  uf: string;
  cadeiras: number;
  meta_cadeiras: number;
  plano: string;
  papel: Papel | null; // papel efetivo (presidente do diretório conta como presidente da campanha)
  pai_id: string | null;
  pai_nome: string | null;
};

const SELECT_ORG = `
  select o.id, o.tipo, o.nome, o.partido, o.municipio_id, m.nome as municipio, m.uf, m.cadeiras,
         o.meta_cadeiras, o.plano,
         case when presidente_de(o.id) then 'presidente'::papel_membro else papel_em(o.id) end as papel,
         c.pai_id, p.nome as pai_nome
  from organizacoes o
  join municipios m on m.codigo_tse = o.municipio_id
  left join conexoes c on c.filha_id = o.id
  left join organizacoes p on p.id = c.pai_id`;

export async function minhasOrgs(uid: string): Promise<OrgResumo[]> {
  return comoUsuario(uid, async (db) => (await db.query(`${SELECT_ORG} order by o.tipo, o.nome`)).rows);
}

// cache: o layout e a página pedem a mesma organização na mesma requisição; vai ao banco uma vez só.
export const obterOrg = cache(async function obterOrg(uid: string, orgId: string): Promise<OrgResumo | null> {
  if (!/^[0-9a-f-]{36}$/.test(orgId)) return null;
  return comoUsuario(uid, async (db) => (await db.query(`${SELECT_ORG} where o.id = $1`, [orgId])).rows[0] ?? null);
});

export type Membro = { user_id: string; nome: string; email: string | null; papel: Papel; criado_em: Date };

export async function membrosDe(uid: string, orgId: string): Promise<Membro[]> {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select mb.user_id, coalesce(nullif(p.nome, ''), p.email, 'Sem nome') as nome, p.email, mb.papel, mb.criado_em
         from membros mb left join perfis p on p.id = mb.user_id
         where mb.org_id = $1 order by mb.papel, nome`,
        [orgId],
      )
    ).rows,
  );
}

export type Convite = {
  id: string;
  token: string;
  papel: Papel;
  email: string | null;
  usos: number;
  usos_max: number;
  expira_em: Date;
};

export async function convitesAtivos(uid: string, orgId: string): Promise<Convite[]> {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select id, token, papel, email, usos, usos_max, expira_em from convites
         where org_id = $1 and not revogado and usos < usos_max and expira_em > now()
         order by criado_em desc`,
        [orgId],
      )
    ).rows,
  );
}

export async function campanhasDaChapa(uid: string, diretorioId: string) {
  return comoUsuario(uid, async (db) =>
    (
      await db.query(
        `select o.id, o.nome, (select count(*)::int from membros m where m.org_id = o.id) as membros
         from conexoes c join organizacoes o on o.id = c.filha_id
         where c.pai_id = $1 order by o.nome`,
        [diretorioId],
      )
    ).rows as { id: string; nome: string; membros: number }[],
  );
}

export async function listarMunicipios(uid: string) {
  return comoUsuario(uid, async (db) =>
    (await db.query('select codigo_tse, nome, uf, cadeiras from municipios order by uf, nome')).rows as {
      codigo_tse: number;
      nome: string;
      uf: string;
      cadeiras: number;
    }[],
  );
}

/** Para as páginas dentro de /org/[id]: usuário logado + organização visível, ou 404. */
export async function contextoOrg(params: Promise<{ id: string }>) {
  const { id } = await params;
  const u = await exigirUsuario();
  const org = await obterOrg(u.id, id);
  if (!org) notFound();
  return { u, org, id };
}

export async function meuNome(uid: string): Promise<string> {
  return comoUsuario(uid, async (db) => {
    const r = await db.query(`select coalesce(nullif(nome, ''), split_part(email, '@', 1)) as nome from perfis where id = auth.uid()`);
    return (r.rows[0]?.nome as string) ?? '';
  });
}
