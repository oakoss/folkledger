import { readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import {
  generate,
  newTarget,
  populate,
  validateOrder,
} from './fixtures/cases.ts';

function snapshot(path: string) {
  return Object.fromEntries(
    readdirSync(path).map((file) => [
      file,
      readFileSync(join(path, file), 'utf8'),
    ]),
  );
}

test.each(['empty', 'reed', 'bell', 'drafts', 'isolation'] as const)(
  '%s regenerates identically and rejects reuse',
  (name) => {
    const paths = [newTarget(), newTarget()] as const;
    try {
      const copies = paths.map((path) => {
        populate(path, name);
        const before = snapshot(path);
        expect(() => populate(path, name)).toThrow(/must be empty/);
        expect(snapshot(path)).toEqual(before);
        return before;
      });
      expect(copies[0]).toEqual(copies[1]);
      const root = paths[0];
      const inputs = JSON.parse(
        readFileSync(join(root, 'inputs.json'), 'utf8'),
      );
      expect(inputs).not.toHaveProperty('expected');
      if (name === 'empty') expect(inputs.initial).toEqual([]);
      if (name === 'reed' || name === 'drafts') {
        const page = readFileSync(join(root, 'page-118.svg'), 'utf8');
        for (const term of [
          '118',
          '1904',
          'M. Reed, clerk',
          'Cedar Quay Goods',
          '18 Example Row',
        ])
          expect(page).toContain(term);
        expect(page).not.toContain('Mary');
        expect([...inputs.initial, ...(inputs.attach ?? [])]).toContainEqual(
          expect.objectContaining({ label: 'D', image: 'page-118.svg' }),
        );
      }
      if (name === 'reed') {
        const history = JSON.parse(
          readFileSync(join(root, 'expected.json'), 'utf8'),
        );
        expect(history['A.4'].withdrawalsAfterRetry).toBe(1);
      }
    } finally {
      for (const path of paths) rmSync(path, { recursive: true });
    }
  },
);

test('unknown targets and fixture names are refused', () => {
  for (const path of [undefined, process.cwd(), 'https://example.invalid'])
    expect(() => populate(path, 'reed')).toThrow(/Unknown fixture target/);
  expect(() => Reflect.apply(generate, undefined, ['constructor'])).toThrow(
    /Unknown fixture/,
  );
});

test('Reed starts with residence only and preserves its dependency graph', () => {
  const recipe = generate('reed');
  expect(recipe.initial.map((r) => [r.label, r.revision])).toEqual([
    ['P', 1],
    ['U', 1],
  ]);
  const records = [
    ...recipe.initial,
    ...recipe.attach,
    ...recipe.approve,
    ...recipe.afterApproval,
  ];
  expect(
    Object.fromEntries(
      records.filter((r) => r.from).map((r) => [r.label, r.from]),
    ),
  ).toEqual({
    U: ['P'],
    I: ['D'],
    O: ['D'],
    L: ['I', 'H'],
    J: ['O', 'L'],
    K: ['L', 'H'],
    S: ['J'],
    T: ['J', 'U'],
    X: ['L'],
    Y: ['H'],
  });
  expect(recipe.attach[0]?.date).toMatchObject({
    text: '1904',
    precision: 'year',
  });
  expect(recipe.attach[1]?.text).toContain('Mary');
  expect(recipe.searches[2]?.result).toBe('unavailable');
  expect(recipe.expected['A.4'].review).toEqual(['J', 'K', 'S', 'T']);
});

test.each(['J', 'K', 'S', 'T', 'X', 'Y'])(
  '%s cannot precede link approval',
  (label) => {
    const recipe = generate('reed');
    expect(() =>
      validateOrder({ ...recipe, initial: [...recipe.initial, { label }] }),
    ).toThrow(/Requires prior approval/);
  },
);

test('a foreign reference cannot change another copy', () => {
  const recipe = generate('reed');
  const attach = recipe.attach.map((row) =>
    row.label === 'O' ? { ...row, from: ['census'] } : row,
  );
  expect(() => validateOrder({ ...recipe, attach })).toThrow(
    /Unknown or premature reference: census/,
  );
  expect(generate('reed').attach[2]?.from).toEqual(['D']);
  const drafts = generate('drafts');
  drafts.correction.reading = 'census';
  expect(() => validateOrder(drafts)).toThrow(/Unknown correction target/);
  expect(generate('drafts').correction.reading).toBe('O');
});

test('the census and copied tree disagree without changing either candidate', () => {
  const { initial, expected } = generate('bell');
  expect(initial[0]?.text).toContain('19, boarder');
  expect(initial[1]?.text).toContain('son of Thomas');
  expect(initial.slice(2, 4).map((r) => [r.parent, r.year])).toEqual([
    ['Ruth', 1891],
    ['Henry', 1893],
  ]);
  expect(expected['A.7'].boarderIdentity).toBeNull();
});

test('drafts reuse O with different roles and keep U independent', () => {
  expect(generate('drafts').initial.slice(-2)).toMatchObject([
    { role: 'direct', from: ['O'] },
    { role: 'indirect', from: ['O', 'U'] },
  ]);
});

test('overlapping local IDs do not share records or markers', () => {
  const [allowed, other] = generate('isolation').trees;
  expect(allowed?.scope).not.toBe(other?.scope);
  expect(allowed?.initial[0]?.localId).toBe(1);
  expect(other?.initial[0]?.localId).toBe(1);
  expect(other?.initial[0]?.text).toContain('PRIVATE_PROBE');
  expect(allowed?.initial[0]?.text).not.toContain('PRIVATE_PROBE');
});
