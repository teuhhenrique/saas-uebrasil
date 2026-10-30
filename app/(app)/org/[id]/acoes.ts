'use server';

import { revalidatePath } from 'next/cache';
import type { EstadoForm } from '@/components/FormAcao';
import { exigirUsuario } from '@/lib/auth';
import { comoUsuario } from '@/lib/db';
import { mensagemDeErro, type Papel } from '@/lib/permissoes';

const PAPEIS: Papel[] = ['presidente', 'chefe_campanha', 'candidato', 'prestador', 'equipe'];

export async function acaoConvidar(orgId: string, _: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const papel = String(dados.get('papel')) as Papel;
  const email = String(dados.get('email') ?? '').trim().toLowerCase() || null;
  const usos = Math.min(200, Math.max(1, Number(dados.get('usos') ?? 1) || 1));
  if (!PAPEIS.includes(papel)) return { erro: 'Papel inválido.' };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: 'E-mail inválido.' };
  try {
    await comoUsuario(u.id, (db) =>
      db.query('insert into convites (org_id, papel, email, usos_max, criado_por) values ($1, $2, $3, $4, auth.uid())', [
        orgId,
        papel,
        email,
        email ? 1 : usos,
      ]),
    );
  } catch (e) {
    return { erro: mensagemDeErro(e) };
  }
  revalidatePath(`/org/${orgId}`);
  return { ok: 'Convite criado. Copie o link abaixo e envie para a pessoa.' };
}

export async function acaoRevogarConvite(orgId: string, conviteId: string) {
  const u = await exigirUsuario();
  await comoUsuario(u.id, (db) => db.query('update convites set revogado = true where id = $1 and org_id = $2', [conviteId, orgId]));
  revalidatePath(`/org/${orgId}`);
}

export async function acaoRemoverMembro(orgId: string, userId: string) {
  const u = await exigirUsuario();
  await comoUsuario(u.id, (db) => db.query('delete from membros where org_id = $1 and user_id = $2', [orgId, userId]));
  revalidatePath(`/org/${orgId}`);
}

export async function acaoCriarCampanha(orgId: string, _: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const nome = String(dados.get('nome') ?? '').trim();
  if (nome.length < 2) return { erro: 'Dê um nome à campanha.' };
  try {
    await comoUsuario(u.id, (db) =>
      db.query(`select criar_organizacao('campanha', $1, '', 0, $2)`, [nome, orgId]),
    );
  } catch (e) {
    return { erro: mensagemDeErro(e) };
  }
  revalidatePath(`/org/${orgId}`);
  return { ok: 'Campanha criada. Convide o chefe de campanha e o candidato nela.' };
}
