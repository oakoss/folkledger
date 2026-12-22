import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { deploy } from './deployment.ts';
import { readinessQuery, expectedHistory } from './readiness.ts';
const records = [
  ['user', 'name,email', "'Example','example@example.invalid'"],
  ['session', 'user_id,token,expires_at,updated_at', "'owner','test',123,1"],
  ['account', 'user_id,account_id,provider_id,updated_at', "'owner','a','p',1"],
  ['verification', 'identifier,value,expires_at', "'i','v',123"],
  [
    'passkey',
    'user_id,public_key,credential_id,counter,device_type,backed_up',
    "'owner','key','credential',9,'singleDevice',0",
  ],
  ['two_factor', 'user_id,secret,backup_codes', "'owner','fictional','[]'"],
] as const;

export function verifyMigrations(
  open: (folder?: string) => Parameters<typeof deploy>[0],
) {
  test('rejects edited SQL before writing and retries an interrupted deployment', async ({
    onTestFinished,
  }) => {
    const source = open().migrationsFolder;
    const folder = mkdtempSync(join(tmpdir(), 'drizzle-'));
    onTestFinished(() => rmSync(folder, { recursive: true, force: true }));
    for (const { name } of expectedHistory) {
      mkdirSync(join(folder, name));
      writeFileSync(
        join(folder, name, 'migration.sql'),
        readFileSync(join(source, name, 'migration.sql')),
      );
    }
    const store = open(folder);
    const last = join(folder, expectedHistory.at(-1)!.name, 'migration.sql');
    const sql = readFileSync(last, 'utf8');
    writeFileSync(
      last,
      sql + '\n--> statement-breakpoint\nINSERT INTO missing VALUES (1);',
    );
    await expect(deploy(store)).rejects.toThrow(
      'Incompatible migration history',
    );
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name='__drizzle_migrations'",
      ),
    ).toEqual([]);
    await expect(store.migrate()).rejects.toThrow();
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name='link_dependencies'",
      ),
    ).toEqual([]);
    writeFileSync(last, sql);
    await deploy(store);
    expect(await store.read(readinessQuery)).toEqual(expectedHistory);
  });

  test('a retry leaves the native journal unchanged and refuses changed hashes', async () => {
    const store = open();
    await deploy(store);
    expect(await store.read(readinessQuery)).toEqual(expectedHistory);
    await deploy(store);
    expect(await store.read(readinessQuery)).toEqual(expectedHistory);
    await store.commit([
      { sql: "UPDATE __drizzle_migrations SET hash='changed' WHERE id=1" },
    ]);
    await expect(deploy(store)).rejects.toThrow(
      'Incompatible migration history',
    );
  });
  test('refuses legacy databases without resetting them', async () => {
    const store = open();
    await store.commit([
      { sql: 'CREATE TABLE folkledger_migrations(name TEXT)' },
    ]);
    await expect(deploy(store)).rejects.toThrow('Unrecognized database');
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name='__drizzle_migrations'",
      ),
    ).toEqual([]);
  });
  test('a missing trigger fails readiness even with the current journal', async () => {
    const store = open();
    await deploy(store);
    await store.commit([{ sql: 'DROP TRIGGER link_dependencies' }]);
    await expect(deploy(store)).rejects.toThrow('Incomplete schema');
  });
  test('all auth keys reject omitted IDs and null inserts and updates', async () => {
    const store = open();
    await deploy(store);
    for (const [table, columns, values] of records) {
      for (const sql of [
        `INSERT INTO ${table}(${columns}) VALUES (${values})`,
        `INSERT INTO ${table}(id,${columns}) VALUES (NULL,${values})`,
      ]) {
        await expect(store.commit([{ sql }])).rejects.toThrow(/NOT NULL/i);
      }
      await store.commit([
        {
          sql: `INSERT INTO ${table}(id,${columns}) VALUES ('owner',${values})`,
        },
      ]);
      await expect(
        store.commit([{ sql: `UPDATE ${table} SET id=NULL` }]),
      ).rejects.toThrow(/NOT NULL/i);
    }
    await store.commit([{ sql: "DELETE FROM user WHERE id='owner'" }]);
    for (const table of ['session', 'account', 'passkey', 'two_factor'])
      expect(await store.read('SELECT id FROM ' + table)).toEqual([]);
  });
}
