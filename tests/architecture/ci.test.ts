import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { expect, test } from 'vitest';

const { jobs } = parse(readFileSync('.github/workflows/ci.yml', 'utf8'));

test('CI Summary waits for every verification job even after failure', () => {
  expect(jobs.summary.name).toBe('CI Summary');
  expect(jobs.summary.if).toBe('always()');
  expect(jobs.summary.needs.toSorted()).toEqual(
    Object.keys(jobs)
      .filter((key) => key !== 'summary')
      .sort(),
  );
});

test('one pinned setup supplies both tools before the frozen install', () => {
  const steps: {
    uses?: string;
    run?: string;
    with?: Record<string, unknown>;
  }[] = jobs.workspace.steps;
  const setup = steps.filter((s) => s.uses?.startsWith('pnpm/setup@'));
  expect(setup).toHaveLength(1);
  expect(setup[0]?.uses).toMatch(/^pnpm\/setup@[0-9a-f]{40}$/);
  expect(setup[0]?.with).toEqual({
    'node-version-file': '.nvmrc',
    install: false,
  });
  const checks = steps.findIndex(
    (s) =>
      s.run?.includes('process.versions.node') &&
      s.run.includes('pnpm --version'),
  );
  expect(checks).toBeGreaterThan(steps.indexOf(setup[0]!));
  const installs = steps.filter((s) => s.run?.startsWith('pnpm install'));
  expect(installs).toHaveLength(1);
  expect(installs[0]?.run).toBe(
    'pnpm install --frozen-lockfile --ignore-scripts',
  );
  expect(steps.indexOf(installs[0]!)).toBeGreaterThan(checks);
});
