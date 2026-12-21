import { execFileSync } from 'node:child_process';
import { globSync } from 'node:fs';
import { relative } from 'node:path';
import { expect, test } from 'vitest';

function applicationOnly(files: string[]) {
  return (
    files.includes('tests/runtime.test.ts') &&
    files.some((file) => file.startsWith('packages/database/src/')) &&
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
  const suites = globSync('{apps,packages}/*/src/**/*.test.{ts,tsx}');
  expect(suites.some((path) => path.endsWith('.worker.test.ts'))).toBe(true);
  for (const path of suites) {
    const file = path.replaceAll('\\', '/');
    expect(
      rows.filter((_, i) => files[i] === file).map((row) => row.projectName),
      file,
    ).toEqual([file.endsWith('.worker.test.ts') ? 'worker' : 'source']);
  }
  expect(applicationOnly([])).toBe(false);
  expect(
    applicationOnly([...files, 'docs/verification/replays/example.test.mjs']),
  ).toBe(false);
});
