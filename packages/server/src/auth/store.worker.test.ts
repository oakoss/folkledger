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
    store: d1Deployment(env.DB),
    connect: () => drizzle(env.DB, { relations }),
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
