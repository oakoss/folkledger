import { expect, test } from 'vitest';
import { migrate } from './migrations.ts';
import { verifyAuthIds } from './auth-ids.cases.ts';
import { deploy, release } from './deployment.ts';
import { expectedHistory, readinessQuery, requireReady } from './readiness.ts';

const initial = {
  name: '001.sql',
  statements: [
    'CREATE TABLE example(id INTEGER PRIMARY KEY)',
    'INSERT INTO example VALUES (1)',
  ],
};
const upgrade = {
  name: '002.sql',
  statements: ['INSERT INTO example VALUES (2)'],
};

export function verifyMigrations(open: () => Parameters<typeof migrate>[0]) {
  verifyAuthIds(open);
  test('a workspace requires a non-null text key', async () => {
    const store = open();
    await deploy(store);
    await store.commit([
      { sql: "INSERT INTO workspace(tree_id,label) VALUES ('valid','Study')" },
    ]);
    await expect(
      store.commit([
        { sql: "INSERT INTO workspace(tree_id,label) VALUES (NULL,'Study')" },
      ]),
    ).rejects.toThrow(/NOT NULL/i);
    expect(await store.read('SELECT tree_id FROM workspace')).toEqual([
      { tree_id: 'valid' },
    ]);
  });
  test('detect a changed trigger even with a matching migration journal', async () => {
    const store = open();
    await deploy(store);
    await store.commit([
      { sql: 'DROP TRIGGER link_dependencies' },
      {
        sql: 'CREATE TRIGGER link_dependencies AFTER INSERT ON reed_identity BEGIN SELECT 1; END',
      },
    ]);
    await expect(deploy(store)).rejects.toThrow(
      'Unexpected deployed definition for link_dependencies',
    );
  });
  test('comparison history survives a failed table replacement and retry', async () => {
    const store = open();
    await migrate(store, release.slice(0, 15), expectedHistory.slice(0, 15));
    await store.commit([
      {
        sql: "INSERT INTO user(id,name,email) VALUES('owner','Test','owner@example.invalid')",
      },
      {
        sql: "INSERT INTO workspace(tree_id,label,comparison) VALUES ('bell','Family','{}')",
      },
      {
        sql: "INSERT INTO bell_event VALUES(7,'op','owner','actor',1,'date','prior','rename','a','Retained')",
      },
    ]);
    await expect(
      deploy({
        ...store,
        commit: (commands) =>
          store.commit([
            ...commands,
            { sql: 'INSERT INTO reed_host VALUES(0)' },
          ]),
      }),
    ).rejects.toThrow();
    expect(await store.read('SELECT detail FROM bell_event')).toEqual([
      { detail: 'Retained' },
    ]);
    await deploy(store);
    expect(
      await store.read('SELECT sequence,tree_id,detail FROM comparison_event'),
    ).toEqual([{ sequence: 7, tree_id: 'bell', detail: 'Retained' }]);
    expect(await store.read('PRAGMA foreign_key_check')).toEqual([]);
  });
  test('retry a populated upgrade after removing the old view and trigger', async () => {
    const store = open();
    await migrate(store, release.slice(0, 14), expectedHistory.slice(0, 14));
    await store.commit([
      {
        sql: "INSERT INTO user(id,name,email) VALUES ('owner','Owner','owner@example.invalid')",
      },
      {
        sql: "INSERT INTO tree_grant VALUES ('owner','reed','actor',1,'write')",
      },
      { sql: "INSERT INTO preview_question VALUES ('reed','Q','Original?',1)" },
    ]);
    await expect(
      deploy({
        ...store,
        commit: (commands) =>
          store.commit([
            ...commands,
            { sql: 'INSERT INTO reed_host VALUES(0)' },
          ]),
      }),
    ).rejects.toThrow();
    expect(
      await store.read("SELECT origin FROM reed_references WHERE id='U'"),
    ).toEqual([{ origin: 'P' }]);
    await deploy(store);
    expect(
      await store.read(
        "SELECT origin FROM study_reference WHERE tree_id='reed' AND id='U'",
      ),
    ).toEqual([{ origin: 'P' }]);
    expect(await store.read('SELECT title FROM preview_question')).toEqual([
      { title: 'Original?' },
    ]);
    expect(await store.read('PRAGMA foreign_key_check')).toEqual([]);
  });
  test('upgrade the fictional owner without changing Reed access or seeding a Bell decision', async () => {
    const store = open();
    await migrate(store, release.slice(0, 13), expectedHistory.slice(0, 13));
    await store.commit([
      {
        sql: "INSERT INTO user(id,name,email) VALUES ('owner','Owner','owner@example.invalid')",
      },
      { sql: "INSERT INTO reed_owner VALUES (1,'owner')" },
      {
        sql: "INSERT INTO tree_grant VALUES ('owner','reed','author',3,'revoked')",
      },
    ]);
    await deploy(store);
    await deploy(store);
    expect(
      await store.read(
        'SELECT tree_id,revision,permission FROM tree_grant ORDER BY tree_id',
      ),
    ).toEqual([
      { tree_id: 'bell', revision: 1, permission: 'write' },
      { tree_id: 'reed', revision: 3, permission: 'revoked' },
    ]);
    expect(await store.read('SELECT * FROM comparison_event')).toEqual([]);
  });
  test('upgrade reviewed arguments without issuing an edition', async () => {
    const store = open();
    await migrate(store, release.slice(0, 12), expectedHistory.slice(0, 12));
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT * FROM reed_edition')).toEqual([]);
  });
  test('upgrade a withdrawal store without inventing an argument', async () => {
    const store = open();
    await migrate(store, release.slice(0, 11), expectedHistory.slice(0, 11));
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT * FROM reed_argument')).toEqual([]);
  });
  test('upgrade linked stores without assuming a withdrawal', async () => {
    const store = open();
    await migrate(store, release.slice(0, 10), expectedHistory.slice(0, 10));
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT * FROM reed_withdrawal')).toEqual([]);
    expect(await store.read('SELECT * FROM reed_impact')).toEqual([]);
  });
  test('upgrade existing Reed stores without inventing identity decisions', async () => {
    const store = open();
    await migrate(store, release.slice(0, 9), expectedHistory.slice(0, 9));
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT * FROM reed_identity')).toEqual([]);
    expect(await store.read('SELECT * FROM reed_dependency')).toEqual([]);
    expect(
      await store.read("SELECT origin FROM study_reference WHERE id='U'"),
    ).toEqual([]);
  });
  test('correction history and refresh work upgrade together or retry together', async () => {
    const store = open();
    await migrate(store, release.slice(0, 8), expectedHistory.slice(0, 8));
    await expect(
      deploy({
        ...store,
        commit: (commands) =>
          store.commit([
            ...commands,
            { sql: 'INSERT INTO reed_host VALUES(0)' },
          ]),
      }),
    ).rejects.toThrow();
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name IN ('reed_correction','reed_refresh','correction_history')",
      ),
    ).toEqual([]);
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT * FROM reed_correction')).toEqual([]);
    expect(await store.read('SELECT * FROM reed_refresh')).toEqual([]);
  });
  test('a failed search history upgrade rolls back and can be retried', async () => {
    const store = open();
    await migrate(store, release.slice(0, 7), expectedHistory.slice(0, 7));
    await expect(
      deploy({
        ...store,
        commit: (commands) =>
          store.commit([
            ...commands,
            { sql: 'INSERT INTO reed_host VALUES(0)' },
          ]),
      }),
    ).rejects.toThrow();
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name='reed_search'",
      ),
    ).toEqual([]);
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT * FROM reed_search')).toEqual([]);
  });
  test('an interrupted citation upgrade leaves the source schema ready to retry', async () => {
    const store = open();
    await migrate(store, release.slice(0, 6), expectedHistory.slice(0, 6));
    await expect(
      deploy({
        ...store,
        commit: (commands) =>
          store.commit([
            ...commands,
            { sql: 'INSERT INTO reed_host VALUES(0)' },
          ]),
      }),
    ).rejects.toThrow();
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name='reed_citation'",
      ),
    ).toEqual([]);
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT * FROM reed_citation')).toEqual([]);
  });
  test('an interrupted source upgrade preserves the saved question and retries once', async () => {
    const store = open();
    await migrate(store, release.slice(0, 5), expectedHistory.slice(0, 5));
    await store.commit([
      {
        sql: "INSERT INTO question_revision VALUES('reed','Q',1,'Saved','A','2026-01-01')",
      },
    ]);
    await expect(
      deploy({
        ...store,
        commit: (commands) =>
          store.commit([
            ...commands,
            { sql: 'INSERT INTO reed_host VALUES(0)' },
          ]),
      }),
    ).rejects.toThrow();
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name='source_event'",
      ),
    ).toEqual([]);
    expect(
      await store.read(
        'SELECT name FROM folkledger_migrations WHERE position=5',
      ),
    ).toEqual([]);
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT title FROM question_revision')).toEqual([
      { title: 'Saved' },
    ]);
    expect(await store.read('SELECT * FROM source_event')).toEqual([]);
  });

  test('an interrupted question upgrade preserves the seeded preview and can retry', async () => {
    const store = open();
    await migrate(store, release.slice(0, 4), expectedHistory.slice(0, 4));
    await store.commit([
      {
        sql: "INSERT INTO preview_question VALUES('reed','ownership','Prior',1)",
      },
    ]);
    const interrupted = {
      ...store,
      commit: (commands: Parameters<typeof store.commit>[0]) =>
        store.commit([...commands, { sql: 'INSERT INTO reed_host VALUES(0)' }]),
    };
    await expect(deploy(interrupted)).rejects.toThrow();
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name='question_revision'",
      ),
    ).toEqual([]);
    expect(
      await store.read(
        'SELECT name FROM folkledger_migrations WHERE position=4',
      ),
    ).toEqual([]);
    await deploy(store);
    await deploy(store);
    expect(await store.read('SELECT title FROM preview_question')).toEqual([
      { title: 'Prior' },
    ]);
    expect(await store.read('SELECT title FROM question_revision')).toEqual([]);
  });

  test('upgrades the auth schema without assigning owner access to existing accounts', async () => {
    const store = open();
    await migrate(store, release.slice(0, 2), expectedHistory.slice(0, 2));
    await store.commit([
      {
        sql: "INSERT INTO user (id,name,email) VALUES ('earlier','Existing','old@example.invalid')",
      },
    ]);
    await deploy(store);
    expect(await store.read('SELECT id FROM user')).toEqual([
      { id: 'earlier' },
    ]);
    expect(await store.read('SELECT * FROM reed_owner')).toEqual([]);
    expect(await store.read('SELECT * FROM tree_grant')).toEqual([]);
  });

  test('verifies reviewed SQL before first use and recovers the real release after interruption', async () => {
    const store = open();
    const altered = [
      release[0],
      { ...release[1], statements: ['CREATE TABLE wrong(id INTEGER)'] },
      ...release.slice(2),
    ];
    await expect(migrate(store, altered, expectedHistory)).rejects.toThrow(
      'Incompatible migration history',
    );
    expect(
      await store.read("SELECT name FROM sqlite_schema WHERE name='reed_host'"),
    ).toEqual([]);
    const interrupted = {
      ...store,
      async commit(commands: Parameters<typeof store.commit>[0]) {
        await store.commit(commands);
        throw new Error('Stopped after first transaction');
      },
    };
    await expect(deploy(interrupted)).rejects.toThrow(
      'Stopped after first transaction',
    );
    expect(
      await store.read('SELECT position FROM folkledger_migrations'),
    ).toEqual([{ position: 0 }]);
    expect(await store.read(readinessQuery)).toEqual([]);
    await deploy(store);
    await deploy(store);
    const history = await store.read(readinessQuery);
    expect(history).toEqual(expectedHistory);
    requireReady(history);
    await store.commit([
      {
        sql: "UPDATE folkledger_migrations SET digest='changed' WHERE position=1",
      },
    ]);
    const changed = await store.read(readinessQuery);
    expect(() => requireReady(changed)).toThrow(
      'Incompatible migration history',
    );
    await expect(deploy(store)).rejects.toThrow(
      'Incompatible migration history',
    );
    expect(await store.read(readinessQuery)).toEqual(changed);
  });

  test('refuses to initialize an unrelated store', async () => {
    const store = open();
    await store.commit([{ sql: 'CREATE TABLE unrelated(id INTEGER)' }]);
    await expect(migrate(store, [initial])).rejects.toThrow(
      'Unrecognized database',
    );
    expect(
      await store.read(
        "SELECT name FROM sqlite_schema WHERE name IN ('example','folkledger_migrations')",
      ),
    ).toEqual([]);
  });

  test('retries an interrupted upgrade after losing the commit acknowledgement', async () => {
    const store = open();
    await migrate(store, [initial]);
    const interrupted = {
      ...store,
      async commit(commands: Parameters<typeof store.commit>[0]) {
        await store.commit(commands);
        throw new Error('Connection lost');
      },
    };
    await expect(migrate(interrupted, [initial, upgrade])).rejects.toThrow(
      'Connection lost',
    );
    await migrate(store, [initial, upgrade]);
    expect(await store.read('SELECT id FROM example ORDER BY id')).toEqual([
      { id: 1 },
      { id: 2 },
    ]);
  });

  test('rolls back the failed step and resumes without repeating committed effects', async () => {
    const store = open();
    const broken = {
      ...upgrade,
      statements: [...upgrade.statements, 'INSERT INTO example VALUES (1)'],
    };
    await expect(migrate(store, [initial, broken])).rejects.toThrow(
      /UNIQUE constraint failed/,
    );
    const rows = () => store.read('SELECT id FROM example ORDER BY id');
    const history = () =>
      store.read('SELECT name FROM folkledger_migrations ORDER BY position');
    expect(await rows()).toEqual([{ id: 1 }]);
    expect(await history()).toEqual([{ name: initial.name }]);
    await migrate(store, [initial, upgrade]);
    await migrate(store, [initial, upgrade]);
    expect(await rows()).toEqual([{ id: 1 }, { id: 2 }]);
    expect(await history()).toEqual([
      { name: initial.name },
      { name: upgrade.name },
    ]);
  });

  test('rejects changed SQL, reorder and downgrade before applying later steps', async () => {
    const store = open();
    await migrate(store, [initial, upgrade]);
    const changed = {
      ...upgrade,
      statements: ['INSERT INTO example VALUES (3)'],
    };
    const later = {
      name: '003.sql',
      statements: ['INSERT INTO example VALUES (4)'],
    };
    for (const plan of [
      [initial, changed, later],
      [initial, { ...upgrade, name: 'renamed.sql' }],
      [upgrade, initial],
      [initial],
    ]) {
      await expect(migrate(store, plan)).rejects.toThrow(
        'Incompatible migration history',
      );
    }
    expect(await store.read('SELECT id FROM example ORDER BY id')).toEqual([
      { id: 1 },
      { id: 2 },
    ]);
  });
}
