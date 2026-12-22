import {
  sqliteTable,
  foreignKey,
  primaryKey,
  check,
  integer,
  text,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const questions = sqliteTable(
  'preview_question',
  {
    treeId: text('tree_id').notNull(),
    questionId: text('id').notNull(),
    text: text('title').notNull(),
    revision: integer().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.treeId, table.questionId],
      name: 'preview_question_pk',
    }),
  ],
);

export const questionRevision = sqliteTable(
  'question_revision',
  {
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    revision: integer().notNull(),
    title: text().notNull(),
    actorId: text('actor_id').notNull(),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.treeId, table.questionId, table.revision],
      name: 'question_revision_pk',
    }),
    check('question_revision_check_6', sql`revision > 0`),
  ],
);

export const questionAudit = sqliteTable(
  'question_audit',
  {
    operationId: text('operation_id').notNull(),
    userId: text('user_id').notNull(),
    actorId: text('actor_id').notNull(),
    grantRevision: integer('grant_revision').notNull(),
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    revision: integer().notNull(),
    recordedAt: text('recorded_at').notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    foreignKey({
      columns: [table.treeId, table.questionId, table.revision],
      foreignColumns: [
        questionRevision.treeId,
        questionRevision.questionId,
        questionRevision.revision,
      ],
      name: 'fk_question_audit_tree_id_question_id_revision_question_revision_tree_id_question_id_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
  ],
);

export const questionReceipt = sqliteTable(
  'question_receipt',
  {
    operationId: text('operation_id')
      .notNull()
      .references(() => questionAudit.operationId),
    expiresAt: integer('expires_at').notNull(),
  },
  (table) => [primaryKey({ columns: [table.operationId] })],
);

export const questionWork = sqliteTable(
  'question_work',
  {
    operationId: text('operation_id')
      .notNull()
      .references(() => questionAudit.operationId),
    kind: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    check('question_work_check_7', sql`kind='indexQuestion'`),
  ],
);
