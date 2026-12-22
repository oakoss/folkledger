import {
  sqliteTable,
  primaryKey,
  unique,
  check,
  integer,
  text,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { user } from '../auth/auth.generated.ts';
import type { Comparison } from '../research/comparison.ts';
import type { Study } from '../research/acquisition.ts';

export const reedHost = sqliteTable(
  'reed_host',
  {
    marker: integer().primaryKey(),
  },
  () => [check('reed_host_check_1', sql`marker = 77`)],
);

export const reedOwner = sqliteTable(
  'reed_owner',
  {
    singleton: integer().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id),
  },
  (table) => [
    unique('reed_owner_user_id_unique').on(table.userId),
    check('reed_owner_check_2', sql`singleton = 1`),
  ],
);

export const grants = sqliteTable(
  'tree_grant',
  {
    userId: text('user_id')
      .notNull()
      .references(() => user.id),
    treeId: text('tree_id').notNull(),
    actorId: text('actor_id').notNull(),
    grantRevision: integer('revision').notNull(),
    permission: text().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.userId, table.treeId],
      name: 'tree_grant_pk',
    }),
    check('tree_grant_check_3', sql`revision > 0`),
    check('tree_grant_check_4', sql`permission IN ('read','write','revoked')`),
  ],
);

export const workspaces = sqliteTable(
  'workspace',
  {
    treeId: text('tree_id').notNull(),
    label: text().notNull(),
    study: text({ mode: 'json' }).$type<Study>(),
    comparison: text({ mode: 'json' }).$type<Comparison>(),
  },
  (table) => [
    primaryKey({ columns: [table.treeId] }),
    check('study_valid', sql`study IS NULL OR json_valid(study)`),
    check(
      'comparison_valid',
      sql`comparison IS NULL OR json_valid(comparison)`,
    ),
  ],
);
