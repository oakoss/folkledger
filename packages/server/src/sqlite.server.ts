import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-sqlite';

export function openStore(path: string | undefined) {
  if (!path || !isAbsolute(path))
    throw new Error('Set an absolute FOLKLEDGER_SQLITE_PATH.');
  let client: DatabaseSync | undefined;
  try {
    client = new DatabaseSync(path, { readOnly: true });
    const db = drizzle({ client });
    if (
      db.$client !== client ||
      db.get<{ marker: number }>(sql`select marker from reed_host`)?.marker !==
        77
    )
      throw new Error('Unexpected store');
    return client;
  } catch {
    client?.close();
    throw new Error('SQLite store not ready.');
  }
}
