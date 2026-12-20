import { defineRelations } from 'drizzle-orm';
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
