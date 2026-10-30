import fs from 'node:fs';
import path from 'node:path';
import { timingSafeEqual } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { comoSistema } from '@/lib/db';

// Carga inicial de uma cidade a partir do SQL gerado e validado pela esteira (db/seed/<código>.sql).
// Ativa a cidade no banco de produção sem que a senha do banco saia do servidor.
// Só responde com o segredo CARGA_TOKEN e só carrega uma vez por cidade (se já houver seções, não faz nada).
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const CIDADES_DISPONIVEIS = new Set([65293]);

function tokenConfere(recebido: string, esperado: string) {
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: NextRequest) {
  const esperado = process.env.CARGA_TOKEN ?? '';
  const token = request.nextUrl.searchParams.get('token') ?? '';
  if (esperado.length < 32 || !tokenConfere(token, esperado)) {
    return NextResponse.json({ erro: 'não encontrado' }, { status: 404 });
  }
  const municipio = Number(request.nextUrl.searchParams.get('municipio') ?? 65293);
  if (!CIDADES_DISPONIVEIS.has(municipio)) {
    return NextResponse.json({ erro: 'cidade sem arquivo de carga' }, { status: 400 });
  }

  return comoSistema(async (db) => {
    const contar = async () =>
      (
        await db.query(
          `select (select count(*)::int from secoes where municipio_id = $1) as secoes,
                  (select count(*)::int from locais_votacao where municipio_id = $1) as locais,
                  (select coalesce(sum(votos), 0)::int from resultados_secao
                    where municipio_id = $1 and cargo = 'vereador' and tipo in ('nominal', 'legenda')) as validos_vereador`,
          [municipio],
        )
      ).rows[0];
    const antes = await contar();
    if (antes.secoes > 0) return NextResponse.json({ ok: true, ja_carregada: true, ...antes });

    const sql = fs.readFileSync(path.join(process.cwd(), 'db', 'seed', `${municipio}.sql`), 'utf8');
    try {
      await db.query('begin');
      await db.query(sql);
      await db.query('commit');
    } catch (e) {
      await db.query('rollback').catch(() => {});
      return NextResponse.json({ erro: e instanceof Error ? e.message : 'falha na carga' }, { status: 500 });
    }
    return NextResponse.json({ ok: true, ja_carregada: false, ...(await contar()) });
  });
}
