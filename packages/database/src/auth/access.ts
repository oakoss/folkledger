import { and, eq } from 'drizzle-orm';
import type { Store } from '../store.ts';
import { grants } from '../schema.ts';
import { previewSeed } from '../research/preview.ts';
import { readinessQuery, requireReady } from '../migrations/readiness.ts';
import type { AuthDatabase } from './relations.ts';
export { authTables, relations, type AuthDatabase } from './relations.ts';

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
    {
      sql: "INSERT INTO tree_grant (user_id,tree_id,actor_id,revision,permission) VALUES (?, 'bell', ?, 1, 'write')",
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
