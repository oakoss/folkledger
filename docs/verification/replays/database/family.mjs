import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { DatabaseSync } from 'node:sqlite';

import { drizzle as node } from 'drizzle-orm/node-sqlite';

import { drizzle as d1 } from 'drizzle-orm/d1';
import { sql } from 'drizzle-orm';
const { Miniflare, convertV4MiniflareOptions } = createRequire(
  import.meta.resolve('@cloudflare/vite-plugin'),
)('miniflare');
const mf = new Miniflare(
  await convertV4MiniflareOptions({
    cf: false,
    modules: true,
    script: "export default {fetch(){return new Response('ok')}}",
    d1Databases: ['DB'],
    compatibilityDate: '2026-01-01',
  }),
);
import { defineRelations, and, eq, inArray } from 'drizzle-orm';
import {
  integer,
  text,
  sqliteTable,
  primaryKey,
} from 'drizzle-orm/sqlite-core';
const scope = () => ({ tree: integer().notNull(), id: integer().notNull() });
const person = sqliteTable(
  'person',
  { ...scope(), name: text().notNull() },
  (t) => [primaryKey({ columns: [t.tree, t.id] })],
);
const entry = sqliteTable(
  'entry',
  { ...scope(), person: integer().notNull(), label: text().notNull() },
  (t) => [primaryKey({ columns: [t.tree, t.id] })],
);
const relations = defineRelations({ person, entry }, (r) => ({
  person: {
    events: r.many.entry({
      from: [r.person.tree, r.person.id],
      to: [r.entry.tree, r.entry.person],
    }),
  },
}));
function stats(xs) {
  xs.sort((a, b) => a - b);
  return [
    xs[Math.ceil(0.5 * xs.length) - 1],
    xs[Math.ceil(0.95 * xs.length) - 1],
  ].map((v) => v.toFixed(3));
}
try {
  for (const host of ['SQLite', 'D1']) {
    let client =
      host === 'D1'
        ? await mf.getD1Database('DB')
        : new DatabaseSync(':memory:');
    let log = [];
    let logger = {
      logQuery(q, p) {
        log.push([q, p]);
      },
    };
    let db =
      host === 'D1'
        ? d1(client, { relations, logger })
        : node({ client, relations, logger });
    for (const s of [
      'create table person(tree int,id int,name text,primary key(tree,id))',
      'create table entry(tree int,id int,person int,label text,primary key(tree,id))',
      ...[1, 2].flatMap((t) => [
        `with recursive n(i) as (values(1) union all select i+1 from n where i<1000) insert into person select ${t},i,'p'||i from n`,
        `with recursive n(i) as (values(1) union all select i+1 from n where i<10000) insert into entry select ${t},i,1+(i-1)%1000,'t${t}:'||i from n`,
      ]),
    ])
      await db.run(sql.raw(s));
    const ids = Array.from({ length: 20 }, (_, i) => i + 1);
    const parents = () =>
      db
        .select({ id: person.id, name: person.name })
        .from(person)
        .where(and(eq(person.tree, 1), inArray(person.id, ids)))
        .orderBy(person.id);
    const children = (ls) =>
      db
        .select({ person: entry.person, id: entry.id, label: entry.label })
        .from(entry)
        .where(and(eq(entry.tree, 1), inArray(entry.person, ls)))
        .orderBy(entry.person, entry.id);
    const nested = () =>
      db.query.person.findMany({
        where: { tree: 1, id: { in: ids } },
        columns: { id: true, name: true },
        orderBy: { id: 'asc' },
        with: {
          events: {
            columns: { id: true, label: true, person: true },
            orderBy: { id: 'asc' },
          },
        },
      });
    const methods = [
      async () => {
        let ps = await parents();
        for (const p of ps) p.events = await children([p.id]);
        return ps;
      },
      async () => {
        const ps = await parents(),
          es = await children(ids);
        for (const p of ps) p.events = es.filter((e) => e.person === p.id);
        return ps;
      },
      () => nested(),
    ];
    let expected;
    for (const indexed of [false, true]) {
      if (indexed)
        await db.run(
          sql.raw('create index event_lookup on entry(tree,person,id)'),
        );
      for (let j = 0; j < 3; j++) {
        log = [];
        const result = await methods[j]();
        if (!expected) expected = result;
        assert.deepEqual(result, expected);
        assert.equal(result.length, ids.length);
        assert(
          result.every(
            (p) =>
              p.events.length === 10 &&
              p.events.every((e) => e.label.startsWith('t1:')),
          ),
        );
        const l = log;
        log = [];
        let reads = 0;
        if (host === 'D1')
          for (const [q, p] of l)
            reads += (
              await client
                .prepare(q)
                .bind(...p)
                .all()
            ).meta.rows_read;
        console.log(host, indexed, j, l.length, reads);
        assert.equal(l.length, [21, 2, 1][j], host + ' statement count');
        if (host === 'D1') {
          const counts = indexed ? [260, 280, 260] : [200060, 10241, 200060];
          assert.equal(
            reads,
            counts[j],
            'D1 rows read, indexed=' + indexed + ', method=' + j,
          );
        }
      }
      const times = [[], [], []];
      for (let i = 0; i < 33; i++)
        for (let k = 0; k < 3; k++) {
          const j = (i + k) % 3;
          log = [];
          let start = performance.now();
          let result = await methods[j]();
          let t = performance.now() - start;
          assert.deepEqual(result, expected);
          if (i >= 3) times[j].push(t);
        }
      console.log(host, indexed, times.map(stats));
    }
  }
} finally {
  await mf.dispose();
}
