import { and, eq, desc } from 'drizzle-orm';
import { questionRevision as q } from '../schemas/questions.ts';
import { workspaces as w } from '../schemas/workspaces.ts';

import type { OperationId } from '@folkledger/core/ids';
import { sql, type SQL } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';

export type Authority = {
  accountId: string;
  sessionId: string;
  actorId: string;
  treeId: string;
  grantRevision: number;
};

export function rows<T extends Record<string, unknown>>(
  db: AuthDatabase,
  query: SQL,
) {
  if ('batch' in db) return db.all<T>(query);
  return db.all<T>(query);
}

export async function deskTrees(db: AuthDatabase, accountId: string) {
  const trees = await rows<{
    label: string;
    comparison: number;
    treeId: string;
    permission: string;
    questionId: string | null;
  }>(
    db,
    sql`
    SELECT w.label, w.comparison IS NOT NULL AS comparison,g.tree_id AS treeId, g.permission, COALESCE(
      (SELECT question_id FROM question_revision WHERE tree_id=g.tree_id ORDER BY rowid DESC LIMIT 1),
      (SELECT id FROM preview_question WHERE tree_id=g.tree_id ORDER BY id LIMIT 1)
    ) AS questionId
    FROM tree_grant g JOIN workspace w ON w.tree_id=g.tree_id WHERE g.user_id=${accountId} AND (w.comparison IS NULL OR g.permission='write')
      AND g.permission IN ('read','write') ORDER BY g.tree_id DESC`,
  );
  return trees.map(({ label, comparison, treeId, permission, questionId }) => ({
    label,
    comparison: !!comparison,
    treeId,
    canWrite: !comparison && permission === 'write',
    questionId,
  }));
}

export async function savedQuestion(
  db: AuthDatabase,
  treeId: string,
  id: string,
  canAttach: boolean,
) {
  const fields = { title: q.title, revision: q.revision, study: w.study };
  const [row] = await ('batch' in db ? db.select(fields) : db.select(fields))
    .from(q)
    .leftJoin(w, eq(w.treeId, q.treeId))
    .where(and(eq(q.treeId, treeId), eq(q.questionId, id)))
    .orderBy(desc(q.revision))
    .limit(1);
  if (!row) return;
  return {
    study: row.study,
    question: {
      treeId,
      questionId: id,
      text: row.title,
      revision: row.revision,
      state: 'open' as const,
      canAttach,
      evidence: [],
    },
  };
}

export async function questionReceipt(
  db: AuthDatabase,
  grant: Pick<Authority, 'treeId' | 'accountId' | 'actorId'>,
  operationId: OperationId,
) {
  const [row] = await rows<{
    accountId: string;
    actorId: string;
    treeId: string;
    resultId: string;
    title: string | null;
    expires: number | null;
  }>(
    db,
    sql`
    SELECT a.user_id AS accountId, a.actor_id AS actorId, a.tree_id AS treeId,
      a.question_id AS resultId, q.title, r.expires_at AS expires
    FROM question_audit a
    LEFT JOIN question_revision q ON q.tree_id=a.tree_id AND q.question_id=a.question_id
      AND q.revision=a.revision AND a.revision=1
      AND a.user_id=${grant.accountId} AND a.actor_id=${grant.actorId} AND a.tree_id=${grant.treeId}
    LEFT JOIN question_receipt r USING(operation_id)
    WHERE a.operation_id=${operationId}`,
  );
  if (!row) return;
  if (row.title === null) return 'denied' as const;
  if (row.expires === null || row.expires <= Date.now())
    return 'expired' as const;
  return {
    accountId: row.accountId,
    actorId: row.actorId,
    resultId: row.resultId,
    intent: {
      kind: 'createQuestion' as const,
      treeId: row.treeId,
      operationId,
      text: row.title,
    },
  };
}

const receiptWindow = 30 * 24 * 60 * 60 * 1000;

export async function appendQuestion(
  db: AuthDatabase,
  grant: Authority,
  change: {
    questionId: string;
    base: number;
    text: string;
    operationId: string;
    at: string;
  },
) {
  const { treeId, accountId, sessionId, actorId, grantRevision } = grant;
  const { questionId, base, text, operationId, at } = change;
  const revision = base + 1;
  // A missing grant or stale head must abort the batch, even on D1 where a zero-row update succeeds.
  const append = sql`
    INSERT INTO question_revision(tree_id,question_id,revision,title,actor_id,created_at)
    VALUES (${treeId},${questionId},${revision},${text},(
      SELECT g.actor_id FROM tree_grant g JOIN session s ON s.user_id=g.user_id
      WHERE NOT EXISTS(SELECT 1 FROM source_event WHERE operation_id=${operationId})
        AND NOT EXISTS(SELECT 1 FROM reed_citation WHERE operation_id=${operationId})
        AND NOT EXISTS(SELECT 1 FROM reed_search WHERE operation_id=${operationId})
        AND NOT EXISTS(SELECT 1 FROM reed_correction WHERE operation_id=${operationId})
        AND NOT EXISTS(SELECT 1 FROM reed_identity WHERE operation_id=${operationId})
        AND NOT EXISTS(SELECT 1 FROM reed_withdrawal WHERE operation_id=${operationId})
        AND NOT EXISTS(SELECT 1 FROM reed_edition WHERE operation_id=${operationId})
        AND NOT EXISTS(SELECT 1 FROM reed_argument WHERE operation_id=${operationId})
        AND g.user_id=${accountId} AND g.actor_id=${actorId} AND g.tree_id=${treeId}
        AND g.revision=${grantRevision} AND g.permission='write'
        AND s.id=${sessionId} AND s.expires_at>unixepoch('subsecond')*1000
        AND COALESCE((SELECT MAX(revision) FROM question_revision
          WHERE tree_id=${treeId} AND question_id=${questionId}),0)=${base}
    ),${at})`;
  const audit = sql`
    INSERT INTO question_audit(operation_id,user_id,actor_id,grant_revision,tree_id,question_id,revision,recorded_at)
    VALUES(${operationId},${accountId},${actorId},${grantRevision},${treeId},${questionId},${revision},${at})`;
  const receipt = sql`INSERT INTO question_receipt(operation_id,expires_at) VALUES(${operationId},${Date.parse(at) + receiptWindow})`;
  const work = sql`INSERT INTO question_work(operation_id,kind) VALUES(${operationId},'indexQuestion')`;
  if ('batch' in db) {
    await db.batch([
      db.run(append),
      db.run(audit),
      db.run(receipt),
      db.run(work),
    ]);
  } else {
    db.transaction(
      (tx) => {
        for (const statement of [append, audit, receipt, work])
          tx.run(statement);
      },
      { behavior: 'immediate' },
    );
  }
}
