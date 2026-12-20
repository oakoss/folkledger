import { env } from 'node:process';
import { validateRuntime } from '@folkledger/server/config';
import { openStore } from '@folkledger/server/sqlite';
import { render } from './handle.server';

validateRuntime(env);
const client = openStore(env.FOLKLEDGER_SQLITE_PATH);
if (import.meta.hot) import.meta.hot.dispose(() => client.close());

export default { fetch: render, close: () => client.close() };
