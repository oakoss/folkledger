import { DatabaseSync } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { onTestFinished, test } from 'vitest';
import { sqliteDeployment } from '@folkledger/database/deployment';
import { relations } from '@folkledger/database/auth';
import { verifyAccess } from './access.cases.ts';
import { storeRelations, verifyStore } from './store.cases.ts';
import { directory } from './store.setup.ts';
import { exportSchema } from './schema-export.ts';
import { generateSchema } from './generate-schema.ts';

test('regeneration reproduces the checked-in auth schema and reviewed SQL', () => {
  generateSchema(true);
}, 30000);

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
