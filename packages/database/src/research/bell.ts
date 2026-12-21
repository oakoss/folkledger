import { sql } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { rows } from './questions.ts';

const seed = '00000000-0000-0000-0000-000000000000';
const household = {
  citation: 'Nashville census, 1910, household 12 · 14 Pine Street',
  lines: ['Thomas Bell, head.', 'Alex Bell, 19, boarder.'],
  copy: 'Copied tree, household 12 · Alex Bell, son of Thomas Bell',
};

const people = [
  { id: 'a', parent: 'Ruth Bell', birth: 1891 },
  { id: 'b', parent: 'Henry Bell', birth: 1893 },
] as const;

type Event = {
  subject: 'entry' | 'a' | 'b';
  kind: 'rename' | 'restrict' | 'withdraw' | 'neither';
  detail: string;
};
type Change = Event & { operationId: string; prior: string; grant: number };

export async function bellReview(
  db: AuthDatabase,
  account: string,
  session: string,
  change?: Change,
) {
  const scope = sql`FROM tree_grant g JOIN reed_owner o ON o.user_id=g.user_id
    JOIN session s ON s.user_id=g.user_id
    WHERE g.tree_id='bell' AND g.user_id=${account} AND g.permission='write'
    AND s.id=${session} AND s.expires_at>unixepoch('subsecond')*1000`;
  if (change) {
    const { operationId, prior, kind, subject, detail, grant } = change;
    const review = subject === 'entry';
    await rows(
      db,
      sql`INSERT INTO bell_event(operation_id,user_id,actor_id,grant_revision,recorded_at,prior,kind,subject,detail)
      SELECT ${operationId},g.user_id,g.actor_id,g.revision,${new Date().toISOString()},${prior},${kind},${subject},${detail}
      ${scope} AND g.revision=${grant}
      AND ${prior}=COALESCE((SELECT operation_id FROM bell_event ORDER BY sequence DESC LIMIT 1),${seed})
      AND NOT EXISTS(SELECT 1 FROM bell_event WHERE
        (kind='restrict' AND (subject=${subject} OR ${Number(review)}=1))
        OR (subject='entry' AND ${Number(review)}=1))
      ON CONFLICT DO NOTHING RETURNING operation_id`,
    );
  }
  const matched = change
    ? sql`EXISTS(SELECT 1 FROM bell_event WHERE operation_id=${change.operationId}
    AND prior=${change.prior} AND kind=${change.kind} AND subject=${change.subject} AND detail=${change.detail})`
    : sql`1`;
  const [record] = await rows<{
    grant: number;
    history: string;
    latest: string | null;
    matched: number;
  }>(
    db,
    sql`
    SELECT g.revision AS "grant", ${matched} AS matched,
      (SELECT operation_id FROM bell_event ORDER BY sequence DESC LIMIT 1) AS latest,
      (SELECT json_group_array(json_object('kind',kind,'subject',subject,'detail',detail))
      FROM (SELECT kind,subject,detail FROM bell_event ORDER BY sequence)) AS history ${scope}`,
  );
  if (!record) return null;
  const events = JSON.parse(record.history) as Event[];
  const profiles = people.flatMap((person) => {
    const history = events.filter((e) => e.subject === person.id);
    if (history.some((e) => e.kind === 'restrict')) return [];
    return [
      { ...person, names: ['Alex Bell', ...history.map((e) => e.detail)] },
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
            attributed: people[0].id,
            reason: decision?.detail ?? null,
          }
        : null,
  };
}
