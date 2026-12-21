import { newUserId, newAccountId, newActorId } from '@folkledger/core/ids';
import { and, eq, sql } from 'drizzle-orm';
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
  const id = newUserId();
  // A competing bootstrap must roll back its credentials with the singleton claim.
  await store.commit([
    ...(preview ? previewSeed() : []),
    {
      sql: "INSERT INTO user (id,name,email) VALUES (?, 'Reed Researcher', ?)",
      args: [id, email],
    },
    {
      sql: "INSERT INTO account (id,account_id,provider_id,user_id,password,updated_at) VALUES (?,?, 'credential',?,?,?)",
      args: [newAccountId(), id, id, hash, Date.now()],
    },
    {
      sql: 'INSERT INTO reed_owner (singleton,user_id) VALUES (1,?)',
      args: [id],
    },
    {
      sql: "INSERT INTO tree_grant (user_id,tree_id,actor_id,revision,permission) VALUES (?, 'reed', ?, 1, 'write')",
      args: [id, newActorId()],
    },
    {
      sql: "INSERT INTO tree_grant (user_id,tree_id,actor_id,revision,permission) VALUES (?, 'bell', ?, 1, 'write')",
      args: [id, newActorId()],
    },
    ...(preview
      ? [
          {
            sql: "INSERT INTO tree_grant (user_id,tree_id,actor_id,revision,permission) VALUES (?, 'control', ?, 1, 'read')",
            args: [id, newActorId()],
          },
        ]
      : []),
  ]);
}

function prepareGrant(db: AuthDatabase) {
  const fields = {
    actorId: grants.actorId,
    permission: grants.permission,
    grantRevision: grants.grantRevision,
  };
  return ('batch' in db ? db.select(fields) : db.select(fields))
    .from(grants)
    .where(
      and(
        eq(grants.userId, sql.placeholder('accountId')),
        eq(grants.treeId, sql.placeholder('treeId')),
      ),
    )
    .prepare();
}
const statements = new WeakMap<AuthDatabase, ReturnType<typeof prepareGrant>>();

export async function currentGrant(
  db: AuthDatabase,
  accountId: string,
  treeId: string,
) {
  let query = statements.get(db);
  if (!query) {
    query = prepareGrant(db);
    statements.set(db, query);
  }
  const [grant] = await query.execute({ accountId, treeId });
  return grant;
}
