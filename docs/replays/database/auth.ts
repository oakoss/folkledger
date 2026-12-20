import { betterAuth } from 'better-auth';
import { twoFactor } from 'better-auth/plugins';
import { passkey } from '@better-auth/passkey';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { DatabaseSync } from 'node:sqlite';
export const auth = betterAuth({
  baseURL: 'http://localhost:3000',
  database: drizzleAdapter(drizzle({ client: new DatabaseSync(':memory:') }), {
    provider: 'sqlite',
  }),
  plugins: [passkey(), twoFactor()],
  telemetry: { enabled: false },
});
