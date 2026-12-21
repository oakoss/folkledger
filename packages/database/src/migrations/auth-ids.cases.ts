import { expect, test } from 'vitest';
import type { Store } from '../store.ts';
import { deploy, release } from './deployment.ts';
import { migrate } from './migrations.ts';
import { expectedHistory, readinessQuery } from './readiness.ts';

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
const tables = records.map(([table]) => table);
const seeds = records.map(([table, columns, values]) => ({
  sql: `INSERT INTO ${table}(id,${columns}) VALUES ('owner',${values})`,
}));

async function populated(store: Store) {
  await migrate(store, release.slice(0, 16), expectedHistory.slice(0, 16));
  await store.commit([
    ...seeds,
    { sql: "INSERT INTO reed_owner VALUES (1,'owner')" },
    { sql: "INSERT INTO workspace(tree_id,label) VALUES ('bell','Example')" },
    { sql: "INSERT INTO tree_grant VALUES ('owner','bell','actor',1,'read')" },
    {
      sql: "INSERT INTO comparison_event VALUES(7,'bell','op','owner','actor',1,'date','prior','withdraw','entry','{}')",
    },
  ]);
}

async function snapshot(store: Store) {
  const data: Record<string, unknown>[][] = [];
  for (const table of [
    ...tables,
    'reed_owner',
    'tree_grant',
    'comparison_event',
  ])
    data.push(await store.read('SELECT * FROM ' + table));
  return data;
}

export function verifyAuthIds(open: () => Store) {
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

  test('the auth rebuild rolls back after drops and retries a lost acknowledgement once', async () => {
    const store = open();
    await populated(store);
    const before = await snapshot(store);
    const history = await store.read(readinessQuery);
    for (const point of [
      'DROP TABLE user',
      'INSERT INTO user(',
      'DROP TABLE stage_user',
    ]) {
      await expect(
        deploy({
          ...store,
          commit(commands) {
            const index = commands.findIndex(({ sql }) =>
              sql.startsWith(point),
            );
            if (index < 0) throw Error('Missing interruption point');
            commands.splice(index + 1, 0, {
              sql: 'INSERT INTO reed_host VALUES(0)',
            });
            return store.commit(commands);
          },
        }),
      ).rejects.toThrow(/CHECK/i);
      expect(await snapshot(store)).toEqual(before);
      expect(await store.read(readinessQuery)).toEqual(history);
    }
    await expect(
      deploy({
        ...store,
        async commit(commands) {
          await store.commit(commands);
          throw Error('Lost reply');
        },
      }),
    ).rejects.toThrow('Lost reply');
    await deploy(store);
    expect(await store.read(readinessQuery)).toEqual(expectedHistory);
    expect(await snapshot(store)).toEqual(before);
    expect(await store.read('PRAGMA foreign_key_check')).toEqual([]);
  });

  test('invalid legacy IDs and unreviewed objects stop the rebuild without data loss', async () => {
    const store = open();
    await populated(store);
    for (const table of tables) {
      const sql =
        table === 'user'
          ? "INSERT INTO user(name,email) VALUES('Legacy','legacy@example.invalid')"
          : 'UPDATE ' + table + ' SET id=NULL';
      await store.commit([{ sql }]);
      const before = await snapshot(store);
      await expect(deploy(store)).rejects.toThrow(/null_auth_id/i);
      expect(await snapshot(store)).toEqual(before);
      await store.commit([
        {
          sql:
            table === 'user'
              ? 'DELETE FROM user WHERE id IS NULL'
              : 'UPDATE ' + table + " SET id='owner'",
        },
      ]);
    }
    for (const [kind, sql] of [
      ['INDEX', 'CREATE INDEX extra ON session(user_id)'],
      [
        'TRIGGER',
        'CREATE TRIGGER extra AFTER INSERT ON account BEGIN SELECT 1; END',
      ],
      [
        'TABLE',
        'CREATE TABLE extra (owner TEXT REFERENCES user(id) ON DELETE CASCADE)',
      ],
    ] as const) {
      await store.commit([{ sql }]);
      await expect(deploy(store)).rejects.toThrow(/unexpected_object/i);
      await store.commit([{ sql: 'DROP ' + kind + ' extra' }]);
    }
    await deploy(store);
  });
}
