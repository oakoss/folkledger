import { paraglideVitePlugin } from '@inlang/paraglide-js';
import tailwindcss from '@tailwindcss/vite';
import { cloudflare } from '@cloudflare/vite-plugin';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig, type Plugin } from 'vite';

import { developmentFiles, verifyGraph } from './vite-boundaries.ts';

async function browserValidators(): Promise<Plugin[]> {
  const { precompile } = await import('@ark/aot/unplugin');
  return precompile.vite({ preset: 'smallest' }).map((plugin): Plugin => ({
    ...plugin,
    applyToEnvironment: (environment) => environment.name === 'client',
  }));
}

export default defineConfig(({ mode, command }) => ({
  resolve: { tsconfigPaths: true },
  server: { fs: developmentFiles },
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
    {
      name: 'folkledger-local-store',
      apply: 'serve',
      async config(_, { mode, isPreview }) {
        if (
          mode !== 'development' ||
          isPreview ||
          process.env.FOLKLEDGER_SQLITE_PATH !== undefined
        )
          return;
        const { prepareSQLite } = await import('./scripts/local-db.ts');
        process.env.FOLKLEDGER_SQLITE_PATH = await prepareSQLite();
        process.env.FOLKLEDGER_MODE ??= 'fictional';
      },
    },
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
