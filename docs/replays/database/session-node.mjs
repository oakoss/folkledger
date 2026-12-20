import { drizzle } from 'drizzle-orm/node-sqlite';
import { DatabaseSync } from 'node:sqlite';
import { relations } from './relations.ts';
import { trial } from './session.mjs';
import assert from 'node:assert/strict';
for (const cache of [false, true]) {
  const client = new DatabaseSync(':memory:');
  await trial(() => drizzle({ client, relations }), assert, cache);
}
