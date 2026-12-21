export * from './citations.ts';

export interface ReadingRevision {
  readingRevision: number;
  sourceRevision: number;
  locator: string;
}

export function matchesReading(
  reviewed: ReadingRevision,
  current: ReadingRevision,
) {
  return (
    reviewed.readingRevision === current.readingRevision &&
    reviewed.sourceRevision === current.sourceRevision &&
    reviewed.locator === current.locator
  );
}
