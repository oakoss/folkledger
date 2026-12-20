import { env } from 'node:process';
import { validateRuntime } from '@folkledger/server/config';
import { openStore } from '@folkledger/database/sqlite';
import { definePlugin } from 'nitro';

export default definePlugin((app) => {
  validateRuntime(env);
  const client = openStore(env.FOLKLEDGER_SQLITE_PATH);
  app.hooks.hook('close', () => client.close());
});
