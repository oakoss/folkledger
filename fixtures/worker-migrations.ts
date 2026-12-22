import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { inject } from 'vitest';

declare module 'vitest' {
  interface ProvidedContext {
    migrationFiles: [string, string][];
  }
}

export function testMigrations() {
  const folder = mkdtempSync('/tmp/drizzle-');
  for (const [name, sql] of inject('migrationFiles')) {
    mkdirSync(folder + '/' + name);
    writeFileSync(folder + '/' + name + '/migration.sql', sql, { flag: 'wx' });
  }
  return folder;
}
