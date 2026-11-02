import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it, vi } from 'vitest';

vi.mock('server-only', () => ({}));

import { criarTarefa, mudarStatus, registrarVisita } from '@/lib/acoes/tarefas';
import { comoSistema, inicioTransacao } from '@/lib/db';
import { aceitar, convidar, criarOrg, criarUsuario } from './ajuda';

let pres: string, rua: string, outro: string, org: string;

beforeAll(async () => {
  [pres, rua, outro] = await Promise.all(['Pres fila', 'Rua fila', 'Outro fila'].map(criarUsuario));
  org = await criarOrg(pres, 'diretorio', 'PSB fila', 'PSB');
  await aceitar(rua, await convidar(pres, org, 'equipe'));
});

const contar = (sql: string, p: unknown[]) => comoSistema(async (db) => Number((await db.query(sql, p)).rows[0].n));

describe('fila offline do celular', () => {
  it('a mesma visita enviada duas vezes (sinal caiu na resposta) é gravada uma vez só', async () => {
    const id = randomUUID();
    const campos = { lugar: 'l:1040', observacao: 'Panfletagem na porta da escola', id_cliente: id };
    expect(await registrarVisita(rua, org, campos)).toEqual({ ok: 'Visita registrada.' });
    expect(await registrarVisita(rua, org, campos)).toEqual({ ok: 'Visita registrada.' });
    expect(await contar('select count(*) as n from visitas where id_cliente = $1', [id])).toBe(1);
  });

  it('a mesma tarefa enviada duas vezes também não duplica', async () => {
    const id = randomUUID();
    const campos = { titulo: 'Levar adesivos', id_cliente: id };
    await criarTarefa(pres, org, campos);
    await criarTarefa(pres, org, campos);
    expect(await contar('select count(*) as n from tarefas where id_cliente = $1', [id])).toBe(1);
  });

  it('a fila segue as mesmas regras do formulário: CPF na observação é recusado', async () => {
    const r = await registrarVisita(rua, org, { lugar: 'l:1040', observacao: 'Eleitor 123.456.789-09', id_cliente: randomUUID() });
    expect(r.erro).toMatch(/CPF ou telefone/);
  });

  it('quem é de outro partido não consegue gravar na organização pela fila (RLS)', async () => {
    const r = await registrarVisita(outro, org, { lugar: 'l:1040', id_cliente: randomUUID() });
    expect(r.erro).toBeDefined();
    const t = await criarTarefa(outro, org, { titulo: 'Invasão', id_cliente: randomUUID() });
    expect(t.erro).toBeDefined();
  });

  it('concluir duas vezes a mesma tarefa não dá erro (o segundo envio vira "já estava assim")', async () => {
    const id = randomUUID();
    await criarTarefa(pres, org, { titulo: 'Reunião de bairro', id_cliente: id });
    const tarefa = await comoSistema(async (db) => (await db.query('select id from tarefas where id_cliente = $1', [id])).rows[0].id as string);
    expect(await mudarStatus(pres, tarefa, 'concluida')).toEqual({ ok: 'Status atualizado.' });
    expect(await mudarStatus(pres, tarefa, 'concluida')).toEqual({ ok: 'Já estava assim.' });
  });
});

describe('abertura da transação numa viagem só', () => {
  it('monta papel e identidade num comando só e recusa id que não é UUID (sem brecha para injeção)', () => {
    const uid = randomUUID();
    expect(inicioTransacao(uid)).toBe(
      `begin; set local role authenticated; select set_config('request.jwt.claims', '{"sub":"${uid}","role":"authenticated"}', true);`,
    );
    expect(() => inicioTransacao("x'); drop table tarefas; --")).toThrow();
  });
});
