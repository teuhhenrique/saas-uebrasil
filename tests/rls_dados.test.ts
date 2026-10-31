import { beforeAll, describe, expect, it } from 'vitest';
import { aceitar, como, convidar, criarOrg, criarUsuario } from './ajuda';

// Dados do TSE são públicos, mas dentro do app só quem trabalha na cidade com papel de
// presidente, chefe ou candidato vê o mapa (matriz de permissões, seção 6).
let presidente: string, prestador: string, equipe: string, forasteiro: string;

const contar = (uid: string, tabela: string) =>
  como(uid, async (db) => (await db.query(`select count(*)::int as n from ${tabela}`)).rows[0].n as number);

beforeAll(async () => {
  [presidente, prestador, equipe, forasteiro] = await Promise.all(
    ['Paula', 'Pedro Designer', 'Rita Rua', 'Fora'].map(criarUsuario),
  );
  const org = await criarOrg(presidente, 'diretorio', 'PSB Iracemápolis', 'PSB');
  await aceitar(prestador, await convidar(presidente, org, 'prestador'));
  await aceitar(equipe, await convidar(presidente, org, 'equipe'));
});

describe('dados eleitorais carregados pela esteira', () => {
  it('o presidente vê as 60 seções, 8 locais e os 13.291 votos válidos de 2024', async () => {
    expect(await contar(presidente, 'secoes')).toBe(60);
    expect(await contar(presidente, 'locais_votacao')).toBe(8);
    const validos = await como(presidente, async (db) =>
      (await db.query(
        `select sum(votos)::int as v from resultados_secao where eleicao_id = 'municipal-2024' and cargo = 'vereador' and tipo in ('nominal','legenda')`,
      )).rows[0].v,
    );
    expect(validos).toBe(13291);
  });

  it('prestador, equipe sem tarefa e quem não tem organização não veem o mapa', async () => {
    for (const uid of [prestador, equipe, forasteiro]) {
      for (const t of ['secoes', 'resultados_secao', 'metricas_secao', 'forca_partido_secao', 'perfil_secao', 'candidatos']) {
        expect(await contar(uid, t), `${t}`).toBe(0);
      }
    }
  });

  it('mapa de ruas: o presidente vê; prestador, equipe sem tarefa e forasteiro não', async () => {
    expect(await contar(presidente, 'geo_municipio')).toBe(1);
    for (const uid of [prestador, equipe, forasteiro]) expect(await contar(uid, 'geo_municipio')).toBe(0);
  });

  it('ninguém do app grava dado eleitoral', async () => {
    await expect(
      como(presidente, (db) => db.query(`update resultados_secao set votos = votos + 40 where partido = 'PODE'`)),
    ).rejects.toThrow(/permission denied/);
  });
});
