import { scenarios } from '../../../fixtures/scenarios.ts';
import { lstatSync } from 'node:fs';
import { isAbsolute } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { sqliteDeployment } from '@folkledger/database/deployment';
import { bootstrapReedOwner } from '@folkledger/server/auth';

const target = process.argv[2];
const name = process.argv[3];
const preview =
  name && Object.hasOwn(scenarios, name)
    ? scenarios[name as keyof typeof scenarios]
    : undefined;
const password = process.env.FOLKLEDGER_OWNER_PASSWORD;
delete process.env.FOLKLEDGER_OWNER_PASSWORD;
if (
  !password ||
  process.argv.length !== (preview ? 4 : 3) ||
  (target !== 'sqlite' && target !== 'd1')
)
  throw new Error(
    'Select sqlite or d1 and supply FOLKLEDGER_OWNER_PASSWORD privately.',
  );

if (target === 'd1') {
  const { withLocalD1 } = await import('./migrate-d1.ts');
  await withLocalD1((store) =>
    bootstrapReedOwner(store, process.env, password, preview),
  );
} else {
  const path = process.env.FOLKLEDGER_SQLITE_PATH;
  if (
    !path ||
    !isAbsolute(path) ||
    !lstatSync(path, { throwIfNoEntry: false })?.isFile()
  )
    throw new Error('Select an existing migrated SQLite store.');
  const client = new DatabaseSync(path);
  try {
    await bootstrapReedOwner(
      sqliteDeployment(client),
      process.env,
      password,
      preview,
    );
  } finally {
    client.close();
  }
}
