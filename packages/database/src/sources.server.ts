import { sql, type SQL } from 'drizzle-orm';
import type { AuthDatabase } from './auth.server.ts';
import { rows, type Authority } from './questions.server.ts';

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
  | { kind: 'recordSearch'; fragmentId: string; attempt: keyof typeof searches }
);

const exerciseName = 'Mary Reed';
const originals = new Map([
  [
    '76e347ab016fdca9dcb970b5eb53080c939ccd41f34e77c35202edfc78f77458',
    {
      locator: 'Directory, page 118',
      wording: 'M. Reed, clerk',
      kind: 'directory' as const,
      context: {
        name: 'M. Reed',
        occupation: 'clerk',
        language: 'en',
        script: 'Latn',
        place: 'Nashville',
        date: '1904',
        precision: 'year' as const,
        calendar: 'Gregorian',
        identity: 'uncertain' as const,
        leads: ['Cedar Quay Goods', '18 Example Row'],
      },
    },
  ],
  [
    '19f9dc4d29897fc1ddc42cdcc5fa16be957544e5158441cc58bc9d1c0b71eef3',
    { locator: 'Index, entry 17', wording: 'Mary', kind: 'index' as const },
  ],
]);

const catalog = {
  repository: 'Reed study archive',
  jurisdiction: 'Nashville, Tennessee',
};
const filings = {
  ...catalog,
  collection: 'Partnership filings',
  coverage: '1904 · catalog index only',
  restriction: 'Originals available in the reading room only',
};
const searches = {
  indexQuery: {
    ...catalog,
    collection: 'Directory index',
    coverage: '1904 · Reed entries',
    restriction: 'Index only',
    outcome: 'discovered',
    nextStep: 'Inspect directory page 118.',
  },
  pageInspection: {
    ...catalog,
    collection: 'City directory',
    coverage: '1904 · page 118 only',
    restriction: 'Study copy',
    outcome: 'examined',
    nextStep: 'Check the license register and partnership filings.',
  },
  license: {
    ...catalog,
    collection: 'Business license register',
    coverage: '1904 · volume requested, no pages examined',
    restriction: 'Volume unavailable for consultation',
    outcome: 'inaccessible',
    nextStep:
      'Request the volume again. Check partnership filings in parallel.',
  },
  partnership: {
    ...filings,
    outcome: 'unexamined',
    nextStep: 'Request the original filing for inspection.',
  },
  partnershipEmpty: {
    ...filings,
    outcome: 'noResults',
    nextStep: 'Check alternate spellings and the unindexed volumes.',
  },
} as const;

function searchDetails(attempt: keyof typeof searches, leads?: string[]) {
  const terms =
    attempt === 'indexQuery'
      ? 'Reed'
      : attempt === 'pageInspection'
        ? 'M. Reed'
        : leads?.join(' / ');
  if (!terms) throw Error('Missing search leads');
  return { ...searches[attempt], terms };
}

async function digest(bytes: Uint8Array<ArrayBuffer>) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

async function verify(content: string) {
  if (content.length > 4096) return;
  try {
    const raw = atob(content);
    if (btoa(raw) !== content) return;
    const hash = await digest(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
    const original = originals.get(hash);
    if (original) return { ...original, hash };
  } catch {
    return;
  }
}

type Reader = Pick<Authority, 'treeId' | 'accountId' | 'actorId'>;

function visible(grant: Reader, id: string) {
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

export async function sourceFragments(
  db: AuthDatabase,
  grant: Reader & { canWrite?: boolean },
  id: string,
) {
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
    action: Activity | 'imported';
    userId: string;
    actorId: string;
    at: string;
  }>(
    db,
    sql`
 SELECT a.fragment_id fragmentId,a.source_revision sourceRevision,a.content,a.digest,a.locator,a.wording,a.acquisition,a.rights,
 e.action,e.actor_id actorId,e.user_id userId,e.recorded_at at,c.reading observation,c.origin_id originId
 FROM source_event a JOIN source_event e USING(tree_id,question_id,fragment_id)
 LEFT JOIN reed_citation c ON c.tree_id=a.tree_id AND c.question_id=a.question_id AND c.fragment_id=a.fragment_id AND c.source_revision=a.source_revision
 WHERE ${visible(grant, id)} ORDER BY a.rowid,e.rowid`,
  );
  const groups = new Map<string, typeof records>();
  for (const row of records) {
    const existing = groups.get(row.fragmentId);
    if (existing) existing.push(row);
    else groups.set(row.fragmentId, [row]);
  }
  const attempts = records.length
    ? await rows<{
        fragmentId: string;
        at: string;
        repository: string;
        collection: string;
        jurisdiction: string;
        terms: string;
        coverage: string;
        restriction: string;
        outcome: (typeof searches)[keyof typeof searches]['outcome'];
        nextStep: string;
      }>(
        db,
        sql`SELECT fragment_id fragmentId,recorded_at at,repository,collection,jurisdiction,terms,coverage,restriction,outcome,next_step nextStep
    FROM reed_search WHERE tree_id=${grant.treeId} AND question_id=${id}
    AND user_id=${grant.accountId} AND actor_id=${grant.actorId} ORDER BY rowid`,
      )
    : [];
  const byCopy = new Map<
    string,
    Omit<(typeof attempts)[number], 'fragmentId'>[]
  >();
  for (const { fragmentId, ...attempt } of attempts) {
    const list = byCopy.get(fragmentId);
    if (list) list.push(attempt);
    else byCopy.set(fragmentId, [attempt]);
  }
  const evidence = [];
  for (const history of groups.values()) {
    const first = history[0]!;
    const original = await verify(first.content);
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
    evidence.push({
      treeId: grant.treeId,
      permitted: true,
      fragmentId: first.fragmentId,
      sourceRevision: first.sourceRevision,
      readingRevision: 1,
      locator: first.locator,
      reading: first.wording,
      source: {
        attempts: byCopy.get(first.fragmentId) ?? [],
        ...(grant.canWrite && ready
          ? {
              choices: choices.map((attempt) => ({
                attempt,
                ...searchDetails(attempt, original.context?.leads),
              })),
            }
          : {}),
        ...(original.kind === 'directory'
          ? {
              directory: {
                ...original.context,
                exerciseName,
                ...(first.observation
                  ? { observation: first.observation }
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
  const permitted = new Set(evidence.map((item) => item.fragmentId));
  for (const item of evidence) {
    if (item.source.originId && !permitted.has(item.source.originId))
      delete item.source.originId;
  }
  return evidence;
}

export async function recordSource(
  db: AuthDatabase,
  grant: Authority,
  input: Change,
  at: string,
) {
  const { treeId, accountId, actorId, sessionId, grantRevision } = grant;
  const { questionId, operationId, questionRevision, sourceRevision } = input;
  if (treeId !== 'reed' || input.treeId !== treeId) return 'denied';
  if (sourceRevision !== 1) return 'stale';
  const attachment = input.kind === 'attachSource' ? input : null;
  const file = attachment ? await verify(attachment.content) : undefined;
  if (attachment && !file) return 'invalidInput';
  const action = input.kind === 'recordActivity' ? input.action : 'imported';
  const fragment =
    input.kind === 'attachSource' ? crypto.randomUUID() : input.fragmentId;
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
 WHERE g.user_id=${accountId} AND g.tree_id=${treeId} AND g.actor_id=${actorId} AND g.permission='write' AND g.revision=${grantRevision}
 AND s.id=${sessionId} AND s.expires_at>unixepoch('subsecond')*1000
 AND (SELECT MAX(revision) FROM question_revision WHERE tree_id=g.tree_id AND question_id=${questionId})=${questionRevision}
 AND NOT EXISTS(SELECT 1 FROM question_audit WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_citation WHERE operation_id=${operationId})
 AND NOT EXISTS(SELECT 1 FROM reed_search WHERE operation_id=${operationId})`;
  if (citation || input.kind === 'recordSearch') {
    const originId =
      citation?.kind === 'relateIndex' ? citation.originId : null;
    const name = citation?.kind === 'recordReading' ? citation.name : null;
    if ((name !== null && name !== exerciseName) || originId === fragment)
      return 'invalidInput';
    const copies = await rows<{
      fragment: string;
      content: string;
      digest: string;
      locator: string;
      wording: string;
    }>(
      db,
      sql`SELECT a.fragment_id fragment,a.content,a.digest,a.locator,a.wording FROM source_event a
      WHERE ${visible(grant, questionId)} AND a.fragment_id IN (${fragment},${originId})`,
    );
    if (copies.length !== (originId ? 2 : 1)) return 'denied';
    const checks = [
      sql`NOT EXISTS(SELECT 1 FROM source_event WHERE operation_id=${operationId})`,
    ];
    let leads: string[] | undefined;
    for (const copy of copies) {
      const original = await verify(copy.content);
      if (
        !original ||
        original.hash !== copy.digest ||
        original.locator !== copy.locator ||
        original.wording !== copy.wording
      )
        return 'denied';
      const index =
        input.kind === 'recordSearch'
          ? input.attempt === 'indexQuery'
          : originId !== null && copy.fragment === fragment;
      leads = original.context?.leads;
      if (original.kind !== (index ? 'index' : 'directory'))
        return 'invalidInput';
      checks.push(sql`EXISTS(SELECT 1 FROM source_event a WHERE ${visible(grant, questionId)}
        AND a.fragment_id=${copy.fragment} AND a.source_revision=${sourceRevision}
        AND a.content=${copy.content} AND a.digest=${copy.digest} AND a.locator=${copy.locator} AND a.wording=${copy.wording}
        AND EXISTS(SELECT 1 FROM source_event p WHERE p.tree_id=a.tree_id AND p.question_id=a.question_id
        AND p.fragment_id=a.fragment_id AND p.action=${index ? 'located' : 'inspected'}))`);
    }
    if (input.kind === 'recordSearch') {
      const entry = searchDetails(input.attempt, leads);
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
      (await verify(source.content))?.hash !== source.digest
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
