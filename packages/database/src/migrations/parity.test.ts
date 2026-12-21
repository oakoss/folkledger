import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { join } from 'node:path';
import { expect, test } from 'vitest';
import { deploy, release, sqliteDeployment } from './deployment.ts';

function kit(...args: string[]) {
  return JSON.parse(
    execFileSync('pnpm', ['exec', 'drizzle-kit', ...args, '--output', 'json'], {
      cwd: join(import.meta.dirname, '../..'),
      encoding: 'utf8',
    }),
  ) as { status: string; statements: string[] };
}
function checks(ddl: string) {
  return Array.from(
    ddl.matchAll(/\bCHECK\s*\(((?:[^()]|\([^()]*\))*)\)/gi),
    (match) => match[1]!.replaceAll(/\s+/g, ''),
  ).sort();
}
function shape(db: DatabaseSync) {
  const read = (query: string) => db.prepare(query).all();
  return read(
    "SELECT name,sql FROM sqlite_schema WHERE type='table' AND name NOT GLOB 'sqlite_*' AND name!='folkledger_migrations' ORDER BY name",
  ).map(({ name, sql }) => ({
    checks: checks(String(sql)),
    name,
    columns: read(
      `SELECT name,lower(type),[notnull],pk,dflt_value FROM pragma_table_info('${name}') ORDER BY name`,
    ),
    indexes: read(
      `SELECT CASE WHEN i.origin='c' THEN i.name END AS explicit,i.[unique],i.partial,group_concat(x.name ORDER BY x.seqno) AS fields FROM pragma_index_list('${name}') i JOIN pragma_index_info(i.name) x GROUP BY i.name ORDER BY fields,explicit`,
    ),
    references: read(
      `SELECT seq,[table],[from],[to],on_update,on_delete FROM pragma_foreign_key_list('${name}') ORDER BY [table],[from],[to],seq`,
    ),
  }));
}
test('Kit snapshot and exported schema agree with the reviewed release', async () => {
  const dir = join(import.meta.dirname, '../../drizzle');
  const folders = readdirSync(dir)
    .filter((name) => /^\d+_/.test(name))
    .sort();
  const upgrades = folders.slice(1).map((name) =>
    readFileSync(join(dir, name, 'migration.sql'), 'utf8')
      .trim()
      .split('--> statement-breakpoint')
      .map((step) => step.trim().replace(/;$/, '')),
  );
  expect(upgrades).toEqual(release.slice(14).map((step) => step.statements));
  expect(kit('check').status).toBe('ok');
  expect(kit('generate', '--explain').status).toBe('no_changes');
  const generated = new DatabaseSync(':memory:');
  const deployed = new DatabaseSync(':memory:');
  try {
    await deploy(sqliteDeployment(deployed));
    for (const statement of kit('export').statements) {
      // RC.6 omits explicit NOT NULL on text primary keys in SQLite DDL.
      generated.exec(
        statement.replace(
          /(`(?:operation_id|tree_id)` text PRIMARY KEY)(?! NOT NULL)/g,
          '$1 NOT NULL',
        ),
      );
    }
    expect(shape(deployed)).toEqual(shape(generated));
    deployed.exec('DROP INDEX source_question_idx');
    expect(shape(deployed)).not.toEqual(shape(generated));
  } finally {
    generated.close();
    deployed.close();
  }
}, 20000);
