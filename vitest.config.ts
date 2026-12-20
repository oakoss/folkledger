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
          exclude: ['tests/integration/**'],
        },
      },
      {
        test: {
          name: 'build',
          include: ['tests/integration/**/*.test.ts'],
          unstubEnvs: true,
        },
      },
    ],
    coverage: {
      provider: 'v8',
      include: ['{apps,packages}/*/src/**/*.{ts,tsx}'],
      exclude: ['**/*.test.*', '**/routeTree.gen.ts'],
    },
  },
});
