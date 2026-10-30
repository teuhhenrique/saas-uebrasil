import { beforeAll, describe, expect, it } from 'vitest';
import { aceitar, como, convidar, criarOrg, criarUsuario, emailDe, garantirMunicipio } from './ajuda';

// Cenário: dois diretórios (PSB e PL) na mesma cidade, cada um com sua gente.
let ana: string; // presidente do PSB
let bruno: string; // presidente do PL
let carla: string; // convidada como candidata no PSB
let davi: string; // sem organização
let psb: string;
let pl: string;

beforeAll(async () => {
  await garantirMunicipio();
  [ana, bruno, carla, davi] = await Promise.all(['Ana', 'Bruno', 'Carla', 'Davi'].map(criarUsuario));
  psb = await criarOrg(ana, 'diretorio', 'Diretório PSB', 'PSB');
  pl = await criarOrg(bruno, 'diretorio', 'Diretório PL', 'PL');
  const token = await convidar(ana, psb, 'candidato');
  await aceitar(carla, token);
});

const orgsVistas = (uid: string) =>
  como(uid, async (db) => (await db.query('select id from organizacoes order by nome')).rows.map((r) => r.id));

describe('isolamento entre organizações', () => {
  it('cada presidente vê só a própria organização', async () => {
    expect(await orgsVistas(ana)).toEqual([psb]);
    expect(await orgsVistas(bruno)).toEqual([pl]);
  });

  it('quem não é membro não vê nada', async () => {
    expect(await orgsVistas(davi)).toEqual([]);
  });

  it('membros, convites e auditoria de outra organização ficam invisíveis', async () => {
    await como(bruno, async (db) => {
      expect((await db.query('select * from membros where org_id = $1', [psb])).rowCount).toBe(0);
      expect((await db.query('select * from convites where org_id = $1', [psb])).rowCount).toBe(0);
      expect((await db.query('select * from log_auditoria where org_id = $1', [psb])).rowCount).toBe(0);
      expect((await db.query('select * from perfis where id = $1', [ana])).rowCount).toBe(0);
    });
  });

  it('não dá para editar a organização alheia', async () => {
    await como(bruno, async (db) => {
      const r = await db.query(`update organizacoes set nome = 'invadido' where id = $1`, [psb]);
      expect(r.rowCount).toBe(0);
    });
  });

  it('não dá para criar convite para organização alheia', async () => {
    await expect(convidar(bruno, psb, 'presidente')).rejects.toThrow(/row-level security/);
  });

  it('não dá para se inserir como membro direto', async () => {
    await expect(
      como(davi, (db) => db.query(`insert into membros (org_id, user_id, papel) values ($1, auth.uid(), 'presidente')`, [psb])),
    ).rejects.toThrow();
  });

  it('ninguém se promove a admin', async () => {
    await expect(como(davi, (db) => db.query('update perfis set admin = true where id = auth.uid()'))).rejects.toThrow(
      /permission denied/,
    );
  });

  it('a convidada passa a ver o PSB e não o PL', async () => {
    expect(await orgsVistas(carla)).toEqual([psb]);
  });

  it('presidente vê o perfil dos membros da sua organização', async () => {
    await como(ana, async (db) => {
      expect((await db.query('select nome from perfis where id = $1', [carla])).rows[0].nome).toBe('Carla');
    });
  });
});

describe('chapa: diretório e campanhas', () => {
  it('presidente cria campanha ligada e passa a vê-la; o chefe da campanha não vê o diretório', async () => {
    const camp = await criarOrg(ana, 'campanha', 'Campanha Carla', 'PSB', psb);
    expect((await orgsVistas(ana)).sort()).toEqual([psb, camp].sort());
    const chefe = await criarUsuario('Elisa');
    await aceitar(chefe, await convidar(ana, camp, 'chefe_campanha'));
    expect(await orgsVistas(chefe)).toEqual([camp]);
    // o PL continua sem ver nada do PSB
    expect(await orgsVistas(bruno)).toEqual([pl]);
  });

  it('outro partido não consegue pendurar campanha no diretório alheio', async () => {
    await expect(criarOrg(bruno, 'campanha', 'Intrusa', 'PL', psb)).rejects.toThrow(/presidente/);
  });
});

describe('matriz de convites', () => {
  it('candidato só convida equipe', async () => {
    await expect(convidar(carla, psb, 'equipe')).resolves.toBeTypeOf('string');
    await expect(convidar(carla, psb, 'prestador')).rejects.toThrow(/row-level security/);
  });

  it('papel presidente não existe em campanha', async () => {
    const camp = await criarOrg(bruno, 'campanha', 'Campanha avulsa', 'PL');
    await expect(convidar(bruno, camp, 'presidente')).rejects.toThrow(/row-level security/);
    await expect(convidar(bruno, camp, 'candidato')).resolves.toBeTypeOf('string');
  });

  it('convite de uso único não serve duas vezes', async () => {
    const token = await convidar(ana, psb, 'equipe');
    const f1 = await criarUsuario('Fábio');
    const f2 = await criarUsuario('Gabi');
    await aceitar(f1, token);
    await expect(aceitar(f2, token)).rejects.toThrow(/inválido/);
  });

  it('convite com e-mail só vale para aquele e-mail', async () => {
    const h = await criarUsuario('Hugo');
    const i = await criarUsuario('Iara');
    const token = await convidar(ana, psb, 'prestador', await emailDe(h));
    await expect(aceitar(i, token)).rejects.toThrow(/outro e-mail/);
    await expect(aceitar(h, token)).resolves.toBe(psb);
  });

  it('convite revogado não é aceito', async () => {
    const token = await convidar(ana, psb, 'equipe');
    await como(ana, (db) => db.query('update convites set revogado = true where token = $1', [token]));
    await expect(aceitar(davi, token)).rejects.toThrow(/inválido/);
  });

  it('auditoria registra a entrada do membro e o presidente a vê', async () => {
    await como(ana, async (db) => {
      const r = await db.query(`select acao from log_auditoria where org_id = $1 and tabela = 'membros'`, [psb]);
      expect(r.rowCount).toBeGreaterThan(0);
    });
  });
});
