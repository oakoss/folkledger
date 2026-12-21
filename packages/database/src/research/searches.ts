import { sql } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { rows, type Authority } from './questions.ts';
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

export function searchDetails(
  attempt: keyof typeof searches,
  leads?: string[],
) {
  const terms =
    attempt === 'indexQuery'
      ? 'Reed'
      : attempt === 'pageInspection'
        ? 'M. Reed'
        : leads?.join(' / ');
  if (!terms) throw Error('Missing search leads');
  return { ...searches[attempt], terms };
}
export type SearchAttempt = keyof typeof searches;
export async function searchHistory(
  db: AuthDatabase,
  grant: Pick<Authority, 'treeId' | 'accountId' | 'actorId'>,
  id: string,
) {
  const attempts = await rows<{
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
  );
  const byCopy = new Map<
    string,
    Omit<(typeof attempts)[number], 'fragmentId'>[]
  >();
  for (const { fragmentId, ...attempt } of attempts) {
    const list = byCopy.get(fragmentId);
    if (list) list.push(attempt);
    else byCopy.set(fragmentId, [attempt]);
  }
  return byCopy;
}
