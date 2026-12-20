import assert from 'node:assert/strict';
import { readFileSync, readdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import {
  generate,
  newTarget,
  populate,
  validateOrder,
} from './fixtures/cases.mjs';

function snapshot(path) {
  return Object.fromEntries(
    readdirSync(path).map((file) => [
      file,
      readFileSync(join(path, file), 'utf8'),
    ]),
  );
}

for (const name of ['empty', 'reed', 'bell', 'drafts', 'isolation']) {
  test(
    name + ' regenerates identically in isolated directories and rejects reuse',
    (t) => {
      const paths = [newTarget(), newTarget()];
      t.after(() => {
        for (const path of paths) rmSync(path, { recursive: true });
      });
      const copies = paths.map((path) => {
        populate(path, name);
        const before = snapshot(path);
        assert.throws(() => populate(path, name), /must be empty/);
        assert.deepEqual(snapshot(path), before);
        return before;
      });
      assert.deepEqual(copies[0], copies[1]);
      const inputs = JSON.parse(copies[0]['inputs.json']);
      assert.equal(inputs.expected, undefined);
      for (const row of [...(inputs.initial ?? []), ...(inputs.attach ?? [])]) {
        if (row.image) assert.ok(copies[0][row.image]);
      }
      if (name === 'empty') assert.deepEqual(inputs.initial, []);
      if (name === 'reed') {
        const page = copies[0]['page-118.svg'];
        for (const term of [
          '118',
          '1904',
          'M. Reed, clerk',
          'Cedar Quay Goods',
          '18 Example Row',
        ])
          assert.ok(page.includes(term));
        assert.doesNotMatch(page, /Mary/);
        assert.equal(
          JSON.parse(copies[0]['expected.json'])['A.4'].withdrawalsAfterRetry,
          1,
        );
      }
    },
  );
}

test('unknown targets and fixtures are refused', () => {
  for (const path of [undefined, process.cwd(), 'https://example.invalid'])
    assert.throws(() => populate(path, 'reed'), /Unknown fixture target/);
  assert.throws(() => generate('constructor'), /Unknown fixture/);
});

test('the main case starts with residence only and preserves the dependency graph', () => {
  const recipe = generate('reed');
  assert.deepEqual(
    recipe.initial.map((r) => [r.label, r.revision]),
    [
      ['P', 1],
      ['U', 1],
    ],
  );
  const records = [
    ...recipe.initial,
    ...recipe.attach,
    ...recipe.approve,
    ...recipe.afterApproval,
  ];
  assert.deepEqual(
    Object.fromEntries(
      records.filter((r) => r.from).map((r) => [r.label, r.from]),
    ),
    {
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
    },
  );
  assert.equal(recipe.attach[0].date.text, '1904');
  assert.equal(recipe.attach[0].date.precision, 'year');
  assert.match(recipe.attach[1].text, /Mary/);
  assert.equal(recipe.searches[2].result, 'unavailable');
  assert.deepEqual(recipe.expected['A.4'].review, ['J', 'K', 'S', 'T']);
});

test('each failure control starts fresh and rejects premature or foreign references', () => {
  for (const label of ['J', 'K', 'S', 'T', 'X', 'Y']) {
    const recipe = generate('reed');
    recipe.initial.push({ label });
    assert.throws(() => validateOrder(recipe), /Requires prior approval/);
  }
  const recipe = generate('reed');
  recipe.attach[2].from = ['census'];
  assert.throws(
    () => validateOrder(recipe),
    /Unknown or premature reference: census/,
  );
  assert.deepEqual(generate('reed').attach[2].from, ['D']);
  const drafts = generate('drafts');
  drafts.correction.reading = 'census';
  assert.throws(() => validateOrder(drafts), /Unknown correction target/);
});

test('the census and copied tree disagree without changing either candidate', () => {
  const { initial, expected } = generate('bell');
  assert.match(initial[0].text, /19, boarder/);
  assert.match(initial[1].text, /son of Thomas/);
  assert.deepEqual(
    initial.slice(2, 4).map((r) => [r.parent, r.year]),
    [
      ['Ruth', 1891],
      ['Henry', 1893],
    ],
  );
  assert.equal(expected['A.7'].boarderIdentity, null);
});

test('drafts reuse O with different roles and keep U independent', () => {
  const args = generate('drafts').initial.slice(-2);
  assert.deepEqual(
    args.map((r) => [r.role, r.from]),
    [
      ['direct', ['O']],
      ['indirect', ['O', 'U']],
    ],
  );
});

test('overlapping local IDs do not share records or markers', () => {
  const [allowed, other] = generate('isolation').trees;
  assert.notEqual(allowed.scope, other.scope);
  assert.equal(allowed.initial[0].localId, other.initial[0].localId);
  assert.match(other.initial[0].text, /PRIVATE_PROBE/);
  assert.doesNotMatch(allowed.initial[0].text, /PRIVATE_PROBE/);
});
