import type { OperationId } from '@folkledger/core/ids';
import { sql } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { rows, type Authority } from './questions.ts';
import { visible, type Reader } from './visibility.ts';

const uses = [
  { label: 'occupation', role: 'direct', from: ['O'] },
  { label: 'identity', role: 'indirect', from: ['O', 'U'] },
] as const;

type Event = {
  fragment: string;
  action: 'propose' | 'accept' | 'decline' | 'replace';
  operation: OperationId;
  remaining: number;
  proposal: string | null;
  base: number;
  original: string;
  proposed: string;
  reason: string;
  locator: string;
  actorId: string;
  account: string;
  at: string;
};

function project(events: Event[]) {
  const decisions = new Map(
    events.filter((e) => e.proposal).map((e) => [e.proposal, e]),
  );
  const accepted = events.findLast((e) => e.action === 'accept');
  const revision = accepted ? accepted.base + 1 : 1;
  const replaced = events.some((e) => e.action === 'replace');
  const pending = events.find(
    (e) => (e.action === 'accept' || e.action === 'replace') && e.remaining > 0,
  );
  const corrections = events
    .filter((e) => e.action === 'propose')
    .map((p) => {
      const decision = decisions.get(p.operation);
      const state =
        decision?.action === 'accept'
          ? ('accepted' as const)
          : decision
            ? ('declined' as const)
            : replaced || p.base !== revision
              ? ('stale' as const)
              : ('pending' as const);
      return {
        proposalId: p.operation,
        base: p.base,
        original: p.original,
        proposedText: p.proposed,
        reason: p.reason,
        locator: p.locator,
        actorId: p.actorId,
        at: p.at,
        state,
        ...(decision
          ? {
              review: {
                actorId: decision.actorId,
                at: decision.at,
                solo:
                  decision.actorId === p.actorId ||
                  decision.account === p.account,
              },
            }
          : {}),
      };
    });
  // Both fixture drafts cite O at revision 1. Refresh never approves a new citation.
  const drafts = uses.map(({ label, role, from }) => ({
    label,
    role,
    stale: replaced || revision !== 1,
    independent: from.some((id) => id === 'U'),
  }));
  return {
    revision,
    observation: accepted?.proposed,
    details: {
      corrections,
      ...(pending ? { pendingRefresh: pending.operation } : {}),
      drafts,
      ...(replaced ? { anchorReview: true as const } : {}),
    },
  };
}

export async function correctionHistory(
  db: AuthDatabase,
  grant: Reader,
  id: string,
) {
  const events = await rows<Event>(
    db,
    sql`SELECT c.fragment_id fragment,c.action,c.operation_id operation,c.proposal_id proposal,c.base,
 c.original,c.proposed,c.reason,c.locator,c.actor_id actorId,c.user_id account,c.recorded_at at,
 (SELECT count(*) FROM json_each(${JSON.stringify(uses.map((use) => use.label))}) u
 WHERE NOT EXISTS(SELECT 1 FROM reed_refresh r WHERE r.operation_id=c.operation_id AND r.dependent=u.value)) remaining
 FROM reed_correction c JOIN source_event a USING(tree_id,question_id,fragment_id)
 WHERE ${visible(grant, id)} ORDER BY c.rowid`,
  );
  const groups = new Map<string, Event[]>();
  for (const e of events) {
    const list = groups.get(e.fragment);
    if (list) list.push(e);
    else groups.set(e.fragment, [e]);
  }
  const views = new Map(
    Array.from(groups, ([key, list]) => [key, project(list)]),
  );
  const initial = project([]);
  return { get: (fragment: string) => views.get(fragment) ?? initial };
}

// A bounded projection pass. UNION deduplicates visited nodes even across cycles.
export async function refreshDrafts(
  db: AuthDatabase,
  grant: Authority,
  input: { workId: string; questionId: string; fragmentId: string },
  graph: readonly { label: string; from: readonly string[] }[] = uses,
) {
  const { workId: operation, questionId, fragmentId } = input;
  const edges = graph.flatMap(({ label, from }) =>
    from.map((parent) => [parent, label]),
  );
  return rows<{ dependent: string }>(
    db,
    sql`WITH RECURSIVE edges(parent,child) AS (
 SELECT json_extract(value,'$[0]'),json_extract(value,'$[1]') FROM json_each(${JSON.stringify(edges)})
 ), affected(node) AS (
 SELECT 'O' FROM reed_correction c JOIN source_event a USING(tree_id,question_id,fragment_id)
 JOIN tree_grant g ON g.tree_id=c.tree_id JOIN session s ON g.user_id=s.user_id
 WHERE c.operation_id=${operation} AND c.action IN ('accept','replace') AND c.fragment_id=${fragmentId}
 AND ${visible(grant, questionId)} AND g.user_id=${grant.accountId} AND g.actor_id=${grant.actorId}
 AND g.permission='write' AND g.revision=${grant.grantRevision} AND s.id=${grant.sessionId}
 AND s.expires_at>unixepoch('subsecond')*1000
 UNION SELECT child FROM edges JOIN affected ON parent=node
 )
 INSERT INTO reed_refresh(operation_id,dependent)
 SELECT ${operation},node FROM affected WHERE node!='O' AND NOT EXISTS(
 SELECT 1 FROM reed_refresh WHERE operation_id=${operation} AND dependent=node)
 ORDER BY node LIMIT 1 RETURNING dependent`,
  );
}
