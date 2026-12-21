import { DatabaseSync } from 'node:sqlite';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { onTestFinished } from 'vitest';
import { sqliteDeployment } from '@folkledger/database/deployment';
import { relations } from '@folkledger/database/auth';
import { familyRelations, verifyPerformance } from './performance.cases.ts';

verifyPerformance('SQLite', (logger) => {
  const client = new DatabaseSync(':memory:');
  onTestFinished(() => client.close());
  return {
    store: sqliteDeployment(client),
    db: drizzle({ client, relations, logger }),
    family: drizzle({ client, relations: familyRelations, logger }),
    prepare(query) {
      const statement = client.prepare(query);
      return (...args) => ({ rows: statement.all(...args) });
    },
  };
});
