import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

import { drizzle as node } from 'drizzle-orm/node-sqlite';

import { drizzle as d1 } from 'drizzle-orm/d1';
import { sql } from 'drizzle-orm';
const { Miniflare, convertV4MiniflareOptions } = createRequire(
  import.meta.resolve('@cloudflare/vite-plugin'),
)('miniflare');
const mf = new Miniflare(
  await convertV4MiniflareOptions({
    cf: false,
    modules: true,
    script: "export default {fetch(){return new Response('ok')}}",
    d1Databases: ['DB'],
    compatibilityDate: '2026-01-01',
  }),
);
import { betterAuth } from 'better-auth';
import { passkey } from '@better-auth/passkey';
import { twoFactor } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { relations, tables } from './relations.ts';

import { ddl } from './schema.mjs';
function stats(xs) {
  xs.sort((a, b) => a - b);
  return [
    xs[Math.ceil(0.5 * xs.length) - 1],
    xs[Math.ceil(0.95 * xs.length) - 1],
  ].map((v) => v.toFixed(3));
}
try {
  for (const host of ['SQLite', 'D1']) {
    const client =
      host === 'D1'
        ? await mf.getD1Database('DB')
        : new DatabaseSync(':memory:');
    let log = [];
    const logger = {
      logQuery(q) {
        log.push(q);
      },
    };
    const db =
      host === 'D1'
        ? d1(client, { relations, logger })
        : node({ client, relations, logger });
    for (const s of ddl) await db.run(sql.raw(s));
    const secret = crypto.randomUUID() + crypto.randomUUID();
    const apps = [false, true].map((joins) =>
      betterAuth({
        advanced: { database: { joins } },
        secret,
        baseURL: 'http://localhost:3000',
        database: drizzleAdapter(db, { provider: 'sqlite', schema: tables }),
        plugins: [passkey(), twoFactor()],
        telemetry: { enabled: false },
        emailAndPassword: { enabled: true },
      }),
    );
    const res = await apps[0].api.signUpEmail({
      body: {
        name: 'Test',
        email: 'example@example.org',
        password: crypto.randomUUID(),
      },
      returnHeaders: true,
    });
    const headers = new Headers({
      cookie: res.headers.get('set-cookie').split(';')[0],
    });
    const times = [[], []];
    for (let i = 0; i < 55; i++)
      for (let k = 0; k < 2; k++) {
        let j = (i + k) % 2;
        log = [];
        let start = performance.now();
        const session = await apps[j].api.getSession({ headers });
        let t = performance.now() - start;
        assert.equal(session.user.id, res.response.user.id);
        assert.equal(log.length, j ? 1 : 2);
        if (i === 0 && host === 'SQLite')
          for (const q of log)
            console.log(
              j,
              client
                .prepare('explain query plan ' + q)
                .all(...Array.from(q.matchAll(/\?/g), () => 1))
                .map((x) => x.detail),
            );
        if (i >= 5) times[j].push(t);
      }
    console.log(host, times.map(stats));
  }
} finally {
  await mf.dispose();
}
