import { expect, test } from 'vitest';
import {
  copyFindings,
  findings,
  needsReissue,
  references,
  type Copy,
  type Report,
} from './edition';

const page: Copy = {
  fragmentId: 'page',
  locator: 'page 118',
  reading: 'M. Reed, clerk',
  readingRevision: 1,
  sourceRevision: 1,
  source: {
    owned: true,
    content: 'AA==',
    acquisition: 'https://lost.invalid/archive',
    rights: 'private',
    history: [],
  },
};
const index: Copy = {
  ...page,
  fragmentId: 'index',
  locator: 'entry 17',
  reading: 'Mary',
  source: {
    ...page.source!,
    content: 'AQ==',
    acquisition: 'Archive',
    originId: 'page',
  },
};

test('a current edition clears the warning without hiding older editions', () => {
  const prior = { stale: true };
  expect(needsReissue([])).toBe(false);
  expect(needsReissue([prior])).toBe(true);
  expect(needsReissue([{ stale: false }, prior])).toBe(false);
});

test('reports only flag copies visible in the current projection', () => {
  const copies = new Map([
    ['page', page],
    ['index', index],
    ['duplicate', { ...page, fragmentId: 'duplicate' }],
  ]);
  const issues = () => findings(copies, 'page', 'index').map((row) => row.kind);
  expect(issues()).toEqual(['conflict', 'unsupported', 'duplicate', 'broken']);
  expect(page.reading).toBe('M. Reed, clerk');
  copies.delete('duplicate');
  expect(issues()).not.toContain('duplicate');
  expect(copyFindings({ ...index, locator: '' }, copies)).toContain('missing');
  copies.delete('page');
  expect(issues()).toEqual([]);
});

test('renumbering the passages keeps the locator and short citation target stable', () => {
  const d: Report['page'] = {
    id: 'd',
    revision: 1,
    access: 'Study',
    credits: [],
    digest: 'a'.repeat(64),
    rights: 'private',
    locator: page.locator,
    wording: page.reading,
  };
  const i = { ...d, id: 'i', locator: index.locator, wording: index.reading };
  const report = { page: d, indexCopy: i };
  const before = references(report, ['page', 'indexCopy', 'page', 'indexCopy']);
  const after = references(report, ['indexCopy', 'page', 'indexCopy', 'page']);
  expect(before.map((ref) => ref.full)).toEqual([true, true, false, false]);
  expect(after[3]).toEqual({ ...before[2], number: 4 });
  expect(after[1]?.anchor).toBe('page-full');
  expect(after[2]?.copy.locator).toBe(index.locator);
});
