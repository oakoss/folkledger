import { cloudflareTest } from '@cloudflare/vitest-plugin';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'source',
          include: [
            '{apps,packages}/*/src/**/*.test.{ts,tsx}',
            'tests/**/*.test.ts',
          ],
          exclude: ['tests/integration/**', '**/*.worker.test.ts'],
        },
      },
      {
        plugins: [
          cloudflareTest({
            miniflare: {
              cf: false,
              compatibilityDate: '2026-12-16',
              compatibilityFlags: ['nodejs_compat'],
              d1Databases: ['DB'],
            },
          }),
        ],
        test: {
          name: 'worker',
          include: ['{apps,packages}/*/src/**/*.worker.test.ts'],
          globalSetup: ['./packages/server/src/auth/store.setup.ts'],
        },
      },
      {
        test: {
          name: 'build',
          include: [
            'tests/integration/**/*.test.ts',
            'apps/web/tests/integration/**/*.test.ts',
          ],
          unstubEnvs: true,
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['{apps,packages}/*/src/**/*.{ts,tsx}'],
      exclude: [
        '**/*.test.*',
        '**/*.cases.ts',
        '**/*.setup.ts',
        '**/routeTree.gen.ts',
      ],
    },
  },
});
