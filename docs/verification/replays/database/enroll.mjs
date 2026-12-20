import { betterAuth } from 'better-auth';
import { passkey } from '@better-auth/passkey';
import { twoFactor } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { tables } from './relations.ts';
import { sql } from 'drizzle-orm';
import { ddl } from './schema.mjs';
export async function signup(build, assert, joins) {
  const queries = [];
  const db = build({
    logQuery(q) {
      queries.push(q);
    },
  });
  for (const s of ddl) await db.run(sql.raw(s));
  const auth = betterAuth({
    advanced: { database: { joins } },
    secret: crypto.randomUUID() + crypto.randomUUID(),
    baseURL: 'http://localhost:3000',
    database: drizzleAdapter(db, { provider: 'sqlite', schema: tables }),
    plugins: [passkey(), twoFactor()],
    telemetry: { enabled: false },
    emailAndPassword: { enabled: true },
  });
  const res = await auth.api.signUpEmail({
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
  queries.length = 0;
  const session = await auth.api.getSession({ headers });
  console.log(
    'joins',
    joins,
    'statements',
    queries.length,
    'nested',
    queries.map((s) => /json_array|json_object/i.test(s)),
  );
  assert.equal(queries.length, joins ? 1 : 2);
  assert.equal(session.user.id, res.response.user.id);
  const found = await db.query.user.findFirst({
    where: { id: session.user.id },
    columns: { id: true },
    with: {
      sessions: { columns: { id: true } },
      accounts: { columns: { providerId: true } },
    },
  });
  assert.deepEqual(found.sessions, [{ id: session.session.id }]);
  assert.deepEqual(found.accounts, [{ providerId: 'credential' }]);
  await auth.api.signOut({ headers });
  assert.equal(await auth.api.getSession({ headers }), null);
  assert.equal((await db.query.session.findMany()).length, 0);
  console.log('signup session account logout PASS');
}
