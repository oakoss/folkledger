import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '../..',
  testMatch: [
    '**/tests/controls/*.spec.ts',
    '**/src/modules/*/hooks/*.spec.ts',
  ],
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4197' },
  webServer: {
    command: 'node serve.ts',
    url: 'http://127.0.0.1:4197',
    timeout: 90000,
  },
});
