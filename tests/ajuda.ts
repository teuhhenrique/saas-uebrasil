import { comoSistema, comoUsuario, type Db } from '@/lib/db';

process.env.DATABASE_URL ??= `${process.env.PG_BASE_URL ?? 'postgres://postgres:postgres@localhost:5432'}/mapa_da_chapa_teste`;

let n = 0;
export async function criarUsuario(nome: string): Promise<string> {
  n += 1;
  const email = `${nome.toLowerCase().replace(/\W+/g, '')}.${Date.now()}.${n}@teste.local`;
  return comoSistema(async (db) => {
    const r = await db.query(
      `insert into auth.users (email, raw_user_meta_data) values ($1, jsonb_build_object('nome', $2::text)) returning id`,
      [email, nome],
    );
    return r.rows[0].id as string;
  });
}

export async function emailDe(uid: string): Promise<string> {
  return comoSistema(async (db) => (await db.query('select email from auth.users where id = $1', [uid])).rows[0].email);
}

export async function garantirMunicipio(codigo = 65293) {
  await comoSistema((db) =>
    db.query(
      `insert into municipios (codigo_tse, nome, uf, cadeiras) values ($1, 'Iracemápolis', 'SP', 11) on conflict do nothing`,
      [codigo],
    ),
  );
}

export const como = <T>(uid: string, fn: (db: Db) => Promise<T>) => comoUsuario(uid, fn);

export async function criarOrg(uid: string, tipo: 'diretorio' | 'campanha', nome: string, partido = 'PSB', pai?: string) {
  return como(uid, async (db) => {
    const r = await db.query('select criar_organizacao($1, $2, $3, 65293, $4) as id', [tipo, nome, partido, pai ?? null]);
    return r.rows[0].id as string;
  });
}

export async function convidar(uid: string, org: string, papel: string, email?: string) {
  return como(uid, async (db) => {
    const r = await db.query(
      `insert into convites (org_id, papel, email, criado_por) values ($1, $2, $3, auth.uid()) returning token`,
      [org, papel, email ?? null],
    );
    return r.rows[0].token as string;
  });
}

export async function aceitar(uid: string, token: string) {
  return como(uid, async (db) => (await db.query('select aceitar_convite($1) as org', [token])).rows[0].org as string);
}
