import { expect, test } from '@playwright/test';
import { criarConta, criarOrganizacao, emailNovo, tokenDoConvite } from './ajuda';

test('tarefa semanal na seção 103 aparece no mapa e na agenda do candidato', async ({ browser }, info) => {
  const p = info.project.name;
  const opcoes = { ...info.project.use, baseURL: info.project.use.baseURL };
  const presCtx = await browser.newContext(opcoes);
  const candCtx = await browser.newContext(opcoes);
  const pres = await presCtx.newPage();
  const cand = await candCtx.newPage();

  await criarConta(pres, 'Pres Tarefa', emailNovo('prest', p));
  const org = await criarOrganizacao(pres, `PSB tarefas ${p}`, 'PSB');
  await pres.goto(`/org/${org}/equipe`);
  await pres.getByLabel('Papel').selectOption('candidato');
  await pres.getByRole('button', { name: 'Gerar convite' }).click();
  await expect(pres.getByText('Convite criado')).toBeVisible();
  const token = await tokenDoConvite(pres);

  await criarConta(cand, 'Carlos Candidato', emailNovo('carlos', p), `/convite/${token}`);
  await cand.getByRole('button', { name: 'Aceitar convite' }).click();
  await expect(cand.getByText('você é Candidato(a)')).toBeVisible();

  // presidente cria a tarefa semanal para o candidato na seção 103
  await pres.goto(`/org/${org}/tarefas`);
  await pres.getByLabel('O que fazer').fill('Caminhada na seção 103');
  await pres.getByLabel('Responsável').selectOption({ label: 'Carlos Candidato · Candidato(a)' });
  await pres.getByLabel('Repetir').selectOption('semanal');
  const valor103 = await pres.locator('option', { hasText: 'Seção 103' }).getAttribute('value');
  await pres.getByLabel('Onde (opcional)').selectOption(valor103!);
  await pres.getByRole('button', { name: 'Criar tarefa' }).click();
  await expect(pres.getByText('Tarefa criada.')).toBeVisible();

  // candidato vê no mapa (marcador na seção 103) e na agenda
  await cand.goto(`/org/${org}/mapa?vista=secoes`);
  await expect(cand.getByRole('button', { name: /Seção 103: .*1 tarefa/ })).toBeVisible();
  await cand.goto(`/org/${org}/agenda`);
  await expect(cand.getByText('Caminhada na seção 103')).toBeVisible();
  await expect(cand.getByText('↻ Toda semana')).toBeVisible();
  await expect(cand.getByText('Roteiro sugerido')).toBeVisible();

  // concluir gera a próxima ocorrência na semana seguinte
  await cand.getByRole('button', { name: 'Concluir' }).first().click();
  await cand.getByRole('link', { name: 'Próxima semana' }).click();
  await expect(cand.getByText('Caminhada na seção 103')).toBeVisible();

  // visita sem dado pessoal
  await cand.getByLabel('Onde foi').selectOption(valor103!);
  await cand.getByLabel('Observação (opcional)').fill('ligar para (19) 99876-5432');
  await cand.getByRole('button', { name: 'Registrar visita' }).click();
  await expect(cand.getByText(/parece ter CPF ou telefone/)).toBeVisible();
  await cand.getByLabel('Observação (opcional)').fill('Praça cheia no fim da tarde');
  await cand.getByRole('button', { name: 'Registrar visita' }).click();
  await expect(cand.getByText('Visita registrada.')).toBeVisible();
  await presCtx.close();
  await candCtx.close();
});
