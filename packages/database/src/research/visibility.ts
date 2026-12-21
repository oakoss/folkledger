import { sql } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { rows, type Authority } from './questions.ts';
export type Reader = Pick<Authority, 'treeId' | 'accountId' | 'actorId'>;

export function visible(grant: Reader, id: string) {
  return sql`a.tree_id=${grant.treeId} AND a.question_id=${id} AND a.action='imported'
 AND (a.rights='tree' OR (a.user_id=${grant.accountId} AND a.actor_id=${grant.actorId}))
 AND NOT EXISTS(SELECT 1 FROM source_event w WHERE w.tree_id=a.tree_id AND w.question_id=a.question_id
 AND w.fragment_id=a.fragment_id AND w.action='withdrawn')`;
}

export async function sourcesVisible(
  db: AuthDatabase,
  grant: Reader,
  id: string,
  ids: string[],
) {
  const [row] = await rows<{ total: number }>(
    db,
    sql`
    SELECT COUNT(*) total FROM source_event a WHERE ${visible(grant, id)}
      AND a.fragment_id IN (SELECT value FROM json_each(${JSON.stringify(ids)}))`,
  );
  return row?.total === ids.length;
}
