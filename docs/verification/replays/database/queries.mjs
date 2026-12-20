import { schema, relations, base, authRelations } from './relations.ts';
import { sql } from 'drizzle-orm';
import { ddl } from './schema.mjs';
export async function exercise(factory, assert) {
  const db = factory({ relations });
  for (const s of [
    ...ddl,
    'create table tree(id text primary key)',
    'create table entry(id text primary key,treeId text not null)',
  ])
    await db.run(sql.raw(s));
  await db.insert(schema.tree).values([{ id: 'A' }, { id: 'B' }]);
  await db.insert(schema.entry).values([
    { id: '1', treeId: 'A' },
    { id: '2', treeId: 'B' },
  ]);
  await db.insert(schema.user).values({
    id: 'u',
    name: 'Example',
    email: 'dummy@example.invalid',
    image: null,
  });
  await db.insert(schema.session).values({
    id: 's',
    userId: 'u',
    expiresAt: new Date(1800000000123),
    token: 'synthetic',
  });
  for (const [label, conf] of Object.entries({
    empty: {},
    schema: { schema },
    both: { schema, relations },
    base: { relations: base },
    part: { relations: authRelations },
    full: { relations },
    reversed: { relations: { ...authRelations, ...base } },
  })) {
    const q = factory(conf).query;
    let nested, err;
    try {
      nested = await q.user.findFirst({
        where: { id: 'u' },
        columns: { id: true },
        with: { sessions: { columns: { id: true, expiresAt: true } } },
      });
    } catch (e) {
      err = e.message.slice(0, 70);
    }
    console.log(
      label,
      Object.keys(q ?? {}).length,
      !!q?.verification,
      nested?.sessions?.length,
      err ?? '',
    );
    assert.equal(
      Object.keys(q ?? {}).length,
      { empty: 0, schema: 0, both: 8, base: 8, part: 5, full: 8, reversed: 8 }[
        label
      ],
    );
    assert.equal(
      !!q?.verification,
      ['both', 'base', 'full', 'reversed'].includes(label),
    );
    assert.equal(
      nested?.sessions?.length,
      ['both', 'part', 'full'].includes(label) ? 1 : undefined,
    );
    if (['base', 'reversed'].includes(label))
      assert.match(err, /Unknown relation/);
    if (label === 'full') {
      assert.equal(nested.sessions[0].expiresAt.getTime(), 1800000000123);
      assert.deepEqual(Object.keys(nested.sessions[0]).sort(), [
        'expiresAt',
        'id',
      ]);
      assert.deepEqual(await q.verification.findMany(), []);
      const rows = await q.tree.findMany({
        where: { id: 'A' },
        with: { entries: true },
      });
      assert.deepEqual(rows, [
        { id: 'A', entries: [{ id: '1', treeId: 'A' }] },
      ]);
      assert.equal(
        (await q.tree.findMany({ with: { entries: true } })).length,
        2,
      );
      const session = await q.session.findFirst({ with: { user: true } });
      assert.equal(session.user.id, 'u');
      assert.equal(session.user.image, null);
      assert.equal(session.user.emailVerified, false);
      assert.deepEqual(
        await db.select({ id: schema.user.id }).from(schema.user),
        [{ id: 'u' }],
      );
    }
  }
}
