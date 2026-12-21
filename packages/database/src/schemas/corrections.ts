import {
  sqliteTable,
  index,
  foreignKey,
  primaryKey,
  unique,
  check,
  integer,
  text,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { questionRevision } from './questions.ts';

export const reedCorrection = sqliteTable(
  'reed_correction',
  {
    operationId: text('operation_id').notNull(),
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    questionRevision: integer('question_revision').notNull(),
    fragmentId: text('fragment_id').notNull(),
    sourceRevision: integer('source_revision').notNull(),
    actorId: text('actor_id').notNull(),
    userId: text('user_id').notNull(),
    grantRevision: integer('grant_revision').notNull(),
    recordedAt: text('recorded_at').notNull(),
    expiresAt: integer('expires_at').notNull(),
    intentDigest: text('intent_digest').notNull(),
    action: text().notNull(),
    proposalId: text('proposal_id'),
    replacementId: text('replacement_id'),
    locator: text().notNull(),
    digest: text().notNull(),
    base: integer().notNull(),
    original: text().notNull(),
    proposed: text(),
    reason: text(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    index('correction_history').on(
      table.treeId,
      table.questionId,
      table.fragmentId,
      table.action,
      table.base,
    ),

    foreignKey({
      columns: [table.treeId, table.questionId, table.questionRevision],
      foreignColumns: [
        questionRevision.treeId,
        questionRevision.questionId,
        questionRevision.revision,
      ],
      name: 'fk_reed_correction_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),

    foreignKey({
      columns: [table.proposalId],
      foreignColumns: [table.operationId],
      name: 'fk_reed_correction_proposal_id_reed_correction_operation_id_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    unique('reed_correction_proposal_id_unique').on(table.proposalId),
    check(
      'reed_correction_check_17',
      sql`action IN ('propose','accept','decline','replace')`,
    ),
    check('reed_correction_check_18', sql`base>0`),
    check(
      'reed_correction_check_19',
      sql`(action IN ('accept','decline')) = (proposal_id IS NOT NULL)`,
    ),
    check(
      'reed_correction_check_20',
      sql`(action='replace') = (replacement_id IS NOT NULL)`,
    ),
    check(
      'reed_correction_check_21',
      sql`action='replace' OR (proposed IS NOT NULL AND reason IS NOT NULL)`,
    ),
  ],
);

export const reedRefresh = sqliteTable(
  'reed_refresh',
  {
    operationId: text('operation_id')
      .notNull()
      .references(() => reedCorrection.operationId),
    dependent: text().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.operationId, table.dependent],
      name: 'reed_refresh_pk',
    }),
  ],
);
