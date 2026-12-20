import { DatabaseSync } from 'node:sqlite';
import { expect, test } from 'vitest';
import { generate } from './fixtures/cases.ts';

function reviewSummary(count: number, date: Date) {
  const unit =
    new Intl.PluralRules('en').select(count) === 'one' ? 'record' : 'records';
  const day = new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(date);
  return count + ' ' + unit + ' · ' + day;
}

test('the fictional review uses a fixed day and a numeric plural', () => {
  const date = new Date(generate('reed').clock);
  expect(reviewSummary(1, date)).toBe('1 record · Jan 12, 2026');
  expect(reviewSummary(2, date)).toBe('2 records · Jan 12, 2026');
});

function openFixture() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE grants (scope TEXT PRIMARY KEY, can_read INTEGER, can_edit INTEGER);
    CREATE TABLE revisions (id INTEGER PRIMARY KEY, scope TEXT);
    CREATE TABLE receipts (revision INTEGER UNIQUE REFERENCES revisions(id));
  `);
  return db;
}

function save(db: DatabaseSync, scope: string, fail = false) {
  const grant = db
    .prepare(
      'SELECT scope FROM grants WHERE scope=? AND can_read=1 AND can_edit=1',
    )
    .get(scope);
  if (!grant) return 'denied';
  const prior = db.prepare('SELECT id FROM revisions WHERE scope=?').get(scope);
  if (prior) return prior.id;
  db.exec('BEGIN');
  try {
    const id = db
      .prepare('INSERT INTO revisions(scope) VALUES (?)')
      .run(scope).lastInsertRowid;
    db.prepare('INSERT INTO receipts VALUES (?)').run(fail ? -1 : id);
    db.exec('COMMIT');
    return id;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

test('each isolated review rolls back a failed receipt and rechecks grants before retry', () => {
  for (let run = 0; run < 2; run++) {
    const db = openFixture();
    try {
      expect(db.prepare('SELECT * FROM revisions').all()).toEqual([]);
      const insert = db.prepare('INSERT INTO grants VALUES (?,?,?)');
      insert.run('allowed', 1, 1);
      insert.run('read-only', 1, 0);
      insert.run('edit-only', 0, 1);
      insert.run('unrelated', 0, 0);
      for (const scope of ['read-only', 'edit-only', 'unrelated', 'unknown'])
        expect(save(db, scope)).toBe('denied');
      expect(() => save(db, 'allowed', true)).toThrow(/FOREIGN KEY/);
      expect(db.prepare('SELECT * FROM revisions').all()).toEqual([]);
      expect(save(db, 'allowed')).toBe(1);
      expect(save(db, 'allowed')).toBe(1);
      expect(db.prepare('SELECT * FROM receipts').all()).toEqual([
        { revision: 1 },
      ]);
      db.exec("UPDATE grants SET can_edit=0 WHERE scope='allowed'");
      expect(save(db, 'allowed')).toBe('denied');
    } finally {
      db.close();
    }
  }
});
