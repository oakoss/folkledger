import { sql, type SQL } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { digest } from './acquisition.ts';
import { evidence } from './arguments.ts';
import { citationChecks } from './citations.ts';
import { rows, type Authority } from './questions.ts';
import { visible } from './visibility.ts';

type Author = Omit<Authority, 'sessionId'>;
type Pair = Parameters<typeof evidence>[1];
export type IssueEdition = Pair & {
  kind: 'issueEdition';
  audience: 'self';
  snapshot: string;
};

function copy(g: Author, p: Pair, id: string) {
  return sql`(SELECT json_object('id',a.fragment_id,'revision',a.source_revision,'locator',a.locator,
 'wording',a.wording,'rights',a.rights,'access',a.acquisition,'digest',a.digest,
 'credits',json((SELECT json_group_array(json_object('actor',e.actor_id,'at',e.recorded_at,'action',e.action) ORDER BY e.rowid)
 FROM source_event e WHERE e.tree_id=a.tree_id AND e.question_id=a.question_id AND e.fragment_id=a.fragment_id)))
 FROM source_event a WHERE ${visible(g, p.questionId)} AND a.fragment_id=${id})`;
}

// Compare this exact projection again inside the INSERT so changes during review fail closed.
function report(g: Author, p: Pair) {
  return sql`(SELECT json_object('template','reed-v1','format','en-US/Gregorian/UTC','audience','self',
 'context',json((SELECT study->'$.directoryContext' FROM workspace WHERE tree_id=r.tree_id)),
 'title',q.title,'revision',q.revision,'reviewer',r.actor_id,'reviewed',r.recorded_at,'decisionId',r.operation_id,
 'decision',r.decision,'reason',r.rationale,'argument',d.reasoning,'conflict',d.conflict,'draftId',d.operation_id,
 'reading',json_extract(r.evidence,'$.reading'),'readingRevision',r.reading_revision,
 'page',json(${copy(g, p, p.originId)}),'indexCopy',json(${copy(g, p, p.fragmentId)}),
 'contrary',json((SELECT json_group_array(json_object('id',id,'revision',revision,'locator',locator,'wording',wording) ORDER BY id)
 FROM study_reference WHERE tree_id=r.tree_id AND id IN ('H','P'))),
 'searches',json((SELECT json_group_array(json_object('id',s.operation_id,'collection',s.collection,'at',s.recorded_at,
 'coverage',s.coverage,'restriction',s.restriction,'outcome',s.outcome,'next',s.next_step) ORDER BY s.rowid)
 FROM reed_search s WHERE s.tree_id=r.tree_id AND s.question_id=r.question_id AND s.user_id=r.user_id
 AND s.actor_id=r.actor_id AND s.fragment_id IN (r.fragment_id,r.origin_id))))
 FROM reed_argument r JOIN reed_argument d ON d.operation_id=r.draft_id
 JOIN question_revision q ON q.tree_id=r.tree_id AND q.question_id=r.question_id AND q.revision=r.question_revision
 JOIN reed_owner owner ON owner.user_id=r.user_id
 WHERE r.tree_id=${g.treeId} AND r.user_id=${g.accountId} AND r.actor_id=${g.actorId}
 AND r.question_id=${p.questionId} AND r.fragment_id=${p.fragmentId} AND r.origin_id=${p.originId}
 AND r.decision='accept' AND r.evidence=${evidence(g, p)}
 AND r.version=(SELECT max(version) FROM reed_argument v WHERE v.tree_id=r.tree_id AND v.question_id=r.question_id
 AND v.user_id=r.user_id AND v.actor_id=r.actor_id AND v.fragment_id=r.fragment_id))`;
}

function fingerprint(value: string) {
  return digest(new TextEncoder().encode(value));
}

export async function editions(db: AuthDatabase, g: Author, p: Pair) {
  const records = await rows<
    | { id: null; body: string | null }
    | {
        id: string;
        at: string;
        snapshot: string;
        body: string;
      }
  >(
    db,
    sql`
 SELECT NULL id,NULL at,NULL snapshot,${report(g, p)} body,NULL position
 UNION ALL
 SELECT operation_id id,recorded_at at,snapshot,report body,e.rowid position FROM reed_edition e JOIN reed_owner USING(user_id)
 WHERE e.tree_id=${g.treeId} AND e.user_id=${g.accountId} AND e.actor_id=${g.actorId} AND e.grant_revision=${g.grantRevision}
 AND e.question_id=${p.questionId} AND e.fragment_id=${p.fragmentId} AND e.origin_id=${p.originId}
 AND EXISTS(SELECT 1 FROM source_event a WHERE ${visible(g, p.questionId)} AND a.fragment_id=e.fragment_id AND a.rights=json_extract(e.report,'$.indexCopy.rights'))
 AND EXISTS(SELECT 1 FROM source_event a WHERE ${visible(g, p.questionId)} AND a.fragment_id=e.origin_id AND a.rights=json_extract(e.report,'$.page.rights'))
 ORDER BY position DESC`,
  );
  const current = records.find((row) => row.id === null);
  const issued = records.filter((row) => row.id !== null);
  const snapshot = current?.body ? await fingerprint(current.body) : undefined;
  return {
    ...(current?.body && snapshot
      ? { preview: { snapshot, report: JSON.parse(current.body) } }
      : {}),
    issued: issued.map((row) => ({
      id: row.id,
      at: row.at,
      stale: row.snapshot !== snapshot,
      report: JSON.parse(row.body),
    })),
  };
}

export async function editionStatement(
  db: AuthDatabase,
  g: Authority,
  input: IssueEdition & { operationId: string; sourceRevision: number },
  at: string,
  intent: string,
  authority: SQL,
) {
  const { questionId, fragmentId, originId, operationId, snapshot } = input;
  const copies = await citationChecks(
    db,
    g,
    questionId,
    fragmentId,
    input.sourceRevision,
    originId,
    false,
  );
  if (typeof copies === 'string') return copies;
  const projection = report(g, input);
  const [row] = await rows<{ edition: string | null }>(
    db,
    sql`SELECT ${projection} edition`,
  );
  if (!row?.edition || (await fingerprint(row.edition)) !== snapshot)
    return 'stale' as const;
  return sql`INSERT INTO reed_edition(operation_id,tree_id,question_id,fragment_id,origin_id,user_id,actor_id,grant_revision,recorded_at,expires_at,intent_digest,snapshot,report)
 SELECT ${operationId},g.tree_id,${questionId},${fragmentId},${originId},g.user_id,g.actor_id,g.revision,
 ${at},${Date.parse(at) + 30 * 86400000},${intent},${snapshot},${row.edition}
 ${authority} AND NOT EXISTS(SELECT 1 FROM source_event WHERE operation_id=${operationId})
 AND ${sql.join(copies.checks, sql` AND `)} AND ${projection}=${row.edition}
 ON CONFLICT DO NOTHING RETURNING operation_id`;
}
