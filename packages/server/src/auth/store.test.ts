import { execFileSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { authTables, relations } from '@folkledger/database/auth';
import { betterAuth } from 'better-auth';
import { defineRelations, sql } from 'drizzle-orm';
import { drizzle as d1 } from 'drizzle-orm/d1';
import { drizzle as sqlite } from 'drizzle-orm/node-sqlite';
import { primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { Miniflare } from 'miniflare';
import { beforeAll, describe, expect, expectTypeOf, test } from 'vitest';
import { authOptions } from './options.server.ts';

let ddl: string[];
beforeAll(() => {
  const output = execFileSync(
    'pnpm',
    [
      '--filter',
      '@folkledger/database',
      'exec',
      'drizzle-kit',
      'export',
      '--dialect',
      'sqlite',
      '--schema',
      './src/auth.generated.ts',
    ],
    { encoding: 'utf8' },
  );
  ddl = output
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
});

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

describe.each(['SQLite', 'D1'])('%s', (host) => {
  async function open() {
    const config = { relations: { ...graph, ...relations } };
    if (host === 'SQLite') {
      const client = new DatabaseSync(':memory:');
      return { db: sqlite({ client, ...config }), close: () => client.close() };
    }
    const mf = new Miniflare({
      cf: false,
      workers: [
        {
          config: {
            name: 'auth-test',
            compatibilityDate: '2026-12-16',
            manifest: {
              mainModule: 'test.mjs',
              modules: {
                'test.mjs': { type: 'esm', contents: 'export default {}' },
              },
            },
            env: { DB: { type: 'd1', id: crypto.randomUUID() } },
          },
        },
      ],
    });
    const binding = await mf.getD1Database('DB');
    expectTypeOf(binding).not.toBeAny();
    return { db: d1(binding, config), close: () => mf.dispose() };
  }

  test('enrolls, decodes projected relations and signs out', async ({
    onTestFinished,
  }) => {
    const { db, close } = await open();
    onTestFinished(close);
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
    for (const statement of ddl) await db.run(sql.raw(statement));
    const auth = betterAuth({
      ...authOptions(),
      baseURL: 'http://localhost:3000',
      secret: crypto.randomUUID() + crypto.randomUUID(),
      emailAndPassword: { enabled: true },
      database: drizzleAdapter(db, { provider: 'sqlite', schema: authTables }),
    });
    const result = await auth.api.signUpEmail({
      body: {
        name: 'Example',
        email: 'example@example.org',
        password: crypto.randomUUID(),
      },
      returnHeaders: true,
    });
    const headers = new Headers({
      cookie: result.headers.get('set-cookie')?.split(';')[0] ?? '',
    });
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

  test('scopes both directions of a prepared relationship lookup to the tree', async ({
    onTestFinished,
  }) => {
    const { db, close } = await open();
    onTestFinished(close);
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
});
