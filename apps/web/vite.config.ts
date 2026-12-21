import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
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

async function browserValidators(): Promise<Plugin[]> {
  const { precompile } = await import('@ark/aot/unplugin');
  return precompile.vite({ preset: 'smallest' }).map((plugin): Plugin => ({
    ...plugin,
    applyToEnvironment: (environment) => environment.name === 'client',
  }));
}

export default defineConfig(({ mode, command }) => ({
  resolve: { tsconfigPaths: true },
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            codeSplitting: {
              groups: [
                {
                  name: 'react-runtime',
                  test: /node_modules\/(?:react|react-dom|scheduler)\//,
                },
              ],
            },
          },
        },
      },
    },
  },
  build: mode === 'production' ? { outDir: 'dist/worker' } : {},
  plugins: [
    tailwindcss(),
    paraglideVitePlugin({
      project: './project.inlang',
      outdir: './src/paraglide',
      strategy: ['baseLocale'],
      outputStructure: 'message-modules',
      emitTsDeclarations: true,
    }),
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
    command === 'build' && browserValidators(),
    (mode === 'node' || mode === 'development') &&
      nitro({ preset: 'node-server', plugins: ['./runtime/sqlite.ts'] }),
    react(),
    verifyGraph(),
  ],
}));
