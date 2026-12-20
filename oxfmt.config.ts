import { defineConfig } from 'oxfmt';

export default defineConfig({
  printWidth: 80,
  singleQuote: true,
  ignorePatterns: [
    'skills-lock.json',
    '**/*.md',
    'pnpm-lock.yaml',
    '**/routeTree.gen.ts',
    '**/.cloudflare/**',
    '**/dist/**',
    '**/.turbo/**',
    '**/.tanstack/**',
  ],
});
