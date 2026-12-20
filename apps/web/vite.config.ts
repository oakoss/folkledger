import { cloudflare } from '@cloudflare/vite-plugin';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig, type Plugin } from 'vite';

function verifyGraph(): Plugin {
  return {
    name: 'folkledger:verify-graph',
    apply: 'build',
    generateBundle() {
      for (const id of this.getModuleIds()) {
        const path = id.replaceAll('\\', '/');
        if (path.includes('/docs/verification/replays/')) {
          this.error('Research fixture in application graph: ' + id);
        }
        if (
          this.environment.name === 'client' &&
          (/\/packages\/(?:database|server)\/|\.server\.[cm]?[jt]sx?/.test(
            path,
          ) ||
            /^@folkledger\/(?:database|server)(?:\/|$)/.test(id))
        ) {
          this.error('Server module in browser graph: ' + id);
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  build: mode === 'production' ? { outDir: 'dist/worker' } : {},
  plugins: [
    (mode === 'production' || mode === 'worker') &&
      cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({
      server: {
        entry:
          mode === 'production' || mode === 'worker'
            ? 'worker.ts'
            : 'server.ts',
      },
      importProtection: {
        behavior: 'error',
        include: ['**/apps/web/src/**', '**/packages/*/src/**'],
        client: {
          specifiers: [/^@folkledger\/(?:database|server)(?:\/|$)/, /^node:/],
          files: ['**/*.server.*', '**/packages/{database,server}/**'],
        },
      },
    }),
    (mode === 'node' || mode === 'development') &&
      nitro({ preset: 'node-server', plugins: ['./runtime/sqlite.ts'] }),
    react(),
    verifyGraph(),
  ],
}));
