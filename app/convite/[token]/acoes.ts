'use server';

import { redirect } from 'next/navigation';
import type { EstadoForm } from '@/components/FormAcao';
import { exigirUsuario } from '@/lib/auth';
import { comoUsuario } from '@/lib/db';
import { mensagemDeErro } from '@/lib/permissoes';

export async function acaoAceitar(token: string, _: EstadoForm): Promise<EstadoForm> {
  const u = await exigirUsuario();
  let org: string;
  try {
    org = await comoUsuario(u.id, async (db) => (await db.query('select aceitar_convite($1) as org', [token])).rows[0].org);
  } catch (e) {
    return { erro: mensagemDeErro(e) };
  }
  redirect(`/org/${org}`);
}
