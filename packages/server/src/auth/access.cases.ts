import { deploy } from '@folkledger/database/deployment';
import type { AuthDatabase } from '@folkledger/database/auth';
import { expect, test } from 'vitest';
import { research, type ResearchStore } from '../research.server.ts';
import { bootstrapReedOwner, reedAccess } from './access.server.ts';

const settings = {
  FOLKLEDGER_MODE: 'fictional',
  FOLKLEDGER_AUTH_SECRET: crypto.randomUUID() + crypto.randomUUID(),
};
const origin = 'http://localhost:3000';
const read = { kind: 'readQuestion', treeId: 'reed', questionId: 'Q' } as const;
const write = {
  kind: 'createQuestion',
  treeId: 'reed',
  operationId: 'create-Q',
  text: 'Who owned the shop?',
} as const;

function cookie(values: string[]) {
  return new Headers({
    cookie: values.map((value) => value.split(';')[0]).join('; '),
  });
}

export function verifyAccess(
  open: () => {
    store: Parameters<typeof deploy>[0];
    connect: () => AuthDatabase;
  },
) {
  test('preview requires an empty store and isolates overlapping question IDs', async () => {
    const { store, connect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    const seed = () => bootstrapReedOwner(store, settings, password, true);
    await store.commit([
      {
        sql: "INSERT INTO preview_question VALUES ('other','existing','Existing',7)",
      },
    ]);
    await expect(seed()).rejects.toThrow('setup refused');
    expect(await store.read('SELECT revision FROM preview_question')).toEqual([
      { revision: 7 },
    ]);
    expect(await store.read('SELECT id FROM user')).toEqual([]);
    await store.commit([
      { sql: "DELETE FROM preview_question WHERE tree_id='other'" },
    ]);
    await seed();
    const snapshot = () =>
      store.read(
        'SELECT tree_id,id,revision FROM preview_question ORDER BY tree_id',
      );
    const before = await snapshot();
    await expect(seed()).rejects.toThrow('setup refused');
    expect(await snapshot()).toEqual(before);
    const access = reedAccess(connect(), settings, origin);
    const headers = cookie(await access.signIn(password));
    const scoped = access.forRequest(headers);
    expect(await access.previewTrees(new Headers())).toBeNull();
    expect(await access.previewTrees(headers)).toEqual(['reed', 'control']);
    const question = (treeId: string) =>
      research(scoped, { ...read, treeId, questionId: 'ownership' });
    const result = await question('reed');
    expect(result).toMatchObject({
      status: 'read',
      question: {
        revision: 1,
        nextAction: 'reviewEvidence',
        evidence: [{ reading: 'Mary Reed' }, { reading: 'Mary' }],
      },
    });
    expect(JSON.stringify(result)).not.toContain('FOLKLEDGER_PRIVATE_PROBE');
    expect(await question('control')).toMatchObject({
      question: { evidence: [{ reading: 'Mill operator' }] },
    });
    expect(await question('other')).toEqual({ status: 'denied' });
    await store.commit([
      {
        sql: "UPDATE tree_grant SET permission='revoked' WHERE tree_id='reed'",
      },
    ]);
    expect(await question('reed')).toEqual({ status: 'denied' });
    expect(await access.previewTrees(headers)).toEqual(['control']);
  });

  test('owner setup distinguishes an unmigrated store from a refused commit', async () => {
    const { store } = open();
    const password = crypto.randomUUID();
    await expect(bootstrapReedOwner(store, settings, password)).rejects.toThrow(
      'Reed store not ready. Check the selected store and run migrations before owner setup.',
    );
    await deploy(store);
    await bootstrapReedOwner(store, settings, password);
    await expect(bootstrapReedOwner(store, settings, password)).rejects.toThrow(
      'setup refused',
    );
  });

  test('a single fictional owner survives competing setup attempts and cannot be replaced', async () => {
    const { store, connect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    await expect(
      bootstrapReedOwner(store, { FOLKLEDGER_MODE: 'personal' }, password),
    ).rejects.toThrow();
    await expect(
      bootstrapReedOwner(store, settings, 'short'),
    ).rejects.toThrow();
    for (const secret of [undefined, 'short']) {
      expect(() =>
        reedAccess(
          connect(),
          { ...settings, FOLKLEDGER_AUTH_SECRET: secret },
          origin,
        ),
      ).toThrow('FOLKLEDGER_AUTH_SECRET');
    }
    const setup = () => bootstrapReedOwner(store, settings, password);
    const attempts = await Promise.allSettled([setup(), setup()]);
    expect(attempts.map((r) => r.status).sort()).toEqual([
      'fulfilled',
      'rejected',
    ]);
    await expect(
      bootstrapReedOwner(store, settings, crypto.randomUUID()),
    ).rejects.toThrow('setup refused');
    for (const table of ['user', 'account', 'reed_owner', 'tree_grant']) {
      expect(await store.read('SELECT count(*) AS n FROM ' + table)).toEqual([
        { n: 1 },
      ]);
    }
    const access = reedAccess(connect(), settings, origin);
    await expect(access.signIn(crypto.randomUUID())).rejects.toThrow();
    expect((await access.signIn(password)).length).toBeGreaterThan(0);
    // A unique email alone would let setup reopen after an address change.
    await store.commit([
      { sql: "UPDATE user SET email='changed@example.invalid'" },
    ]);
    await expect(setup()).rejects.toThrow('setup refused');
    expect(await store.read('SELECT count(*) AS n FROM user')).toEqual([
      { n: 1 },
    ]);
  });

  test('a failed initial grant leaves no credentials and setup can retry', async () => {
    const { store } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    await store.commit([
      {
        sql: "CREATE TRIGGER interrupt BEFORE INSERT ON tree_grant BEGIN SELECT RAISE(ABORT, 'interrupted'); END",
      },
    ]);
    await expect(bootstrapReedOwner(store, settings, password)).rejects.toThrow(
      'setup refused',
    );
    expect(await store.read('SELECT id FROM user')).toEqual([]);
    await store.commit([{ sql: 'DROP TRIGGER interrupt' }]);
    await bootstrapReedOwner(store, settings, password);
  });

  test('revocation denies the next read and write independently for a session and a tree', async () => {
    const { store, connect } = open();
    await deploy(store);
    const password = crypto.randomUUID();
    await bootstrapReedOwner(store, settings, password);
    const first = reedAccess(connect(), settings, origin);
    const second = reedAccess(connect(), settings, origin);
    const headers = cookie(await first.signIn(password));
    await store.commit([
      {
        sql: "INSERT INTO user (id,name,email) VALUES ('someone','Other','other@example.invalid')",
      },
      {
        sql: "INSERT INTO tree_grant VALUES ('someone','foreign','another',1,'write')",
      },
      {
        sql: "INSERT INTO tree_grant SELECT user_id,'other',actor_id,1,'read' FROM tree_grant WHERE tree_id='reed'",
      },
      {
        sql: 'CREATE TABLE example(tree_id TEXT PRIMARY KEY, revision INTEGER NOT NULL)',
      },
      { sql: "INSERT INTO example VALUES ('reed',1),('other',1)" },
    ]);
    const resources: Omit<ResearchStore, 'authorize'> = {
      async question(grant, questionId) {
        return {
          treeId: grant.treeId,
          questionId,
          text: write.text,
          state: 'open',
          revision: 1,
          canAttach: false,
          evidence: [],
        };
      },
      async reading() {
        return undefined;
      },
      async receipt() {
        return undefined;
      },
      async commit(grant, intent) {
        await store.commit([
          {
            sql: 'UPDATE example SET revision=revision+1 WHERE tree_id=?',
            args: [grant.treeId],
          },
        ]);
        return {
          status: 'applied',
          receipt: {
            accountId: grant.accountId,
            actorId: grant.actorId,
            intent,
            resultId: 'Q',
          },
        };
      },
    };
    const request = (h: Headers) => second.forRequest(h, resources);
    const denied = async (h: Headers, treeId = 'reed') => {
      for (const input of [read, write])
        expect(await research(request(h), { ...input, treeId })).toEqual({
          status: 'denied',
        });
    };
    await denied(new Headers());
    await denied(headers, 'unknown');
    await denied(headers, 'foreign');
    expect((await research(request(headers), read)).status).toBe('read');
    expect((await research(request(headers), write)).status).toBe('applied');
    expect(
      (await research(request(headers), { ...write, treeId: 'other' })).status,
    ).toBe('denied');
    await first.signOut(headers);
    await denied(headers);
    const active = cookie(await second.signIn(password));
    const bound = first.forRequest(active, resources);
    expect((await research(bound, read)).status).toBe('read');
    await store.commit([
      {
        sql: "UPDATE tree_grant SET permission='revoked',revision=revision+1 WHERE tree_id='reed'",
      },
    ]);
    await denied(active);
    expect((await research(bound, read)).status).toBe('denied');
    expect((await research(bound, { ...read, treeId: 'other' })).status).toBe(
      'read',
    );
    expect(await store.read('SELECT * FROM example ORDER BY tree_id')).toEqual([
      { tree_id: 'other', revision: 1 },
      { tree_id: 'reed', revision: 2 },
    ]);
  });
}
