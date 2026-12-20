import { drizzle } from 'drizzle-orm/node-sqlite';
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert/strict';
import { run } from './graph.mjs';
const client = new DatabaseSync(':memory:');
await run((relations) => drizzle({ client, relations }), assert);
