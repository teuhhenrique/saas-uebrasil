'use server';

import { redirect } from 'next/navigation';
import type { EstadoForm } from '@/components/FormAcao';
import { exigirUsuario } from '@/lib/auth';
import { comoUsuario } from '@/lib/db';
import { mensagemDeErro } from '@/lib/permissoes';

export async function acaoCriarOrganizacao(_: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const tipo = dados.get('tipo') === 'campanha' ? 'campanha' : 'diretorio';
  const nome = String(dados.get('nome') ?? '').trim();
  const partido = String(dados.get('partido') ?? '').trim().toUpperCase();
  const municipio = Number(dados.get('municipio'));
  if (nome.length < 2) return { erro: 'Dê um nome à organização.' };
  if (partido.length < 2) return { erro: 'Informe a sigla do partido.' };
  if (!municipio) return { erro: 'Escolha o município.' };
  let id: string;
  try {
    id = await comoUsuario(u.id, async (db) =>
      (await db.query('select criar_organizacao($1, $2, $3, $4) as id', [tipo, nome, partido, municipio])).rows[0].id,
    );
  } catch (e) {
    return { erro: mensagemDeErro(e) };
  }
  redirect(`/org/${id}`);
}
