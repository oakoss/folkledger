import { drizzle } from 'drizzle-orm/d1';
import { env } from 'cloudflare:workers';
import { exercise } from './queries.mjs';
import assert from 'node:assert/strict';
import { test } from 'vitest';
test('v2', () => exercise((conf) => drizzle(env.DB, conf), assert));
