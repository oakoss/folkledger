import { Miniflare } from 'miniflare';
import { deploy, d1Deployment } from '@folkledger/database/deployment';

export async function withLocalD1(
  run: (store: ReturnType<typeof d1Deployment>) => Promise<void>,
) {
  const mf = new Miniflare({
    cf: false,
    resourcePersistencePath: '.cloudflare/state/v3',
    workers: [
      {
        config: {
          name: 'reed-setup',
          compatibilityDate: '2026-12-16',
          manifest: {
            mainModule: 'setup.mjs',
            modules: {
              'setup.mjs': { type: 'esm', contents: 'export default {}' },
            },
          },
          env: {
            DB: { type: 'd1', id: '00000000-0000-4000-8000-000000000077' },
          },
        },
      },
    ],
  });
  try {
    const db = await mf.getD1Database('DB');
    await run(d1Deployment(db));
  } finally {
    await mf.dispose();
  }
}

if (import.meta.main) await withLocalD1(deploy);
