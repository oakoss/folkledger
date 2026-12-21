import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const grants = sqliteTable('tree_grant', {
  userId: text('user_id').notNull(),
  treeId: text('tree_id').notNull(),
  actorId: text('actor_id').notNull(),
  grantRevision: integer('revision').notNull(),
  permission: text('permission').notNull(),
});

export const questions = sqliteTable('preview_question', {
  treeId: text('tree_id').notNull(),
  questionId: text('id').notNull(),
  text: text('title').notNull(),
  revision: integer('revision').notNull(),
});
export const fragments = sqliteTable('preview_fragment', {
  treeId: text('tree_id').notNull(),
  questionId: text('question_id').notNull(),
  fragmentId: text('id').notNull(),
  locator: text('locator').notNull(),
  reading: text('reading').notNull(),
  permitted: integer('permitted').notNull(),
});
