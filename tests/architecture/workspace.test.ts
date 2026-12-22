import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from 'vitest';

function pnpm(...args: string[]) {
  return execFileSync('pnpm', args, { encoding: 'utf8' }).trim();
}

const allowed: Record<string, string[]> = {
  folkledger: [],
  '@folkledger/core': [],
  '@folkledger/contracts': [],
  '@folkledger/database': ['@folkledger/core'],
  '@folkledger/server': [
    '@folkledger/core',
    '@folkledger/contracts',
    '@folkledger/database',
  ],
  '@folkledger/web': [
    '@folkledger/core',
    '@folkledger/contracts',
    '@folkledger/database',
    '@folkledger/server',
  ],
};

test('local tools match the workspace pins', () => {
  expect(process.versions.node).toBe(readFileSync('.nvmrc', 'utf8').trim());
  const { packageManager } = JSON.parse(readFileSync('package.json', 'utf8'));
  expect('pnpm@' + pnpm('--version')).toBe(packageManager);
});

test('private workspace packages declare only allowed dependencies', () => {
  const projects: { name: string; path: string }[] = JSON.parse(
    pnpm('-r', 'list', '--depth', '-1', '--json'),
  );
  expect(projects.map((p) => p.name).sort()).toEqual(
    Object.keys(allowed).sort(),
  );
  for (const { name, path } of projects) {
    const pkg = JSON.parse(readFileSync(join(path, 'package.json'), 'utf8'));
    expect(pkg.private, name).toBe(true);
    for (const field of [
      'dependencies',
      'devDependencies',
      'peerDependencies',
      'optionalDependencies',
    ]) {
      const dependencies: Record<string, string> = pkg[field] ?? {};
      if (name === '@folkledger/core' && field !== 'devDependencies')
        expect(Object.keys(dependencies), name + ' ' + field).toEqual(
          field === 'dependencies' ? ['uuid'] : [],
        );
      for (const [dep, range] of Object.entries(dependencies)) {
        if (dep.startsWith('@folkledger/') || range.startsWith('workspace:')) {
          expect(allowed[name], name + ' ' + field).toContain(dep);
          expect(range, name + ' → ' + dep).toBe('workspace:*');
        }
      }
    }
  }
});

test('each shared runtime library resolves to one version across consumers', () => {
  const required = [
    'react',
    'react-dom',
    '@tanstack/react-router',
    'arktype',
    'drizzle-orm',
  ];
  const rows: { name: string; version: string }[] = JSON.parse(
    pnpm('-r', 'why', '--json', '--depth', '1', ...required, 'better-auth'),
  );
  const libraries = Map.groupBy(rows, (row) => row.name);
  for (const name of required) expect(libraries.has(name), name).toBe(true);
  for (const [name, instances] of libraries) {
    const versions = new Set(instances.map((row) => row.version));
    if (versions.size > 1) expect.fail(pnpm('-r', 'why', name));
  }
});
