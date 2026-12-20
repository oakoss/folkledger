export default [
  {
    ignores: [
      'apps/web/src/paraglide/**',
      '**/dist/**',
      '**/.output/**',
      '**/.nitro/**',
      '**/.cloudflare/**',
      '**/.tanstack/**',
      '**/coverage/**',
    ],
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    rules: {
      'no-dupe-args': 'error',
      'no-octal': 'error',
    },
  },
];
