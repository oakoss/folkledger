import { reset } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { drizzle } from 'drizzle-orm/d1';
import { beforeEach, expect, expectTypeOf, inject } from 'vitest';
import { storeRelations, verifyStore } from './store.cases.ts';

beforeEach(() => reset());

verifyStore(
  () => {
    expectTypeOf(env.DB).not.toBeAny();
    expect(navigator.userAgent).toBe('Cloudflare-Workers');
    return drizzle(env.DB, { relations: storeRelations });
  },
  () => inject('authDDL'),
);
