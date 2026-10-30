import { NextResponse, type NextRequest } from 'next/server';
import { sair } from '@/lib/auth';

export async function POST(request: NextRequest) {
  await sair();
  return NextResponse.redirect(new URL('/', request.url), { status: 303 });
}
