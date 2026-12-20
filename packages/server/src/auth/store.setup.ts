import { execFileSync } from 'node:child_process';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    authDDL: string[];
  }
}

export function exportSchema() {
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
      './src/auth.generated.ts',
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

export default function setup(project: TestProject) {
  project.provide('authDDL', exportSchema());
}
