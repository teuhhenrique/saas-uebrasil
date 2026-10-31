'use server';

import { revalidatePath } from 'next/cache';
import type { EstadoForm } from '@/components/FormAcao';
import { exigirUsuario } from '@/lib/auth';
import { dataValida } from '@/lib/datas';
import { comoUsuario } from '@/lib/db';
import { mensagemDeErro } from '@/lib/permissoes';

const PRIORIDADES = ['baixa', 'media', 'alta'];
const RECORRENCIAS = ['nenhuma', 'diaria', 'semanal', 'mensal'];
const STATUS = ['a_fazer', 'em_andamento', 'concluida', 'cancelada'];

function revalidar(orgId: string) {
  for (const p of ['tarefas', 'agenda', 'mapa']) revalidatePath(`/org/${orgId}/${p}`);
}

/** Converte o campo "lugar" ("s:123" = seção, "l:1040" = local) em colunas. */
function lugar(v: FormDataEntryValue | null): { secao_id: number | null; local_codigo: number | null } {
  const s = String(v ?? '');
  if (/^s:\d+$/.test(s)) return { secao_id: Number(s.slice(2)), local_codigo: null };
  if (/^l:\d+$/.test(s)) return { secao_id: null, local_codigo: Number(s.slice(2)) };
  return { secao_id: null, local_codigo: null };
}

export async function acaoCriarTarefa(orgId: string, _: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const titulo = String(dados.get('titulo') ?? '').trim();
  const descricao = String(dados.get('descricao') ?? '').trim() || null;
  const responsavel = String(dados.get('responsavel') ?? '') || null;
  const prazo = dados.get('prazo');
  const prioridade = String(dados.get('prioridade') ?? 'media');
  const recorrencia = String(dados.get('recorrencia') ?? 'nenhuma');
  if (titulo.length < 2) return { erro: 'Escreva o que precisa ser feito.' };
  if (!PRIORIDADES.includes(prioridade) || !RECORRENCIAS.includes(recorrencia)) return { erro: 'Opção inválida.' };
  if (recorrencia !== 'nenhuma' && !dataValida(prazo)) return { erro: 'Tarefa que se repete precisa de prazo.' };
  if (responsavel && !/^[0-9a-f-]{36}$/.test(responsavel)) return { erro: 'Responsável inválido.' };
  const { secao_id, local_codigo } = lugar(dados.get('lugar'));
  try {
    await comoUsuario(u.id, (db) =>
      db.query(
        `insert into tarefas (org_id, titulo, descricao, responsavel_id, prazo, prioridade, recorrencia, secao_id,
                              local_codigo, compartilhada)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [orgId, titulo, descricao, responsavel, dataValida(prazo) ? prazo : null, prioridade, recorrencia, secao_id,
         local_codigo, dados.get('compartilhada') === 'on'],
      ),
    );
  } catch (e) {
    return { erro: mensagemDeErro(e) };
  }
  revalidar(orgId);
  return { ok: 'Tarefa criada.' };
}

export async function acaoMudarStatus(orgId: string, tarefaId: string, status: string) {
  const u = await exigirUsuario();
  if (!STATUS.includes(status)) return;
  await comoUsuario(u.id, (db) => db.query('update tarefas set status = $1 where id = $2', [status, tarefaId]));
  revalidar(orgId);
}

export async function acaoApagarTarefa(orgId: string, tarefaId: string) {
  const u = await exigirUsuario();
  await comoUsuario(u.id, (db) => db.query('delete from tarefas where id = $1', [tarefaId]));
  revalidar(orgId);
}

export async function acaoRegistrarVisita(orgId: string, _: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const { secao_id, local_codigo } = lugar(dados.get('lugar'));
  if (!secao_id && !local_codigo) return { erro: 'Escolha o local ou a seção visitada.' };
  const data = dados.get('data');
  const observacao = String(dados.get('observacao') ?? '').trim() || null;
  const tarefa = String(dados.get('tarefa') ?? '') || null;
  try {
    await comoUsuario(u.id, (db) =>
      db.query(
        `insert into visitas (org_id, tarefa_id, secao_id, local_codigo, data, observacao)
         values ($1, $2, $3, $4, coalesce($5::date, current_date), $6)`,
        [orgId, tarefa, secao_id, local_codigo, dataValida(data) ? data : null, observacao],
      ),
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg.includes('visita_sem_dado_pessoal')) {
      return { erro: 'A observação parece ter CPF ou telefone. Não registre dados de eleitores: só o que aconteceu no local.' };
    }
    return { erro: mensagemDeErro(e) };
  }
  revalidar(orgId);
  return { ok: 'Visita registrada.' };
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
