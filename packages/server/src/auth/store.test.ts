import { DatabaseSync } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { expect, onTestFinished, test } from 'vitest';
import { release, sqliteDeployment } from '@folkledger/database/deployment';
import { relations } from '@folkledger/database/auth';
import { verifyAccess } from './access.cases.ts';
import { storeRelations, verifyStore } from './store.cases.ts';
import { directory, exportSchema } from './store.setup.ts';

test('the reviewed auth migration matches the generated schema', () => {
  expect(release[1].statements).toEqual(exportSchema());
});

verifyAccess(() => {
  const client = new DatabaseSync(':memory:');
  onTestFinished(() => client.close());
  return {
    store: sqliteDeployment(client),
    connect: (logger) => drizzle({ client, relations, logger }),
    inspect: async (query, args) => ({
      rows: client.prepare(query).all(...args),
    }),
  };
}, directory);

verifyStore(() => {
  const client = new DatabaseSync(':memory:');
  onTestFinished(() => client.close());
  return drizzle({ client, relations: storeRelations });
}, exportSchema);
