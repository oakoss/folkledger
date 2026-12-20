import type { DatabaseSync } from 'node:sqlite';
import type { D1Database } from '@cloudflare/workers-types';
import { checkHistory } from './readiness.server.ts';

export interface Migration {
  readonly name: string;
  readonly statements: readonly string[];
}

type Command = { sql: string; args?: (string | number)[] };
export type Store = {
  readonly kind: 'sqlite' | 'd1';
  read: (sql: string) => Promise<Record<string, unknown>[]>;
  commit: (commands: Command[]) => Promise<void>;
};

export function sqliteDeployment(client: DatabaseSync): Store {
  return {
    kind: 'sqlite',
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

export function d1Deployment(client: D1Database): Store {
  return {
    kind: 'd1',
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

const createHistory = `CREATE TABLE folkledger_migrations (
  position INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, digest TEXT NOT NULL
)`;

async function manifest(plan: readonly Migration[]) {
  const names = new Set<string>();
  return Promise.all(
    plan.map(async ({ name, statements }, position) => {
      if (
        !name.trim() ||
        names.has(name) ||
        !statements.length ||
        statements.some((sql) => !sql.trim())
      )
        throw new Error('Invalid migration plan.');
      names.add(name);
      const snapshot = [...statements];
      const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
      const hash = await crypto.subtle.digest('SHA-256', bytes);
      const digest = Array.from(new Uint8Array(hash), (b) =>
        b.toString(16).padStart(2, '0'),
      ).join('');
      return { position, name, digest, statements: snapshot };
    }),
  );
}

export async function migrate(
  store: Store,
  plan: readonly Migration[],
  reviewed?: readonly { position: number; name: string; digest: string }[],
) {
  const candidate = await manifest(plan);
  if (reviewed) {
    if (reviewed.length !== candidate.length)
      throw new Error('Incomplete migration plan.');
    checkHistory(candidate, reviewed);
  }
  const schema = await store.read(
    "SELECT type, name FROM sqlite_schema WHERE name NOT GLOB 'sqlite_*'",
  );
  const objects = schema.filter(
    (row) =>
      !(store.kind === 'd1' && row.type === 'table' && row.name === '_cf_KV'),
  );
  if (
    objects.length &&
    !objects.some((row) => row.name === 'folkledger_migrations')
  )
    throw new Error('Unrecognized database.');
  const applied = objects.length
    ? await store.read(
        'SELECT position,name,digest FROM folkledger_migrations ORDER BY position',
      )
    : [];
  if (objects.length && !applied.length)
    throw new Error('Empty migration history.');
  checkHistory(applied, candidate);
  if (reviewed && applied.length) {
    const markers = await store.read('SELECT marker FROM reed_host');
    if (markers.length !== 1 || markers[0]?.marker !== 77)
      throw new Error('Unrecognized database.');
  }
  for (const { position, name, digest, statements } of candidate.slice(
    applied.length,
  )) {
    // Claim the position before any effect, in the same transaction.
    await store.commit([
      ...(position === 0 ? [{ sql: createHistory }] : []),
      {
        sql: 'INSERT INTO folkledger_migrations(position,name,digest) VALUES (?,?,?)',
        args: [position, name, digest],
      },
      ...statements.map((sql) => ({ sql })),
    ]);
  }
}
