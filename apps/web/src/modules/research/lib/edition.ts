import type { Question } from '@folkledger/contracts';

export type Copy = Question['evidence'][number];
export type Editions = NonNullable<NonNullable<Copy['source']>['editions']>;
export type Report = Editions['issued'][number]['report'];

export function changes(old: Report, current: Report) {
  const fields = {
    reading: ['readingRevision', 'reading'],
    coverage: ['searches'],
    reviewed: ['decisionId', 'draftId', 'contrary'],
    provenance: ['page', 'indexCopy'],
    format: ['template', 'format', 'revision', 'context'],
  } satisfies Record<string, (keyof Report)[]>;
  return (Object.keys(fields) as (keyof typeof fields)[]).filter((group) =>
    fields[group].some(
      (key) => JSON.stringify(old[key]) !== JSON.stringify(current[key]),
    ),
  );
}

type Finding =
  | 'conflict'
  | 'missing'
  | 'broken'
  | 'unsupported'
  | 'duplicate'
  | 'stale';
export function copyFindings(item: Copy, copies: ReadonlyMap<string, Copy>) {
  const issues: Finding[] = [];
  const source = item.source;
  if (!source) return issues;
  if (
    !item.locator.trim() ||
    !item.reading.trim() ||
    source.canLink ||
    (source.directory && !source.directory.observation)
  )
    issues.push('missing');
  if (
    Array.from(copies.values()).some(
      (other) =>
        other.fragmentId !== item.fragmentId &&
        other.source?.content === source.content,
    )
  )
    issues.push('duplicate');
  const access = source.acquisition.trim();
  if (
    /^https?:/i.test(access) &&
    (!URL.canParse(access) || new URL(access).hostname.endsWith('.invalid'))
  )
    issues.push('broken');
  return issues;
}

export function needsReissue(issued: readonly { stale: boolean }[]) {
  return issued.length > 0 && issued.every((item) => item.stale);
}

export function findings(
  copies: ReadonlyMap<string, Copy>,
  pageId: string,
  indexId: string,
) {
  const issues: { id: string; kind: Finding }[] = [];
  const page = copies.get(pageId);
  const index = copies.get(indexId);
  if (!page?.source || !index?.source || index.source.originId !== pageId)
    return issues;
  if (page.reading !== index.reading)
    issues.push({ id: indexId, kind: 'conflict' });
  const draft = index.source.argument?.draft;
  if (!draft?.review || draft.review.decision !== 'accept')
    issues.push({ id: indexId, kind: 'unsupported' });
  if (draft?.stale || needsReissue(index.source.editions?.issued ?? []))
    issues.push({ id: indexId, kind: 'stale' });
  for (const item of [page, index]) {
    for (const kind of copyFindings(item, copies))
      issues.push({ id: item.fragmentId, kind });
  }
  return issues;
}

type Source = 'page' | 'indexCopy';

export function references(report: Pick<Report, Source>, uses: Source[]) {
  const seen = new Set<string>();
  return uses.map((source, i) => {
    const full = !seen.has(source);
    seen.add(source);
    return {
      copy: report[source],
      source,
      full,
      number: i + 1,
      anchor: source + (full ? '-full' : '-short'),
    };
  });
}
