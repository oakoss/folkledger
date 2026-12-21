import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'folkledger',
    compatibilityDate: '2026-12-16',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/server/worker.server.ts',
    env: {
      FOLKLEDGER_MODE: bindings.text('fictional'),
      FOLKLEDGER_AUTH_SECRET: bindings.secret(),
      DB: bindings.d1({
        id: '00000000-0000-4000-8000-000000000077',
        name: 'folkledger-reed-local',
      }),
    },
  },
});
