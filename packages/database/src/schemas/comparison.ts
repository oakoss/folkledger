import {
  sqliteTable,
  index,
  unique,
  check,
  integer,
  text,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { user } from '../auth/auth.generated.ts';
import { workspaces } from './workspaces.ts';

export const comparisonEvent = sqliteTable(
  'comparison_event',
  {
    sequence: integer().primaryKey(),
    treeId: text('tree_id')
      .notNull()
      .references(() => workspaces.treeId),
    operationId: text('operation_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id),
    actorId: text('actor_id').notNull(),
    grantRevision: integer('grant_revision').notNull(),
    recordedAt: text('recorded_at').notNull(),
    prior: text().notNull(),
    kind: text().notNull(),
    subject: text().notNull(),
    detail: text().notNull(),
  },
  (table) => [
    unique('comparison_event_operation_id_unique').on(table.operationId),
    unique('comparison_event_prior_unique').on(table.treeId, table.prior),
    index('comparison_history').on(table.treeId, table.sequence),
    check(
      'comparison_event_check_33',
      sql`kind IN ('rename','restrict','withdraw','neither')`,
    ),
    check('comparison_event_check_34', sql`subject IN ('a','b','entry')`),
  ],
);
