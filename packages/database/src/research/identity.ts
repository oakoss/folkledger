import { sql, type SQL } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { digest } from './acquisition.ts';
import { citationChecks } from './citations.ts';
import { rows, type Authority } from './questions.ts';
import type { Reader } from './visibility.ts';

export type IdentityReview = {
  kind: 'reviewIdentity';
  fragmentId: string;
  originId: string;
  readingRevision: number;
  decision: 'link' | 'neither';
  basis: string;
};

type Dependency = {
  wording: string;
  node: string;
  revision: number;
  inputs: string[];
  subject: string | null;
};

export async function identityHistory(
  db: AuthDatabase,
  grant: Reader,
  question: string,
  revision: number,
) {
  const [references] = await rows<{
    household: string;
    householdLocator: string;
    register: string;
    registerLocator: string;
    residence: string;
  }>(
    db,
    sql`SELECT h.wording household,h.locator householdLocator,p.wording register,p.locator registerLocator,u.wording residence
    FROM reed_references h, reed_references p, reed_references u
    WHERE h.id='H' AND p.id=u.origin AND u.id='U'`,
  );
  if (!references) throw Error('Missing Reed references');
  const history = await rows<{
    fragment: string;
    operation: string;
    decision: 'link' | 'neither';
    basis: string;
    leftId: string;
    rightId: string;
    reviewed: number;
    dependencies: string;
    records: string;
    connections: string;
  }>(
    db,
    sql`SELECT i.fragment_id fragment,i.operation_id operation,i.decision,i.basis,
    i.left_id leftId,i.right_id rightId,i.reading_revision reviewed,i.dependencies,
    (SELECT json_group_array(json_object('left',left_id,'right',right_id) ORDER BY left_id,right_id)
       FROM reed_connection WHERE link_id=i.operation_id) connections,
    (SELECT json_group_array(json_object('node',d.node,'revision',d.revision,'inputs',json(d.inputs),'subject',d.subject,'wording',d.wording) ORDER BY d.node)
     FROM reed_dependency d WHERE d.link_id=i.operation_id AND d.revision=(
       SELECT MAX(revision) FROM reed_dependency WHERE link_id=d.link_id AND node=d.node)) records
    FROM reed_identity i WHERE i.tree_id=${grant.treeId} AND i.question_id=${question}
    AND i.actor_id=${grant.actorId} AND i.user_id=${grant.accountId}`,
  );
  return async (fragment: string, readingRevision: number) => {
    const decisions = history.filter((row) => row.fragment === fragment);
    const dismissed = decisions.find(
      (row) => row.decision === 'neither',
    )?.basis;
    const comparison = {
      ...references,
      readingRevision,
      ...(dismissed ? { dismissed } : {}),
    };
    const link = decisions.find((row) => row.decision === 'link');
    if (!link) return comparison;
    const snapshot = await digest(
      new TextEncoder().encode(
        JSON.stringify([question, revision, readingRevision, references, link]),
      ),
    );
    return {
      ...comparison,
      link: {
        left: link.leftId,
        right: link.rightId,
        basis: link.basis,
        reviewedRevision: link.reviewed,
        snapshot,
        connections: JSON.parse(link.connections) as {
          left: string;
          right: string;
        }[],
        records: JSON.parse(link.records) as Dependency[],
      },
    };
  };
}

export async function identityStatement(
  db: AuthDatabase,
  grant: Authority,
  input: IdentityReview & {
    questionId: string;
    questionRevision: number;
    operationId: string;
    sourceRevision: number;
  },
  at: string,
  fingerprint: string,
  authority: SQL,
) {
  const {
    questionId,
    questionRevision,
    operationId,
    fragmentId,
    originId,
    readingRevision,
    sourceRevision,
  } = input;
  const copies = await citationChecks(
    db,
    grant,
    questionId,
    fragmentId,
    sourceRevision,
    originId,
    false,
  );
  if (typeof copies === 'string') return copies;
  return sql`INSERT INTO reed_identity(operation_id,tree_id,question_id,question_revision,fragment_id,origin_id,
    source_revision,reading_revision,actor_id,user_id,grant_revision,recorded_at,expires_at,intent_digest,
    left_id,right_id,basis,dependencies,decision)
    SELECT ${operationId},g.tree_id,${questionId},${questionRevision},${fragmentId},${originId},
    ${sourceRevision},${readingRevision},g.actor_id,g.user_id,g.revision,${at},${Date.parse(at) + 30 * 86400000},${fingerprint},
    COALESCE((SELECT left_id FROM reed_identity WHERE fragment_id=${fragmentId} AND actor_id=g.actor_id AND user_id=g.user_id AND decision='neither'),lower(hex(randomblob(16)))),
    COALESCE((SELECT right_id FROM reed_identity WHERE fragment_id=${fragmentId} AND actor_id=g.actor_id AND user_id=g.user_id AND decision='neither'),lower(hex(randomblob(16)))),
    ${input.basis},json_object('I',${fragmentId},'D',${originId},'O',${readingRevision},'H',1,'P',1,'U',1),${input.decision}
    ${authority} AND ${sql.join(copies.checks, sql` AND `)}
    AND NOT EXISTS(SELECT 1 FROM source_event WHERE operation_id=${operationId})
    AND EXISTS(SELECT 1 FROM reed_citation WHERE fragment_id=${fragmentId} AND origin_id=${originId}
      AND tree_id=g.tree_id AND question_id=${questionId})
    AND EXISTS(SELECT 1 FROM reed_citation WHERE fragment_id=${originId} AND reading IS NOT NULL
      AND tree_id=g.tree_id AND question_id=${questionId})
    AND NOT EXISTS(SELECT 1 FROM reed_correction WHERE fragment_id=${originId} AND action='replace')
    AND (SELECT COALESCE(MAX(base)+1,1) FROM reed_correction WHERE fragment_id=${originId} AND action='accept')=${readingRevision}
    AND NOT EXISTS(SELECT 1 FROM reed_identity WHERE fragment_id=${fragmentId} AND user_id=g.user_id
      AND actor_id=g.actor_id AND decision='link')
    ON CONFLICT DO NOTHING RETURNING operation_id`;
}
