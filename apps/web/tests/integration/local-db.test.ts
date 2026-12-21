import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createLogger, createServer, resolveConfig } from 'vite';
import { expect, onTestFinished, test, vi } from 'vitest';
import { localStore } from '../../scripts/local-db.ts';

function sandbox() {
  const root = mkdtempSync(join(tmpdir(), 'folkledger-dev-'));
  const cwd = join(root, 'apps/web');
  mkdirSync(cwd, { recursive: true });
  onTestFinished(() => rmSync(root, { recursive: true, force: true }));
  const web = join(import.meta.dirname, '../..');
  cpSync(join(web, '../../fixtures'), join(root, 'fixtures'), {
    recursive: true,
  });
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

test.each([
  ['worker', false, undefined],
  ['development', true, undefined],
  ['development', false, 'custom.sqlite'],
] as const)(
  'skip SQLite setup for mode %s, preview %s, override %s',
  async (mode, preview, path) => {
    const { cwd } = sandbox();
    vi.stubEnv('FOLKLEDGER_SQLITE_PATH', path);
    onTestFinished(() => {
      vi.unstubAllEnvs();
    });
    await resolveConfig(
      { root: cwd, configFile: false, mode, plugins: [localStore()] },
      'serve',
      'development',
      'development',
      preview,
    );
    expect(process.env.FOLKLEDGER_SQLITE_PATH).toBe(path);
    expect(existsSync(join(cwd, '.local'))).toBe(false);
  },
);

test.each(['sqlite', 'd1'])(
  'refuse reset while Vite serves %s',
  async (target) => {
    const { cwd, run } = sandbox();
    vi.stubEnv('FOLKLEDGER_SQLITE_PATH', undefined);
    vi.stubEnv('FOLKLEDGER_MODE', undefined);
    onTestFinished(() => {
      vi.unstubAllEnvs();
    });
    const logger = createLogger('silent');
    const errors = vi.spyOn(logger, 'error');
    const server = await createServer({
      customLogger: logger,
      root: cwd,
      configFile: false,
      mode: target === 'sqlite' ? 'development' : 'worker',
      plugins: [localStore()],
      server: { watch: null, host: '127.0.0.1', port: 0 },
      optimizeDeps: { noDiscovery: true },
    });
    const reset = ['reset', target, '--confirm'];
    try {
      await server.listen();
      if (target === 'sqlite') {
        const file = join(realpathSync(cwd), '.local/sqlite/reed.sqlite');
        expect(process.env.FOLKLEDGER_SQLITE_PATH).toBe(file);
        expect(existsSync(file)).toBe(true);
      }
      expect(run(reset).stderr).toContain('Stop the local host');
      const original = server.httpServer;
      await server.restart();
      expect(errors).not.toHaveBeenCalled();
      expect(server.httpServer).not.toBe(original);
      expect(run(reset).stderr).toContain('Stop the local host');
    } finally {
      await server.close();
    }
    expect(run(reset).status).toBe(0);
  },
  30000,
);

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
