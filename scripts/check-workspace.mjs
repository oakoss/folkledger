import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const singletonNames = new Set([
  'react',
  'react-dom',
  '@tanstack/react-router',
  'better-auth',
  'drizzle-orm',
]);

export function checkVersions(projects) {
  const versions = new Map();
  function visit(pkg, owner) {
    for (const group of [
      pkg.dependencies,
      pkg.devDependencies,
      pkg.optionalDependencies,
    ]) {
      for (const [key, dep] of Object.entries(group ?? {})) {
        const name = dep.from ?? key;
        if (singletonNames.has(name)) {
          const previous = versions.get(name);
          if (previous && previous.version !== dep.version) {
            throw new Error(
              'Duplicate ' +
                name +
                ': ' +
                previous.version +
                ' in ' +
                previous.owner +
                ' and ' +
                dep.version +
                ' in ' +
                owner,
            );
          }
          if (!previous) versions.set(name, { version: dep.version, owner });
        }
        visit(dep, owner);
      }
    }
  }
  for (const project of projects) visit(project, project.name);
}

function checkWorkspace() {
  const expected = readFileSync('.nvmrc', 'utf8').trim();
  assert.equal(process.versions.node, expected, 'Node must match .nvmrc');
  const root = JSON.parse(readFileSync('package.json', 'utf8'));
  const pnpm = (...args) =>
    execFileSync('pnpm', args, {
      encoding: 'utf8',
      maxBuffer: 32 * 1024 * 1024,
    }).trim();
  assert.equal(
    'pnpm@' + pnpm('--version'),
    root.packageManager,
    'pnpm must match packageManager',
  );
  const projects = JSON.parse(
    pnpm('list', '-r', '--depth', 'Infinity', '--json'),
  );
  const allowed = {
    folkledger: [],
    '@folkledger/core': [],
    '@folkledger/contracts': [],
    '@folkledger/server': ['@folkledger/core', '@folkledger/contracts'],
    '@folkledger/web': [
      '@folkledger/core',
      '@folkledger/contracts',
      '@folkledger/server',
    ],
  };
  assert.deepEqual(
    projects.map((p) => p.name).sort(),
    Object.keys(allowed).sort(),
  );
  for (const project of projects) {
    const pkg = JSON.parse(
      readFileSync(project.path + '/package.json', 'utf8'),
    );
    assert.equal(pkg.private, true, project.name + ' must be private');
    for (const [name, version] of Object.entries({
      ...pkg.dependencies,
      ...pkg.devDependencies,
    })) {
      if (name.startsWith('@folkledger/') || version.startsWith('workspace:')) {
        assert.ok(
          allowed[project.name].includes(name),
          project.name + ' cannot depend on ' + name,
        );
        assert.equal(version, 'workspace:*');
      }
    }
    if (project.name === '@folkledger/core') {
      assert.deepEqual(
        Object.keys(pkg.dependencies ?? {}),
        [],
        'Core must be dependency-free',
      );
    }
  }
  checkVersions(projects);
  console.log('Workspace versions and dependency directions passed.');
}

if (import.meta.main) checkWorkspace();
