import { execFileSync } from 'node:child_process';
import { lstatSync, mkdirSync, mkdtempSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { validateRuntime } from '@folkledger/server/config';
import { migrateSQLite } from './migrate-sqlite.ts';

const directories = {
  sqlite: '.local/sqlite',
  d1: '.cloudflare/state/v3/d1',
};

function localDirectory(target: keyof typeof directories) {
  validateRuntime({
    FOLKLEDGER_MODE: process.env.FOLKLEDGER_MODE ?? 'fictional',
  });
  let path = process.cwd();
  for (const part of directories[target].split('/')) {
    path = join(path, part);
    const entry = lstatSync(path, { throwIfNoEntry: false });
    if (entry && !entry.isDirectory())
      throw new Error('Expected a local database directory without links.');
  }
  return path;
}

export async function prepareSQLite() {
  const directory = localDirectory('sqlite');
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const path = join(directory, 'reed.sqlite');
  await migrateSQLite(path);
  return path;
}

async function run([action, selected, ...options]: string[]) {
  const target = selected ?? 'sqlite';
  if (
    action === 'reset' &&
    (!selected || options.length !== 1 || options[0] !== '--confirm')
  )
    throw new Error('Stop the host, then run db:reset <sqlite|d1> --confirm.');
  if (
    (target !== 'sqlite' && target !== 'd1') ||
    (action !== 'reset' &&
      (options.length || (action !== 'up' && action !== 'seed')))
  )
    throw new Error(
      'Use db:up [sqlite|d1], db:seed [sqlite|d1] or db:reset <sqlite|d1> --confirm.',
    );

  if (target === 'sqlite' && process.env.FOLKLEDGER_SQLITE_PATH !== undefined)
    throw new Error(
      'Unset FOLKLEDGER_SQLITE_PATH to use the managed local SQLite store.',
    );
  if (action === 'seed' && !process.env.FOLKLEDGER_OWNER_PASSWORD)
    throw new Error(
      'Supply a fictional FOLKLEDGER_OWNER_PASSWORD for seeding.',
    );

  const directory = localDirectory(target);
  if (action === 'reset' && lstatSync(directory, { throwIfNoEntry: false })) {
    const backup = mkdtempSync(directory + '-backup-');
    renameSync(directory, join(backup, target));
    console.log('Previous local store moved to', backup);
  }
  if (target === 'sqlite') {
    process.env.FOLKLEDGER_SQLITE_PATH = await prepareSQLite();
  } else {
    const { withLocalD1 } = await import('./migrate-d1.ts');
    const { deploy } = await import('@folkledger/database/deployment');
    await withLocalD1(deploy);
  }
  if (action === 'seed') {
    execFileSync(
      process.execPath,
      [join(import.meta.dirname, 'bootstrap-owner.ts'), target, 'preview'],
      {
        stdio: 'inherit',
        env: { ...process.env, FOLKLEDGER_MODE: 'fictional' },
      },
    );
  }
  console.log(
    'Local',
    target,
    action === 'seed' ? 'preview seeded.' : 'ready.',
  );
}

if (import.meta.main) {
  if (join(process.cwd(), 'scripts') !== import.meta.dirname)
    throw new Error(
      'Run the database commands through pnpm from the workspace root.',
    );
  await run(process.argv.slice(2));
}
