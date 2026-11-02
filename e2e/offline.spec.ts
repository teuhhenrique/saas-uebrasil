import { expect, test } from '@playwright/test';
import { criarConta, criarOrganizacao, emailNovo } from './ajuda';

// Na rua sem sinal: as telas já guardadas abrem, a visita e a tarefa concluída ficam na fila do
// celular e são enviadas sozinhas quando a internet volta.
test('sem internet: abre as telas guardadas, guarda os registros e envia quando o sinal volta', async ({ page, context }, info) => {
  const p = info.project.name;
  await criarConta(page, 'Pres Offline', emailNovo('offline', p));
  const org = await criarOrganizacao(page, `PSB offline ${p}`, 'PSB');

  await page.goto(`/org/${org}/tarefas`);
  await page.getByLabel('O que fazer').fill('Panfletar no centro');
  await page.getByRole('button', { name: 'Criar tarefa' }).click();
  await expect(page.getByText('Tarefa criada.')).toBeVisible();

  // Abre o app e espera o service worker guardar as abas principais.
  await page.goto(`/org/${org}`);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect
    .poll(
      () =>
        page.evaluate(async (o) => {
          const c = await caches.open('mc-telas-v1');
          return !!(await c.match(`/org/${o}/agenda`)) && !!(await c.match(`/org/${o}`));
        }, org),
      { timeout: 20_000 },
    )
    .toBe(true);

  await context.setOffline(true);

  // Visita registrada sem sinal.
  await page.goto(`/org/${org}/agenda`);
  await expect(page.getByText('Sem internet.')).toBeVisible();
  const opcao = await page.locator('#lugar-visita option').nth(1).getAttribute('value');
  await page.locator('#lugar-visita').selectOption(opcao!);
  await page.getByLabel('Observação (opcional)').fill('Feira cheia, pedido de iluminação');
  await page.getByRole('button', { name: 'Registrar visita' }).click();
  await expect(page.getByText(/guardado no celular/).first()).toBeVisible();
  await expect(page.getByText(/1 registro guardado no celular/)).toBeVisible();

  // Tarefa concluída sem sinal, na tela Hoje.
  await page.goto(`/org/${org}`);
  await page.getByRole('checkbox', { name: 'Concluir: Panfletar no centro' }).click();
  await expect(page.getByText(/2 registros guardados no celular/)).toBeVisible();

  // Sinal voltou: envia sozinho.
  await context.setOffline(false);
  await expect(page.getByText('2 registros guardados foram enviados.')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Panfletar no centro')).toHaveCount(0);
  await page.goto(`/org/${org}/agenda`);
  await expect(page.getByText('Feira cheia, pedido de iluminação')).toBeVisible();
});

test('sair da conta apaga o que o app guardou no aparelho', async ({ page }, info) => {
  const p = info.project.name;
  await criarConta(page, 'Pres Sair', emailNovo('sair', p));
  const org = await criarOrganizacao(page, `PSB sair ${p}`, 'PSB');
  await page.goto(`/org/${org}`);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(async (o) => !!(await (await caches.open('mc-telas-v1')).match(`/org/${o}`)), org), { timeout: 20_000 }).toBe(true);
  await page.getByRole('button', { name: 'Sair' }).click();
  await expect(page.getByRole('link', { name: 'Entrar' })).toBeVisible();
  expect(await page.evaluate(async () => (await caches.keys()).filter((k) => k.startsWith('mc-telas') || k.startsWith('mc-dados')))).toEqual([]);
});
