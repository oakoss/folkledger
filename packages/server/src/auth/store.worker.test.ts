import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import { expect, expectTypeOf, inject } from 'vitest';
import { storeRelations, verifyStore } from './store.cases.ts';

declare global {
  namespace Cloudflare {
    interface Env {
      DB: D1Database;
    }
  }
}

verifyStore(
  () => {
    expectTypeOf(env.DB).not.toBeAny();
    expect(navigator.userAgent).toBe('Cloudflare-Workers');
    return drizzle(env.DB, { relations: storeRelations });
  },
  () => inject('authDDL'),
);
