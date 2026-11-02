'use server';

import { revalidatePath } from 'next/cache';
import type { EstadoForm } from '@/components/FormAcao';
import { exigirUsuario } from '@/lib/auth';
import { dataValida } from '@/lib/datas';
import { comoUsuario } from '@/lib/db';
import { camposDe, criarTarefa, mudarStatus, registrarVisita } from '@/lib/acoes/tarefas';

function revalidar(orgId: string) {
  for (const p of ['', '/tarefas', '/agenda', '/mapa']) revalidatePath(`/org/${orgId}${p}`);
}

export async function acaoCriarTarefa(orgId: string, _: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const r = await criarTarefa(u.id, orgId, camposDe(dados));
  if (r.ok) revalidar(orgId);
  return r;
}

export async function acaoMudarStatus(orgId: string, tarefaId: string, status: string) {
  const u = await exigirUsuario();
  const r = await mudarStatus(u.id, tarefaId, status);
  if (r.ok) revalidar(orgId);
  return r;
}

export async function acaoApagarTarefa(orgId: string, tarefaId: string) {
  const u = await exigirUsuario();
  await comoUsuario(u.id, (db) => db.query('delete from tarefas where id = $1', [tarefaId]));
  revalidar(orgId);
}

export async function acaoRegistrarVisita(orgId: string, _: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const r = await registrarVisita(u.id, orgId, camposDe(dados));
  if (r.ok) revalidar(orgId);
  return r;
}

export async function acaoApagarVisita(orgId: string, visitaId: string) {
  const u = await exigirUsuario();
  await comoUsuario(u.id, (db) => db.query('delete from visitas where id = $1', [visitaId]));
  revalidar(orgId);
}

export async function acaoTarefaDaAgenda(orgId: string, data: string, local: number, nomeLocal: string, secoes: string) {
  const u = await exigirUsuario();
  if (!dataValida(data)) return;
  await comoUsuario(u.id, (db) =>
    db.query(
      `insert into tarefas (org_id, titulo, descricao, responsavel_id, prazo, local_codigo, prioridade)
       values ($1, $2, $3, auth.uid(), $4, $5, 'alta')`,
      [orgId, `Rua: ${nomeLocal}`.slice(0, 160), `Seções prioritárias: ${secoes}. Sugestão da agenda semanal.`, data, local],
    ),
  );
  revalidar(orgId);
}
