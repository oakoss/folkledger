import { DatabaseSync } from 'node:sqlite';
import { onTestFinished } from 'vitest';
import { verifyMigrations } from './migrations.cases.ts';
import { sqliteDeployment } from './migrations.server.ts';

verifyMigrations(() => {
  const client = new DatabaseSync(':memory:');
  onTestFinished(() => client.close());
  return sqliteDeployment(client);
});
