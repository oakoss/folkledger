import { drizzle as node } from 'drizzle-orm/node-sqlite';
import { drizzle as d1 } from 'drizzle-orm/d1';
import { DatabaseSync } from 'node:sqlite';
import { relations, tables } from './relations.ts';
import { drizzleAdapter } from '@better-auth/drizzle-adapter/relations-v2';
declare const client: DatabaseSync;
declare const binding: D1Database;
type RequireTyped<T> = 0 extends 1 & T ? never : T;
const checked: RequireTyped<typeof binding> = binding;
const n = node({ client, relations });
const d = d1(checked, { relations });
export async function checks() {
  for (const db of [n, d]) {
    drizzleAdapter(db, { provider: 'sqlite', schema: tables });
    const u = await db.query.user.findFirst({
      with: { sessions: { columns: { id: true, expiresAt: true } } },
    });
    const _dt: Date | undefined = u?.sessions[0]?.expiresAt;
    const rows = await db.query.tree.findMany({ with: { entries: true } });
    const _id: string = rows[0]!.entries[0]!.id;
    await db.query.verification.findMany();
  }
}
