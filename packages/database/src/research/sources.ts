import { newFragmentId } from '@folkledger/core/ids';
import { editionStatement, editions, type IssueEdition } from './editions.ts';
import { sql, type SQL } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { rows, type Authority } from './questions.ts';
import { verify, digest, studyFor, type Study } from './acquisition.ts';
import { citationChecks } from './citations.ts';
import {
  searchDetails,
  searchHistory,
  type SearchAttempt,
} from './searches.ts';
import { visible, type Reader } from './visibility.ts';
import {
  argumentStatement,
  argumentView,
  type ArgumentChange,
} from './arguments.ts';
import { correctionStatement, type Correction } from './corrections.ts';
import { correctionHistory, refreshDrafts } from './drafts.ts';
import {
  identityHistory,
  identityStatement,
  type IdentityReview,
  type Impact,
} from './identity.ts';

type Activity = 'located' | 'inspected' | 'checked' | 'reviewed' | 'withdrawn';
type Rights = 'private' | 'tree';
type Change = {
  treeId: string;
  questionId: string;
  operationId: string;
  questionRevision: number;
  sourceRevision: number;
} & (
  | {
      kind: 'attachSource';
      content: string;
      acquisition: string;
      rights: Rights;
    }
  | { kind: 'recordActivity'; fragmentId: string; action: Activity }
  | { kind: 'recordReading'; fragmentId: string; name: string }
  | { kind: 'relateIndex'; fragmentId: string; originId: string }
  | { kind: 'recordSearch'; fragmentId: string; attempt: SearchAttempt }
  | Correction
  | IdentityReview
  | ArgumentChange
  | IssueEdition
  | { kind: 'refreshSupport'; fragmentId: string }
);

export async function sourceFragments(
  db: AuthDatabase,
  grant: Reader & Pick<Authority, 'grantRevision'> & { canWrite?: boolean },
  id: string,
  revision: number,
  study: Study | null,
) {
  if (!study) return [];
  const records = await rows<{
    fragmentId: string;
    sourceRevision: number;
    content: string;
    digest: string;
    locator: string;
    wording: string;
    acquisition: string;
    observation: string | null;
    originId: string | null;
    rights: Rights;
    userId: string;
    actorId: string;
    history: string;
  }>(
    db,
    sql`
 SELECT a.fragment_id fragmentId,a.source_revision sourceRevision,a.content,a.digest,a.locator,a.wording,a.acquisition,a.rights,
 a.actor_id actorId,a.user_id userId,c.reading observation,c.origin_id originId,
 (SELECT json_group_array(json_object('action',e.action,'actorId',e.actor_id,'userId',e.user_id,'at',e.recorded_at) ORDER BY e.rowid)
 FROM source_event e WHERE e.tree_id=a.tree_id AND e.question_id=a.question_id AND e.fragment_id=a.fragment_id) history
 FROM source_event a
 LEFT JOIN reed_citation c ON c.tree_id=a.tree_id AND c.question_id=a.question_id AND c.fragment_id=a.fragment_id AND c.source_revision=a.source_revision
 WHERE ${visible(grant, id)} ORDER BY a.rowid`,
  );
  const byCopy = records.length
    ? await searchHistory(db, grant, id)
    : undefined;
  const evidence = [];
  const changes = records.some((row) => row.observation)
    ? await correctionHistory(db, grant, id)
    : undefined;
  for (const first of records) {
    const history = JSON.parse(first.history) as {
      action: Activity | 'imported';
      actorId: string;
      userId: string;
      at: string;
    }[];
    const original = await verify(study, first.content);
    if (
      !original ||
      original.hash !== first.digest ||
      original.locator !== first.locator ||
      original.wording !== first.wording
    )
      continue;
    const choices =
      original.kind === 'directory'
        ? ([
            'pageInspection',
            'license',
            'partnership',
            'partnershipEmpty',
          ] as const)
        : (['indexQuery'] as const);
    const ready = history.some(
      (entry) =>
        entry.action ===
        (original.kind === 'directory' ? 'inspected' : 'located'),
    );
    const corrected = changes?.get(first.fragmentId);
    evidence.push({
      treeId: grant.treeId,
      permitted: true,
      fragmentId: first.fragmentId,
      sourceRevision: first.sourceRevision,
      readingRevision: corrected?.revision ?? 1,
      locator: first.locator,
      reading: first.wording,
      source: {
        attempts: byCopy?.get(first.fragmentId) ?? [],
        ...(grant.canWrite && ready
          ? {
              choices: choices.map((attempt) => ({
                attempt,
                ...searchDetails(study, attempt, original.context?.leads),
              })),
            }
          : {}),
        ...(original.kind === 'directory'
          ? {
              directory: {
                ...original.context,
                exerciseName: study.reading,
                ...(first.observation
                  ? {
                      observation: corrected?.observation ?? first.observation,
                      ...corrected?.details,
                    }
                  : {}),
              },
            }
          : {}),
        ...(first.originId ? { originId: first.originId } : {}),
        ...(grant.canWrite &&
        original.kind === 'index' &&
        first.originId === null
          ? { canLink: true as const }
          : {}),
        content: first.content,
        owned:
          first.actorId === grant.actorId && first.userId === grant.accountId,
        acquisition: first.acquisition,
        rights: first.rights,
        history: history.map(({ action, actorId, at, userId }) => ({
          action,
          actorId,
          self: actorId === grant.actorId && userId === grant.accountId,
          at,
        })),
      },
    });
  }
  const permitted = new Map(evidence.map((item) => [item.fragmentId, item]));
  const compare =
    grant.canWrite && records.some((row) => row.originId)
      ? await identityHistory(db, grant, id, revision)
      : undefined;
  const projected = [];
  for (const item of evidence) {
    const origin = item.source.originId && permitted.get(item.source.originId);
    if (!origin) delete item.source.originId;
    if (
      compare &&
      origin &&
      origin.source.directory?.observation &&
      !origin.source.directory.anchorReview
    ) {
      const identity = await compare(item.fragmentId, origin.readingRevision);
      const pair = {
        questionId: id,
        questionRevision: revision,
        fragmentId: item.fragmentId,
        originId: origin.fragmentId,
        readingRevision: origin.readingRevision,
      };
      const argument =
        'link' in identity && identity.link.withdrawal
          ? await argumentView(db, grant, pair)
          : undefined;
      const reports = argument ? await editions(db, grant, pair) : undefined;
      projected.push({
        ...item,
        source: {
          ...item.source,
          identity,
          ...(argument ? { argument } : {}),
          ...(reports ? { editions: reports } : {}),
        },
      });
    } else projected.push(item);
  }
  return projected;
}

export async function recordSource(
  db: AuthDatabase,
  grant: Authority,
  input: Change,
  at: string,
  impact?: Impact,
) {
  const { treeId, accountId, actorId, sessionId, grantRevision } = grant;
  const { questionId, operationId, questionRevision, sourceRevision } = input;
  const study = await studyFor(db, treeId);
  if (!study || input.treeId !== treeId) return 'denied';
  if (sourceRevision !== 1) return 'stale';
  if (input.kind === 'refreshSupport') {
    const [work] = await rows(
      db,
      sql`SELECT 1 FROM reed_correction c JOIN source_event a USING(tree_id,question_id,fragment_id)
    WHERE ${visible(grant, questionId)} AND c.fragment_id=${input.fragmentId} AND c.operation_id=${operationId}
    AND c.action IN ('accept','replace')`,
    );
    if (!work) return 'denied';
    // Retry the same durable work without creating a new reading or approving a draft.
    const job = {
      workId: operationId,
      questionId,
      fragmentId: input.fragmentId,
    };
    const first = await refreshDrafts(db, grant, job);
    if (!first.length) return 'alreadyApplied';
    await refreshDrafts(db, grant, job);
    return 'applied';
  }
  const attachment = input.kind === 'attachSource' ? input : null;
  const file = attachment ? await verify(study, attachment.content) : undefined;
  if (attachment && !file) return 'invalidInput';
  const action = input.kind === 'recordActivity' ? input.action : 'imported';
  const fragment =
    input.kind === 'attachSource' ? newFragmentId() : input.fragmentId;
  const citation =
    input.kind === 'recordReading' || input.kind === 'relateIndex'
      ? input
      : null;
  const fingerprint = await digest(
    new TextEncoder().encode(JSON.stringify(input, Object.keys(input).sort())),
  );
  async function prior() {
    const [row] = await rows<{
      intent: string;
      expires: number;
      allowed: number;
    }>(
      db,
      sql`
    SELECT e.intent_digest intent,e.expires_at expires,
    (e.user_id=${accountId} AND e.actor_id=${actorId} AND e.tree_id=${treeId} AND
    (e.action='withdrawn' OR EXISTS(SELECT 1 FROM source_event a WHERE ${visible(grant, questionId)} AND a.fragment_id=e.fragment_id))
    AND (e.origin_id IS NULL OR EXISTS(SELECT 1 FROM source_event a WHERE ${visible(grant, questionId)} AND a.fragment_id=e.origin_id))) allowed
    FROM (
      SELECT user_id,actor_id,tree_id,action,fragment_id,NULL origin_id,intent_digest,expires_at FROM source_event WHERE operation_id=${operationId}
      UNION ALL SELECT user_id,actor_id,tree_id,'citation',fragment_id,origin_id,intent_digest,expires_at FROM reed_citation WHERE operation_id=${operationId}
      UNION ALL SELECT user_id,actor_id,tree_id,'search',fragment_id,NULL,intent_digest,expires_at FROM reed_search WHERE operation_id=${operationId}
      UNION ALL SELECT user_id,actor_id,tree_id,'correction',fragment_id,NULL,intent_digest,expires_at FROM reed_correction WHERE operation_id=${operationId}
      UNION ALL SELECT * FROM (
        SELECT user_id,actor_id,tree_id,'identity',fragment_id,origin_id,intent_digest,expires_at FROM reed_identity WHERE operation_id=${operationId}
        UNION ALL SELECT user_id,actor_id,tree_id,'withdrawal',fragment_id,origin_id,intent_digest,expires_at FROM reed_withdrawal WHERE operation_id=${operationId}
        UNION ALL SELECT user_id,actor_id,tree_id,'edition',fragment_id,origin_id,intent_digest,expires_at FROM reed_edition WHERE operation_id=${operationId}
        UNION ALL SELECT user_id,actor_id,tree_id,'argument',fragment_id,origin_id,intent_digest,expires_at FROM reed_argument WHERE operation_id=${operationId}
      )
    ) e`,
    );
    if (!row) return;
    if (!row.allowed) return 'denied' as const;
    if (row.expires <= Date.now()) return 'stale' as const;
    return row.intent === fingerprint
      ? ('alreadyApplied' as const)
      : ('operationConflict' as const);
  }
  async function insert(statement: SQL) {
    try {
      const inserted = await rows(db, statement);
      if (inserted.length) return 'applied' as const;
      return (await prior()) ?? ('stale' as const);
    } catch {
      return (await prior()) ?? ('unavailable' as const);
    }
  }
  const replay = await prior();
  if (replay) return replay;
  const [head] = await rows<{ revision: number }>(
    db,
    sql`SELECT revision FROM question_revision WHERE tree_id=${treeId} AND question_id=${questionId} ORDER BY revision DESC LIMIT 1`,
  );
  if (!head) return 'denied';
  if (head.revision !== questionRevision) return 'stale';
  const authority = sql`FROM tree_grant g JOIN session s ON s.user_id=g.user_id
 ${input.kind === 'withdrawIdentity' ? sql`JOIN reed_identity i ON i.tree_id=g.tree_id` : sql.empty()}
 WHERE g.user_id=${accountId} AND g.tree_id=${treeId} AND g.actor_id=${actorId} AND g.permission='write' AND g.revision=${grantRevision}
 AND s.id=${sessionId} AND s.expires_at>unixepoch('subsecond')*1000
 AND (SELECT MAX(revision) FROM question_revision WHERE tree_id=g.tree_id AND question_id=${questionId})=${questionRevision}
 AND NOT EXISTS(SELECT 1 FROM question_audit WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_citation WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_search WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_correction WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_identity WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_edition WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_argument WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_withdrawal WHERE operation_id=${operationId})`;
  if (input.kind === 'issueEdition') {
    const statement = await editionStatement(
      db,
      grant,
      input,
      at,
      fingerprint,
      authority,
    );
    if (statement === 'stale') return (await prior()) ?? statement;
    return typeof statement === 'string' ? statement : insert(statement);
  }
  if (input.kind === 'draftArgument' || input.kind === 'decideArgument') {
    const statement = await argumentStatement(
      db,
      grant,
      input,
      at,
      fingerprint,
      authority,
    );
    if (statement === 'stale') return (await prior()) ?? statement;
    return typeof statement === 'string' ? statement : insert(statement);
  }
  if (input.kind === 'reviewIdentity' || input.kind === 'withdrawIdentity') {
    const statement = await identityStatement(
      db,
      grant,
      input,
      at,
      fingerprint,
      authority,
      impact,
    );
    if (statement === 'stale' && input.kind === 'withdrawIdentity')
      return (await prior()) ?? statement;
    return typeof statement === 'string' ? statement : insert(statement);
  }
  if (
    input.kind === 'proposeCorrection' ||
    input.kind === 'reviewCorrection' ||
    input.kind === 'replaceScan'
  ) {
    const statement = await correctionStatement(
      db,
      grant,
      input,
      at,
      fingerprint,
      authority,
    );
    return typeof statement === 'string' ? statement : insert(statement);
  }
  if (citation || input.kind === 'recordSearch') {
    const originId =
      citation?.kind === 'relateIndex' ? citation.originId : null;
    const name = citation?.kind === 'recordReading' ? citation.name : null;
    if ((name !== null && name !== study.reading) || originId === fragment)
      return 'invalidInput';
    const verified = await citationChecks(
      db,
      grant,
      questionId,
      fragment,
      sourceRevision,
      originId,
      input.kind === 'recordSearch' && input.attempt === 'indexQuery',
    );
    if (typeof verified === 'string') return verified;
    const { checks, leads } = verified;
    checks.push(
      sql`NOT EXISTS(SELECT 1 FROM source_event WHERE operation_id=${operationId})`,
    );
    if (input.kind === 'recordSearch') {
      const entry = searchDetails(study, input.attempt, leads);
      return insert(sql`INSERT INTO reed_search(operation_id,tree_id,question_id,question_revision,fragment_id,source_revision,
        actor_id,user_id,grant_revision,recorded_at,expires_at,intent_digest,repository,collection,jurisdiction,terms,coverage,restriction,next_step,outcome)
        SELECT ${operationId},g.tree_id,${questionId},${questionRevision},${fragment},${sourceRevision},g.actor_id,g.user_id,g.revision,
        ${at},${Date.parse(at) + 30 * 86400000},${fingerprint},${entry.repository},${entry.collection},${entry.jurisdiction},${entry.terms},
        ${entry.coverage},${entry.restriction},${entry.nextStep},${entry.outcome} ${authority}
        AND ${sql.join(checks, sql` AND `)} ON CONFLICT DO NOTHING RETURNING operation_id`);
    }
    return insert(
      sql`INSERT INTO reed_citation(operation_id,tree_id,question_id,question_revision,fragment_id,source_revision,
      actor_id,user_id,grant_revision,recorded_at,expires_at,intent_digest,reading,origin_id)
      SELECT ${operationId},g.tree_id,${questionId},${questionRevision},${fragment},${sourceRevision},g.actor_id,g.user_id,g.revision,
      ${at},${Date.parse(at) + 30 * 86400000},${fingerprint},${name},${originId} ${authority}
      AND ${sql.join(checks, sql` AND `)} ON CONFLICT DO NOTHING RETURNING operation_id`,
    );
  }
  if (!attachment) {
    const [source] = await rows<{
      content: string;
      digest: string;
      actor: string;
      user: string;
    }>(
      db,
      sql`SELECT a.content,a.digest,a.actor_id actor,a.user_id user FROM source_event a WHERE ${visible(grant, questionId)} AND a.fragment_id=${fragment}`,
    );
    if (!source) return 'denied';
    if (
      action === 'withdrawn' &&
      (source.actor !== actorId || source.user !== accountId)
    )
      return 'denied';
    if (
      action !== 'withdrawn' &&
      (await verify(study, source.content))?.hash !== source.digest
    )
      return 'denied';
  }
  const previous =
    action === 'checked'
      ? 'inspected'
      : action === 'reviewed'
        ? 'checked'
        : null;
  const guard = attachment
    ? sql`1`
    : sql`EXISTS(SELECT 1 FROM source_event a WHERE ${visible(grant, questionId)} AND a.fragment_id=${fragment}
 AND a.source_revision=${sourceRevision}
 AND (${action}!='withdrawn' OR (a.user_id=${accountId} AND a.actor_id=${actorId}))
 AND (${previous} IS NULL OR EXISTS(SELECT 1 FROM source_event p WHERE p.tree_id=a.tree_id AND p.question_id=a.question_id AND p.fragment_id=a.fragment_id AND p.action=${previous}))
 AND (${action}!='reviewed' OR NOT EXISTS(SELECT 1 FROM source_event r WHERE r.tree_id=a.tree_id AND r.question_id=a.question_id AND r.fragment_id=a.fragment_id AND (r.actor_id=${actorId} OR r.user_id=${accountId}))))`;
  return insert(sql`INSERT INTO source_event(operation_id,tree_id,question_id,question_revision,fragment_id,source_revision,user_id,actor_id,grant_revision,action,recorded_at,expires_at,intent_digest,content,digest,locator,wording,acquisition,rights)
 SELECT ${operationId},g.tree_id,${questionId},${questionRevision},${fragment},${sourceRevision},g.user_id,g.actor_id,g.revision,${action},${at},${Date.parse(at) + 30 * 86400000},${fingerprint},
 ${attachment?.content ?? null},${file?.hash ?? null},${file?.locator ?? null},${file?.wording ?? null},${attachment?.acquisition ?? null},${attachment?.rights ?? null}
 ${authority} AND ${guard}
 ON CONFLICT DO NOTHING RETURNING operation_id`);
}
