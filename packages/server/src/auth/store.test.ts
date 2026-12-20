import { DatabaseSync } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { onTestFinished } from 'vitest';
import { storeRelations, verifyStore } from './store.cases.ts';
import { exportSchema } from './store.setup.ts';

verifyStore(() => {
  const client = new DatabaseSync(':memory:');
  onTestFinished(() => client.close());
  return drizzle({ client, relations: storeRelations });
}, exportSchema);
