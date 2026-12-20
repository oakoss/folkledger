import { closeSync, openSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const schema =
  'CREATE TABLE reed_host(marker INTEGER PRIMARY KEY CHECK(marker = 77)); INSERT INTO reed_host VALUES (77);';

export function initialize(path: string | undefined) {
  if (!path || !isAbsolute(path))
    throw new Error('Set an absolute FOLKLEDGER_SQLITE_PATH.');
  closeSync(openSync(path, 'wx', 0o600));
  const client = new DatabaseSync(path);
  try {
    client.exec(schema);
  } finally {
    client.close();
  }
}

if (import.meta.main) initialize(process.env.FOLKLEDGER_SQLITE_PATH);
