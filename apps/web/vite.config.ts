import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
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
      name: 'public-offline-page',
      apply: 'build',
      applyToEnvironment: (environment) => environment.name === 'client',
      generateBundle() {
        const page = readFileSync('src/offline/page.html', 'utf8');
        const digest = createHash('sha256').update(page).digest('hex');
        const source = readFileSync('src/offline/worker.js', 'utf8')
          .replace('__PAGE_DIGEST__', digest)
          .replace('__PUBLIC_PAGE__', () => JSON.stringify(page));
        this.emitFile({ type: 'asset', fileName: 'offline-worker.js', source });
      },
    },
    command === 'serve' &&
      import('./scripts/local-db.ts').then(({ localStore }) => localStore()),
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
            ? 'server/worker.server.ts'
            : 'server/node.server.ts',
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
