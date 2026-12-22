import { execFileSync } from 'node:child_process';

export function exportSchema(path = './src/auth/auth.generated.ts') {
  const output = execFileSync(
    'pnpm',
    [
      '--filter',
      '@folkledger/database',
      'exec',
      'drizzle-kit',
      'export',
      '--dialect',
      'sqlite',
      '--schema',
      path,
      '--output',
      'json',
    ],
    { encoding: 'utf8' },
  );
  const result: { status: string; statements: string[] } = JSON.parse(output);
  if (result.status !== 'ok' || !result.statements?.length)
    throw new Error('Drizzle did not export the auth schema.');
  return result.statements;
}
