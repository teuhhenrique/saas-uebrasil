import { expect, test } from '@playwright/test';
import { criarConta, criarOrganizacao, emailNovo } from './ajuda';

test('mapa de ruas: busca de rua, escola e GPS do aparelho', async ({ page }, info) => {
  await criarConta(page, 'Rui Ruas', emailNovo('rui', info.project.name));
  const org = await criarOrganizacao(page, `PSB ruas ${info.project.name}`, 'PSB');

  // tela Hoje com o roteiro do dia e a navegação principal
  await page.goto(`/org/${org}`);
  await expect(page.getByText(/Rua hoje/)).toBeVisible();
  if (info.project.name === 'celular') {
    const menu = page.getByRole('navigation', { name: 'Menu principal' });
    for (const item of ['Hoje', 'Mapa', 'Chapa', 'Tarefas', 'Mais']) await expect(menu.getByRole('link', { name: item })).toBeVisible();
  }

  await page.goto(`/org/${org}/mapa`);
  await expect(page.getByText('Ruas © colaboradores do OpenStreetMap')).toBeVisible();
  await expect(page.getByRole('img', { name: /Mapa de ruas/ })).toBeVisible();

  // busca sem acento
  await page.getByPlaceholder('Onde vota quem mora na rua…').fill('lidia borba');
  await page.getByRole('button', { name: /Rua Lidia Borba/ }).click();
  await expect(page.getByRole('heading', { name: 'Rua Lidia Borba' })).toBeVisible();
  await expect(page.getByText(/provavelmente vota na/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tarefa nesta rua' })).toHaveAttribute('href', /titulo=Rua%3A%20Rua%20Lidia%20Borba/);

  // escola pela legenda
  await page.getByRole('button', { name: 'Limpar' }).click();
  await page.getByRole('group', { name: 'Destacar a área de uma escola' }).getByRole('button', { name: 'Benedito C. Freire' }).click();
  await expect(page.getByRole('heading', { name: 'E.M.E.F. Benedito Carlos Freire' })).toBeVisible();
  await expect(page.getByText('Ruas da área (36)')).toBeVisible();

  // GPS em frente à E.E. Cesarino Borba
  await page.context().grantPermissions(['geolocation']);
  await page.context().setGeolocation({ latitude: -22.57919, longitude: -47.5207, accuracy: 15 });
  await page.getByRole('button', { name: 'Onde estou' }).click();
  await expect(page.getByText('Você está aqui')).toBeVisible();
  await expect(page.getByText(/provavelmente vota na E\.E\. Cesarino Borba/)).toBeVisible();
  await expect(page.getByText(/não grava nem envia/)).toBeVisible();

  // a visita pode ser preenchida pela localização
  await page.goto(`/org/${org}/agenda`);
  await page.getByRole('button', { name: 'Usar minha localização' }).click();
  await expect(page.getByText(/Área da escola Cesarino Borba/)).toBeVisible();
  await expect(page.locator('#lugar-visita')).toHaveValue('l:1015');
});
