import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  workers: 1,
  use: { baseURL: 'http://127.0.0.1:4197' },
  webServer: {
    command: 'node serve.ts',
    url: 'http://127.0.0.1:4197',
    timeout: 90000,
  },
});
