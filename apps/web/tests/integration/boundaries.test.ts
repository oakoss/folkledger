import { resolve } from 'node:path';
import { createServer, isFileServingAllowed } from 'vite';
import { expect, test } from 'vitest';
import { developmentFiles, verifyGraph } from '../../vite-boundaries';

test('development file serving excludes local stores and credentials', async () => {
  const server = await createServer({
    configFile: false,
    server: {
      middlewareMode: true,
      watch: null,
      hmr: false,
      fs: developmentFiles,
    },
    optimizeDeps: { noDiscovery: true },
  });
  try {
    const allowed = (file: string) =>
      isFileServingAllowed(
        '/@fs/' + resolve('apps/web', file).replaceAll('\\', '/'),
        server,
      );
    expect(allowed('src/styles/global.css')).toBe(true);
    for (const path of [
      '.local/sqlite/reed.sqlite',
      '.cloudflare/state/v3/d1/probe.txt',
      '.env.local',
      '.npmrc',
    ])
      expect(allowed(path), path).toBe(false);
  } finally {
    await server.close();
  }
});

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
      'apps/web/src/modules/research/api/research.server.ts',
      'apps/web/src/server/node.server.ts',
      'apps/web/src/server/worker.server.ts',
      'apps/web/src/server/handle.server.ts',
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
