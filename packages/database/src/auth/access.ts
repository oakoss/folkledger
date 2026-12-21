import { newUserId, newAccountId, newActorId } from '@folkledger/core/ids';
import { and, eq, sql } from 'drizzle-orm';
import type { Store } from '../store.ts';
import { grants, workspaces } from '../schemas/workspaces.ts';
import { prepareWorkspaces, type Workspace } from '../research/preview.ts';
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
  trees: readonly Workspace[] = [{ treeId: 'workspace', label: 'Research' }],
) {
  const id = newUserId();
  // A competing bootstrap must roll back its credentials with the singleton claim.
  await store.commit([
    ...prepareWorkspaces(trees),
    {
      sql: "INSERT INTO user (id,name,email) VALUES (?, 'Researcher', ?)",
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
    ...trees.map((tree) => ({
      sql: 'INSERT INTO tree_grant (user_id,tree_id,actor_id,revision,permission) VALUES (?,?,?,1,?)',
      args: [id, tree.treeId, newActorId(), tree.readOnly ? 'read' : 'write'],
    })),
  ]);
}

function prepareGrant(db: AuthDatabase) {
  const fields = {
    comparison: sql<number>`${workspaces.comparison} is not null`,
    actorId: grants.actorId,
    permission: grants.permission,
    grantRevision: grants.grantRevision,
  };
  return ('batch' in db ? db.select(fields) : db.select(fields))
    .from(grants)
    .leftJoin(workspaces, eq(workspaces.treeId, grants.treeId))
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
