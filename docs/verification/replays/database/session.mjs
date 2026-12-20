import { betterAuth } from 'better-auth';
import { passkey } from '@better-auth/passkey';
import { twoFactor } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { tables } from './relations.ts';
import { sql } from 'drizzle-orm';
import { ddl } from './schema.mjs';
export async function trial(build, assert, cache) {
  const db = build();
  for (const s of ddl) await db.run(sql.raw(s));
  const secret = crypto.randomUUID() + crypto.randomUUID();
  const instance = () =>
    betterAuth({
      advanced: { database: { joins: true } },
      secret,
      baseURL: 'http://localhost:3000',
      session: { cookieCache: { enabled: cache, maxAge: 300 } },
      database: drizzleAdapter(build(), { provider: 'sqlite', schema: tables }),
      plugins: [passkey(), twoFactor()],
      telemetry: { enabled: false },
      emailAndPassword: { enabled: true },
    });
  const first = instance(),
    second = instance();
  const body = { email: 'example@example.org', password: crypto.randomUUID() };
  const a = await first.api.signUpEmail({
    body: { ...body, name: 'Test' },
    returnHeaders: true,
  });
  const b = await second.api.signInEmail({ body, returnHeaders: true });
  const cookies = (r) =>
    new Headers({
      cookie: r.headers
        .getSetCookie()
        .map((c) => c.split(';')[0])
        .join('; '),
    });
  const headers = cookies(b),
    one = cookies(a);
  const sa = await first.api.getSession({ headers: one }),
    sb = await second.api.getSession({ headers });
  assert.ok(sa && sb && sa.session.id !== sb.session.id);
  await first.api.revokeSession({
    headers: one,
    body: { token: sb.session.token },
  });
  assert.equal((await db.query.session.findMany()).length, 1);
  const reused = await second.api.getSession({ headers });
  const fresh = await second.api.getSession({
    headers,
    query: { disableCookieCache: true },
  });
  assert.equal(fresh, null);
  assert.equal(!!reused, cache);
  assert.equal(
    (await first.api.getSession({ headers: one })).session.id,
    sa.session.id,
  );
  console.log('cache', cache, 'reused', !!reused, 'fresh', !!fresh);
}
