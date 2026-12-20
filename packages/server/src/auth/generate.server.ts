import { DatabaseSync } from 'node:sqlite';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import { betterAuth } from 'better-auth';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { authOptions } from './options.server.ts';

export const auth = betterAuth({
  ...authOptions(),
  baseURL: 'http://localhost:3000',
  secret: crypto.randomUUID() + crypto.randomUUID(),
  database: drizzleAdapter(drizzle({ client: new DatabaseSync(':memory:') }), {
    provider: 'sqlite',
  }),
});
