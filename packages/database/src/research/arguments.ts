import { sql, type SQL } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { digest } from './acquisition.ts';
import { citationChecks } from './citations.ts';
import { rows, type Authority } from './questions.ts';

type Reviewer = Omit<Authority, 'sessionId'>;
type Verdict = 'accept' | 'defer' | 'reject';
type Pair = {
  questionId: string;
  questionRevision: number;
  fragmentId: string;
  originId: string;
  readingRevision: number;
};
export type ArgumentChange = Pair & { snapshot: string; version: number } & (
    | { kind: 'draftArgument'; reasoning: string; conflict: string }
    | {
        kind: 'decideArgument';
        draftId: string;
        decision: Verdict;
        rationale: string;
      }
  );

// The same evidence expression guards the insert after the review snapshot is read.
export function evidence(grant: Reviewer, pair: Pair) {
  const {
    questionId,
    questionRevision,
    fragmentId,
    originId,
    readingRevision,
  } = pair;
  const { treeId, accountId, actorId, grantRevision } = grant;
  return sql`(SELECT json_object(
 'question',${questionRevision},'grant',${grantRevision},'withdrawal',w.operation_id,
 'directory',o.fragment_id,'pageVersion',o.source_revision,'readingVersion',${readingRevision},
 'informant','unknown','identity','defer','ownership','defer','directoryRole','direct','indexRole','derived',
 'occupation',(SELECT study->>'$.directoryContext.occupation' FROM workspace WHERE tree_id=w.tree_id),'indexCopy',i.fragment_id,'indexVersion',i.source_revision,'derivedFrom',i.origin_id,
 'original',o.reading,'reading',coalesce((SELECT proposed FROM reed_correction WHERE fragment_id=o.fragment_id AND action='accept' ORDER BY base DESC LIMIT 1),o.reading),
 'contrary',(SELECT json_group_array(json_array(id,revision,wording) ORDER BY id) FROM study_reference WHERE tree_id=w.tree_id AND id IN ('H','P')),
 'coverage',(SELECT json_group_array(s.operation_id ORDER BY s.rowid) FROM reed_search s WHERE s.tree_id=w.tree_id AND s.question_id=w.question_id
 AND s.user_id=w.user_id AND s.actor_id=w.actor_id AND s.fragment_id IN (i.fragment_id,o.fragment_id)))
 FROM reed_withdrawal w JOIN reed_citation i USING(tree_id,question_id,fragment_id,origin_id)
 JOIN reed_citation o ON o.tree_id=w.tree_id AND o.question_id=w.question_id AND o.fragment_id=i.origin_id
 WHERE w.tree_id=${treeId} AND w.question_id=${questionId} AND w.fragment_id=${fragmentId} AND w.origin_id=${originId}
 AND w.user_id=${accountId} AND w.actor_id=${actorId} AND o.reading IS NOT NULL
 AND NOT EXISTS(SELECT 1 FROM reed_correction WHERE fragment_id=o.fragment_id AND action='replace')
 AND (SELECT coalesce(max(base)+1,1) FROM reed_correction WHERE fragment_id=o.fragment_id AND action='accept')=${readingRevision}
 AND EXISTS(SELECT 1 FROM reed_search s WHERE s.tree_id=w.tree_id AND s.question_id=w.question_id AND s.fragment_id=o.fragment_id
 AND s.user_id=w.user_id AND s.actor_id=w.actor_id AND s.outcome='inaccessible'))`;
}

function scope(g: Reviewer, p: Pair) {
  return sql`tree_id=${g.treeId} AND question_id=${p.questionId} AND user_id=${g.accountId} AND actor_id=${g.actorId} AND fragment_id=${p.fragmentId}`;
}
function basisQuery(g: Reviewer, p: Pair) {
  return sql`SELECT ${evidence(g, p)} manifest, coalesce(max(version),0) version FROM reed_argument WHERE ${scope(g, p)}`;
}
async function basis(db: AuthDatabase, g: Reviewer, p: Pair) {
  const [row] = await rows<{ manifest: string | null; version: number }>(
    db,
    basisQuery(g, p),
  );
  if (!row?.manifest) return;
  return {
    manifest: row.manifest,
    version: row.version,
    snapshot: await digest(new TextEncoder().encode(row.manifest)),
  };
}

export async function argumentView(db: AuthDatabase, g: Reviewer, p: Pair) {
  const [draft] = await rows<{
    manifest: string | null;
    version: number;
    draftId: string | null;
    reasoning: string;
    conflict: string;
    readingRevision: number;
    basis: string;
    decision: Verdict | null;
    rationale: string;
    at: string;
    actorId: string;
  }>(
    db,
    sql`
 SELECT b.manifest,b.version,d.operation_id draftId,d.reasoning,d.conflict,d.reading_revision readingRevision,d.evidence basis,
 r.decision,r.rationale,r.recorded_at at,r.actor_id actorId
 FROM (${basisQuery(g, p)}) b
 LEFT JOIN (SELECT operation_id,reasoning,conflict,reading_revision,evidence FROM reed_argument
 WHERE ${scope(g, p)} AND draft_id IS NULL ORDER BY version DESC LIMIT 1) d ON b.manifest IS NOT NULL
 LEFT JOIN reed_argument r ON r.draft_id=d.operation_id AND r.version<=b.version`,
  );
  if (!draft?.manifest) return;
  const { version, manifest } = draft;
  const snapshot = await digest(new TextEncoder().encode(manifest));
  if (draft.draftId === null) return { version, snapshot };
  const {
    draftId,
    reasoning,
    conflict,
    readingRevision,
    decision,
    rationale,
    at,
    actorId,
  } = draft;
  return {
    version,
    snapshot,
    draft: {
      draftId,
      reasoning,
      conflict,
      readingRevision,
      stale: draft.basis !== manifest,
      ...(decision ? { review: { decision, rationale, at, actorId } } : {}),
    },
  };
}

export async function argumentStatement(
  db: AuthDatabase,
  g: Authority,
  input: ArgumentChange & { operationId: string; sourceRevision: number },
  at: string,
  fingerprint: string,
  authority: SQL,
) {
  const {
    operationId,
    questionId,
    questionRevision,
    fragmentId,
    originId,
    sourceRevision,
    readingRevision,
    version,
  } = input;
  const copies = await citationChecks(
    db,
    g,
    questionId,
    fragmentId,
    sourceRevision,
    originId,
    false,
  );
  if (typeof copies === 'string') return copies;
  const current = await basis(db, g, input);
  if (
    !current ||
    current.snapshot !== input.snapshot ||
    version !== current.version
  )
    return 'stale' as const;
  const review = input.kind === 'decideArgument';
  const guard = review
    ? sql`EXISTS(SELECT 1 FROM reed_argument WHERE ${scope(g, input)} AND version=${version} AND operation_id=${input.draftId} AND draft_id IS NULL AND evidence=${current.manifest})`
    : sql`1`;
  return sql`INSERT INTO reed_argument(operation_id,tree_id,question_id,question_revision,fragment_id,origin_id,user_id,actor_id,grant_revision,
 recorded_at,expires_at,intent_digest,version,reading_revision,evidence,reasoning,conflict,draft_id,decision,rationale)
 SELECT ${operationId},g.tree_id,${questionId},${questionRevision},${fragmentId},${originId},g.user_id,g.actor_id,g.revision,
 ${at},${Date.parse(at) + 30 * 86400000},${fingerprint},${version + 1},${readingRevision},${current.manifest},
 ${review ? null : input.reasoning},${review ? null : input.conflict},${review ? input.draftId : null},${review ? input.decision : null},${review ? input.rationale : null}
 ${authority} AND NOT EXISTS(SELECT 1 FROM source_event WHERE operation_id=${operationId})
 AND ${sql.join(copies.checks, sql` AND `)} AND ${guard} AND ${evidence(g, input)}=${current.manifest}
 ON CONFLICT DO NOTHING RETURNING operation_id`;
}
