import { expect, test } from 'vitest';
import { resolveDisplay } from './display';
import { research } from '../modules/research/messages';

test('each choice falls through independently and a report never rewrites evidence', () => {
  const evidence = { date: '1904-01-01' };
  const layers = [
    { document: { timeZone: 'Asia/Tokyo', calendar: 'buddhist' } },
    { device: { timeZone: 'America/Chicago' } },
    { account: { timeZone: 'Europe/London', region: 'en-GB' } },
    { installation: { timeZone: 'Asia/Seoul' } },
    { system: { timeZone: 'Pacific/Auckland' } },
  ];
  for (const zone of [
    'Asia/Tokyo',
    'America/Chicago',
    'Europe/London',
    'Asia/Seoul',
    'Pacific/Auckland',
    'UTC',
  ]) {
    const display = resolveDisplay(Object.assign({}, ...layers));
    expect(display.timeZone).toBe(zone);
    expect(display.calendar).toBe(
      zone === 'Asia/Tokyo' ? 'buddhist' : 'gregory',
    );
    expect(research.source.date(evidence, display.region)).toMatch(/1904/);
    layers.shift();
  }
  expect(evidence).toEqual({ date: '1904-01-01' });
});

test('follow-device skips configured defaults and labels an unknown zone UTC', () => {
  const options = {
    device: { timeZone: 'follow-device' },
    account: { timeZone: 'Europe/London', measurement: 'uk' },
  } as const;
  for (const timeZone of ['America/Chicago', 'Asia/Tokyo', 'bad-zone', '']) {
    expect(resolveDisplay({ ...options, system: { timeZone } })).toMatchObject({
      timeZone: timeZone.includes('/') ? timeZone : 'UTC',
      measurement: 'uk',
    });
  }
});
