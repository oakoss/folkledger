import { and, eq, sql } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { reedSearch as search } from '../schemas/sources.ts';
import { type Authority } from './questions.ts';
import type { Study } from './acquisition.ts';
export type SearchAttempt =
  | 'indexQuery'
  | 'pageInspection'
  | 'license'
  | 'partnership'
  | 'partnershipEmpty';
export type SearchDetails = {
  repository: string;
  collection: string;
  jurisdiction: string;
  coverage: string;
  restriction: string;
  outcome:
    | 'discovered'
    | 'examined'
    | 'inaccessible'
    | 'unexamined'
    | 'noResults';
  nextStep: string;
};
export function searchDetails(
  study: Study,
  attempt: SearchAttempt,
  leads?: string[],
) {
  const terms =
    attempt === 'indexQuery'
      ? study.indexTerms
      : attempt === 'pageInspection'
        ? study.directoryContext.name
        : leads?.join(' / ');
  if (!terms) throw Error('Missing search leads');
  return { ...study.searches[attempt], terms };
}

export async function searchHistory(
  db: AuthDatabase,
  grant: Pick<Authority, 'treeId' | 'accountId' | 'actorId'>,
  id: string,
) {
  const projection = {
    fragmentId: search.fragmentId,
    at: search.recordedAt,
    repository: search.repository,
    collection: search.collection,
    jurisdiction: search.jurisdiction,
    terms: search.terms,
    coverage: search.coverage,
    restriction: search.restriction,
    outcome: search.outcome,
    nextStep: search.nextStep,
  };
  const attempts = await (
    'batch' in db ? db.select(projection) : db.select(projection)
  )
    .from(search)
    .where(
      and(
        eq(search.treeId, grant.treeId),
        eq(search.questionId, id),
        eq(search.userId, grant.accountId),
        eq(search.actorId, grant.actorId),
      ),
    )
    .orderBy(sql`rowid`);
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
