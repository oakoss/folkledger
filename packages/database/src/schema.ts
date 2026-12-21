import type { Comparison } from './research/comparison.ts';
import type { Study } from './research/acquisition.ts';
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

import { user } from './auth/auth.generated.ts';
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
