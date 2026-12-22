import { newQuestionId } from '@folkledger/core/ids';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { withdrawalImpact } from '@folkledger/core';
import type { BellInput } from '@folkledger/contracts';
import {
  reviewComparison,
  appendQuestion,
  currentReading,
  proposalReceipt,
  recordSource,
  sourceFragments,
  sourcesVisible,
  savedQuestion,
  questionReceipt,
  previewQuestion,
  deskTrees,
} from '@folkledger/database/research';
import {
  authTables,
  currentGrant,
  insertReedOwner,
  verifyOwnerStore,
  type AuthDatabase,
} from '@folkledger/database/auth';
import { betterAuth } from 'better-auth';
import { hashPassword } from 'better-auth/crypto';
import { validateRuntime } from '../config.ts';
import type { ResearchStore } from '../research/service.ts';
import { authOptions } from './options.ts';

const email = 'researcher@example.invalid';

export async function bootstrapReedOwner(
  store: Parameters<typeof insertReedOwner>[0],
  settings: Readonly<Record<string, unknown>>,
  password: string,
  preview?: Parameters<typeof insertReedOwner>[3],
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
    async questionDraftKey(headers: Headers) {
      const session = await auth.api.getSession({
        headers,
        query: { disableCookieCache: true },
      });
      if (!session) return null;
      const account = session.user.id;
      const tree = (await deskTrees(db, account)).find((t) => t.canWrite);
      if (!tree) return null;
      const grant = await currentGrant(db, account, tree.treeId);
      if (grant?.permission !== 'write') return null;
      // A new question starts at revision zero, independent of other questions on the desk.
      const scope = [
        'folkledger:createQuestion',
        account,
        tree.treeId,
        grant.actorId,
        0,
      ];
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(secret),
        'HKDF',
        false,
        ['deriveBits'],
      );
      const derive = async (purpose: string) => {
        const bytes = await crypto.subtle.deriveBits(
          {
            name: 'HKDF',
            hash: 'SHA-256',
            salt: encoder.encode('folkledger:draft:v1'),
            info: encoder.encode(JSON.stringify([...scope, purpose])),
          },
          key,
          256,
        );
        return btoa(String.fromCharCode(...new Uint8Array(bytes)));
      };
      return {
        owner: await derive('owner'),
        secret: await derive('grant:' + grant.grantRevision),
      };
    },
    async bell(headers: Headers, input: BellInput) {
      const session = await auth.api.getSession({
        headers,
        query: { disableCookieCache: true },
      });
      if (!session) return null;
      return reviewComparison(
        db,
        session.user.id,
        session.session.id,
        input.kind === 'read'
          ? undefined
          : {
              ...input,
              subject: 'subject' in input ? input.subject : 'entry',
              detail: 'detail' in input ? input.detail.trim() : '',
            },
        input.treeId,
      );
    },
    async previewTrees(headers: Headers) {
      const session = await auth.api.getSession({
        headers,
        query: { disableCookieCache: true },
      });
      if (!session) return null;
      return deskTrees(db, session.user.id);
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
        question: async (grant, id) => {
          const saved = await savedQuestion(
            db,
            grant.treeId,
            id,
            grant.canWrite === true,
          );
          if (!saved) return previewQuestion(db, grant.treeId, id);
          return {
            ...saved.question,
            ...(grant.canWrite && saved.study
              ? { manageSources: true as const }
              : {}),
            evidence: await sourceFragments(
              db,
              grant,
              id,
              saved.question.revision,
              saved.study,
            ),
          };
        },
        sourcesVisible: (grant, id, ids) => sourcesVisible(db, grant, id, ids),
        async source(grant, input, at) {
          if (!grant.sessionId) return 'denied';
          return recordSource(
            db,
            { ...grant, sessionId: grant.sessionId },
            input,
            at,
            withdrawalImpact,
          );
        },
        reading: (grant, id) => currentReading(db, grant, id),
        receipt: async (grant, operationId) =>
          (await questionReceipt(db, grant, operationId)) ??
          proposalReceipt(db, grant, operationId),
        async commit(grant, intent, at) {
          if (!grant.sessionId || intent.treeId !== grant.treeId)
            return { status: 'denied' };
          if (intent.kind === 'proposeCorrection') {
            const head = await currentReading(db, grant, intent.fragmentId);
            if (!head) return { status: 'denied' };
            const status = await recordSource(
              db,
              { ...grant, sessionId: grant.sessionId },
              {
                ...intent,
                questionId: head.questionId,
                questionRevision: head.questionRevision,
              },
              at,
            );
            if (status === 'invalidInput' || status === 'operationConflict')
              return { status: 'invalid', issue: status };
            if (status !== 'applied' && status !== 'alreadyApplied')
              return { status };
            return {
              status,
              receipt: {
                accountId: grant.accountId,
                actorId: grant.actorId,
                intent,
                resultId: intent.operationId,
              },
            };
          }
          const resultId = newQuestionId();
          try {
            await appendQuestion(
              db,
              { ...grant, sessionId: grant.sessionId },
              {
                questionId: resultId,
                base: 0,
                text: intent.text,
                operationId: intent.operationId,
                at,
              },
            );
          } catch {
            const prior = await questionReceipt(db, grant, intent.operationId);
            if (prior === 'denied') return { status: 'denied' };
            if (prior === 'expired') return { status: 'stale' };
            if (prior) return { status: 'alreadyApplied', receipt: prior };
            return { status: 'unavailable' };
          }
          return {
            status: 'applied',
            receipt: {
              accountId: grant.accountId,
              actorId: grant.actorId,
              intent,
              resultId,
            },
          };
        },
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
          if (!grant || grant.comparison) return;
          const canRead =
            grant.permission === 'read' && input.kind === 'readQuestion';
          if (!canRead && grant.permission !== 'write') return;
          return {
            accountId,
            sessionId: session.session.id,
            canWrite: grant.permission === 'write',
            treeId: input.treeId,
            actorId: grant.actorId,
            grantRevision: grant.grantRevision,
          };
        },
      };
    },
  };
}
