import { DatabaseSync } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { expect, onTestFinished, test } from 'vitest';
import { release } from '@folkledger/database/deployment';
import { storeRelations, verifyStore } from './store.cases.ts';
import { exportSchema } from './store.setup.ts';

test('the reviewed auth migration matches the generated schema', () => {
  expect(release[1].statements).toEqual(exportSchema());
});

verifyStore(() => {
  const client = new DatabaseSync(':memory:');
  onTestFinished(() => client.close());
  return drizzle({ client, relations: storeRelations });
}, exportSchema);
