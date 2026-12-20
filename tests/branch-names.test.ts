import { spawnSync } from 'node:child_process';
import { expect, test } from 'vitest';

function check(args: string[], input = '') {
  return spawnSync(process.execPath, ['scripts/check-branch.ts', ...args], {
    encoding: 'utf8',
    input,
  });
}

test.each([
  'feat/gen-11-database',
  'docs/gen-33-publication',
  'chore/update-deps',
  'docs/update-installation',
  'fix/no-task',
  'feat/search',
  'revert/restore-checks',
])('accepts %s as a PR head', (name) => {
  expect(check([name]).status).toBe(0);
});

test.each([
  '',
  'main',
  'docs/gen-missing-key',
  'fix/gen-12',
  'fix/gen-01-invalid',
  'feat/gen-11a-search',
  'docs/update--guide',
  'other/update-guide',
  'author-patch-1',
  'revert-1-ci/gen-10-verification',
  'feat/GEN-11-data',
  'ci/gen-10-',
  'chore/gen-0-id',
  'ci/gen-10-a--b',
  'renovate/tool',
])('rejects %s as a human PR head', (name) => {
  const result = check([name]);
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('Invalid branch');
});

test('checks every push destination, skipping deletions, tags and main', () => {
  const updates = [
    'HEAD a refs/heads/main b',
    'refs/heads/legacy a refs/heads/ci/gen-10-verification b',
    'HEAD a refs/heads/docs/update-installation b',
    'refs/tags/v1 a refs/tags/v1 b',
    '(delete) 0 refs/heads/old-name b',
  ].join('\n');
  expect(check([], updates).status).toBe(0);
  const mixed = check([], updates + '\nHEAD a refs/heads/missing-id b\n');
  expect(mixed.status).toBe(1);
  expect(mixed.stderr).toContain('missing-id');
});
