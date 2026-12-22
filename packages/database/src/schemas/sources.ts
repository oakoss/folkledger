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
import { questions, questionRevision } from './questions.ts';

export const fragments = sqliteTable(
  'preview_fragment',
  {
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    fragmentId: text('id').notNull(),
    locator: text().notNull(),
    reading: text().notNull(),
    permitted: integer().notNull(),
    attachmentKey: text('attachment_key').notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.treeId, table.questionId],
      foreignColumns: [questions.treeId, questions.questionId],
      name: 'fk_preview_fragment_tree_id_question_id_preview_question_tree_id_id_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    primaryKey({
      columns: [table.treeId, table.questionId, table.fragmentId],
      name: 'preview_fragment_pk',
    }),
    check('preview_fragment_check_5', sql`permitted IN (0,1)`),
  ],
);

export const sourceEvent = sqliteTable(
  'source_event',
  {
    operationId: text('operation_id').notNull(),
    treeId: text('tree_id').notNull(),
    questionId: text('question_id').notNull(),
    questionRevision: integer('question_revision').notNull(),
    fragmentId: text('fragment_id').notNull(),
    sourceRevision: integer('source_revision').notNull(),
    userId: text('user_id').notNull(),
    actorId: text('actor_id').notNull(),
    grantRevision: integer('grant_revision').notNull(),
    action: text().notNull(),
    recordedAt: text('recorded_at').notNull(),
    expiresAt: integer('expires_at').notNull(),
    intentDigest: text('intent_digest').notNull(),
    content: text(),
    digest: text(),
    locator: text(),
    wording: text(),
    acquisition: text(),
    rights: text(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    unique().on(table.treeId, table.questionId, table.fragmentId, table.action),
    index('source_question_idx').on(
      table.treeId,
      table.questionId,
      table.action,
    ),

    foreignKey({
      columns: [table.treeId, table.questionId, table.questionRevision],
      foreignColumns: [
        questionRevision.treeId,
        questionRevision.questionId,
        questionRevision.revision,
      ],
      name: 'fk_source_event_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    check('source_event_check_8', sql`source_revision=1`),
    check(
      'source_event_check_9',
      sql`action IN ('imported','located','inspected','checked','reviewed','withdrawn')`,
    ),
    check('source_event_check_10', sql`rights IN ('private','tree')`),
    check(
      'source_event_check_11',
      sql`action!='imported' OR (content IS NOT NULL AND digest IS NOT NULL AND locator IS NOT NULL AND wording IS NOT NULL AND acquisition IS NOT NULL AND rights IS NOT NULL)`,
    ),
  ],
);

export const reedCitation = sqliteTable(
  'reed_citation',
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
    reading: text(),
    originId: text('origin_id'),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    unique().on(table.treeId, table.questionId, table.fragmentId),
    foreignKey({
      columns: [table.treeId, table.questionId, table.questionRevision],
      foreignColumns: [
        questionRevision.treeId,
        questionRevision.questionId,
        questionRevision.revision,
      ],
      name: 'fk_reed_citation_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    check('reed_citation_check_12', sql`source_revision=1`),
    check(
      'reed_citation_check_13',
      sql`(reading IS NULL) != (origin_id IS NULL)`,
    ),
    check('reed_citation_check_14', sql`origin_id != fragment_id`),
  ],
);

export const reedSearch = sqliteTable(
  'reed_search',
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
    repository: text().notNull(),
    collection: text().notNull(),
    jurisdiction: text().notNull(),
    terms: text().notNull(),
    coverage: text().notNull(),
    restriction: text().notNull(),
    nextStep: text('next_step').notNull(),
    outcome: text({
      enum: [
        'discovered',
        'examined',
        'inaccessible',
        'unexamined',
        'noResults',
      ],
    }).notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.operationId] }),
    index('reed_search_history').on(
      table.treeId,
      table.questionId,
      table.userId,
      table.actorId,
    ),

    foreignKey({
      columns: [table.treeId, table.questionId, table.questionRevision],
      foreignColumns: [
        questionRevision.treeId,
        questionRevision.questionId,
        questionRevision.revision,
      ],
      name: 'fk_reed_search_tree_id_question_id_question_revision_question_revision_tree_id_question_id_revision_fk',
    })
      .onUpdate('no action')
      .onDelete('no action'),
    check('reed_search_check_15', sql`source_revision=1`),
    check(
      'reed_search_check_16',
      sql`outcome IN ('discovered','examined','inaccessible','unexamined','noResults')`,
    ),
  ],
);
