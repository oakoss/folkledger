import { scenarios } from '../../../../fixtures/scenarios.ts';
import { newOperationId } from '@folkledger/core/ids';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
import {
  authTables,
  currentGrant,
  type AuthDatabase,
} from '@folkledger/database/auth';
import { deploy } from '@folkledger/database/deployment';
import { betterAuth } from 'better-auth';
import { defineRelations } from 'drizzle-orm';
import type { DrizzleD1Database } from 'drizzle-orm/d1';
import type { NodeSQLiteDatabase } from 'drizzle-orm/node-sqlite';
import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { expect, test } from 'vitest';
import { research } from '../research/service.ts';
import { bootstrapReedOwner, reedAccess } from './access.ts';
import { authOptions } from './options.ts';

const keys = () => ({ tree: integer().notNull(), id: integer().notNull() });
const person = sqliteTable('person', { ...keys(), name: text().notNull() });
const entry = sqliteTable('entry', {
  ...keys(),
  person: integer().notNull(),
  label: text().notNull(),
});
export const familyRelations = defineRelations({ person, entry }, (r) => ({
  person: {
    events: r.many.entry({
      from: [r.person.tree, r.person.id],
      to: [r.entry.tree, r.entry.person],
    }),
  },
}));

type Value = number | string;
type Result = {
  rows: Record<string, unknown>[];
  reads?: number;
  writes?: number;
};
type Lab = {
  store: Parameters<typeof deploy>[0];
  db: AuthDatabase;
  family:
    | NodeSQLiteDatabase<typeof familyRelations>
    | DrizzleD1Database<typeof familyRelations>;
  prepare: (query: string) => (...args: Value[]) => Result | Promise<Result>;
};
type Open = (logger: {
  logQuery: (query: string, params: unknown[]) => void;
}) => Lab;

export async function measure(
  host: string,
  cases: Record<string, () => Promise<unknown>>,
  check: (key: string, value: unknown) => void,
) {
  const entries = Object.entries(cases).map(([key, run]) => ({
    key,
    run,
    times: [] as number[],
  }));
  for (let round = 0; round < 55; round++) {
    for (const { key, run, times } of entries) {
      const start = performance.now();
      const value = await run();
      const elapsed = performance.now() - start;
      check(key, value);
      if (round === 0 || round >= 5) times.push(elapsed);
    }
    entries.push(entries.shift()!);
  }
  for (const { key, times } of entries) {
    const first = times.shift()!;
    times.sort((a, b) => a - b);
    console.info(
      host,
      key,
      'first/min/p50/p95/max ms',
      [first, times[0], times[24], times[47], times[49]]
        .map((n) => n!.toFixed(3))
        .join('/'),
    );
  }
}

export function captureReads() {
  const log: { query: string; args: Value[] }[] = [];
  const logger = {
    logQuery(query: string, params: unknown[]) {
      if (!/^select/i.test(query.trim())) return;
      const args = params.map((value) => {
        if (typeof value === 'string' || typeof value === 'number')
          return value;
        throw Error('Unexpected read parameter type');
      });
      log.push({ query, args });
    },
  };
  return { log, logger };
}

export function verifyPerformance(host: 'SQLite' | 'D1', open: Open) {
  test('session plans and authorized Bell list and tree projections', async () => {
    const { log, logger } = captureReads();
    const { db, store, prepare } = open(logger);
    await deploy(store);
    const secret = crypto.randomUUID() + crypto.randomUUID();
    const settings = {
      FOLKLEDGER_MODE: 'fictional',
      FOLKLEDGER_AUTH_SECRET: secret,
    };
    const password = crypto.randomUUID();
    await bootstrapReedOwner(store, settings, password, scenarios.preview);
    const baseURL = 'http://localhost:3000';
    const access = reedAccess(db, settings, baseURL);
    const headers = new Headers({
      cookie: (await access.signIn(password))
        .map((v) => v.split(';')[0])
        .join('; '),
    });
    const session = (joins: boolean) => {
      const auth = betterAuth({
        ...authOptions(),
        advanced: { database: { joins } },
        secret,
        baseURL,
        database: drizzleAdapter(db, {
          provider: 'sqlite',
          schema: authTables,
        }),
      });
      return async () => {
        log.length = 0;
        const current = await auth.api.getSession({ headers });
        return current?.user.id;
      };
    };
    const separate = session(false);
    const joined = session(true);
    const bell = async () => {
      log.length = 0;
      return access.bell(headers, { kind: 'read' });
    };
    const reed = async () => {
      log.length = 0;
      return research(access.forRequest(headers), {
        kind: 'readQuestion',
        treeId: 'reed',
        questionId: 'ownership',
      });
    };
    const owner = (await store.read('SELECT user_id FROM reed_owner'))[0]
      ?.user_id;
    if (typeof owner !== 'string') throw Error('Missing fictional owner');
    const counts: Record<string, number> = {
      separate: 2,
      joined: 1,
      bell: 2,
      reed: 6,
    };
    const cases = { separate, joined, bell, reed };
    await measure(host, cases, (name, result) => {
      expect(log).toHaveLength(counts[name]!);
      if (name === 'reed') {
        expect(result).toMatchObject({
          status: 'read',
          question: {
            evidence: [{ reading: 'Mary Reed' }, { reading: 'Mary' }],
          },
        });
        expect(JSON.stringify(result)).not.toContain(
          'FOLKLEDGER_PRIVATE_PROBE',
        );
      } else if (name !== 'bell') expect(result === owner).toBe(true);
      else
        expect(result).toMatchObject({ profiles: [{ id: 'a' }, { id: 'b' }] });
    });
    for (const [name, run] of Object.entries(cases)) {
      await run();
      let reads = 0;
      const plans = [];
      for (const { query, args } of log) {
        const { rows } = await prepare('EXPLAIN QUERY PLAN ' + query)(...args);
        const plan = rows.map((r) => r.detail).join(' / ');
        plans.push(plan);
        if (host === 'D1') reads += (await prepare(query)(...args)).reads!;
      }
      expect(plans.join(' ')).toMatch(/USING INDEX \S+ \(token=\?\)/);
      expect(plans.join(' ')).toMatch(/USING INDEX \S+ \(id=\?\)/);
      console.info(
        host,
        name,
        host === 'D1' ? reads : 'n/a',
        plans.join(' / '),
      );
    }
    const state = await bell();
    if (!state) throw Error('Missing Bell case');
    const hidden = await access.bell(headers, {
      kind: 'restrict',
      subject: 'a',
      grant: state.grant,
      prior: state.prior,
      operationId: newOperationId(),
    });
    expect(hidden?.profiles).toEqual([
      { id: 'b', parent: 'Henry Bell', birth: 1893, names: ['Alex Bell'] },
    ]);
    expect(hidden?.comparison).toBeNull();
    if (!hidden) throw Error('Missing restricted Bell case');
    const grant = await currentGrant(db, owner, 'reed');
    expect(grant?.permission).toBe('write');
    expect((await currentGrant(db, owner, 'control'))?.permission).toBe('read');
    expect(await currentGrant(db, 'other', 'reed')).toBeUndefined();
    expect(await currentGrant(db, owner, 'reed')).toEqual(grant);
    await store.commit([
      {
        sql: `WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<1000)
      INSERT INTO comparison_event(tree_id,operation_id,user_id,actor_id,grant_revision,recorded_at,prior,kind,subject,detail)
      SELECT tree_id,printf('%08d-0000-0000-0000-000000000000',i),?,actor_id,revision,'2026-01-01',
      CASE WHEN i=1 THEN ? ELSE printf('%08d-0000-0000-0000-000000000000',i-1) END,'rename','b','Name '||i FROM n,tree_grant WHERE tree_id='bell' ORDER BY i`,
        args: [owner, hidden.prior],
      },
    ]);
    await measure(host, { longBell: bell }, (_, value) => {
      const result = value as typeof hidden;
      expect(result?.prior).toBe('00001000-0000-0000-0000-000000000000');
      expect(result?.profiles).toHaveLength(1);
      expect(result?.profiles[0]?.names).toHaveLength(1001);
      expect(result?.profiles[0]?.names.at(-1)).toBe('Name 1000');
    });
    const history = log.at(-1)!;
    const records = await prepare(history.query)(...history.args);
    expect(records.rows[0]?.history).not.toContain(hidden.prior);
    expect(records.rows[0]?.history).not.toContain(
      '00001000-0000-0000-0000-000000000000',
    );
    console.info(
      host,
      'Bell history bytes/reads',
      new TextEncoder().encode(JSON.stringify(records.rows)).length,
      records.reads ?? 'n/a',
    );
  }, 30000);

  test('hidden documents change shared BM25 but leave scoped order and count intact', async () => {
    const { prepare } = open({ logQuery: () => {} });
    for (const table of ['shared', 'permitted']) {
      await prepare(
        `CREATE VIRTUAL TABLE ${table} USING fts5(words, allowed UNINDEXED)`,
      )();
      await prepare(`WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<12)
 INSERT INTO ${table} SELECT CASE i WHEN 1 THEN 'Veldin Veldin' WHEN 2 THEN 'Landry' ELSE 'Other' END,1 FROM n`)();
    }
    const ranking = async (table: string) =>
      (
        await prepare(
          `SELECT rowid AS id FROM ${table} WHERE ${table} MATCH ? AND allowed=1 ORDER BY bm25(${table}),rowid`,
        )('Veldin OR Landry')
      ).rows;
    const before = [{ id: 1 }, { id: 2 }];
    expect(await ranking('shared')).toEqual(before);
    expect(await ranking('permitted')).toEqual(before);
    await prepare(
      "INSERT INTO shared SELECT 'Veldin',0 FROM shared LIMIT 10",
    )();
    expect(await ranking('shared')).toEqual([...before].reverse());
    expect(await ranking('permitted')).toEqual(before);
    await prepare('DELETE FROM shared WHERE allowed=0')();
    expect(await ranking('shared')).toEqual(before);
  });

  test('bounded family reads detect a dropped lookup index', async () => {
    let statements = 0;
    const lab = open({
      logQuery: () => {
        statements++;
      },
    });
    const { family } = lab;
    const prepare: Lab['prepare'] = (query) => {
      const run = lab.prepare(query);
      return (...args) => {
        statements++;
        return run(...args);
      };
    };
    await prepare(
      'CREATE TABLE person(tree INTEGER,id INTEGER,name TEXT,PRIMARY KEY(tree,id))',
    )();
    await prepare(
      'CREATE TABLE entry(tree INTEGER,id INTEGER,person INTEGER,label TEXT,PRIMARY KEY(tree,id))',
    )();
    const index = 'CREATE INDEX event_lookup ON entry(tree,person,id)';
    await prepare(index)();
    const profile = prepare('SELECT id,name FROM person WHERE tree=? AND id=?');
    const searchSql =
      'SELECT id,name FROM person WHERE tree=? AND id>? AND name LIKE ? ORDER BY id LIMIT 20';
    const search = prepare(searchSql);
    const page =
      'SELECT id,name FROM person WHERE tree=? AND id>? ORDER BY id LIMIT 20';
    const parents = prepare(page);
    const children = prepare(
      'SELECT person,id,label FROM entry WHERE tree=? AND person BETWEEN ? AND ? ORDER BY person,id LIMIT 201',
    );
    const pageQuery = family.query.person.findMany({
      where: { tree: 1, id: { gt: 0 } },
      orderBy: { id: 'asc' },
      limit: 20,
      columns: { id: true, name: true },
      with: {
        events: {
          columns: { person: true, id: true, label: true },
          orderBy: { id: 'asc' },
          limit: 10,
        },
      },
    });
    const { sql: nestedSql, params } = pageQuery.toSQL();
    const nestedArgs = params.map((v) => {
      if (typeof v !== 'number')
        throw Error('Expected numeric page parameters');
      return v;
    });
    const nested = prepare(nestedSql);
    const tree = async () => pageQuery;
    const bulk = async () => {
      const people = (await parents(1, 0)).rows;
      const events = (await children(1, 1, 20)).rows;
      if (events.length > 200) throw Error('Unexpected child page overflow');
      return people.map((p) => ({
        ...p,
        events: events.filter((e) => e.person === p.id),
      }));
    };
    const ids = Array.from({ length: 20 }, (_, i) => i + 1);
    const expected = ids.map((id) => ({
      id,
      name: 'Bell ' + id,
      events: Array.from({ length: 10 }, (_, j) => ({
        id: id + j * 1000,
        person: id,
        label: 't1:' + (id + j * 1000),
      })),
    }));
    for (const t of [1, 2]) {
      await prepare(`WITH RECURSIVE n(i) AS (VALUES(1) UNION ALL SELECT i+1 FROM n WHERE i<10000)
 INSERT INTO entry SELECT ?,i,1+(i-1)%1000,'t'||CAST(? AS INTEGER)||':'||i FROM n`)(
        t,
        t,
      );
    }
    for (const [start, size] of [
      [1, 1000],
      [1001, 10000],
      [10001, 50000],
    ] as const) {
      const insert =
        prepare(`WITH RECURSIVE n(i) AS (VALUES(CAST(? AS INTEGER)) UNION ALL SELECT i+1 FROM n WHERE i<?)
 INSERT INTO person SELECT ?,i,CASE WHEN ?=2 THEN 'Bell hidden ' WHEN i<=20 THEN 'Bell ' ELSE 'Other ' END||i FROM n`);
      await insert(start, size, 1, 1);
      const find = async () => (await search(1, 1, 'Bell %')).rows;
      const matches = ids.slice(1).map((id) => ({ id, name: 'Bell ' + id }));
      await measure(
        host + ' ' + size,
        {
          search: find,
          profile: async () => (await profile(1, size)).rows,
          tree,
          bulk,
        },
        (name, value) => {
          if (name === 'profile')
            expect(value).toEqual([{ id: size, name: 'Other ' + size }]);
          else expect(value).toEqual(name === 'search' ? matches : expected);
        },
      );
      await insert(start, size, 2, 2);
      expect(await find()).toEqual(matches);
      expect((await profile(2, size)).rows).toEqual([
        { id: size, name: 'Bell hidden ' + size },
      ]);
      expect((await profile(1, size)).rows).toEqual([
        { id: size, name: 'Other ' + size },
      ]);
      expect((await parents(1, 20)).rows[0]?.id).toBe(21);
      if (host === 'D1')
        console.info(
          host,
          size,
          'search/profile/nested/bulk reads',
          (await search(1, 1, 'Bell %')).reads,
          (await profile(1, size)).reads,
          (await nested(...nestedArgs)).reads,
          ((await parents(1, 0)).reads ?? 0) +
            ((await children(1, 1, 20)).reads ?? 0),
        );
    }
    console.info(
      host,
      'search plan',
      (
        await prepare('EXPLAIN QUERY PLAN ' + searchSql)(1, 1, 'Bell %')
      ).rows.map((r) => r.detail),
    );
    for (const indexed of [true, false, true]) {
      if (!indexed) await prepare('DROP INDEX event_lookup')();
      const plan = (
        await prepare('EXPLAIN QUERY PLAN ' + nestedSql)(...nestedArgs)
      ).rows
        .map((r) => r.detail)
        .join(' / ');
      const reads = (await nested(...nestedArgs)).reads;
      statements = 0;
      expect(await tree()).toEqual(expected);
      expect(statements).toBe(1);
      statements = 0;
      expect(await bulk()).toEqual(expected);
      expect(statements).toBe(2);
      statements = 0;
      const pageResult = await parents(1, 0);
      const individual = [];
      let perRowReads = pageResult.reads ?? 0;
      for (const person of pageResult.rows) {
        const id = Number(person.id);
        const result = await children(1, id, id);
        individual.push({ ...person, events: result.rows });
        perRowReads += result.reads ?? 0;
      }
      expect(individual).toEqual(expected);
      expect(statements).toBe(21);
      const bulkReads =
        (pageResult.reads ?? 0) + ((await children(1, 1, 20)).reads ?? 0);
      const writes = (
        await prepare(
          "INSERT OR REPLACE INTO entry VALUES(1,10001,21,'probe')",
        )()
      ).writes;
      await prepare('DELETE FROM entry WHERE tree=1 AND id=10001')();
      console.info(host, indexed, plan);
      if (host === 'D1') {
        console.info(
          'D1 per-row/bulk/nested reads, insert writes',
          perRowReads,
          bulkReads,
          reads,
          writes,
        );
        expect([perRowReads, bulkReads, reads]).toEqual(
          indexed ? [240, 221, 220] : [200240, 10221, 180230],
        );
        expect(writes).toBe(indexed ? 3 : 2);
      }
      expect(plan.includes('event_lookup')).toBe(indexed);
      if (!indexed) await prepare(index)();
    }
  }, 60000);
}
