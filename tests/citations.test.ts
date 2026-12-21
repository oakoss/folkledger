import { expect, test } from 'vitest';
import {
  historicalView,
  traceOrigin,
  type Citation,
  type HistoricalForm,
} from '../packages/core/src/index.ts';

test('two locators trace to one origin only with a complete derivation', () => {
  const directory: Citation = { fragmentId: 'D', source: { directory: {} } };
  const index: Citation = { fragmentId: 'I', source: { originId: 'D' } };
  const copies = new Map<string, Citation>([
    ['I', index],
    ['D', directory],
  ]);
  const origin = traceOrigin(index, copies);
  expect(origin).toEqual(traceOrigin(directory, copies));
  expect(origin.origin).toBe(directory);
  expect(traceOrigin({ fragmentId: 'I', source: {} }, copies)).toEqual({
    status: 'unknown',
  });
  copies.delete('D');
  expect(traceOrigin(index, copies)).toEqual({ status: 'unknown' });
  copies.set('D', { fragmentId: 'D', source: { originId: 'I' } });
  expect(traceOrigin(index, copies)).toEqual({ status: 'circular' });
});

test('a year never gains a month, day or instant when localized', () => {
  const source = {
    name: 'M. Reed',
    script: 'Latn',
    language: 'en',
    date: '1904',
    calendar: 'Gregorian',
    precision: 'year',
    identity: 'uncertain',
    place: 'Nashville',
  } as const;
  expect(historicalView(source, 'ar-EG').displayYear).toBe('١٩٠٤');
  expect(historicalView(source, 'en-US').displayYear).toBe('1904');
  expect(
    historicalView({ ...source, date: 'about 1904' }, 'en-US').displayYear,
  ).toBeUndefined();
  expect(source.date).toBe('1904');
});

test('editing aliases and conversion candidates preserves the recorded parish, dual date and script', () => {
  const source: HistoricalForm = {
    name: 'Élie Test',
    language: 'fr',
    script: 'Latn',
    calendar: 'Julian',
    precision: 'dual',
    date: '12 février 1701/02',
    identity: 'disputed',
    place: 'Ancienne Paroisse',
  };
  const draft = {
    source,
    alternatives: {
      aliases: ['Eli Test'],
      places: ['New Parish'],
      dates: ['1701', '1702'],
    },
  };
  const saved: typeof draft = JSON.parse(JSON.stringify(draft));
  const view = historicalView(saved.source, 'en-US', saved.alternatives);
  expect(view.source).toEqual(source);
  expect(view.searchNames).toEqual([source.name, 'Eli Test']);
  expect(view.searchPlaces).toEqual([source.place, 'New Parish']);
  expect(view.displayYear).toBeUndefined();
  expect(view.needsReview).toBe(true);
  expect(view.conversions).toEqual(['1701', '1702']);
});
