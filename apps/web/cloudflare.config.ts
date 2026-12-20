import { bindings, defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'folkledger',
    compatibilityDate: '2026-12-16',
    compatibilityFlags: ['nodejs_compat'],
    entrypoint: './src/server.ts',
    env: { FOLKLEDGER_MODE: bindings.text('fictional') },
  },
});
