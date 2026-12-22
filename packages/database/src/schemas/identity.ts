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

export const reedIdentity = sqliteTable(
  'reed_identity',
  {
    operationId: text('operation_id').notNull(),
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    questionRevision: integer('question_revision').notNull(),
    fragmentId: text('fragment_id').notNull(),
    originId: text('origin_id').notNull(),
    sourceRevision: integer('source_revision').notNull(),
    readingRevision: integer('reading_revision').notNull(),
    actorId: text('actor_id').notNull(),
    userId: text('user_id').notNull(),
    grantRevision: integer('grant_revision').notNull(),
    recordedAt: text('recorded_at').notNull(),
    expiresAt: integer('expires_at').notNull(),
    intentDigest: text('intent_digest').notNull(),
    leftId: text('left_id').notNull(),
    rightId: text('right_id').notNull(),
    basis: text().notNull(),
    dependencies: text().notNull(),
    decision: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    unique().on(
      table.treeId,
      table.questionId,
      table.fragmentId,
      table.actorId,
      table.userId,
      table.decision,
    ),
    foreignKey({
      columns: [table.treeId, table.questionId, table.questionRevision],
      foreignColumns: [
        questionRevision.treeId,
        questionRevision.questionId,
        questionRevision.revision,
      ],
      name: 'fk_reed_identity_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    check('reed_identity_check_22', sql`decision IN ('link','neither')`),
  ],
);

export const reedDependency = sqliteTable(
  'reed_dependency',
  {
    linkId: text('link_id')
      .notNull()
      .references(() => reedIdentity.operationId),
    node: text().notNull(),
    revision: integer().notNull(),
    inputs: text().notNull(),
    subject: text(),
    wording: text().notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.linkId, table.node, table.revision],
      name: 'reed_dependency_pk',
    }),
    check('reed_dependency_check_23', sql`revision>0`),
    check('reed_dependency_check_24', sql`json_valid(inputs)`),
  ],
);

export const reedConnection = sqliteTable(
  'reed_connection',
  {
    linkId: text('link_id')
      .notNull()
      .references(() => reedIdentity.operationId),
    leftId: text('left_id').notNull(),
    rightId: text('right_id').notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.linkId, table.leftId, table.rightId],
      name: 'reed_connection_pk',
    }),
    check('reed_connection_check_25', sql`left_id<>right_id`),
  ],
);

export const reedWithdrawal = sqliteTable(
  'reed_withdrawal',
  {
    operationId: text('operation_id').notNull(),
    linkId: text('link_id')
      .notNull()
      .references(() => reedIdentity.operationId),
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    questionRevision: integer('question_revision').notNull(),
    fragmentId: text('fragment_id').notNull(),
    originId: text('origin_id').notNull(),
    readingRevision: integer('reading_revision').notNull(),
    userId: text('user_id').notNull(),
    actorId: text('actor_id').notNull(),
    grantRevision: integer('grant_revision').notNull(),
    recordedAt: text('recorded_at').notNull(),
    expiresAt: integer('expires_at').notNull(),
    intentDigest: text('intent_digest').notNull(),
    snapshot: text().notNull(),
    basis: text().notNull(),
    effects: text().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    foreignKey({
      columns: [table.treeId, table.questionId, table.questionRevision],
      foreignColumns: [
        questionRevision.treeId,
        questionRevision.questionId,
        questionRevision.revision,
      ],
      name: 'fk_reed_withdrawal_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    unique('reed_withdrawal_link_id_unique').on(table.linkId),
    check('reed_withdrawal_check_26', sql`json_valid(effects)`),
  ],
);

export const reedImpact = sqliteTable(
  'reed_impact',
  {
    linkId: text('link_id')
      .notNull()
      .references(() => reedWithdrawal.linkId),
    node: text().notNull(),
    revision: integer().notNull(),
    outcome: text().notNull(),
    surviving: text().notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.linkId, table.node, table.revision],
      foreignColumns: [
        reedDependency.linkId,
        reedDependency.node,
        reedDependency.revision,
      ],
      name: 'fk_reed_impact_link_id_node_revision_reed_dependency_link_id_node_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    primaryKey({ columns: [table.linkId, table.node], name: 'reed_impact_pk' }),
    check('reed_impact_check_27', sql`outcome IN ('review','private','keep')`),
  ],
);
