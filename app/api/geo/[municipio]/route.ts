import { NextResponse, type NextRequest } from 'next/server';
import { usuarioAtual } from '@/lib/auth';
import { comoUsuario } from '@/lib/db';

// Mapa de ruas do município. Quem pode ver é decidido pelo RLS de geo_municipio (mesma regra do mapa).
// Versão pela data de atualização: se o aparelho já tem a versão atual, responde 304 sem reenviar os ~200 KB.
export async function GET(req: NextRequest, { params }: { params: Promise<{ municipio: string }> }) {
  const u = await usuarioAtual();
  if (!u) return NextResponse.json({ erro: 'login necessário' }, { status: 401 });
  const municipio = Number((await params).municipio);
  if (!Number.isInteger(municipio)) return NextResponse.json({ erro: 'município inválido' }, { status: 400 });
  const recebida = req.headers.get('if-none-match');
  const r = await comoUsuario(u.id, async (db) => {
    const v = await db.query(`select extract(epoch from atualizado_em)::bigint as v from geo_municipio where municipio_id = $1`, [municipio]);
    if (!v.rowCount) return null;
    const etag = `"geo-${municipio}-${v.rows[0].v}"`;
    if (recebida === etag) return { etag, corpo: null };
    const d = await db.query('select dados::text as t from geo_municipio where municipio_id = $1', [municipio]);
    return { etag, corpo: d.rows[0].t as string };
  });
  if (!r) return NextResponse.json({ erro: 'mapa de ruas indisponível' }, { status: 404 });
  const cab = { ETag: r.etag, 'Cache-Control': 'private, no-cache' };
  if (r.corpo === null) return new NextResponse(null, { status: 304, headers: cab });
  return new NextResponse(r.corpo, { headers: { ...cab, 'Content-Type': 'application/json; charset=utf-8' } });
}
