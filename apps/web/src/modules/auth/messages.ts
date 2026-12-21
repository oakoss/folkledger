import type { Catalog } from '#/i18n/catalog';
import { m } from '../../paraglide/messages.js';

export const auth = {
  signIn: () => m['auth.signIn'](),
  signOut: () => m['auth.signOut'](),
  password: () => m['auth.password'](),
  signInFailed: () => m['auth.signInFailed'](),
  signOutFailed: () => m['auth.signOutFailed'](),
  signingIn: () => m['auth.signingIn'](),
  signOutPending: () => m['auth.signOutPending'](),
} satisfies Catalog<'auth'>;
