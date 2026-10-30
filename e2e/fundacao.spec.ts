import { expect, test } from '@playwright/test';
import { criarConta, criarOrganizacao, emailNovo, sair } from './ajuda';

test('duas organizações isoladas e convite aceito', async ({ page }, info) => {
  const p = info.project.name;

  // Conta 1: presidente do PSB
  await criarConta(page, 'Ana Presidente', emailNovo('ana', p));
  await expect(page.getByRole('heading', { name: 'Suas organizações' })).toBeVisible();
  const psb = await criarOrganizacao(page, `Diretório PSB ${p}`, 'PSB');

  // gera convite de candidata
  await page.goto(`/org/${psb}/equipe`);
  await page.getByLabel('Papel').selectOption('candidato');
  await page.getByRole('button', { name: 'Gerar convite' }).click();
  await expect(page.getByText('Convite criado')).toBeVisible();
  await expect(page.getByText('Candidato(a)').first()).toBeVisible();
  const token = await page.evaluate(async () => {
    const r = await fetch(location.href);
    const html = await r.text();
    return html.match(/\/convite\/([0-9a-f]{48})/)?.[1] ?? null;
  });
  expect(token).toBeTruthy();
  await sair(page);

  // Conta 2: presidente do PL, não vê o PSB
  await criarConta(page, 'Bruno Presidente', emailNovo('bruno', p));
  const pl = await criarOrganizacao(page, `Diretório PL ${p}`, 'PL');
  await page.goto('/inicio');
  await expect(page.getByText(`Diretório PL ${p}`)).toBeVisible();
  await expect(page.getByText(`Diretório PSB ${p}`)).toHaveCount(0);
  const resp = await page.goto(`/org/${psb}`);
  expect(resp?.status()).toBe(404);
  await sair(page);

  // Conta 3: aceita o convite pelo link
  await page.goto(`/convite/${token}`);
  await expect(page.getByText('Você recebeu um convite')).toBeVisible();
  await page.getByRole('link', { name: 'Criar conta' }).click();
  await page.getByLabel('Seu nome').fill('Carla Candidata');
  await page.getByLabel('E-mail', { exact: true }).fill(emailNovo('carla', p));
  await page.getByLabel(/Senha/).fill('senha-forte-123');
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Criar conta' }).click();
  await expect(page.getByText(/Você vai entrar como/)).toBeVisible();
  await page.getByRole('button', { name: 'Aceitar convite' }).click();
  await expect(page.getByRole('heading', { name: `Diretório PSB ${p}` })).toBeVisible();
  await expect(page.getByText('você é Candidato(a)')).toBeVisible();
  expect((await page.goto(`/org/${pl}`))?.status()).toBe(404);
});
