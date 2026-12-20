import { Miniflare } from 'miniflare';
import { reedMarkerSchema } from '@folkledger/database/reed-marker';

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
        env: { DB: { type: 'd1', id: '00000000-0000-4000-8000-000000000077' } },
      },
    },
  ],
});
try {
  const db = await mf.getD1Database('DB');
  if (
    await db
      .prepare(
        "SELECT name FROM sqlite_schema WHERE name NOT GLOB 'sqlite_*' AND name NOT GLOB '_cf_*'",
      )
      .first()
  )
    throw new Error('Refusing nonempty local D1.');
  await db.exec(reedMarkerSchema);
  console.log(await db.prepare('SELECT marker FROM reed_host').first());
} finally {
  await mf.dispose();
}
