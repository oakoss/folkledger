import { sql } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { rows } from './questions.ts';

const seed = '00000000-0000-0000-0000-000000000000';
export type Comparison = {
  people: readonly {
    name: string;
    id: 'a' | 'b';
    birth: number;
    parent: string;
  }[];
  attributed: 'a' | 'b';
  household: { citation: string; lines: readonly string[]; copy: string };
};
type Event = {
  subject: 'entry' | 'a' | 'b';
  kind: 'rename' | 'restrict' | 'withdraw' | 'neither';
  detail: string;
};
type Change = Event & { operationId: string; prior: string; grant: number };

export async function reviewComparison(
  db: AuthDatabase,
  account: string,
  session: string,
  change?: Change,
  treeId?: string,
) {
  const selected =
    treeId === undefined
      ? sql`(SELECT min(tree_id) FROM workspace WHERE comparison IS NOT NULL HAVING count(*)=1)`
      : sql`${treeId}`;
  const scope = sql`FROM tree_grant g JOIN reed_owner o ON o.user_id=g.user_id
    JOIN session s ON s.user_id=g.user_id
    JOIN workspace w ON w.tree_id=g.tree_id WHERE w.tree_id=${selected} AND w.comparison IS NOT NULL AND g.user_id=${account} AND g.permission='write'
    AND s.id=${session} AND s.expires_at>unixepoch('subsecond')*1000`;
  if (change) {
    const { operationId, prior, kind, subject, detail, grant } = change;
    const review = subject === 'entry';
    await rows(
      db,
      sql`INSERT INTO comparison_event(tree_id,operation_id,user_id,actor_id,grant_revision,recorded_at,prior,kind,subject,detail)
      SELECT g.tree_id,${operationId},g.user_id,g.actor_id,g.revision,${new Date().toISOString()},${prior},${kind},${subject},${detail}
      ${scope} AND g.revision=${grant}
      AND ${prior}=COALESCE((SELECT operation_id FROM comparison_event WHERE tree_id=g.tree_id ORDER BY sequence DESC LIMIT 1),${seed})
      AND NOT EXISTS(SELECT 1 FROM comparison_event WHERE tree_id=g.tree_id AND (
        (kind='restrict' AND (subject=${subject} OR ${Number(review)}=1))
        OR (subject='entry' AND ${Number(review)}=1)))
      ON CONFLICT DO NOTHING RETURNING operation_id`,
    );
  }
  const matched = change
    ? sql`EXISTS(SELECT 1 FROM comparison_event WHERE tree_id=g.tree_id AND operation_id=${change.operationId}
    AND prior=${change.prior} AND kind=${change.kind} AND subject=${change.subject} AND detail=${change.detail})`
    : sql`1`;
  const [record] = await rows<{
    data: string;
    grant: number;
    history: string;
    latest: string | null;
    matched: number;
  }>(
    db,
    sql`
    SELECT w.comparison AS data,g.revision AS "grant", ${matched} AS matched,
      (SELECT operation_id FROM comparison_event WHERE tree_id=g.tree_id ORDER BY sequence DESC LIMIT 1) AS latest,
      (SELECT json_group_array(json_object('kind',kind,'subject',subject,'detail',detail))
      FROM (SELECT kind,subject,detail FROM comparison_event WHERE tree_id=g.tree_id ORDER BY sequence)) AS history ${scope}`,
  );
  if (!record) return null;
  const { people, household, attributed } = JSON.parse(
    record.data,
  ) as Comparison;
  const events = JSON.parse(record.history) as Event[];
  const profiles = people.flatMap((person) => {
    const history = events.filter((e) => e.subject === person.id);
    if (history.some((e) => e.kind === 'restrict')) return [];
    return [
      {
        id: person.id,
        birth: person.birth,
        parent: person.parent,
        names: [person.name, ...history.map((e) => e.detail)],
      },
    ];
  });
  const decision = events.find((e) => e.subject === 'entry');
  const reviewed =
    decision?.kind === 'neither' || decision?.kind === 'withdraw'
      ? decision.kind
      : null;
  const stale = !!change && (change.grant !== record.grant || !record.matched);
  return {
    household,
    profiles,
    grant: record.grant,
    prior: record.latest ?? seed,
    stale,
    reviewed,
    comparison:
      profiles.length === people.length
        ? {
            attributed,
            reason: decision?.detail ?? null,
          }
        : null,
  };
}
