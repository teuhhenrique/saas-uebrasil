import { beforeAll, describe, expect, it } from 'vitest';
import { comoSistema } from '@/lib/db';
import { aceitar, como, convidar, criarOrg, criarUsuario } from './ajuda';

let pres: string, chefeA: string, candA: string, outro: string, rua: string;
let chapa: string, campA: string, campB: string, secoes: number[];

const inserir = (uid: string, dados: Record<string, unknown>) =>
  como(uid, async (db) => {
    const cols = Object.keys(dados);
    return (
      await db.query(
        `insert into pre_candidatos (${cols.join(', ')}) values (${cols.map((_, i) => `$${i + 1}`).join(', ')}) returning id`,
        Object.values(dados),
      )
    ).rows[0].id as string;
  });
const nomesVistos = (uid: string) =>
  como(uid, async (db) => (await db.query('select nome from pre_candidatos order by nome')).rows.map((r) => r.nome));

beforeAll(async () => {
  [pres, chefeA, candA, outro, rua] = await Promise.all(['Pres', 'ChefeA', 'CandA', 'Outro', 'Rua'].map(criarUsuario));
  chapa = await criarOrg(pres, 'diretorio', 'Chapa PSB', 'PSB');
  campA = await criarOrg(pres, 'campanha', 'Campanha A', 'PSB', chapa);
  campB = await criarOrg(pres, 'campanha', 'Campanha B', 'PSB', chapa);
  await aceitar(chefeA, await convidar(pres, campA, 'chefe_campanha'));
  await aceitar(candA, await convidar(pres, campA, 'candidato'));
  await aceitar(rua, await convidar(pres, chapa, 'equipe'));
  secoes = await comoSistema(async (db) => (await db.query('select id from secoes order by numero limit 4')).rows.map((r) => Number(r.id)));
});

describe('pré-candidatos', () => {
  it('presidente cadastra e vê a chapa inteira', async () => {
    await inserir(pres, { org_id: chapa, campanha_id: campA, user_id: candA, nome: 'Ana A', genero: 'feminino', meta_votos: 400, secoes: [secoes[0], secoes[1], secoes[1]] });
    await inserir(pres, { org_id: chapa, campanha_id: campB, nome: 'Beto B', genero: 'masculino', meta_votos: 300, secoes: [secoes[2]] });
    await inserir(pres, { org_id: chapa, nome: 'Caio sem campanha', genero: 'masculino', meta_votos: 200 });
    expect(await nomesVistos(pres)).toEqual(['Ana A', 'Beto B', 'Caio sem campanha']);
    const ter = await como(pres, async (db) => (await db.query(`select secoes from pre_candidatos where nome = 'Ana A'`)).rows[0].secoes);
    expect(ter.map(Number)).toEqual([secoes[0], secoes[1]]); // duplicada removida
  });

  it('chefe vê e edita só a sua campanha', async () => {
    expect(await nomesVistos(chefeA)).toEqual(['Ana A']);
    const r = await como(chefeA, (db) => db.query(`update pre_candidatos set meta_votos = 999 where nome = 'Beto B'`));
    expect(r.rowCount).toBe(0);
    await como(chefeA, (db) => db.query(`update pre_candidatos set meta_votos = 450 where nome = 'Ana A'`));
    await expect(inserir(chefeA, { org_id: chapa, campanha_id: campB, nome: 'Intruso', genero: 'masculino' })).rejects.toThrow(/row-level security/);
    await expect(inserir(chefeA, { org_id: chapa, campanha_id: campA, nome: 'Dani A', genero: 'feminino' })).resolves.toBeTypeOf('string');
  });

  it('candidata vê só a própria meta e não edita', async () => {
    expect(await nomesVistos(candA)).toEqual(['Ana A']);
    const r = await como(candA, (db) => db.query(`update pre_candidatos set meta_votos = 1 where nome = 'Ana A'`));
    expect(r.rowCount).toBe(0);
  });

  it('equipe e outro partido não veem nada', async () => {
    expect(await nomesVistos(rua)).toEqual([]);
    expect(await nomesVistos(outro)).toEqual([]);
  });

  it('território só com seções da cidade e campanha da própria chapa', async () => {
    await expect(inserir(pres, { org_id: chapa, nome: 'X', genero: 'masculino', secoes: [999999999] })).rejects.toThrow(/outra cidade/);
    const alheia = await criarOrg(outro, 'diretorio', 'Outro', 'PL');
    const campAlheia = await criarOrg(outro, 'campanha', 'Campanha alheia', 'PL', alheia);
    await expect(inserir(pres, { org_id: chapa, campanha_id: campAlheia, nome: 'X', genero: 'masculino' })).rejects.toThrow();
    await expect(inserir(pres, { org_id: chapa, user_id: outro, nome: 'X', genero: 'masculino' })).rejects.toThrow(/membro/);
  });
});
