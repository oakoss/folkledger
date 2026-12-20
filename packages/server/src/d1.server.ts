import type { D1Database } from '@cloudflare/workers-types';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';

export async function verifyD1(client: D1Database | undefined) {
  if (!client) throw new Error('Missing DB binding.');
  const db = drizzle(client);
  const row = await db.get<{ marker: number }>(
    sql`select marker from reed_host`,
  );
  if (db.$client !== client || row?.marker !== 77)
    throw new Error('D1 store not ready.');
}
