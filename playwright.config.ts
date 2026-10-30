import { defineConfig, devices } from '@playwright/test';

const base = process.env.PG_BASE_URL ?? 'postgres://postgres:postgres@localhost:5432';
const PORTA = 3100;

export default defineConfig({
  testDir: 'e2e',
  globalSetup: './e2e/preparar.ts',
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  use: { baseURL: `http://localhost:${PORTA}`, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo' },
  projects: [
    { name: 'celular', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
    { name: 'computador', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: `npx next start -p ${PORTA}`,
    port: PORTA,
    reuseExistingServer: false,
    env: { DATABASE_URL: `${base}/mapa_da_chapa_e2e`, AUTH_MODE: 'local', SESSAO_SEGREDO: 'e2e'.repeat(12) },
  },
});
