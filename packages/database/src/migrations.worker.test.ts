import { reset } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { beforeEach, test, vi } from 'vitest';
import { deploy } from './deployment.server.ts';
import { verifyMigrations } from './migrations.cases.ts';
import { d1Deployment } from './migrations.server.ts';

beforeEach(() => reset());
verifyMigrations(() => d1Deployment(env.DB));

test('initializes D1 when only its reserved storage table is visible', async () => {
  const store = d1Deployment(env.DB);
  vi.spyOn(store, 'read').mockResolvedValueOnce([
    { type: 'table', name: '_cf_KV' },
  ]);
  await deploy(store);
});
