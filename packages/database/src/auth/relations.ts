import { defineRelations } from 'drizzle-orm';
import type { DrizzleD1Database } from 'drizzle-orm/d1';
import type { NodeSQLiteDatabase } from 'drizzle-orm/node-sqlite';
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
