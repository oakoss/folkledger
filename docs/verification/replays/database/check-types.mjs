import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

function check(file) {
  const result = spawnSync(
    'tsc',
    [
      '--ignoreConfig',
      '--noEmit',
      '--strict',
      '--skipLibCheck',
      '--allowImportingTsExtensions',
      '--module',
      'nodenext',
      '--target',
      'esnext',
      '--types',
      'node,@cloudflare/workers-types',
      '--pretty',
      'false',
      file,
    ],
    { encoding: 'utf8' },
  );
  if (result.error) throw result.error;
  assert.equal(result.signal, null);
  return result;
}

const positive = check('positive.ts');
assert.equal(positive.status, 0, positive.stdout + positive.stderr);
const negative = check('negative.ts');
assert.equal(negative.status, 2, negative.stdout + negative.stderr);
assert.equal(negative.stderr, '');
const errors = negative.stdout
  .split('\n')
  .filter((line) => line.includes('error TS'));
const expected = [
  [8, 2345, 'schema'],
  [8, 2339, "'user'"],
  [9, 2353, "'schema'"],
  [9, 2339, "'user'"],
  [10, 2345, 'schema'],
  [11, 2353, "'schema'"],
  [12, 2339, "'verification'"],
  [13, 2339, "'verification'"],
  [16, 2353, "'nonexistent'"],
  [17, 2353, "'nonexistent'"],
  [20, 2339, "'token'"],
];
assert.equal(errors.length, expected.length, negative.stdout);
for (const [index, [line, code, field]] of expected.entries()) {
  const error = errors[index];
  assert.ok(error.startsWith('negative.ts(' + line + ','), error);
  assert.ok(
    error.includes('error TS' + code + ':') && error.includes(field),
    error,
  );
}
console.log('Positive types passed and all expected diagnostics matched.');
