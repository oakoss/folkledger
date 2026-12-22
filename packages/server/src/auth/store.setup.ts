import { readFileSync, readdirSync } from 'node:fs';
import type {} from '../../../../fixtures/worker-migrations.ts';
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
  const folder = new URL('../../../database/drizzle/', import.meta.url);
  project.provide(
    'migrationFiles',
    readdirSync(folder)
      .filter((name) => /^\d+_/.test(name))
      .map((name) => [
        name,
        readFileSync(new URL(name + '/migration.sql', folder), 'utf8'),
      ]),
  );
  project.provide('directory', directory());
  project.provide('indexCopy', directory(true));
  project.provide('authDDL', exportSchema());
}
