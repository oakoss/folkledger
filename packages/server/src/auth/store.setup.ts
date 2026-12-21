import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    authDDL: string[];
    directory: string;
    indexCopy: string;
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
      './src/auth/auth.generated.ts',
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

export function directory(index = false) {
  return readFileSync(
    new URL(
      index
        ? '../../../../docs/specs/fixtures/reed-index.svg'
        : '../../../../docs/specs/fixtures/reed-directory.svg',
      import.meta.url,
    ),
    'base64',
  );
}
export default function setup(project: TestProject) {
  project.provide('directory', directory());
  project.provide('indexCopy', directory(true));
  project.provide('authDDL', exportSchema());
}
