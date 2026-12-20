import { drizzle } from 'drizzle-orm/node-sqlite';
import { DatabaseSync } from 'node:sqlite';
import { relations } from './relations.ts';
import { signup } from './enroll.mjs';
import assert from 'node:assert/strict';
for (const flag of [false, true])
  await signup(
    (logger) =>
      drizzle({ client: new DatabaseSync(':memory:'), relations, logger }),
    assert,
    flag,
  );
