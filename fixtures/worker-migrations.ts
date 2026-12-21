import { mkdirSync, writeFileSync } from 'node:fs';
import { inject } from 'vitest';

declare module 'vitest' {
  interface ProvidedContext {
    migrationFiles: [string, string][];
  }
}

export function testMigrations() {
  const folder = '/tmp/drizzle';
  for (const [name, sql] of inject('migrationFiles')) {
    mkdirSync(folder + '/' + name, { recursive: true });
    writeFileSync(folder + '/' + name + '/migration.sql', sql);
  }
  return folder;
}
