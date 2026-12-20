import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { initialize } from '../../apps/web/scripts/initialize-sqlite.ts';
import { dirname, join } from 'node:path';
import { expect, test, vi } from 'vitest';

const nodeEntry = 'apps/web/dist/node/server/server.js';
const worker = 'apps/web/.cloudflare/output/v1/workers/default';
const privateContent =
  /FOLKLEDGER_MODE|FOLKLEDGER_SQLITE_PATH|reed_host|@folkledger\/server|docs\/verification\/replays|FOLKLEDGER_PRIVATE_PROBE/;

test.each([
  { host: 'Node', client: 'apps/web/dist/node/client', entry: nodeEntry },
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

const entry = new URL('../../' + nodeEntry, import.meta.url).href;
test('built Node handler rejects missing configuration', async () => {
  vi.stubEnv('FOLKLEDGER_MODE', undefined);
  await expect(import(entry + '?missing')).rejects.toThrow(
    /Set FOLKLEDGER_MODE/,
  );
});

test('the public page renders without private markers or cross-origin access', async ({
  onTestFinished,
}) => {
  const dir = mkdtempSync(join(tmpdir(), 'reed-build-'));
  onTestFinished(() => rmSync(dir, { recursive: true }));
  const path = join(dir, 'reed.sqlite');
  initialize(path);
  vi.stubEnv('FOLKLEDGER_SQLITE_PATH', path);
  vi.stubEnv('FOLKLEDGER_MODE', 'fictional');
  const { default: server } = await import(entry);
  onTestFinished(() => server.close());
  const response: Response = await server.fetch(
    new Request('http://localhost/', {
      headers: { origin: 'https://untrusted.invalid' },
    }),
  );
  expect(response.status).toBe(200);
  expect(response.headers.get('content-type')).toMatch(/^text\/html/);
  expect(response.headers.get('access-control-allow-origin')).toBeNull();
  expect(response.headers.get('x-content-type-options')).toBe('nosniff');
  expect(response.headers.get('referrer-policy')).toBe('no-referrer');
  expect(response.headers.get('content-security-policy')).toBe(
    "frame-ancestors 'none'",
  );
  const html = await response.text();
  expect(privateContent.test(html)).toBe(false);
  expect(html.includes('Fictional records only')).toBe(true);
});
