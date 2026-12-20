import { drizzle } from 'drizzle-orm/d1';
import { env } from 'cloudflare:workers';
import { test, assert } from 'vitest';
import { run } from './graph.mjs';
test('aliases', () =>
  run((relations) => drizzle(env.DB, { relations }), assert));
