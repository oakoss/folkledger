export default [
  {
    ignores: [
      '**/dist/**',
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
