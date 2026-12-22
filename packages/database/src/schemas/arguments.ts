import {
  sqliteTable,
  foreignKey,
  primaryKey,
  unique,
  check,
  integer,
  text,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';
import { questionRevision } from './questions.ts';

export const reedArgument = sqliteTable(
  'reed_argument',
  {
    operationId: text('operation_id').notNull(),
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    questionRevision: integer('question_revision').notNull(),
    fragmentId: text('fragment_id').notNull(),
    originId: text('origin_id').notNull(),
    userId: text('user_id').notNull(),
    actorId: text('actor_id').notNull(),
    grantRevision: integer('grant_revision').notNull(),
    recordedAt: text('recorded_at').notNull(),
    expiresAt: integer('expires_at').notNull(),
    intentDigest: text('intent_digest').notNull(),
    version: integer().notNull(),
    readingRevision: integer('reading_revision').notNull(),
    evidence: text().notNull(),
    reasoning: text(),
    conflict: text(),
    draftId: text('draft_id'),
    decision: text(),
    rationale: text(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    unique().on(
      table.treeId,
      table.questionId,
      table.userId,
      table.actorId,
      table.fragmentId,
      table.version,
    ),
    foreignKey({
      columns: [table.treeId, table.questionId, table.questionRevision],
      foreignColumns: [
        questionRevision.treeId,
        questionRevision.questionId,
        questionRevision.revision,
      ],
      name: 'fk_reed_argument_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),

    foreignKey({
      columns: [table.draftId],
      foreignColumns: [table.operationId],
      name: 'fk_reed_argument_draft_id_reed_argument_operation_id_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    unique('reed_argument_draft_id_unique').on(table.draftId),
    check('reed_argument_check_28', sql`version>0`),
    check('reed_argument_check_29', sql`json_valid(evidence)`),
    check(
      'reed_argument_check_30',
      sql`decision IN ('accept','reject','defer')`,
    ),
    check(
      'reed_argument_check_31',
      sql`(draft_id IS NULL AND reasoning IS NOT NULL AND conflict IS NOT NULL AND decision IS NULL AND rationale IS NULL) OR (draft_id IS NOT NULL AND decision IS NOT NULL AND rationale IS NOT NULL AND reasoning IS NULL AND conflict IS NULL)`,
    ),
  ],
);

export const reedEdition = sqliteTable(
  'reed_edition',
  {
    operationId: text('operation_id').notNull(),
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    fragmentId: text('fragment_id').notNull(),
    originId: text('origin_id').notNull(),
    userId: text('user_id').notNull(),
    actorId: text('actor_id').notNull(),
    grantRevision: integer('grant_revision').notNull(),
    recordedAt: text('recorded_at').notNull(),
    expiresAt: integer('expires_at').notNull(),
    intentDigest: text('intent_digest').notNull(),
    snapshot: text().notNull(),
    report: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    unique().on(
      table.treeId,
      table.questionId,
      table.userId,
      table.actorId,
      table.fragmentId,
      table.snapshot,
    ),
    check('reed_edition_check_32', sql`json_valid(report)`),
  ],
);
