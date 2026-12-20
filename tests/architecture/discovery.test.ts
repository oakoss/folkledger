import { execFileSync } from 'node:child_process';
import { relative } from 'node:path';
import { expect, test } from 'vitest';

function applicationOnly(files: string[]) {
  return (
    files.includes('tests/runtime.test.ts') &&
    files.includes('packages/database/src/store.test.ts') &&
    files.includes('tests/integration/build-output.test.ts') &&
    files.every((file) => /^(apps|packages|tests)\//.test(file))
  );
}

test('Vitest collects application suites without research replays', () => {
  const rows: { file: string; projectName: string }[] = JSON.parse(
    execFileSync('pnpm', ['exec', 'vitest', 'list', '--filesOnly', '--json'], {
      encoding: 'utf8',
    }),
  );
  const files = rows.map(({ file }) =>
    relative(process.cwd(), file).replaceAll('\\', '/'),
  );
  expect(applicationOnly(files), files.join('\n')).toBe(true);
  expect(
    rows
      .filter(
        (_, i) => files[i] === 'packages/server/src/auth/store.worker.test.ts',
      )
      .map((row) => row.projectName),
  ).toEqual(['worker']);
  expect(applicationOnly([])).toBe(false);
  expect(
    applicationOnly([...files, 'docs/verification/replays/example.test.mjs']),
  ).toBe(false);
});
