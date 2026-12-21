import { sql } from 'drizzle-orm';
import type { AuthDatabase } from '../auth/relations.ts';
import { rows, type Authority } from './questions.ts';
import { verify, studyFor } from './acquisition.ts';
import { visible } from './visibility.ts';

export async function citationChecks(
  db: AuthDatabase,
  grant: Authority,
  questionId: string,
  fragment: string,
  sourceRevision: number,
  originId: string | null,
  indexQuery: boolean,
) {
  const study = await studyFor(db, grant.treeId);
  if (!study) return 'denied';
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
  const checks: ReturnType<typeof sql>[] = [];
  let leads: string[] | undefined;
  for (const copy of copies) {
    const original = await verify(study, copy.content);
    if (
      !original ||
      original.hash !== copy.digest ||
      original.locator !== copy.locator ||
      original.wording !== copy.wording
    )
      return 'denied';
    const index =
      indexQuery || (originId !== null && copy.fragment === fragment);
    leads = original.context?.leads;
    if (original.kind !== (index ? 'index' : 'directory'))
      return 'invalidInput';
    checks.push(sql`EXISTS(SELECT 1 FROM source_event a WHERE ${visible(grant, questionId)}
        AND a.fragment_id=${copy.fragment} AND a.source_revision=${sourceRevision}
        AND a.content=${copy.content} AND a.digest=${copy.digest} AND a.locator=${copy.locator} AND a.wording=${copy.wording}
        AND EXISTS(SELECT 1 FROM source_event p WHERE p.tree_id=a.tree_id AND p.question_id=a.question_id
        AND p.fragment_id=a.fragment_id AND p.action=${index ? 'located' : 'inspected'}))`);
  }
  return { checks, leads };
}
