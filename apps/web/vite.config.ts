import { cloudflare } from '@cloudflare/vite-plugin';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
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
          (/\/packages\/server\/|\.server\.[cm]?[jt]sx?/.test(path) ||
            /^@folkledger\/server(?:\/|$)/.test(id))
        ) {
          this.error('Server module in browser graph: ' + id);
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => ({
  build: { outDir: mode === 'production' ? 'dist/worker' : 'dist/node' },
  plugins: [
    mode === 'production' && cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({
      importProtection: {
        behavior: 'error',
        include: ['**/apps/web/src/**', '**/packages/*/src/**'],
        client: {
          specifiers: [/^@folkledger\/server(?:\/|$)/, /^node:/],
          files: ['**/*.server.*', '**/packages/server/**'],
        },
      },
    }),
    react(),
    verifyGraph(),
  ],
}));
