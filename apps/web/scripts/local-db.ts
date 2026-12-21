import { execFileSync } from 'node:child_process';
import {
  lstatSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  renameSync,
} from 'node:fs';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { Plugin } from 'vite';
import { validateRuntime } from '@folkledger/server/config';
import { migrateSQLite } from './migrate-sqlite.ts';

const directories = {
  sqlite: '.local/sqlite',
  d1: '.cloudflare/state/v3/d1',
};

function localDirectory(
  target: keyof typeof directories,
  root = process.cwd(),
) {
  validateRuntime({
    FOLKLEDGER_MODE: process.env.FOLKLEDGER_MODE ?? 'fictional',
  });
  let path = realpathSync(root);
  for (const part of directories[target].split('/')) {
    path = join(path, part);
    const entry = lstatSync(path, { throwIfNoEntry: false });
    if (entry && !entry.isDirectory())
      throw new Error('Expected a local database directory without links.');
  }
  return path;
}

// A separate SQLite transaction locks the store across renames and releases on process exit.
function lockStore(directory: string, access: 'serve' | 'change') {
  mkdirSync(dirname(directory), { recursive: true, mode: 0o700 });
  const path = directory + '.lock';
  const entry = lstatSync(path, { throwIfNoEntry: false });
  if (entry && !entry.isFile())
    throw new Error('Expected a regular lock file.');
  const lock = new DatabaseSync(path);
  try {
    // Vite starts the replacement server before closing the old one.
    lock.exec(
      access === 'serve'
        ? 'BEGIN; SELECT * FROM sqlite_schema'
        : 'BEGIN EXCLUSIVE',
    );
    return lock;
  } catch (cause) {
    lock.close();
    throw new Error('Stop the local host before changing its database.', {
      cause,
    });
  }
}

async function prepareSQLite(directory: string) {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const path = join(directory, 'reed.sqlite');
  await migrateSQLite(path);
  return path;
}

export function localStore(): Plugin {
  return {
    name: 'folkledger-local-store',
    apply: 'serve',
    async config({ root }, { mode, isPreview }) {
      if (
        mode !== 'development' ||
        isPreview ||
        process.env.FOLKLEDGER_SQLITE_PATH !== undefined
      )
        return;
      const directory = localDirectory('sqlite', root);
      using _lock = lockStore(directory, 'change');
      process.env.FOLKLEDGER_SQLITE_PATH = await prepareSQLite(directory);
      process.env.FOLKLEDGER_MODE ??= 'fictional';
    },
    configureServer({ config: { mode, root }, httpServer }) {
      if (!httpServer) return;
      if (
        mode === 'development' &&
        process.env.FOLKLEDGER_SQLITE_PATH !==
          join(realpathSync(root), directories.sqlite, 'reed.sqlite')
      )
        return;
      if (mode !== 'development' && mode !== 'worker') return;
      const lock = lockStore(
        localDirectory(mode === 'worker' ? 'd1' : 'sqlite', root),
        'serve',
      );
      httpServer.once('close', () => lock.close());
    },
    configurePreviewServer({ config: { mode, root }, httpServer }) {
      if (mode !== 'production') return;
      const lock = lockStore(localDirectory('d1', root), 'serve');
      httpServer.once('close', () => lock.close());
    },
  };
}

async function run([action, selected, ...options]: string[]) {
  const named =
    action === 'seed' &&
    selected &&
    ['all', 'reed', 'bell', 'isolation'].includes(selected)
      ? selected
      : undefined;
  if (named) selected = options.shift();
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
      'Use db:up [sqlite|d1], db:seed [reed|bell|isolation|all] [sqlite|d1] or db:reset <sqlite|d1> --confirm.',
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
  using _lock = lockStore(directory, 'change');
  if (action === 'reset' && lstatSync(directory, { throwIfNoEntry: false })) {
    const backup = mkdtempSync(directory + '-backup-');
    renameSync(directory, join(backup, target));
    console.log('Previous local store moved to', backup);
  }
  if (target === 'sqlite') {
    process.env.FOLKLEDGER_SQLITE_PATH = await prepareSQLite(directory);
  } else {
    const { withLocalD1 } = await import('./migrate-d1.ts');
    const { deploy } = await import('@folkledger/database/deployment');
    await withLocalD1(deploy);
  }
  if (action === 'seed') {
    execFileSync(
      process.execPath,
      [
        join(import.meta.dirname, 'bootstrap-owner.ts'),
        target,
        named ?? 'preview',
      ],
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
