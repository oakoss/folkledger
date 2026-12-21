import { readFileSync } from 'node:fs';
import { exportSchema } from './schema-export.ts';
import type { TestProject } from 'vitest/node';

declare module 'vitest' {
  interface ProvidedContext {
    authDDL: string[];
    directory: string;
    indexCopy: string;
  }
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
