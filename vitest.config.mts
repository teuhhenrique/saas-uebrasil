import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  resolve: { alias: { '@': import.meta.dirname } },
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/preparar_banco.ts'],
    fileParallelism: false,
    testTimeout: 20000,
  },
});
