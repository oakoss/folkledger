import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/node-sqlite';
import { expect, test } from 'vitest';
import { openStore } from './sqlite.server';
import { verifyD1 } from './d1.server';

test('only the explicit client retains the in-memory marker', () => {
  const client = new DatabaseSync(':memory:');
  try {
    client.exec(
      'CREATE TABLE reed_host(marker INTEGER); INSERT INTO reed_host VALUES(77)',
    );
    const db = drizzle({ client });
    const query = sql`select marker from reed_host`;
    expect(db.$client).toBe(client);
    expect(db.get(query)).toMatchObject({ marker: 77 });
    // Exercise the unsupported positional call even if the type checker rejects it.
    const wrong = Reflect.apply(drizzle, undefined, [client]);
    try {
      expect(wrong.$client).not.toBe(client);
      expect(() => wrong.get(query)).toThrow(
        expect.objectContaining({
          cause: expect.objectContaining({
            message: 'no such table: reed_host',
          }),
        }),
      );
    } finally {
      if (wrong.$client !== client) wrong.$client.close();
    }
  } finally {
    client.close();
  }
});

test('missing or unidentified stores cannot be populated by the host', async ({
  onTestFinished,
}) => {
  await expect(verifyD1(undefined)).rejects.toThrow('Missing DB binding');
  const dir = mkdtempSync(join(tmpdir(), 'reed-store-'));
  onTestFinished(() => rmSync(dir, { recursive: true }));
  const path = join(dir, 'test.sqlite');
  expect(() => openStore(undefined)).toThrow(/absolute/);
  expect(() => openStore(path)).toThrow();
  expect(existsSync(path)).toBe(false);
  const db = new DatabaseSync(path);
  db.exec(
    'CREATE TABLE reed_host(marker INTEGER); INSERT INTO reed_host VALUES(12)',
  );
  db.close();
  const before = readFileSync(path);
  expect(() => openStore(path)).toThrow('SQLite store not ready');
  expect(readFileSync(path)).toEqual(before);
});
