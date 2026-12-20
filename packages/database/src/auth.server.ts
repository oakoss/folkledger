import { and, defineRelations, eq, inArray } from 'drizzle-orm';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import type { DrizzleD1Database } from 'drizzle-orm/d1';
import type { NodeSQLiteDatabase } from 'drizzle-orm/node-sqlite';
import type { Store } from './store.ts';
import { previewSeed } from './preview.server.ts';
export { previewQuestion } from './preview.server.ts';
import { readinessQuery, requireReady } from './readiness.server.ts';
import {
  account,
  authRelations,
  passkey,
  session,
  twoFactor,
  user,
  verification,
} from './auth.generated.ts';

export const authTables = {
  account,
  passkey,
  session,
  twoFactor,
  user,
  verification,
};

// The generated part omits tables without edges, including verification.
export const relations = { ...defineRelations(authTables), ...authRelations };

export type AuthDatabase =
  | NodeSQLiteDatabase<typeof relations>
  | DrizzleD1Database<typeof relations>;

export async function verifyOwnerStore(store: Store) {
  requireReady(await store.read(readinessQuery));
}

export async function insertReedOwner(
  store: Store,
  email: string,
  hash: string,
  preview = false,
) {
  const id = crypto.randomUUID();
  // A competing bootstrap must roll back its credentials with the singleton claim.
  await store.commit([
    ...(preview ? previewSeed() : []),
    {
      sql: "INSERT INTO user (id,name,email) VALUES (?, 'Reed Researcher', ?)",
      args: [id, email],
    },
    {
      sql: "INSERT INTO account (id,account_id,provider_id,user_id,password,updated_at) VALUES (?,?, 'credential',?,?,?)",
      args: [crypto.randomUUID(), id, id, hash, Date.now()],
    },
    {
      sql: 'INSERT INTO reed_owner (singleton,user_id) VALUES (1,?)',
      args: [id],
    },
    {
      sql: "INSERT INTO tree_grant (user_id,tree_id,actor_id,revision,permission) VALUES (?, 'reed', ?, 1, 'write')",
      args: [id, crypto.randomUUID()],
    },
    ...(preview
      ? [
          {
            sql: "INSERT INTO tree_grant (user_id,tree_id,actor_id,revision,permission) VALUES (?, 'control', ?, 1, 'read')",
            args: [id, crypto.randomUUID()],
          },
        ]
      : []),
  ]);
}

const grants = sqliteTable('tree_grant', {
  userId: text('user_id').notNull(),
  treeId: text('tree_id').notNull(),
  actorId: text('actor_id').notNull(),
  grantRevision: integer('revision').notNull(),
  permission: text('permission').notNull(),
});

export async function previewTreeIds(db: AuthDatabase, accountId: string) {
  const trees = ['reed', 'control'];
  const rows = await db
    .select()
    .from(grants)
    .where(
      and(
        eq(grants.userId, accountId),
        inArray(grants.treeId, trees),
        inArray(grants.permission, ['read', 'write']),
      ),
    );
  return trees.filter((id) => rows.some((row) => row.treeId === id));
}

export async function currentGrant(
  db: AuthDatabase,
  accountId: string,
  treeId: string,
) {
  const [grant] = await db
    .select()
    .from(grants)
    .where(and(eq(grants.userId, accountId), eq(grants.treeId, treeId)));
  return grant;
}
