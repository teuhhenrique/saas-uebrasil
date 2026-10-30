'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import type { EstadoForm } from '@/components/FormAcao';
import { exigirUsuario } from '@/lib/auth';
import { comoUsuario } from '@/lib/db';
import { mensagemDeErro } from '@/lib/permissoes';

const UUID = /^[0-9a-f-]{36}$/;

export async function acaoSalvarPreCandidato(orgId: string, chapaId: string, id: string | null, _: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const nome = String(dados.get('nome') ?? '').trim();
  const genero = String(dados.get('genero') ?? '');
  const meta = Math.round(Number(String(dados.get('meta') ?? '0').replace(/\D/g, '')) || 0);
  const campanha = String(dados.get('campanha') ?? '') || null;
  const pessoa = String(dados.get('pessoa') ?? '') || null;
  const secoes = String(dados.get('secoes') ?? '').split(',').filter((x) => /^\d+$/.test(x)).map(Number);
  if (nome.length < 2) return { erro: 'Informe o nome.' };
  if (genero !== 'feminino' && genero !== 'masculino') return { erro: 'Informe o gênero (conta para a cota).' };
  if ((campanha && !UUID.test(campanha)) || (pessoa && !UUID.test(pessoa))) return { erro: 'Opção inválida.' };
  try {
    await comoUsuario(u.id, async (db) => {
      if (id) {
        const r = await db.query(
          `update pre_candidatos set nome = $2, genero = $3, meta_votos = $4, campanha_id = $5, user_id = $6, secoes = $7
           where id = $1`,
          [id, nome, genero, meta, campanha, pessoa, secoes],
        );
        if (!r.rowCount) throw new Error('permission denied');
      } else {
        await db.query(
          `insert into pre_candidatos (org_id, nome, genero, meta_votos, campanha_id, user_id, secoes)
           values ($1, $2, $3, $4, $5, $6, $7)`,
          [chapaId, nome, genero, meta, campanha, pessoa, secoes],
        );
      }
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : '';
    if (/campanha não pertence|membro|outra cidade/.test(msg)) return { erro: msg.charAt(0).toUpperCase() + msg.slice(1) + '.' };
    return { erro: mensagemDeErro(e) };
  }
  revalidatePath(`/org/${orgId}/chapa`);
  if (id) redirect(`/org/${orgId}/chapa`);
  return { ok: `${nome} entrou na chapa.` };
}

export async function acaoApagarPreCandidato(orgId: string, id: string) {
  const u = await exigirUsuario();
  await comoUsuario(u.id, (db) => db.query('delete from pre_candidatos where id = $1', [id]));
  revalidatePath(`/org/${orgId}/chapa`);
}

export async function acaoMetaCadeiras(orgId: string, _: EstadoForm, dados: FormData): Promise<EstadoForm> {
  const u = await exigirUsuario();
  const meta = Number(dados.get('meta_cadeiras'));
  if (!Number.isInteger(meta) || meta < 1 || meta > 55) return { erro: 'Meta inválida.' };
  const r = await comoUsuario(u.id, (db) => db.query('update organizacoes set meta_cadeiras = $2 where id = $1', [orgId, meta]));
  if (!r.rowCount) return { erro: 'Você não tem permissão para fazer isso.' };
  revalidatePath(`/org/${orgId}`, 'layout');
  return { ok: 'Meta atualizada.' };
}
