import { newAuthRecordId } from '@folkledger/core/ids';
import { passkey } from '@better-auth/passkey';
import { twoFactor } from 'better-auth/plugins';

export function authOptions() {
  return {
    plugins: [passkey(), twoFactor()],
    advanced: { database: { joins: true, generateId: newAuthRecordId } },
    session: { cookieCache: { enabled: false } },
    telemetry: { enabled: false },
  };
}
