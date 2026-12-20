import { closeSync, openSync, lstatSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { deploy, sqliteDeployment } from '@folkledger/database/deployment';

export async function migrateSQLite(path: string | undefined) {
  if (!path || !isAbsolute(path))
    throw new Error('Set an absolute FOLKLEDGER_SQLITE_PATH.');
  try {
    closeSync(openSync(path, 'wx', 0o600));
  } catch (error) {
    if (
      (error as NodeJS.ErrnoException).code !== 'EEXIST' ||
      !lstatSync(path).isFile()
    )
      throw error;
  }
  const client = new DatabaseSync(path);
  try {
    await deploy(sqliteDeployment(client));
  } finally {
    client.close();
  }
}

if (import.meta.main) await migrateSQLite(process.env.FOLKLEDGER_SQLITE_PATH);
