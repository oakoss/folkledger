import { testMigrations } from '../../../../fixtures/worker-migrations.ts';
import { reset } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import { beforeEach, expect, expectTypeOf, inject } from 'vitest';
import { d1Deployment } from '@folkledger/database/deployment';
import { relations } from '@folkledger/database/auth';
import { verifyAccess } from './access.cases.ts';
import { storeRelations, verifyStore } from './store.cases.ts';

beforeEach(() => reset());

verifyAccess(
  () => ({
    store: d1Deployment(env.DB, testMigrations()),
    connect: (logger) => drizzle(env.DB, { relations, logger }),
    inspect: async (query, args) => {
      const { results, meta } = await env.DB.prepare(query)
        .bind(...args)
        .all();
      return { rows: results, reads: meta.rows_read };
    },
  }),
  (index) => (index ? inject('indexCopy') : inject('directory')),
);

verifyStore(
  () => {
    expectTypeOf(env.DB).not.toBeAny();
    expect(navigator.userAgent).toBe('Cloudflare-Workers');
    return drizzle(env.DB, { relations: storeRelations });
  },
  () => inject('authDDL'),
);
