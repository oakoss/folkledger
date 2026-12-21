import { spawnSync } from 'node:child_process';
import { globSync, readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const entries = [
  { name: '@folkledger/contracts', browser: true },
  { name: '@folkledger/core', browser: true },
  { name: '@folkledger/core/ids', browser: true },
  { name: '@folkledger/server/auth', browser: false },
  { name: '@folkledger/server/config', browser: false },
  { name: '@folkledger/server/research', browser: false },
  { name: '@folkledger/database/auth', browser: false },
  { name: '@folkledger/database/research', browser: false },
  { name: '@folkledger/database/d1', browser: false },
  { name: '@folkledger/database/deployment', browser: false },
  { name: '@folkledger/database/sqlite', browser: false },
];

test('every package export has a consumer and a browser policy', () => {
  const declared = globSync('packages/*/package.json').flatMap((path) => {
    const pkg: { name: string; exports: Record<string, unknown> } = JSON.parse(
      readFileSync(path, 'utf8'),
    );
    return Object.keys(pkg.exports).map((key) =>
      key === '.' ? pkg.name : pkg.name + key.slice(1),
    );
  });
  expect(declared.sort()).toEqual(entries.map(({ name }) => name).sort());
});

test.each(entries)(
  'web consumer imports $name under the expected conditions',
  ({ name, browser }) => {
    // Resolve from the real consumer without Vitest aliases or transforms.
    function probe(client = false) {
      return spawnSync(
        process.execPath,
        [
          ...(client ? ['--conditions=browser'] : []),
          '--input-type=module',
          '--eval',
          client && !browser
            ? 'import.meta.resolve(process.argv[1])'
            : 'await import(process.argv[1])',
          name,
        ],
        { cwd: 'apps/web', encoding: 'utf8' },
      );
    }

    const server = probe();
    expect(server.status, server.stderr).toBe(0);
    const client = probe(true);
    if (browser) {
      expect(client.status, client.stderr).toBe(0);
    } else {
      expect(client.status, name + ' must reject browser resolution').toBe(1);
      expect(client.stderr).toContain('ERR_PACKAGE_PATH_NOT_EXPORTED');
    }
  },
);
