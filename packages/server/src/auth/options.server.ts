import { passkey } from '@better-auth/passkey';
import { twoFactor } from 'better-auth/plugins';

export function authOptions() {
  return {
    plugins: [passkey(), twoFactor()],
    session: { cookieCache: { enabled: false } },
    telemetry: { enabled: false },
  };
}
