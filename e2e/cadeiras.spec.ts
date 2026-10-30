import { expect, test } from '@playwright/test';
import { criarConta, criarOrganizacao, emailNovo } from './ajuda';

test('simulador: somar 40 votos ao Podemos dá a 2ª cadeira', async ({ page }, info) => {
  await criarConta(page, 'Elaine PODE', emailNovo('elaine', info.project.name));
  const org = await criarOrganizacao(page, `PODE ${info.project.name}`, 'PODE');
  await page.goto(`/org/${org}/cadeiras`);
  await expect(page.getByText('Quociente eleitoral')).toBeVisible();
  const linhaPode = page.locator('tr', { has: page.getByLabel('Somar votos a PODE') });
  await expect(linhaPode.locator('td').nth(1)).toHaveText('1');
  await page.getByLabel('Somar votos a PODE').fill('40');
  await expect(linhaPode.locator('td').nth(1)).toHaveText('2');
  await expect(page.getByText(/nesta simulação/)).toBeVisible();
});
