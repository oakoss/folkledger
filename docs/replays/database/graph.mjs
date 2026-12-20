import { defineRelations, sql } from 'drizzle-orm';
import { sqliteTable, text, primaryKey } from 'drizzle-orm/sqlite-core';
const person = sqliteTable(
  'person',
  { tree: text().notNull(), id: text().notNull(), name: text().notNull() },
  (t) => [primaryKey({ columns: [t.tree, t.id] })],
);
const link = sqliteTable('link', {
  tree: text().notNull(),
  parent: text().notNull(),
  child: text().notNull(),
});
export const graph = defineRelations({ person, link }, (r) => ({
  person: {
    outgoing: r.many.link({ alias: 'parent' }),
    incoming: r.many.link({ alias: 'child' }),
  },
  link: {
    parentPerson: r.one.person({
      from: [r.link.tree, r.link.parent],
      to: [r.person.tree, r.person.id],
      alias: 'parent',
    }),
    childPerson: r.one.person({
      from: [r.link.tree, r.link.child],
      to: [r.person.tree, r.person.id],
      alias: 'child',
    }),
  },
}));
export const unsafe = defineRelations({ person, link }, (r) => ({
  person: { outgoing: r.many.link({ from: r.person.id, to: r.link.parent }) },
}));
export async function run(make, assert) {
  const db = make(graph);
  for (const s of [
    'create table person(tree text,id text,name text,primary key(tree,id))',
    'create table link(tree text,parent text,child text)',
    "insert into person values('A','p','Ruth'),('A','c','Alex'),('B','p','Other'),('B','c','Restricted')",
    "insert into link values('A','p','c'),('B','p','c')",
  ])
    await db.run(sql.raw(s));
  const q = db.query.person
    .findFirst({
      where: { tree: sql.placeholder('scope'), id: 'p' },
      columns: { name: true },
      with: {
        outgoing: {
          columns: { tree: true },
          with: { childPerson: { columns: { name: true } } },
        },
        incoming: true,
      },
    })
    .prepare();
  for (const [scope, name, child] of [
    ['A', 'Ruth', 'Alex'],
    ['B', 'Other', 'Restricted'],
    ['A', 'Ruth', 'Alex'],
  ]) {
    const row = await q.execute({ scope });
    assert.deepEqual(row, {
      name,
      incoming: [],
      outgoing: [{ tree: scope, childPerson: { name: child } }],
    });
  }
  const c = await db.query.person.findFirst({
    where: { tree: 'A', id: 'c' },
    with: { incoming: { with: { parentPerson: true } } },
  });
  assert.equal(c.incoming[0].parentPerson.name, 'Ruth');
  const wrong = await make(unsafe).query.person.findFirst({
    where: { tree: 'A', id: 'p' },
    with: { outgoing: true },
  });
  assert.deepEqual(wrong.outgoing.map((x) => x.tree).sort(), ['A', 'B']);
  console.log(
    'scoped aliases + prepared A/B/A passed; single-key returned A+B',
  );
}
