import { randomBytes, scryptSync, timingSafeEqual, createHmac } from 'node:crypto';

// Hash de senha para o modo local (no Supabase, quem cuida é o Supabase Auth).
export function gerarHash(senha: string): string {
  const sal = randomBytes(16);
  const hash = scryptSync(senha, sal, 64);
  return `scrypt$${sal.toString('hex')}$${hash.toString('hex')}`;
}

export function conferirSenha(senha: string, guardado: string | null): boolean {
  if (!guardado?.startsWith('scrypt$')) return false;
  const [, salHex, hashHex] = guardado.split('$');
  const esperado = Buffer.from(hashHex, 'hex');
  const obtido = scryptSync(senha, Buffer.from(salHex, 'hex'), esperado.length);
  return timingSafeEqual(esperado, obtido);
}

function segredo(): string {
  const s = process.env.SESSAO_SEGREDO;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSAO_SEGREDO ausente ou curto (mínimo 32 caracteres).');
  }
  return 'segredo-de-desenvolvimento-nao-use-em-producao!!';
}

const assinar = (dados: string) => createHmac('sha256', segredo()).update(dados).digest('base64url');

export function criarTokenSessao(userId: string, diasValidade = 14): string {
  const exp = Math.floor(Date.now() / 1000) + diasValidade * 86400;
  const dados = `${userId}.${exp}`;
  return `${dados}.${assinar(dados)}`;
}

export function lerTokenSessao(token: string | undefined): string | null {
  if (!token) return null;
  const partes = token.split('.');
  if (partes.length !== 3) return null;
  const [uid, exp, assinatura] = partes;
  const esperado = Buffer.from(assinar(`${uid}.${exp}`));
  const recebido = Buffer.from(assinatura);
  if (esperado.length !== recebido.length || !timingSafeEqual(esperado, recebido)) return null;
  if (Number(exp) < Date.now() / 1000) return null;
  return /^[0-9a-f-]{36}$/.test(uid) ? uid : null;
}
