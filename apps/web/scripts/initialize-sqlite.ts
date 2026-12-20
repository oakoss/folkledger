import { closeSync, openSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { reedMarkerSchema } from '@folkledger/database/reed-marker';

export function initialize(path: string | undefined) {
  if (!path || !isAbsolute(path))
    throw new Error('Set an absolute FOLKLEDGER_SQLITE_PATH.');
  closeSync(openSync(path, 'wx', 0o600));
  const client = new DatabaseSync(path);
  try {
    client.exec(reedMarkerSchema);
  } finally {
    client.close();
  }
}

if (import.meta.main) initialize(process.env.FOLKLEDGER_SQLITE_PATH);
