import 'server-only';
import { dataValida } from '@/lib/datas';
import { comoUsuario } from '@/lib/db';
import { mensagemDeErro } from '@/lib/permissoes';

// Regras de gravação de tarefas e visitas. Usadas pelos formulários (server actions) e pela fila
// offline do celular (/api/fila), para que as duas portas tenham exatamente a mesma validação.

export type Campos = Record<string, string | undefined>;
export type Retorno = { erro?: string; ok?: string };

const PRIORIDADES = ['baixa', 'media', 'alta'];
const RECORRENCIAS = ['nenhuma', 'diaria', 'semanal', 'mensal'];
export const STATUS = ['a_fazer', 'em_andamento', 'concluida', 'cancelada'];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Converte o campo "lugar" ("s:123" = seção, "l:1040" = local) em colunas. */
export function lugar(v: string | undefined): { secao_id: number | null; local_codigo: number | null } {
  const s = String(v ?? '');
  if (/^s:\d+$/.test(s)) return { secao_id: Number(s.slice(2)), local_codigo: null };
  if (/^l:\d+$/.test(s)) return { secao_id: null, local_codigo: Number(s.slice(2)) };
  return { secao_id: null, local_codigo: null };
}

/** Id gerado no celular: se o mesmo envio chegar duas vezes (sinal caiu na resposta), grava uma vez só. */
function idCliente(c: Campos) {
  return c.id_cliente && UUID.test(c.id_cliente) ? c.id_cliente : null;
}

export async function criarTarefa(uid: string, orgId: string, c: Campos): Promise<Retorno> {
  const titulo = String(c.titulo ?? '').trim();
  const descricao = String(c.descricao ?? '').trim() || null;
  const responsavel = c.responsavel || null;
  const prioridade = c.prioridade ?? 'media';
  const recorrencia = c.recorrencia ?? 'nenhuma';
  if (titulo.length < 2) return { erro: 'Escreva o que precisa ser feito.' };
  if (titulo.length > 160) return { erro: 'Título longo demais (até 160 letras).' };
  if (!PRIORIDADES.includes(prioridade) || !RECORRENCIAS.includes(recorrencia)) return { erro: 'Opção inválida.' };
  if (recorrencia !== 'nenhuma' && !dataValida(c.prazo)) return { erro: 'Tarefa que se repete precisa de prazo.' };
  if (responsavel && !UUID.test(responsavel)) return { erro: 'Responsável inválido.' };
  const { secao_id, local_codigo } = lugar(c.lugar);
  try {
    await comoUsuario(uid, (db) =>
      db.query(
        `insert into tarefas (org_id, titulo, descricao, responsavel_id, prazo, prioridade, recorrencia, secao_id,
                              local_codigo, compartilhada, id_cliente)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
         on conflict (id_cliente) do nothing`,
        [orgId, titulo, descricao, responsavel, dataValida(c.prazo) ? c.prazo : null, prioridade, recorrencia, secao_id,
         local_codigo, c.compartilhada === 'on', idCliente(c)],
      ),
    );
  } catch (e) {
    return { erro: mensagemDeErro(e) };
  }
  return { ok: 'Tarefa criada.' };
}

export async function mudarStatus(uid: string, tarefaId: string, status: string): Promise<Retorno> {
  if (!STATUS.includes(status) || !UUID.test(tarefaId)) return { erro: 'Opção inválida.' };
  try {
    const r = await comoUsuario(uid, (db) =>
      db.query('update tarefas set status = $1 where id = $2 and status <> $1', [status, tarefaId]),
    );
    return { ok: r.rowCount ? 'Status atualizado.' : 'Já estava assim.' };
  } catch (e) {
    return { erro: mensagemDeErro(e) };
  }
}

export async function registrarVisita(uid: string, orgId: string, c: Campos): Promise<Retorno> {
  const { secao_id, local_codigo } = lugar(c.lugar);
  if (!secao_id && !local_codigo) return { erro: 'Escolha o local ou a seção visitada.' };
  const observacao = String(c.observacao ?? '').trim() || null;
  const tarefa = c.tarefa && UUID.test(c.tarefa) ? c.tarefa : null;
  try {
    await comoUsuario(uid, (db) =>
      db.query(
        `insert into visitas (org_id, tarefa_id, secao_id, local_codigo, data, observacao, id_cliente)
         values ($1, $2, $3, $4, coalesce($5::date, current_date), $6, $7)
         on conflict (id_cliente) do nothing`,
        [orgId, tarefa, secao_id, local_codigo, dataValida(c.data) ? c.data : null, observacao, idCliente(c)],
      ),
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (msg.includes('visita_sem_dado_pessoal')) {
      return { erro: 'A observação parece ter CPF ou telefone. Não registre dados de eleitores: só o que aconteceu no local.' };
    }
    return { erro: mensagemDeErro(e) };
  }
  return { ok: 'Visita registrada.' };
}

export function camposDe(dados: FormData): Campos {
  const c: Campos = {};
  for (const [k, v] of dados.entries()) if (typeof v === 'string') c[k] = v;
  return c;
}
