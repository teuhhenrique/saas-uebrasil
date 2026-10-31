import { expect, type Page } from '@playwright/test';

let n = 0;
export function emailNovo(nome: string, projeto: string) {
  n += 1;
  return `${nome}.${projeto}.${Date.now()}.${n}@teste.local`;
}

export async function criarConta(page: Page, nome: string, email: string, proximo?: string) {
  await page.goto(`/entrar?modo=cadastro${proximo ? `&proximo=${encodeURIComponent(proximo)}` : ''}`);
  await page.getByLabel('Seu nome').fill(nome);
  await page.getByLabel('E-mail', { exact: true }).fill(email);
  await page.getByLabel(/Senha/).fill('senha-forte-123');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await page.waitForURL((u) => !u.pathname.startsWith('/entrar'));
}

export async function criarOrganizacao(page: Page, nome: string, partido: string) {
  await page.goto('/inicio?todas=1');
  await page.getByLabel('Nome', { exact: true }).fill(nome);
  await page.getByLabel('Partido (sigla)').fill(partido);
  await page.getByRole('button', { name: 'Criar' }).click();
  await expect(page.getByRole('heading', { name: nome })).toBeVisible();
  return page.url().split('/org/')[1].split('/')[0];
}

export async function sair(page: Page) {
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByRole('link', { name: 'Entrar' })).toBeVisible();
}

export async function tokenDoConvite(page: Page): Promise<string> {
  const token = await page.evaluate(async () => {
    const html = await (await fetch(location.href)).text();
    return html.match(/\/convite\/([0-9a-f]{48})/)?.[1] ?? null;
  });
  if (!token) throw new Error('token do convite não encontrado');
  return token;
}
