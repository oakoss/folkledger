import { defineConfig } from '@playwright/test';

const token = process.env.NITRO_SMOKE_TOKEN;

export default defineConfig({
  testDir: 'tests/smoke',
  use: {
    extraHTTPHeaders: token ? { 'x-nitro-dev-token': token } : {},
  },
});
