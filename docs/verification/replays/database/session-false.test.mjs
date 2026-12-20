import { drizzle } from 'drizzle-orm/d1';
import { env } from 'cloudflare:workers';
import { relations } from './relations.ts';
import { trial } from './session.mjs';
import assert from 'node:assert/strict';
import { test } from 'vitest';
test(
  'revoke after read',
  () => trial(() => drizzle(env.DB, { relations }), assert, false),
  30000,
);
