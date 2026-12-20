import { env } from 'node:process';
import { connectSQLite } from '@folkledger/database/sqlite';
import { createServerEntry } from '@tanstack/react-start/server-entry';
import { render } from './handle.server';

let db: ReturnType<typeof connectSQLite> | undefined;
export default createServerEntry({
  fetch(request) {
    db ??= connectSQLite(env.FOLKLEDGER_SQLITE_PATH);
    return render(request, db, env);
  },
});
