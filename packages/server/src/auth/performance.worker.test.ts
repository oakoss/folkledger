import { testMigrations } from '../../../../fixtures/worker-migrations.ts';
import { reset } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import { beforeEach } from 'vitest';
import { d1Deployment } from '@folkledger/database/deployment';
import { relations } from '@folkledger/database/auth';
import { familyRelations, verifyPerformance } from './performance.cases.ts';

beforeEach(() => reset());

verifyPerformance('D1', (logger) => ({
  store: d1Deployment(env.DB, testMigrations()),
  db: drizzle(env.DB, { relations, logger }),
  family: drizzle(env.DB, { relations: familyRelations, logger }),
  prepare(query) {
    const statement = env.DB.prepare(query);
    return async (...args) => {
      const { results, meta } = await (
        args.length ? statement.bind(...args) : statement
      ).all();
      return {
        rows: results,
        reads: meta.rows_read,
        writes: meta.rows_written,
      };
    };
  },
}));
