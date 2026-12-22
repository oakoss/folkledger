import type { OperationId } from '@folkledger/core/ids';
import { sql, type SQL } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { rows, type Authority } from './questions.ts';
import { visible, type Reader } from './visibility.ts';
import { citationChecks } from './citations.ts';

export type Correction = {
  fragmentId: string;
  readingRevision: number;
} & (
  | {
      kind: 'proposeCorrection';
      locator: string;
      proposedText: string;
      reason: string;
    }
  | {
      kind: 'reviewCorrection';
      locator: string;
      proposalId: string;
      original: string;
      proposedText: string;
      decision: 'accept' | 'decline';
    }
  | { kind: 'replaceScan'; replacementId: string }
);

const current = sql`SELECT a.tree_id treeId,a.question_id questionId,a.fragment_id fragmentId,
 a.source_revision sourceRevision,a.locator,a.digest,
 (SELECT max(revision) FROM question_revision WHERE tree_id=a.tree_id AND question_id=a.question_id) questionRevision,
 COALESCE(h.base+1,1) readingRevision,COALESCE(h.proposed,c.reading) original
 FROM source_event a JOIN reed_citation c USING(tree_id,question_id,fragment_id,source_revision)
 LEFT JOIN reed_correction h ON h.tree_id=a.tree_id AND h.question_id=a.question_id AND h.fragment_id=a.fragment_id
 AND h.action='accept' AND h.base=(SELECT max(base) FROM reed_correction WHERE tree_id=a.tree_id AND question_id=a.question_id
 AND fragment_id=a.fragment_id AND action='accept')
 WHERE a.action='imported' AND c.reading IS NOT NULL`;

export async function currentReading(
  db: AuthDatabase,
  grant: Reader,
  fragment: string,
) {
  const [head] = await rows<{
    treeId: string;
    questionId: string;
    fragmentId: string;
    sourceRevision: number;
    locator: string;
    questionRevision: number;
    readingRevision: number;
    original: string;
    digest: string;
  }>(
    db,
    sql`${current}
 AND a.fragment_id=${fragment} AND a.tree_id=${grant.treeId}
 AND (a.rights='tree' OR (a.user_id=${grant.accountId} AND a.actor_id=${grant.actorId}))
 AND NOT EXISTS(SELECT 1 FROM source_event w WHERE w.fragment_id=a.fragment_id AND w.action='withdrawn')`,
  );
  return head;
}

export async function proposalReceipt(
  db: AuthDatabase,
  grant: Reader,
  operationId: OperationId,
) {
  const [p] = await rows<{
    actorId: string;
    accountId: string;
    questionId: string;
    fragmentId: string;
    sourceRevision: number;
    readingRevision: number;
    locator: string;
    proposedText: string;
    reason: string;
    expires: number;
  }>(
    db,
    sql`SELECT actor_id actorId,user_id accountId,question_id questionId,fragment_id fragmentId,source_revision sourceRevision,
 base readingRevision,locator,proposed proposedText,reason,expires_at expires FROM reed_correction
 WHERE operation_id=${operationId} AND tree_id=${grant.treeId} AND action='propose' AND user_id=${grant.accountId} AND actor_id=${grant.actorId}`,
  );
  if (!p) return;
  const { actorId, accountId, questionId, expires, ...intent } = p;
  const [allowed] = await rows(
    db,
    sql`SELECT 1 FROM source_event a WHERE ${visible(grant, questionId)} AND a.fragment_id=${p.fragmentId}`,
  );
  if (!allowed) return 'denied' as const;
  if (expires <= Date.now()) return 'expired' as const;
  return {
    accountId,
    actorId,
    resultId: operationId,
    intent: {
      ...intent,
      treeId: grant.treeId,
      operationId,
      kind: 'proposeCorrection' as const,
    },
  };
}

export async function correctionStatement(
  db: AuthDatabase,
  grant: Authority,
  input: Correction & {
    operationId: string;
    questionId: string;
    questionRevision: number;
    sourceRevision: number;
  },
  at: string,
  fingerprint: string,
  authority: SQL,
) {
  const {
    fragmentId,
    questionId,
    sourceRevision,
    questionRevision,
    operationId,
    readingRevision,
  } = input;
  const page = await citationChecks(
    db,
    grant,
    questionId,
    fragmentId,
    sourceRevision,
    null,
    false,
  );
  if (typeof page === 'string') return page;
  const head = await currentReading(db, grant, fragmentId);
  if (
    !head ||
    head.questionId !== questionId ||
    head.readingRevision !== readingRevision
  )
    return 'stale';
  const { locator, digest, original } = head;
  const action =
    input.kind === 'reviewCorrection'
      ? input.decision
      : input.kind === 'replaceScan'
        ? 'replace'
        : 'propose';
  const checks = page.checks;
  let proposal: string | null = null,
    replacement: string | null = null,
    reason: string | null = null,
    proposed: string | null = null;
  if (input.kind === 'replaceScan') {
    replacement = input.replacementId;
    if (replacement === fragmentId) return 'invalidInput';
    checks.push(sql`EXISTS(SELECT 1 FROM source_event a WHERE a.tree_id=g.tree_id AND a.question_id=${questionId}
    AND a.fragment_id=${fragmentId} AND a.action='imported' AND a.actor_id=g.actor_id AND a.user_id=g.user_id)`);
    const next = await citationChecks(
      db,
      grant,
      questionId,
      replacement,
      sourceRevision,
      null,
      false,
    );
    if (typeof next === 'string') return next;
    checks.push(
      ...next.checks,
      sql`NOT EXISTS(SELECT 1 FROM reed_correction WHERE fragment_id=${replacement} AND action='replace')`,
    );
  } else {
    if (input.locator !== locator) return 'stale';
    proposed = input.proposedText;
    if (input.kind === 'reviewCorrection') {
      if (input.original !== original) return 'stale';
      proposal = input.proposalId;
      checks.push(sql`EXISTS(SELECT 1 FROM reed_correction p WHERE p.operation_id=${proposal} AND p.action='propose'
      AND p.tree_id=g.tree_id AND p.question_id=${questionId} AND p.question_revision=${questionRevision}
      AND p.fragment_id=${fragmentId} AND p.source_revision=${sourceRevision} AND p.base=${readingRevision}
      AND p.locator=${locator} AND p.digest=${digest} AND p.original=${original} AND p.proposed=${proposed})`);
    } else {
      if (proposed === original) return 'invalidInput';
      reason = input.reason;
    }
  }
  // One append is the audit, replay receipt and work item. Only an acceptance advances the reading.
  return sql`INSERT INTO reed_correction(operation_id,tree_id,question_id,question_revision,fragment_id,source_revision,
 actor_id,user_id,grant_revision,recorded_at,expires_at,intent_digest,action,proposal_id,replacement_id,locator,digest,base,original,proposed,reason)
 SELECT ${operationId},g.tree_id,${questionId},${questionRevision},${fragmentId},${sourceRevision},g.actor_id,g.user_id,g.revision,
 ${at},${Date.parse(at) + 30 * 86400000},${fingerprint},${action},${proposal},${replacement},${locator},${digest},${readingRevision},${original},${proposed},
 COALESCE(${reason},(SELECT reason FROM reed_correction WHERE operation_id=${proposal}))
 ${authority}
 AND NOT EXISTS(SELECT 1 FROM source_event WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_correction WHERE tree_id=g.tree_id AND question_id=${questionId} AND fragment_id=${fragmentId} AND action='replace')
 AND EXISTS(SELECT 1 FROM (${current}) r WHERE r.treeId=g.tree_id AND r.questionId=${questionId} AND r.fragmentId=${fragmentId}
 AND r.readingRevision=${readingRevision} AND r.original=${original} AND r.digest=${digest} AND r.locator=${locator})
 AND ${sql.join(checks, sql` AND `)} ON CONFLICT DO NOTHING RETURNING operation_id`;
}
