import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  renameSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, onTestFinished, test } from 'vitest';

function sandbox() {
  const cwd = mkdtempSync(join(tmpdir(), 'folkledger-dev-'));
  onTestFinished(() => rmSync(cwd, { recursive: true, force: true }));
  const web = join(import.meta.dirname, '../..');
  cpSync(join(web, 'scripts'), join(cwd, 'scripts'), { recursive: true });
  symlinkSync(join(web, 'node_modules'), join(cwd, 'node_modules'), 'junction');
  const password = randomUUID();
  function run(args: string[], settings: NodeJS.ProcessEnv = {}) {
    const result = spawnSync(
      process.execPath,
      ['scripts/local-db.ts', ...args],
      {
        cwd,
        encoding: 'utf8',
        env: {
          PATH: process.env.PATH,
          FOLKLEDGER_OWNER_PASSWORD: password,
          ...settings,
        },
      },
    );
    expect(result.error).toBeUndefined();
    expect(result.stdout + result.stderr).not.toContain(password);
    return result;
  }
  return { cwd, run };
}

test('reset requires a named local target and refuses overrides and links', () => {
  const { cwd, run } = sandbox();
  const other = join(cwd, 'other');
  mkdirSync(other);
  symlinkSync(other, join(cwd, '.local'), 'junction');
  expect(run(['reset', 'sqlite']).stderr).toContain('--confirm');
  expect(run(['reset', '--confirm']).status).not.toBe(0);
  expect(run(['reset', 'remote', '--confirm']).status).not.toBe(0);
  const reset = ['reset', 'sqlite', '--confirm'];
  expect(run(reset, { FOLKLEDGER_SQLITE_PATH: other }).stderr).toContain(
    'Unset',
  );
  expect(run(reset, { FOLKLEDGER_MODE: 'production' }).stderr).toContain(
    'fictional',
  );
  expect(run(reset).stderr).toContain('without links');
  expect(readdirSync(other)).toEqual([]);
}, 30000);

test('both stores survive retry and reset independently', () => {
  const { cwd, run } = sandbox();
  expect(
    run(['seed'], { FOLKLEDGER_OWNER_PASSWORD: undefined }).stderr,
  ).toContain('FOLKLEDGER_OWNER_PASSWORD');
  expect(existsSync(join(cwd, '.local'))).toBe(false);
  for (const target of ['sqlite', 'd1']) {
    const seed = run(['seed', target]);
    expect(seed.status, seed.stderr).toBe(0);
    expect(run(['up', target]).status).toBe(0);
    expect(run(['seed', target]).stderr).toContain('Reed owner setup refused');
  }
  for (const [target, other] of [
    ['sqlite', 'd1'],
    ['d1', 'sqlite'],
  ] as const) {
    const reset = run(['reset', target, '--confirm']);
    expect(reset.status, reset.stderr).toBe(0);
    expect(reset.stdout).toContain('Previous local store moved');
    expect(run(['seed', other]).stderr).toContain('Reed owner setup refused');
    const parent = join(
      cwd,
      target === 'sqlite' ? '.local' : '.cloudflare/state/v3',
    );
    const backup = readdirSync(parent).find((name) =>
      name.startsWith(target + '-backup-'),
    );
    expect(backup).toBeDefined();
    expect(run(['seed', target]).status).toBe(0);
    renameSync(join(parent, target), join(parent, target + '-new'));
    renameSync(join(parent, backup!, target), join(parent, target));
    expect(run(['seed', target]).stderr).toContain('Reed owner setup refused');
  }
}, 60000);
