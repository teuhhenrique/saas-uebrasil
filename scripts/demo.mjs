// Cria uma conta de demonstração no banco LOCAL: diretório do PSB em Iracemápolis, 2 campanhas,
// 12 pré-candidatos fictícios (com a cota de gênero furada de propósito) e algumas tarefas.
// Uso: DATABASE_URL=... node scripts/demo.mjs      (só funciona com AUTH_MODE=local)
import { randomBytes, scryptSync } from 'node:crypto';
import pg from 'pg';

const url = process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/mapa_da_chapa';
const EMAIL = 'demo@mapadachapa.local';
const SENHA = 'demonstracao123';
const c = new pg.Client({ connectionString: url });
await c.connect();

const hash = (s) => {
  const sal = randomBytes(16);
  return `scrypt$${sal.toString('hex')}$${scryptSync(s, sal, 64).toString('hex')}`;
};
const como = async (uid, sql, params = []) => {
  await c.query('begin');
  await c.query('set local role authenticated');
  await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: uid })]);
  try {
    const r = await c.query(sql, params);
    await c.query('commit');
    return r;
  } catch (e) {
    await c.query('rollback');
    throw e;
  }
};

try {
  const existe = await c.query('select id from auth.users where email = $1', [EMAIL]);
  if (existe.rowCount) {
    console.log(`A demonstração já existe. Entre com ${EMAIL} / ${SENHA}`);
    process.exit(0);
  }
  const uid = (await c.query(
    `insert into auth.users (email, encrypted_password, raw_user_meta_data) values ($1, $2, '{"nome":"Matheus (demonstração)"}') returning id`,
    [EMAIL, hash(SENHA)],
  )).rows[0].id;
  const org = (await como(uid, `select criar_organizacao('diretorio', 'Diretório PSB Iracemápolis (demo)', 'PSB', 65293) as id`)).rows[0].id;
  await como(uid, 'update organizacoes set meta_cadeiras = 2 where id = $1', [org]);
  const campA = (await como(uid, `select criar_organizacao('campanha', 'Campanha Saúde', '', 0, $1) as id`, [org])).rows[0].id;
  const campB = (await como(uid, `select criar_organizacao('campanha', 'Campanha Juventude', '', 0, $1) as id`, [org])).rows[0].id;

  const locais = (await c.query('select local_codigo, array_agg(id order by numero) ids from secoes where municipio_id = 65293 group by 1 order by 1')).rows;
  const nomes = [
    ['Maria Aparecida', 'feminino'], ['Joana Lima', 'feminino'], ['Rosa Teixeira', 'feminino'],
    ['João Batista', 'masculino'], ['Pedro Henrique', 'masculino'], ['Carlos Alberto', 'masculino'],
    ['Antônio Souza', 'masculino'], ['Luiz Fernando', 'masculino'], ['Marcos Paulo', 'masculino'],
    ['Rafael Gomes', 'masculino'], ['Tiago Martins', 'masculino'], ['André Ribeiro', 'masculino'],
  ];
  for (let i = 0; i < nomes.length; i++) {
    const l = locais[i % locais.length];
    const ids = l.ids.slice(0, 2 + (i % 3)).map(Number);
    await como(uid,
      `insert into pre_candidatos (org_id, campanha_id, nome, genero, meta_votos, secoes) values ($1, $2, $3, $4, $5, $6)`,
      [org, i < 3 ? campA : i < 6 ? campB : null, nomes[i][0], nomes[i][1], 120 + 20 * (i % 5), ids]);
  }
  const s103 = (await c.query('select id from secoes where municipio_id = 65293 and numero = 103')).rows[0].id;
  await como(uid,
    `insert into tarefas (org_id, titulo, responsavel_id, prazo, recorrencia, secao_id, prioridade)
     values ($1, 'Caminhada na seção 103', $2, current_date, 'semanal', $3, 'alta'),
            ($1, 'Reunião da chapa', $2, current_date + 2, 'nenhuma', null, 'media')`,
    [org, uid, s103]);
  console.log(`Pronto. Entre em http://localhost:3000 com ${EMAIL} / ${SENHA}`);
} finally {
  await c.end();
}
