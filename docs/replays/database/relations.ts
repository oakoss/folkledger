import { defineRelations } from 'drizzle-orm';
import { sqliteTable, text } from 'drizzle-orm/sqlite-core';
import {
  authRelations,
  user,
  session,
  account,
  verification,
  passkey,
  twoFactor,
} from './generated.ts';
export const tree = sqliteTable('tree', { id: text().primaryKey() });
export const entry = sqliteTable('entry', {
  id: text().primaryKey(),
  treeId: text().notNull(),
});
export const tables = {
  user,
  session,
  account,
  verification,
  passkey,
  twoFactor,
};
export const schema = { ...tables, tree, entry };
export const base = defineRelations(schema);
export const relations = {
  ...defineRelations(schema, (r) => ({
    tree: { entries: r.many.entry({ from: r.tree.id, to: r.entry.treeId }) },
    entry: { tree: r.one.tree({ from: r.entry.treeId, to: r.tree.id }) },
  })),
  ...authRelations,
};
export { authRelations };
