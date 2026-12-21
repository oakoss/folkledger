import { relations } from '../auth/relations.ts';
import type { D1Database } from '@cloudflare/workers-types';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';
import { readinessQuery, requireReady } from '../migrations/readiness.ts';

export async function verifyD1(client: D1Database | undefined) {
  if (!client) throw new Error('Missing DB binding.');
  const db = drizzle(client, { relations });
  if (db.$client !== client) throw new Error('D1 store not ready.');
  requireReady(await db.all<Record<string, unknown>>(sql.raw(readinessQuery)));
  return db;
}
