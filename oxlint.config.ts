import { defineConfig } from 'oxlint';

const privateImports = [
  '**/packages/**',
  '**/../server/src/**',
  '**/../database/src/**',
  '**/../contracts/src/**',
  '**/../core/src/**',
  '**/apps/web/**',
  '**/verification/replays/**',
  '@folkledger/*/src/**',
];

function restrictImports(group: string[]) {
  return {
    patterns: [
      {
        group,
        message: 'Use public exports and respect package dependencies.',
      },
    ],
  };
}

export default defineConfig({
  options: { maxWarnings: 0, reportUnusedDisableDirectives: 'error' },
  plugins: ['import', 'typescript', 'oxc', 'unicorn'],
  ignorePatterns: ['**/routeTree.gen.ts', '**/.cloudflare/**', '**/dist/**'],
  rules: { 'import/no-cycle': 'error' },
  overrides: [
    {
      files: ['apps/web/src/**/*'],
      excludeFiles: ['apps/web/src/i18n/messages.ts'],
      rules: {
        'no-restricted-imports': [
          'error',
          restrictImports([
            ...privateImports,
            '**/paraglide/**',
            'lucide-react',
            '@phosphor-icons/**',
            'react-icons/**',
          ]),
        ],
      },
    },
    {
      files: [
        'apps/web/{runtime,scripts}/**/*',
        'apps/web/src/i18n/messages.ts',
        'packages/server/src/**/*',
      ],
      rules: {
        'no-restricted-imports': ['error', restrictImports(privateImports)],
      },
    },
    {
      files: ['packages/database/src/**/*'],
      rules: {
        'no-restricted-imports': [
          'error',
          restrictImports([...privateImports, '@folkledger/**']),
        ],
      },
    },
    {
      files: ['packages/core/src/**/*', 'packages/contracts/src/**/*'],
      rules: {
        'no-restricted-imports': [
          'error',
          restrictImports([...privateImports, '@folkledger/**', 'node:*']),
        ],
      },
    },
  ],
});
