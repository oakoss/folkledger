import { drizzle } from 'drizzle-orm/node-sqlite';
import { DatabaseSync } from 'node:sqlite';
import { exercise } from './queries.mjs';
import assert from 'node:assert/strict';
const client = new DatabaseSync(':memory:');
await exercise((conf) => drizzle({ client, ...conf }), assert);
