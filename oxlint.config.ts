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

const messageAdapters = [
  'apps/web/src/i18n/catalog.ts',
  'apps/web/src/i18n/common.ts',
  'apps/web/src/modules/*/messages.ts',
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
      files: messageAdapters,
      // Nested Paraglide IDs require bracket access. Catalog checks the literal keys.
      rules: { 'import/namespace': ['error', { allowComputed: true }] },
    },
    {
      files: ['apps/web/src/**/*'],
      excludeFiles: messageAdapters,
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
        ...messageAdapters,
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
          {
            ...restrictImports([
              ...privateImports,
              '@folkledger/**',
              '!@folkledger/core',
              '!@folkledger/core/ids',
            ]),
            paths: ['@folkledger/core'],
          },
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
