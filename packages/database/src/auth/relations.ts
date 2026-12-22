import * as tables from '../schemas/index.ts';
import { defineRelations } from 'drizzle-orm';
import type { DrizzleD1Database } from 'drizzle-orm/d1';
import type { NodeSQLiteDatabase } from 'drizzle-orm/node-sqlite';
import {
  account,
  authRelations,
  passkey,
  session,
  twoFactor,
  user,
  verification,
} from './auth.generated.ts';

export const authTables = {
  account,
  passkey,
  session,
  twoFactor,
  user,
  verification,
};

// The generated part omits tables without edges, including verification.
const graph = defineRelations({ ...tables, ...authTables }, (r) => ({
  workspaces: {
    events: r.many.comparisonEvent({
      from: r.workspaces.treeId,
      to: r.comparisonEvent.treeId,
    }),
    grants: r.many.grants({ from: r.workspaces.treeId, to: r.grants.treeId }),
  },
  questions: {
    fragments: r.many.fragments({
      from: [r.questions.treeId, r.questions.questionId],
      to: [r.fragments.treeId, r.fragments.questionId],
    }),
  },
  grants: { owner: r.one.user({ from: r.grants.userId, to: r.user.id }) },
  questionRevision: {
    sourceEvent: r.many.sourceEvent({
      from: [
        r.questionRevision.treeId,
        r.questionRevision.questionId,
        r.questionRevision.revision,
      ],
      to: [
        r.sourceEvent.treeId,
        r.sourceEvent.questionId,
        r.sourceEvent.questionRevision,
      ],
    }),
    reedCitation: r.many.reedCitation({
      from: [
        r.questionRevision.treeId,
        r.questionRevision.questionId,
        r.questionRevision.revision,
      ],
      to: [
        r.reedCitation.treeId,
        r.reedCitation.questionId,
        r.reedCitation.questionRevision,
      ],
    }),
    reedSearch: r.many.reedSearch({
      from: [
        r.questionRevision.treeId,
        r.questionRevision.questionId,
        r.questionRevision.revision,
      ],
      to: [
        r.reedSearch.treeId,
        r.reedSearch.questionId,
        r.reedSearch.questionRevision,
      ],
    }),
    reedCorrection: r.many.reedCorrection({
      from: [
        r.questionRevision.treeId,
        r.questionRevision.questionId,
        r.questionRevision.revision,
      ],
      to: [
        r.reedCorrection.treeId,
        r.reedCorrection.questionId,
        r.reedCorrection.questionRevision,
      ],
    }),
    reedIdentity: r.many.reedIdentity({
      from: [
        r.questionRevision.treeId,
        r.questionRevision.questionId,
        r.questionRevision.revision,
      ],
      to: [
        r.reedIdentity.treeId,
        r.reedIdentity.questionId,
        r.reedIdentity.questionRevision,
      ],
    }),
    reedArgument: r.many.reedArgument({
      from: [
        r.questionRevision.treeId,
        r.questionRevision.questionId,
        r.questionRevision.revision,
      ],
      to: [
        r.reedArgument.treeId,
        r.reedArgument.questionId,
        r.reedArgument.questionRevision,
      ],
    }),
    questionAudit: r.many.questionAudit({
      from: [
        r.questionRevision.treeId,
        r.questionRevision.questionId,
        r.questionRevision.revision,
      ],
      to: [
        r.questionAudit.treeId,
        r.questionAudit.questionId,
        r.questionAudit.revision,
      ],
    }),
    reedWithdrawal: r.many.reedWithdrawal({
      from: [
        r.questionRevision.treeId,
        r.questionRevision.questionId,
        r.questionRevision.revision,
      ],
      to: [
        r.reedWithdrawal.treeId,
        r.reedWithdrawal.questionId,
        r.reedWithdrawal.questionRevision,
      ],
    }),
  },
  questionAudit: {
    receipt: r.one.questionReceipt({
      from: r.questionAudit.operationId,
      to: r.questionReceipt.operationId,
    }),
    work: r.one.questionWork({
      from: r.questionAudit.operationId,
      to: r.questionWork.operationId,
    }),
  },
  reedIdentity: {
    dependentRecords: r.many.reedDependency({
      from: r.reedIdentity.operationId,
      to: r.reedDependency.linkId,
    }),
    connections: r.many.reedConnection({
      from: r.reedIdentity.operationId,
      to: r.reedConnection.linkId,
    }),
    withdrawal: r.one.reedWithdrawal({
      from: r.reedIdentity.operationId,
      to: r.reedWithdrawal.linkId,
    }),
  },
  reedWithdrawal: {
    impacts: r.many.reedImpact({
      from: r.reedWithdrawal.linkId,
      to: r.reedImpact.linkId,
    }),
  },
  reedCorrection: {
    refreshes: r.many.reedRefresh({
      from: r.reedCorrection.operationId,
      to: r.reedRefresh.operationId,
    }),
  },
}));
export const relations = { ...graph, ...authRelations };

export type AuthDatabase =
  | NodeSQLiteDatabase<typeof relations>
  | DrizzleD1Database<typeof relations>;
