import { testMigrations } from '../../../../fixtures/worker-migrations.ts';
import { reset } from 'cloudflare:test';
import { env } from 'cloudflare:workers';
import { beforeEach, test, vi } from 'vitest';

import { verifyMigrations } from './migrations.cases.ts';
import { deploy, d1Deployment } from './deployment.ts';

beforeEach(() => reset());
verifyMigrations((folder = testMigrations()) => d1Deployment(env.DB, folder));

test('initializes D1 when only its reserved storage table is visible', async () => {
  const store = d1Deployment(env.DB, testMigrations());
  vi.spyOn(store, 'read').mockResolvedValueOnce([
    { type: 'table', name: '_cf_KV' },
  ]);
  await deploy(store);
});
