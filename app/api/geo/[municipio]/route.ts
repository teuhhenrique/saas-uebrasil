import { NextResponse, type NextRequest } from 'next/server';
import { usuarioAtual } from '@/lib/auth';
import { comoUsuario } from '@/lib/db';

// Mapa de ruas do município. Quem pode ver é decidido pelo RLS de geo_municipio (mesma regra do mapa).
export async function GET(_req: NextRequest, { params }: { params: Promise<{ municipio: string }> }) {
  const u = await usuarioAtual();
  if (!u) return NextResponse.json({ erro: 'login necessário' }, { status: 401 });
  const municipio = Number((await params).municipio);
  if (!Number.isInteger(municipio)) return NextResponse.json({ erro: 'município inválido' }, { status: 400 });
  const r = await comoUsuario(u.id, (db) =>
    db.query('select dados from geo_municipio where municipio_id = $1', [municipio]),
  );
  if (!r.rowCount) return NextResponse.json({ erro: 'mapa de ruas indisponível' }, { status: 404 });
  return NextResponse.json(r.rows[0].dados, { headers: { 'Cache-Control': 'private, max-age=3600' } });
}
