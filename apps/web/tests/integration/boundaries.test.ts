import { resolve } from 'node:path';
import { createServer } from 'vite';
import { expect, test } from 'vitest';
import { verifyGraph } from '../../vite-boundaries';

test('Vite denies direct client loads of private modules even without a server suffix', async () => {
  const server = await createServer({
    configFile: false,
    plugins: [verifyGraph()],
    server: { middlewareMode: true, watch: null, hmr: false },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const { client, ssr } = server.environments;
    for (const path of [
      'packages/database/src/migrations/readiness.ts',
      'packages/server/src/config.ts',
      'apps/web/src/modules/research/research.server.ts',
    ]) {
      const id = '/@fs/' + resolve(path).replaceAll('\\', '/');
      await expect(client.transformRequest(id)).rejects.toThrow(
        'Server module in browser graph',
      );
    }
    await expect(
      client.transformRequest('/packages/core/src/research/readings.ts'),
    ).resolves.toHaveProperty('code');
    await expect(
      ssr.transformRequest('/packages/server/src/config.ts'),
    ).resolves.toHaveProperty('code');
  } finally {
    await server.close();
  }
});
