import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { d1Deployment, deploy } from '@folkledger/database/deployment';
import { Miniflare } from 'miniflare';
import { expect, test } from 'vitest';

test('the built Worker never initializes or repairs D1 on a page request', async ({
  onTestFinished,
}) => {
  const root = 'apps/web/.cloudflare/output/v1/workers/default';
  const bundle = join(root, 'bundle');
  const config = JSON.parse(
    readFileSync(join(root, 'worker.config.json'), 'utf8'),
  );
  const modules = Object.fromEntries(
    globSync('**/*.js', { cwd: bundle }).map((file) => [
      file,
      { type: 'esm', contents: readFileSync(join(bundle, file), 'utf8') },
    ]),
  );
  const mf = new Miniflare({
    cf: false,
    workers: [
      {
        config: {
          ...config,
          manifest: { mainModule: config.manifest.mainModule, modules },
        },
      },
    ],
  });
  onTestFinished(() => mf.dispose());
  const store = d1Deployment(await mf.getD1Database('DB'));
  const worker = await mf.getWorker();
  const request = () =>
    worker.fetch('https://example.org/', {
      headers: { 'X-Request-ID': 'PRIVATE' },
    });
  const references = new Set<string>();
  async function denied() {
    const response = await request();
    expect(response.status).toBe(503);
    const reference = response.headers.get('X-Request-ID') ?? '';
    expect(reference).toMatch(/^[a-f0-9-]{36}$/);
    expect(references.has(reference)).toBe(false);
    references.add(reference);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.text()).toBe('Store unavailable');
  }
  const schema = () =>
    store.read('SELECT name,sql FROM sqlite_schema ORDER BY name');
  const empty = await schema();
  await denied();
  expect(await schema()).toEqual(empty);
  await deploy(store);
  const ready = await request();
  expect(ready.status).toBe(200);
  expect(await ready.text()).toContain('Fictional records only');
  await store.commit([
    {
      sql: "UPDATE __drizzle_migrations SET hash='unexpected' WHERE id=2",
    },
  ]);
  const history = () =>
    store.read('SELECT * FROM __drizzle_migrations ORDER BY id');
  const before = await history();
  await denied();
  expect(await history()).toEqual(before);
  expect(await store.read('SELECT count(*) AS n FROM user')).toEqual([
    { n: 0 },
  ]);
});
