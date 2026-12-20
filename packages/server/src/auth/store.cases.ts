import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { authTables, relations } from '@folkledger/database/auth';
import { betterAuth } from 'better-auth';
import { defineRelations, sql } from 'drizzle-orm';
import type { DrizzleD1Database } from 'drizzle-orm/d1';
import type { NodeSQLiteDatabase } from 'drizzle-orm/node-sqlite';
import { primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { expect, expectTypeOf, test } from 'vitest';
import { authOptions } from './options.server.ts';

const person = sqliteTable(
  'person',
  { tree: text().notNull(), id: text().notNull(), name: text().notNull() },
  (t) => [primaryKey({ columns: [t.tree, t.id] })],
);
const link = sqliteTable('link', {
  tree: text().notNull(),
  parent: text().notNull(),
  child: text().notNull(),
});
const graph = defineRelations({ person, link }, (r) => ({
  person: {
    outgoing: r.many.link({ alias: 'parent' }),
    incoming: r.many.link({ alias: 'child' }),
  },
  link: {
    parentPerson: r.one.person({
      from: [r.link.tree, r.link.parent],
      to: [r.person.tree, r.person.id],
      alias: 'parent',
    }),
    childPerson: r.one.person({
      from: [r.link.tree, r.link.child],
      to: [r.person.tree, r.person.id],
      alias: 'child',
    }),
  },
}));

export const storeRelations = { ...graph, ...relations };
type Store =
  | NodeSQLiteDatabase<typeof storeRelations>
  | DrizzleD1Database<typeof storeRelations>;

function testAuth(db: Store, secret: string, cached = false, joins = false) {
  const options = authOptions();
  return betterAuth({
    ...options,
    advanced: joins ? { database: { joins: true } } : options.advanced,
    session: cached
      ? { cookieCache: { enabled: true, maxAge: 300 } }
      : options.session,
    baseURL: 'http://localhost:3000',
    secret,
    emailAndPassword: { enabled: true },
    database: drizzleAdapter(db, { provider: 'sqlite', schema: authTables }),
  });
}

function requestHeaders(response: Headers) {
  return new Headers({
    cookie: response
      .getSetCookie()
      .map((value) => value.split(';')[0])
      .join('; '),
  });
}

export function verifyStore(open: () => Store, ddl: () => string[]) {
  test.each([
    [false, false],
    [false, true],
    [true, false],
    [true, true],
  ] as const)(
    'revocation across auth instances with cookie cache=%s and joins=%s',
    async (cached, joins) => {
      const db = open();
      for (const statement of ddl()) await db.run(sql.raw(statement));
      const secret = crypto.randomUUID() + crypto.randomUUID();
      const first = testAuth(db, secret, cached, joins);
      const second = testAuth(db, secret, cached, joins);
      const credentials = {
        email: 'example@example.org',
        password: crypto.randomUUID(),
      };
      const owner = await first.api.signUpEmail({
        body: { ...credentials, name: 'Example' },
        returnHeaders: true,
      });
      const device = await second.api.signInEmail({
        body: credentials,
        returnHeaders: true,
      });
      const headers = requestHeaders(device.headers);
      const other = await second.api.getSession({ headers });
      if (!other) throw new Error('Expected an active second session');
      expect(other.user.id).toBe(owner.response.user.id);
      const primary = requestHeaders(owner.headers);
      await first.api.revokeSession({
        headers: primary,
        body: { token: other.session.token },
      });
      const remaining = await first.api.getSession({ headers: primary });
      expect(remaining?.user.id).toBe(owner.response.user.id);
      expect(
        await db.query.session.findMany({ columns: { id: true } }),
      ).toEqual([{ id: remaining?.session.id }]);
      const reused = await second.api.getSession({ headers });
      expect(reused?.session.id ?? null).toBe(cached ? other.session.id : null);
      expect(
        await second.api.getSession({
          headers,
          query: { disableCookieCache: true },
        }),
      ).toBeNull();
    },
  );

  test('enrolls, decodes projected relations and signs out', async () => {
    const db = open();
    expect(Object.keys(db.query).sort()).toEqual([
      'account',
      'link',
      'passkey',
      'person',
      'session',
      'twoFactor',
      'user',
      'verification',
    ]);
    for (const statement of ddl()) await db.run(sql.raw(statement));
    const auth = testAuth(db, crypto.randomUUID() + crypto.randomUUID());
    const result = await auth.api.signUpEmail({
      body: {
        name: 'Example',
        email: 'example@example.org',
        password: crypto.randomUUID(),
      },
      returnHeaders: true,
    });
    const headers = requestHeaders(result.headers);
    const active = await auth.api.getSession({ headers });
    const id = result.response.user.id;
    expect(active?.user.id).toBe(id);
    const found = await db.query.user.findFirst({
      where: { id },
      columns: { id: true },
      with: {
        sessions: { columns: { id: true, expiresAt: true } },
        accounts: { columns: { providerId: true } },
        passkeys: { columns: { id: true } },
        twoFactors: { columns: { id: true } },
      },
    });
    expectTypeOf(found).not.toBeAny();
    expectTypeOf(found?.sessions[0]?.expiresAt).toEqualTypeOf<
      Date | undefined
    >();
    expectTypeOf<
      NonNullable<typeof found>['sessions'][number]
    >().not.toHaveProperty('token');
    expect(Object.keys(found?.sessions[0] ?? {}).sort()).toEqual([
      'expiresAt',
      'id',
    ]);
    expect(found).toStrictEqual({
      id,
      sessions: [
        { id: active?.session.id, expiresAt: active?.session.expiresAt },
      ],
      accounts: [{ providerId: 'credential' }],
      passkeys: [],
      twoFactors: [],
    });
    expect(
      await db.query.user.findMany({ columns: { id: true } }),
    ).toStrictEqual([{ id }]);
    expect(await db.query.verification.findMany()).toEqual([]);
    const stamp = new Date('2030-01-01T00:00:00.123Z');
    await db.update(authTables.session).set({ expiresAt: stamp });
    expect(
      await db.query.session.findFirst({
        columns: { expiresAt: true },
        with: {
          user: { columns: { id: true, image: true, emailVerified: true } },
        },
      }),
    ).toStrictEqual({
      expiresAt: stamp,
      user: { id, image: null, emailVerified: false },
    });
    await auth.api.signOut({ headers });
    expect(await auth.api.getSession({ headers })).toBeNull();
    expect(await db.query.session.findMany()).toEqual([]);
  });

  test('scopes both directions of a prepared relationship lookup to the tree', async () => {
    const db = open();
    await db.run(
      sql.raw(
        'create table person(tree text,id text,name text,primary key(tree,id))',
      ),
    );
    await db.run(
      sql.raw('create table link(tree text,parent text,child text)'),
    );
    await db.run(
      sql.raw(
        "insert into person values ('A','p','Ruth'),('A','c','Alex'),('B','p','Other'),('B','c','Restricted')",
      ),
    );
    await db.run(
      sql.raw("insert into link values ('A','p','c'),('B','p','c')"),
    );
    const query = db.query.person
      .findFirst({
        where: { tree: sql.placeholder('scope'), id: 'p' },
        columns: { name: true },
        with: {
          incoming: true,
          outgoing: {
            columns: { tree: true },
            with: { childPerson: { columns: { name: true } } },
          },
        },
      })
      .prepare();
    for (const [scope, name, child] of [
      ['A', 'Ruth', 'Alex'],
      ['B', 'Other', 'Restricted'],
      ['A', 'Ruth', 'Alex'],
    ] as const) {
      expect(await query.execute({ scope })).toStrictEqual({
        name,
        incoming: [],
        outgoing: [{ tree: scope, childPerson: { name: child } }],
      });
      const row = await db.query.person.findFirst({
        where: { tree: scope, id: 'c' },
        with: { incoming: { with: { parentPerson: true } } },
      });
      expect(row?.incoming.map((edge) => edge.parentPerson?.name)).toEqual([
        name,
      ]);
    }
  });
}
