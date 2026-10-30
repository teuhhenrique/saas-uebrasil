import { expect, test } from '@playwright/test';
import { criarConta, criarOrganizacao, emailNovo } from './ajuda';

test('painel da chapa: pré-candidatos, cota de gênero e semáforo', async ({ page }, info) => {
  await criarConta(page, 'Pres Chapa', emailNovo('preschapa', info.project.name));
  const org = await criarOrganizacao(page, `Chapa ${info.project.name}`, 'PSB');
  await page.goto(`/org/${org}/chapa`);
  await expect(page.getByText('Chapa cheia (12) precisa de 4 mulheres.')).toBeVisible();

  async function adicionar(nome: string, genero: 'Mulher' | 'Homem', meta: string, secoes: string[]) {
    await page.getByLabel('Nome', { exact: true }).fill(nome);
    await page.getByLabel('Gênero (cota)').selectOption({ label: genero });
    await page.getByLabel('Meta de votos').fill(meta);
    for (const s of secoes) await page.locator('#form-pc').getByRole('button', { name: `Seção ${s}`, exact: true }).click();
    await page.getByRole('button', { name: 'Adicionar à chapa' }).click();
    await expect(page.getByText(`${nome} entrou na chapa.`)).toBeVisible();
  }
  await adicionar('João Teste', 'Homem', '300', ['103', '96']);
  await expect(page.getByText(/Faltam 1 mulher/)).toBeVisible();
  await adicionar('Maria Teste', 'Mulher', '200', ['103']);
  await expect(page.getByText('Cota cumprida.')).toBeVisible();
  await expect(page.getByText(/1 seção\(ões\) em comum/)).toBeVisible();
  await expect(page.getByLabel('Seção 103: Coberto')).toBeVisible();
  await expect(page.getByText('Banco de talentos')).toBeVisible();
});
