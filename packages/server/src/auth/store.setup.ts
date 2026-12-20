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
    ],
    { encoding: 'utf8' },
  );
  return output
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function setup(project: TestProject) {
  project.provide('authDDL', exportSchema());
}
