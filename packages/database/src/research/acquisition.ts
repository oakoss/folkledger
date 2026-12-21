import type { AuthDatabase } from '../auth/relations.ts';
import type { SearchAttempt, SearchDetails } from './searches.ts';
type Context = {
  name: string;
  occupation: string;
  language: string;
  script: string;
  place: string;
  date: string;
  precision: 'year';
  calendar: string;
  identity: 'uncertain';
  leads: string[];
};
export type Study = {
  linkKey: string;
  dependencies: readonly (readonly [
    string,
    readonly string[],
    boolean,
    string,
  ])[];
  references: readonly (readonly [
    string,
    number,
    string | null,
    string,
    string | null,
  ])[];
  directoryContext: Context;
  reading: string;
  indexTerms: string;
  searches: Record<SearchAttempt, SearchDetails>;
  originals: Record<
    string,
    { locator: string; wording: string } & (
      | { kind: 'directory'; context: Context }
      | { kind: 'index'; context?: never }
    )
  >;
};
export async function studyFor(db: AuthDatabase, treeId: string) {
  const row = await db.query.workspaces.findFirst({
    columns: { study: true },
    where: { treeId },
  });
  return row?.study;
}
export async function digest(bytes: Uint8Array<ArrayBuffer>) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
}

export async function verify(study: Study, content: string) {
  if (content.length > 4096) return;
  try {
    const raw = atob(content);
    if (btoa(raw) !== content) return;
    const hash = await digest(Uint8Array.from(raw, (c) => c.charCodeAt(0)));
    const original = study.originals[hash];
    if (original) return { ...original, hash };
  } catch {
    return;
  }
}
