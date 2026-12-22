import { newIdentityId } from '@folkledger/core/ids';
import { sql, type SQL } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { digest } from './acquisition.ts';
import { citationChecks } from './citations.ts';
import { rows, type Authority } from './questions.ts';
import type { Reader } from './visibility.ts';

export type IdentityReview = {
  fragmentId: string;
  originId: string;
  readingRevision: number;
  basis: string;
} & (
  | { kind: 'withdrawIdentity'; snapshot: string }
  | { kind: 'reviewIdentity'; decision: 'link' | 'neither' }
);

type Dependency = {
  wording: string;
  node: string;
  revision: number;
  inputs: string[];
  subject: string | null;
};

type Effect = {
  node: string;
  outcome: 'review' | 'private' | 'keep';
  surviving: string[];
};
export type Impact = (link: {
  linkKey: string;
  left: string;
  right: string;
  records: Dependency[];
  connections: { left: string; right: string }[];
}) => { remainingPath?: string[] | undefined; effects: Effect[] };

const connections = sql`(SELECT json_group_array(json_object('left',left_id,'right',right_id) ORDER BY left_id,right_id)
       FROM reed_connection WHERE link_id=i.operation_id)`;
const records = sql`(SELECT json_group_array(json_object('node',d.node,'revision',d.revision,'inputs',json(d.inputs),'subject',d.subject,'wording',d.wording) ORDER BY d.node)
     FROM reed_dependency d WHERE d.link_id=i.operation_id AND d.revision=COALESCE(
       (SELECT revision FROM reed_impact WHERE link_id=d.link_id AND node=d.node),
       (SELECT MAX(revision) FROM reed_dependency WHERE link_id=d.link_id AND node=d.node)))`;

export async function identityHistory(
  db: AuthDatabase,
  grant: Reader & Pick<Authority, 'grantRevision'>,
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
    FROM study_reference h, study_reference p, study_reference u
    WHERE h.tree_id=${grant.treeId} AND p.tree_id=h.tree_id AND u.tree_id=h.tree_id AND h.id='H' AND p.id=u.origin AND u.id='U'`,
  );
  if (!references) throw Error('Missing study references');
  const history = await rows<{
    fragment: string;
    linkKey: string;
    operation: string;
    decision: 'link' | 'neither';
    basis: string;
    leftId: string;
    rightId: string;
    reviewed: number;
    dependencies: string;
    withdrawal: string | null;
    effects: string;
    records: string;
    connections: string;
  }>(
    db,
    sql`SELECT i.fragment_id fragment,i.operation_id operation,(SELECT study->>'$.linkKey' FROM workspace WHERE tree_id=i.tree_id) linkKey,i.decision,i.basis,
    i.left_id leftId,i.right_id rightId,i.reading_revision reviewed,i.dependencies,
    ${connections} connections, ${records} records,w.basis withdrawal,
    (SELECT json_group_array(json_object('node',node,'outcome',outcome,'surviving',json(surviving)) ORDER BY node) FROM reed_impact WHERE link_id=i.operation_id) effects
    FROM reed_identity i LEFT JOIN reed_withdrawal w ON w.link_id=i.operation_id WHERE i.tree_id=${grant.treeId} AND i.question_id=${question}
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
    const effects = JSON.parse(link.effects) as Effect[];
    const dependencies = JSON.parse(link.records) as Dependency[];
    const snapshot = await digest(
      new TextEncoder().encode(
        JSON.stringify([
          grant.grantRevision,
          question,
          revision,
          readingRevision,
          references,
          link,
        ]),
      ),
    );
    return {
      ...comparison,
      link: {
        linkKey: link.linkKey,
        left: link.leftId,
        right: link.rightId,
        basis: link.basis,
        reviewedRevision: link.reviewed,
        snapshot,
        connections: JSON.parse(link.connections) as {
          left: string;
          right: string;
        }[],
        records: link.withdrawal
          ? dependencies.filter((record) =>
              effects.some(
                (effect) =>
                  effect.node === record.node && effect.outcome !== 'private',
              ),
            )
          : dependencies,
        ...(link.withdrawal
          ? { withdrawal: { basis: link.withdrawal, effects } }
          : {}),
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
  impact?: Impact,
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
  if (input.kind === 'withdrawIdentity') {
    if (!impact) throw Error('Missing impact resolver');
    const compare = await identityHistory(
      db,
      grant,
      questionId,
      questionRevision,
    );
    const result = await compare(fragmentId, readingRevision);
    const link = 'link' in result ? result.link : undefined;
    if (!link || link.withdrawal || link.snapshot !== input.snapshot)
      return 'stale' as const;
    const plan = impact(link);
    if (plan.remainingPath) return 'stale' as const;
    const byNode = new Map(plan.effects.map((effect) => [effect.node, effect]));
    if (plan.effects.length !== link.records.length)
      throw Error('Incomplete withdrawal plan');
    const effects = link.records.map(({ node, revision }) => {
      const effect = byNode.get(node);
      if (!effect) throw Error('Missing withdrawal effect');
      return { ...effect, revision };
    });
    return sql`INSERT INTO reed_withdrawal(operation_id,link_id,tree_id,question_id,question_revision,fragment_id,origin_id,
      reading_revision,user_id,actor_id,grant_revision,recorded_at,expires_at,intent_digest,snapshot,basis,effects)
      SELECT ${operationId},i.operation_id,g.tree_id,${questionId},${questionRevision},${fragmentId},${originId},
        ${readingRevision},g.user_id,g.actor_id,g.revision,${at},${Date.parse(at) + 30 * 86400000},${fingerprint},${input.snapshot},${input.basis},${JSON.stringify(effects)}
      ${authority} AND i.tree_id=g.tree_id AND i.actor_id=g.actor_id AND i.user_id=g.user_id AND i.question_id=${questionId}
      AND i.fragment_id=${fragmentId} AND i.origin_id=${originId} AND i.decision='link' AND i.left_id=${link.left} AND i.right_id=${link.right} AND ${sql.join(copies.checks, sql` AND `)}
      AND NOT EXISTS(SELECT 1 FROM source_event WHERE operation_id=${operationId})
      AND NOT EXISTS(SELECT 1 FROM reed_correction WHERE fragment_id=${originId} AND action='replace')
      AND (SELECT COALESCE(MAX(base)+1,1) FROM reed_correction WHERE fragment_id=${originId} AND action='accept')=${readingRevision}
      AND ${records}=${JSON.stringify(link.records)} AND ${connections}=${JSON.stringify(link.connections)}
      ON CONFLICT DO NOTHING RETURNING operation_id`;
  }
  return sql`INSERT INTO reed_identity(operation_id,tree_id,question_id,question_revision,fragment_id,origin_id,
    source_revision,reading_revision,actor_id,user_id,grant_revision,recorded_at,expires_at,intent_digest,
    left_id,right_id,basis,dependencies,decision)
    SELECT ${operationId},g.tree_id,${questionId},${questionRevision},${fragmentId},${originId},
    ${sourceRevision},${readingRevision},g.actor_id,g.user_id,g.revision,${at},${Date.parse(at) + 30 * 86400000},${fingerprint},
    COALESCE((SELECT left_id FROM reed_identity WHERE fragment_id=${fragmentId} AND actor_id=g.actor_id AND user_id=g.user_id AND decision='neither'),${newIdentityId()}),
    COALESCE((SELECT right_id FROM reed_identity WHERE fragment_id=${fragmentId} AND actor_id=g.actor_id AND user_id=g.user_id AND decision='neither'),${newIdentityId()}),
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
