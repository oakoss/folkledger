import { drizzle } from 'drizzle-orm/d1';
import { env } from 'cloudflare:workers';
import { relations } from './relations.ts';
import { signup } from './enroll.mjs';
import assert from 'node:assert/strict';
import { test } from 'vitest';
test(
  'auth join false',
  () =>
    signup((logger) => drizzle(env.DB, { relations, logger }), assert, false),
  20000,
);
