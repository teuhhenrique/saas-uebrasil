import { beforeAll, describe, expect, it } from 'vitest';
import { comoSistema } from '@/lib/db';
import { aceitar, como, convidar, criarOrg, criarUsuario } from './ajuda';

let pres: string, cand: string, rua: string, design: string, outro: string, chefe: string;
let org: string, orgOutra: string, camp: string, secao103: number;

const criarTarefa = (uid: string, o: string, dados: Record<string, unknown>) =>
  como(uid, async (db) => {
    const cols = Object.keys(dados);
    const r = await db.query(
      `insert into tarefas (org_id, ${cols.join(', ')}) values ($1, ${cols.map((_, i) => `$${i + 2}`).join(', ')}) returning id`,
      [o, ...Object.values(dados)],
    );
    return r.rows[0].id as string;
  });

beforeAll(async () => {
  [pres, cand, rua, design, outro, chefe] = await Promise.all(
    ['Presidente', 'Candidata', 'Rua', 'Designer', 'Outro', 'Chefe'].map(criarUsuario),
  );
  org = await criarOrg(pres, 'diretorio', 'PSB tarefas', 'PSB');
  orgOutra = await criarOrg(outro, 'diretorio', 'PL tarefas', 'PL');
  await aceitar(cand, await convidar(pres, org, 'candidato'));
  await aceitar(rua, await convidar(pres, org, 'equipe'));
  await aceitar(design, await convidar(pres, org, 'prestador'));
  camp = await criarOrg(pres, 'campanha', 'Campanha da candidata', 'PSB', org);
  await aceitar(chefe, await convidar(pres, camp, 'chefe_campanha'));
  secao103 = await comoSistema(async (db) => Number((await db.query('select id from secoes where numero = 103')).rows[0].id));
});

describe('tarefas', () => {
  it('tarefa semanal na seção 103: a candidata vê, o outro partido não', async () => {
    const id = await criarTarefa(pres, org, {
      titulo: 'Caminhada na 103', responsavel_id: cand, prazo: '2026-11-02', recorrencia: 'semanal', secao_id: secao103,
    });
    const vista = await como(cand, async (db) => (await db.query('select local_codigo from tarefas where id = $1', [id])).rows);
    expect(vista).toHaveLength(1);
    expect(vista[0].local_codigo).toBe(1040); // preenchido a partir da seção
    expect((await como(outro, (db) => db.query('select 1 from tarefas where id = $1', [id]))).rowCount).toBe(0);
  });

  it('concluir uma tarefa semanal cria a próxima, uma vez só', async () => {
    const id = await criarTarefa(pres, org, { titulo: 'Reunião semanal', responsavel_id: cand, prazo: '2026-11-02', recorrencia: 'semanal' });
    await como(cand, (db) => db.query(`update tarefas set status = 'concluida' where id = $1`, [id]));
    await como(cand, (db) => db.query(`update tarefas set status = 'a_fazer' where id = $1`, [id]));
    await como(cand, (db) => db.query(`update tarefas set status = 'concluida' where id = $1`, [id]));
    const filhas = await como(pres, async (db) => (await db.query('select prazo from tarefas where origem_id = $1', [id])).rows);
    expect(filhas).toEqual([{ prazo: '2026-11-09' }]);
  });

  it('mensal soma um mês', async () => {
    const id = await criarTarefa(pres, org, { titulo: 'Balanço do mês', prazo: '2026-01-31', recorrencia: 'mensal' });
    await como(pres, (db) => db.query(`update tarefas set status = 'concluida' where id = $1`, [id]));
    const r = await como(pres, async (db) => (await db.query('select prazo from tarefas where origem_id = $1', [id])).rows[0]);
    expect(r.prazo).toBe('2026-02-28');
  });

  it('equipe de rua vê só as próprias tarefas, conclui, mas não muda o título', async () => {
    await criarTarefa(pres, org, { titulo: 'Tarefa de outra pessoa', responsavel_id: cand });
    const minha = await criarTarefa(pres, org, { titulo: 'Panfletar na 103', responsavel_id: rua, secao_id: secao103 });
    const vistas = await como(rua, async (db) => (await db.query('select id from tarefas')).rows.map((r) => r.id));
    expect(vistas).toEqual([minha]);
    await expect(como(rua, (db) => db.query(`update tarefas set titulo = 'outra' where id = $1`, [minha]))).rejects.toThrow(/andamento/);
    await como(rua, (db) => db.query(`update tarefas set status = 'em_andamento' where id = $1`, [minha]));
  });

  it('equipe de rua passa a ver no mapa só a seção da sua tarefa', async () => {
    const secoes = await como(rua, async (db) => (await db.query('select numero from secoes')).rows.map((r) => r.numero));
    expect(secoes).toEqual([103]);
    const resultados = await como(rua, async (db) => (await db.query('select distinct secao_id from resultados_secao')).rows);
    expect(resultados).toHaveLength(1);
  });

  it('candidata atribui à equipe, mas não ao prestador', async () => {
    await expect(criarTarefa(cand, org, { titulo: 'Para a equipe', responsavel_id: rua })).resolves.toBeTypeOf('string');
    await expect(criarTarefa(cand, org, { titulo: 'Para o designer', responsavel_id: design })).rejects.toThrow(/row-level security/);
  });

  it('prestador e equipe não criam tarefas', async () => {
    await expect(criarTarefa(design, org, { titulo: 'x' })).rejects.toThrow(/row-level security/);
    await expect(criarTarefa(rua, org, { titulo: 'x' })).rejects.toThrow(/row-level security/);
  });

  it('tarefa não pode apontar seção de outra cidade nem pessoa de fora', async () => {
    await expect(criarTarefa(pres, org, { titulo: 'x', responsavel_id: outro })).rejects.toThrow(/row-level security/);
    await expect(criarTarefa(pres, org, { titulo: 'x', local_codigo: 99999 })).rejects.toThrow(/local de votação/);
  });

  it('tarefa compartilhada do diretório aparece para a campanha da chapa', async () => {
    const id = await criarTarefa(pres, org, { titulo: 'Plenária da chapa', compartilhada: true });
    const naoComp = await criarTarefa(pres, org, { titulo: 'Interna do diretório' });
    const vistas = await como(chefe, async (db) => (await db.query('select id from tarefas')).rows.map((r) => r.id));
    expect(vistas).toContain(id);
    expect(vistas).not.toContain(naoComp);
  });
});

describe('visitas', () => {
  it('equipe registra visita na seção da sua tarefa', async () => {
    await como(rua, (db) =>
      db.query(`insert into visitas (org_id, secao_id, observacao) values ($1, $2, 'Muita gente na praça')`, [org, secao103]),
    );
  });

  it('observação com CPF ou telefone é recusada', async () => {
    await expect(
      como(pres, (db) => db.query(`insert into visitas (org_id, secao_id, observacao) values ($1, $2, 'cpf 123.456.789-00')`, [org, secao103])),
    ).rejects.toThrow(/visita_sem_dado_pessoal/);
    await expect(
      como(pres, (db) => db.query(`insert into visitas (org_id, secao_id, observacao) values ($1, $2, 'ligar (19) 99876-5432')`, [org, secao103])),
    ).rejects.toThrow(/visita_sem_dado_pessoal/);
  });

  it('prestador não registra visita e outro partido não vê', async () => {
    await expect(
      como(design, (db) => db.query(`insert into visitas (org_id, secao_id) values ($1, $2)`, [org, secao103])),
    ).rejects.toThrow(/row-level security/);
    expect((await como(outro, (db) => db.query('select 1 from visitas where org_id = $1', [org]))).rowCount).toBe(0);
  });

  it('não registra visita em organização alheia', async () => {
    await expect(
      como(rua, (db) => db.query(`insert into visitas (org_id, secao_id) values ($1, $2)`, [orgOutra, secao103])),
    ).rejects.toThrow(/row-level security/);
  });
});
