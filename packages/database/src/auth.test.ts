import type { drizzle as d1 } from 'drizzle-orm/d1';
import type { drizzle as sqlite } from 'drizzle-orm/node-sqlite';
import { expect, expectTypeOf, test } from 'vitest';
import { authRelations } from './auth.generated.ts';
import { relations } from './auth.server.ts';

test('the generated part alone omits verification on both drivers', () => {
  type Part = typeof authRelations;
  type Full = typeof relations;
  expect(Object.keys(authRelations)).not.toContain('verification');
  expect(Object.keys(relations)).toContain('verification');
  expectTypeOf<ReturnType<typeof sqlite<{}>>['query']>().not.toHaveProperty(
    'user',
  );
  expectTypeOf<ReturnType<typeof d1<{}>>['query']>().not.toHaveProperty('user');
  type SQLiteConfig = Extract<Parameters<typeof sqlite<Full>>[0], object>;
  type D1Config = NonNullable<Parameters<typeof d1<Full>>[1]>;
  expectTypeOf<SQLiteConfig>().not.toHaveProperty('schema');
  expectTypeOf<D1Config>().not.toHaveProperty('schema');
  expectTypeOf<ReturnType<typeof sqlite<Part>>['query']>().not.toHaveProperty(
    'verification',
  );
  expectTypeOf<ReturnType<typeof d1<Part>>['query']>().not.toHaveProperty(
    'verification',
  );
  type Queries = ReturnType<typeof sqlite<Full>>['query'];
  type WorkerQueries = ReturnType<typeof d1<Full>>['query'];
  expectTypeOf<keyof Queries>().toEqualTypeOf<keyof WorkerQueries>();
  expectTypeOf<Queries>().toHaveProperty('verification');
  type Edges<T extends (...args: never[]) => unknown> = keyof NonNullable<
    NonNullable<Parameters<T>[0]> extends { with?: infer W } ? W : never
  >;
  type Expected = 'accounts' | 'sessions' | 'passkeys' | 'twoFactors';
  expectTypeOf<Edges<Queries['user']['findMany']>>().toEqualTypeOf<Expected>();
  expectTypeOf<
    Edges<WorkerQueries['user']['findMany']>
  >().toEqualTypeOf<Expected>();
});
