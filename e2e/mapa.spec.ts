import { expect, test } from '@playwright/test';
import { criarConta, criarOrganizacao, emailNovo } from './ajuda';

test('mapa: selecionar a escola Benedito Carlos Freire mostra o veredito da região', async ({ page }, info) => {
  await criarConta(page, 'Paulo PL', emailNovo('paulo', info.project.name));
  const org = await criarOrganizacao(page, `PL ${info.project.name}`, 'PL');
  await page.goto(`/org/${org}/mapa?vista=secoes`);
  await expect(page.getByText('Partido com bancada')).toBeVisible();
  await expect(page.getByRole('button', { name: /Seção 103/ })).toBeVisible();

  await page.getByRole('button', { name: /Benedito Carlos Freire/ }).click();
  const ficha = page.locator('#ficha');
  await expect(ficha.getByText('E.M.E.F. Benedito Carlos Freire')).toBeVisible();
  await expect(ficha.getByText(/Território em disputa|Reduto|Território de outro partido|Território forte|Território fraco/)).toBeVisible();
  await expect(ficha.getByRole('button', { name: 'Tirar a seção 103' })).toBeVisible();

  // trocar a métrica e pintar o território de um candidato
  await page.getByRole('button', { name: 'Abstenção', exact: true }).click();
  await expect(page.getByText('% de aptos que não votaram')).toBeVisible();
  const opcao = await page.locator('option', { hasText: 'Daniel Giovanni' }).getAttribute('value');
  await page.getByLabel(/Pintar o território/).selectOption(opcao!);
  await expect(page.getByText(/Índice de território de Daniel Giovanni/)).toBeVisible();
});

test('mapa: partido que não disputou a municipal vê o mapa de entrada', async ({ page }, info) => {
  await criarConta(page, 'Sara PSB', emailNovo('sara', info.project.name));
  const org = await criarOrganizacao(page, `PSB ${info.project.name}`, 'PSB');
  await page.goto(`/org/${org}/mapa?vista=secoes`);
  await expect(page.getByText('Mapa de entrada')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Votos do PSB' })).toHaveCount(0);
});
