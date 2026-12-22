import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { spawn, spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { once } from 'node:events';
import { tmpdir } from 'node:os';
import { migrateSQLite } from '../../apps/web/scripts/migrate-sqlite.ts';
import { dirname, join } from 'node:path';
import { expect, test } from 'vitest';

const nodeEntry = 'apps/web/.output/server/index.mjs';
const worker = 'apps/web/.cloudflare/output/v1/workers/default';
const privateContent =
  /FOLKLEDGER_MODE|FOLKLEDGER_SQLITE_PATH|FOLKLEDGER_AUTH_SECRET|FOLKLEDGER_OWNER_PASSWORD|reed_host|reed_owner|@folkledger\/server|docs\/verification\/replays|FOLKLEDGER_PRIVATE_PROBE|Nashville store|Mary Reed|Mill operator|M\. Reed, clerk|Fictional Reed study|source_event|reed_citation|reed_search|reed_correction|reed_refresh|reed_identity|reed_withdrawal|reed_argument|reed_edition|reed_impact|reed_dependency|reed_connection|reed_references|Martha Reid|7 Sample Lane|Reed study archive|Cedar Quay Goods|18 Example Row/;

test.each([
  { host: 'Node', client: 'apps/web/.output/public', entry: nodeEntry },
  {
    host: 'Worker',
    client: worker + '/assets',
    entry: worker + '/bundle/index.js',
  },
])(
  '$host output keeps server configuration and research data private',
  ({ client, entry }) => {
    expect(readFileSync(entry, 'utf8').includes('FOLKLEDGER_MODE'), entry).toBe(
      true,
    );
    for (const root of [client, dirname(entry)]) {
      const files = readdirSync(root, { recursive: true, withFileTypes: true });
      if (root === client)
        expect(
          files.some((f) => f.isFile() && f.name.endsWith('.js')),
          client,
        ).toBe(true);
      for (const file of files) {
        expect(file.name).not.toMatch(/^\.(git|svn|env|dev\.vars)(\.|$)/);
        if (root !== client || !file.isFile()) continue;
        const path = join(file.parentPath, file.name);
        expect(privateContent.test(readFileSync(path, 'utf8')), path).toBe(
          false,
        );
      }
    }
  },
);

const loopback = { HOST: '127.0.0.1', PORT: '0', NODE_ENV: 'production' };
const probe = 'FOLKLEDGER_PRIVATE_PROBE';

test.each([
  [{}, 'Set FOLKLEDGER_MODE'],
  [{ FOLKLEDGER_MODE: probe }, 'Set FOLKLEDGER_MODE'],
  [
    {
      FOLKLEDGER_MODE: 'fictional',
      FOLKLEDGER_SQLITE_PATH: join(tmpdir(), probe, 'missing.sqlite'),
    },
    'SQLite store not ready',
  ],
] as const)(
  'Nitro rejects invalid startup settings without logging values (%#)',
  (settings, message) => {
    const result = spawnSync(process.execPath, [nodeEntry], {
      env: { ...loopback, ...settings },
      encoding: 'utf8',
      timeout: 3000,
      killSignal: 'SIGKILL',
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(message);
    expect(result.stdout + result.stderr).not.toMatch(
      /Listening|FOLKLEDGER_PRIVATE_PROBE/,
    );
  },
);

test('Nitro refuses altered history before listening and leaves the file intact', async ({
  onTestFinished,
}) => {
  const dir = mkdtempSync(join(tmpdir(), 'reed-drift-'));
  onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
  const path = join(dir, 'reed.sqlite');
  await migrateSQLite(path);
  const client = new DatabaseSync(path);
  try {
    client.exec("UPDATE __drizzle_migrations SET hash='changed' WHERE id=1");
  } finally {
    client.close();
  }
  const before = readFileSync(path);
  const result = spawnSync(process.execPath, [nodeEntry], {
    env: {
      ...loopback,
      FOLKLEDGER_MODE: 'fictional',
      FOLKLEDGER_SQLITE_PATH: path,
    },
    encoding: 'utf8',
    timeout: 3000,
    killSignal: 'SIGKILL',
  });
  expect(result.status).toBe(1);
  expect(result.stderr).toContain('SQLite store not ready');
  expect(result.stdout + result.stderr).not.toContain('Listening');
  await expect(migrateSQLite(path)).rejects.toThrow(
    'Incompatible migration history',
  );
  expect(readFileSync(path).equals(before)).toBe(true);
});

test('the public page renders without private markers or cross-origin access', async ({
  onTestFinished,
}) => {
  const dir = mkdtempSync(join(tmpdir(), 'reed-build-'));
  onTestFinished(() => rmSync(dir, { recursive: true }));
  const path = join(dir, 'reed.sqlite');
  await migrateSQLite(path);
  const server = spawn(process.execPath, [nodeEntry], {
    env: {
      ...loopback,
      FOLKLEDGER_MODE: 'fictional',
      FOLKLEDGER_SQLITE_PATH: path,
    },
  });
  const closed = once(server, 'close');
  onTestFinished(() => {
    if (server.exitCode === null) server.kill('SIGKILL');
  });
  let log = '';
  const ready = Promise.withResolvers<string>();
  server.stderr.on('data', (chunk) => {
    log += chunk;
  });
  server.stdout.on('data', (chunk) => {
    log += chunk;
    const url = log.match(/http:\/\/127\.0\.0\.1:\d+\//)?.[0];
    if (url) ready.resolve(url);
  });
  server.once('close', () =>
    ready.reject(new Error('Nitro exited before listening')),
  );
  const response = await fetch((await ready.promise) + '?test=' + probe, {
    headers: { origin: 'https://untrusted.invalid', cookie: 'test=' + probe },
  });
  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toMatch(/^text\/html/);
  expect(response.headers.get('access-control-allow-origin')).toBeNull();
  expect(response.headers.get('cache-control')).toBe('private, no-store');
  expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  expect(response.headers.get('referrer-policy')).toBe('no-referrer');
  expect(response.headers.get('content-security-policy')).toBe(
    "frame-ancestors 'none'",
  );
  const html = await response.text();
  expect(privateContent.test(html)).toBe(false);
  expect(html.includes('Fictional records only')).toBe(true);
  const denied = await fetch(
    (await ready.promise) + 'session/start?name=' + probe,
    {
      method: 'POST',
      body: probe,
      headers: { 'X-Request-ID': probe, cookie: 'test=' + probe },
    },
  );
  expect(denied.status).toBe(403);
  const id = denied.headers.get('X-Request-ID');
  expect(id).toBeTruthy();
  expect(id).not.toBe(response.headers.get('X-Request-ID'));
  server.kill('SIGTERM');
  expect(await closed).toEqual([0, null]);
  expect(log).not.toContain(probe);
  expect(log).toContain('"correlation":"' + id + '"');
});
