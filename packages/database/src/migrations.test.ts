import { DatabaseSync } from 'node:sqlite';
import { expect, onTestFinished, test } from 'vitest';
import { deploy } from './deployment.server.ts';
import { verifyMigrations } from './migrations.cases.ts';
import { sqliteDeployment } from './migrations.server.ts';

function open() {
  const client = new DatabaseSync(':memory:');
  onTestFinished(() => client.close());
  return sqliteDeployment(client);
}

verifyMigrations(open);

test('treats a D1 storage table as unrelated on SQLite', async () => {
  const store = open();
  await store.commit([{ sql: 'CREATE TABLE _cf_KV(key TEXT PRIMARY KEY)' }]);
  await expect(deploy(store)).rejects.toThrow('Unrecognized database');
});
