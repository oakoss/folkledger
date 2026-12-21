import { resolve } from 'node:path';
import { readMigrationFiles } from 'drizzle-orm/migrator';
import {
  checkHistory,
  historyQuery,
  readinessQuery,
  requireReady,
} from './readiness.ts';
import type { DatabaseSync } from 'node:sqlite';
import type { Store } from '../store.ts';
import type { D1Database } from '@cloudflare/workers-types';

type Deployment = Store & {
  migrationsFolder: string;
  migrate: () => Promise<void>;
};

export function sqliteDeployment(
  client: DatabaseSync,
  migrationsFolder = resolve(import.meta.dirname, '../../drizzle'),
): Deployment {
  return {
    kind: 'sqlite',
    migrationsFolder,
    async migrate() {
      const { drizzle } = await import('drizzle-orm/node-sqlite');
      const { migrate } = await import('drizzle-orm/node-sqlite/migrator');
      migrate(drizzle({ client }), { migrationsFolder });
    },
    async read(sql) {
      return client.prepare(sql).all();
    },
    async commit(commands) {
      client.exec('BEGIN IMMEDIATE');
      try {
        for (const { sql, args } of commands) {
          const statement = client.prepare(sql);
          if (statement.sourceSQL.trim() !== sql.trim())
            throw new Error('Expected one statement per migration step.');
          statement.run(...(args ?? []));
        }
        client.exec('COMMIT');
      } catch (error) {
        if (client.isTransaction) client.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

export function d1Deployment(
  client: D1Database,
  migrationsFolder = resolve(import.meta.dirname, '../../drizzle'),
): Deployment {
  return {
    kind: 'd1',
    migrationsFolder,
    async migrate() {
      const { drizzle } = await import('drizzle-orm/d1');
      const { migrate } = await import('drizzle-orm/d1/migrator');
      await migrate(drizzle(client), { migrationsFolder });
    },
    async read(sql) {
      return (await client.prepare(sql).all()).results;
    },
    async commit(commands) {
      await client.batch(
        commands.map(({ sql, args }) => {
          const statement = client.prepare(sql);
          return args ? statement.bind(...args) : statement;
        }),
      );
    },
  };
}

export async function deploy(store: Deployment) {
  requireReady(
    readMigrationFiles({ migrationsFolder: store.migrationsFolder }).map(
      ({ name, hash }) => ({ name, hash }),
    ),
  );
  const objects = (
    await store.read(
      "SELECT name,type FROM sqlite_schema WHERE name NOT GLOB 'sqlite_*'",
    )
  ).filter(
    (row) =>
      !(store.kind === 'd1' && row.type === 'table' && row.name === '_cf_KV'),
  );
  if (objects.length) {
    if (
      !objects.some(
        (row) => row.type === 'table' && row.name === '__drizzle_migrations',
      )
    )
      throw new Error('Unrecognized database.');
    const applied = await store.read(historyQuery + ' ORDER BY id');
    if (!applied.length && objects.length > 1)
      throw new Error('Unrecognized database.');
    checkHistory(applied);
  }
  await store.migrate();
  requireReady(await store.read(readinessQuery));
}
