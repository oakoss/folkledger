import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import {
  authTables,
  currentGrant,
  previewQuestion,
  previewTreeIds,
  insertReedOwner,
  verifyOwnerStore,
  type AuthDatabase,
} from '@folkledger/database/auth';
import { betterAuth } from 'better-auth';
import { hashPassword } from 'better-auth/crypto';
import { validateRuntime } from '../config.server.ts';
import type { ResearchStore } from '../research.server.ts';
import { authOptions } from './options.server.ts';

const email = 'researcher@example.invalid';

export async function bootstrapReedOwner(
  store: Parameters<typeof insertReedOwner>[0],
  settings: Readonly<Record<string, unknown>>,
  password: string,
  preview = false,
) {
  validateRuntime(settings);
  if (
    typeof password !== 'string' ||
    password.trim().length < 16 ||
    password.length > 128
  )
    throw new Error('Use a synthetic password of 16 to 128 characters.');
  try {
    await verifyOwnerStore(store);
  } catch {
    throw new Error(
      'Reed store not ready. Check the selected store and run migrations before owner setup.',
    );
  }
  try {
    await insertReedOwner(store, email, await hashPassword(password), preview);
  } catch {
    throw new Error('Reed owner setup refused. Check installation state.');
  }
}

export function validSessionSecret(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length >= 32;
}

export function reedAccess(
  db: AuthDatabase,
  settings: Readonly<Record<string, unknown>>,
  origin: string,
) {
  validateRuntime(settings);
  const secret = settings.FOLKLEDGER_AUTH_SECRET;
  if (!validSessionSecret(secret))
    throw new Error(
      'Set a private FOLKLEDGER_AUTH_SECRET of at least 32 characters.',
    );
  const auth = betterAuth({
    ...authOptions(),
    baseURL: origin,
    secret,
    logger: { disabled: true },
    database: drizzleAdapter(db, { provider: 'sqlite', schema: authTables }),
    emailAndPassword: { enabled: true, disableSignUp: true },
  });

  return {
    async previewTrees(headers: Headers) {
      const session = await auth.api.getSession({
        headers,
        query: { disableCookieCache: true },
      });
      if (!session) return null;
      return previewTreeIds(db, session.user.id);
    },
    async signIn(password: string) {
      const result = await auth.api.signInEmail({
        body: { email, password },
        returnHeaders: true,
      });
      return result.headers.getSetCookie();
    },
    async signOut(headers: Headers) {
      const result = await auth.api.signOut({ headers, returnHeaders: true });
      return result.headers.getSetCookie();
    },
    forRequest(
      headers: Headers,
      resources: Omit<ResearchStore, 'authorize'> = {
        question: (grant, id) => previewQuestion(db, grant.treeId, id),
        reading: async () => undefined,
        receipt: async () => undefined,
        commit: async () => ({ status: 'denied' }),
      },
    ): ResearchStore {
      return {
        ...resources,
        async authorize(input) {
          const session = await auth.api.getSession({
            headers,
            query: { disableCookieCache: true },
          });
          if (!session) return;
          const accountId = session.user.id;
          const grant = await currentGrant(db, accountId, input.treeId);
          if (!grant) return;
          const canRead =
            grant.permission === 'read' && input.kind === 'readQuestion';
          if (!canRead && grant.permission !== 'write') return;
          return {
            accountId,
            treeId: input.treeId,
            actorId: grant.actorId,
            grantRevision: grant.grantRevision,
          };
        },
      };
    },
  };
}
