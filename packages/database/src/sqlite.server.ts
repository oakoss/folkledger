import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { readinessQuery, requireReady } from './readiness.server.ts';

export function openStore(path: string | undefined) {
  if (!path || !isAbsolute(path))
    throw new Error('Set an absolute FOLKLEDGER_SQLITE_PATH.');
  let client: DatabaseSync | undefined;
  try {
    client = new DatabaseSync(path, { readOnly: true });
    const db = drizzle({ client });
    if (db.$client !== client) throw new Error('Unexpected store');
    requireReady(db.all<Record<string, unknown>>(sql.raw(readinessQuery)));
    return client;
  } catch {
    client?.close();
    throw new Error('SQLite store not ready.');
  }
}
