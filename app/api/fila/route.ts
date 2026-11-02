import { revalidatePath } from 'next/cache';
import { NextResponse, type NextRequest } from 'next/server';
import { usuarioAtual } from '@/lib/auth';
import { criarTarefa, mudarStatus, registrarVisita, type Campos } from '@/lib/acoes/tarefas';

// Recebe o que o celular guardou sem sinal. Mesmas regras dos formulários (lib/acoes/tarefas.ts)
// e o RLS do banco decide a permissão. Repetições não duplicam (id_cliente).
export const runtime = 'nodejs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: NextRequest) {
  // Só aceita chamadas do próprio app (proteção contra envio forjado por outro site).
  const origem = request.headers.get('origin');
  if (origem && new URL(origem).host !== request.headers.get('host')) {
    return NextResponse.json({ erro: 'origem não permitida' }, { status: 403 });
  }
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return NextResponse.json({ erro: 'formato inválido' }, { status: 415 });
  }
  const u = await usuarioAtual();
  if (!u) return NextResponse.json({ erro: 'Entre de novo para enviar o que ficou guardado.' }, { status: 401 });

  const corpo = (await request.json().catch(() => null)) as { tipo?: string; orgId?: string; campos?: Campos } | null;
  const orgId = corpo?.orgId ?? '';
  if (!corpo || !UUID.test(orgId) || typeof corpo.campos !== 'object' || corpo.campos === null) {
    return NextResponse.json({ erro: 'Envio inválido.' }, { status: 400 });
  }
  const campos: Campos = {};
  for (const [k, v] of Object.entries(corpo.campos)) if (typeof v === 'string') campos[k] = v.slice(0, 2000);

  const r =
    corpo.tipo === 'visita'
      ? await registrarVisita(u.id, orgId, campos)
      : corpo.tipo === 'tarefa'
        ? await criarTarefa(u.id, orgId, campos)
        : corpo.tipo === 'status'
          ? await mudarStatus(u.id, campos.tarefa_id ?? '', campos.status ?? '')
          : { erro: 'Tipo desconhecido.' };

  if (r.erro) return NextResponse.json(r, { status: 422 });
  for (const p of ['', '/tarefas', '/agenda', '/mapa']) revalidatePath(`/org/${orgId}${p}`);
  return NextResponse.json(r);
}
