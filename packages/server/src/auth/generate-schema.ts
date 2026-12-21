import { parse } from '@babel/parser';
import { release } from '@folkledger/database/deployment';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import { exportSchema } from './schema-export.ts';

const server = resolve(import.meta.dirname, '../..');
const directory = resolve(server, '../database/src/auth');
const filename = 'auth.generated.ts';

// Kit RC.6 drops NOT NULL on inline text primary keys (drizzle-orm#6165).
export function protectIds(source: string) {
  const { program } = parse(source, {
    sourceType: 'module',
    plugins: ['typescript'],
  });
  const edits: [number, number, string][] = [];
  const tables: string[] = [];
  for (const node of program.body) {
    if (
      node.type === 'ImportDeclaration' &&
      node.source.value === 'drizzle-orm/sqlite-core'
    ) {
      const first = node.specifiers[0];
      assert(first?.type === 'ImportSpecifier' && first.start != null);
      edits.push([first.start, first.start, 'primaryKey, ']);
    }
    if (
      node.type !== 'ExportNamedDeclaration' ||
      node.declaration?.type !== 'VariableDeclaration'
    )
      continue;
    for (const { init } of node.declaration.declarations) {
      if (
        init?.type !== 'CallExpression' ||
        init.callee.type !== 'Identifier' ||
        init.callee.name !== 'sqliteTable'
      )
        continue;
      const [name, columns, options] = init.arguments;
      assert(
        name?.type === 'StringLiteral' && columns?.type === 'ObjectExpression',
      );
      tables.push(name.value);
      const id = columns.properties.find(
        (p) =>
          p.type === 'ObjectProperty' &&
          p.key.type === 'Identifier' &&
          p.key.name === 'id',
      );
      assert(
        id?.type === 'ObjectProperty' && id.value.type === 'CallExpression',
      );
      const { callee } = id.value;
      assert(
        callee.type === 'MemberExpression' &&
          !callee.computed &&
          callee.property.type === 'Identifier' &&
          callee.property.name === 'primaryKey' &&
          !id.value.arguments.length,
      );
      const text = callee.object;
      assert(
        text.type === 'CallExpression' &&
          text.callee.type === 'Identifier' &&
          text.callee.name === 'text' &&
          text.arguments.length === 1 &&
          text.arguments[0]?.type === 'StringLiteral' &&
          text.arguments[0].value === 'id',
      );
      assert(callee.property.start != null && callee.property.end != null);
      edits.push([callee.property.start, callee.property.end, 'notNull']);
      const key = 'primaryKey({ columns: [table.id] })';
      if (!options) {
        assert(columns.end != null);
        edits.push([columns.end, columns.end, ', (table) => [' + key + ']']);
      } else {
        assert(
          options.type === 'ArrowFunctionExpression' &&
            options.params[0]?.type === 'Identifier' &&
            options.params[0].name === 'table' &&
            options.body.type === 'ArrayExpression' &&
            options.body.start != null,
        );
        const offset = options.body.start + 1;
        edits.push([offset, offset, key + ', ']);
      }
    }
  }
  assert.deepEqual(tables.sort(), [
    'account',
    'passkey',
    'session',
    'two_factor',
    'user',
    'verification',
  ]);
  assert.equal(edits.length, tables.length * 2 + 1);
  for (const [start, end, value] of edits.sort(([a], [b]) => b - a))
    source = source.slice(0, start) + value + source.slice(end);
  return source;
}

export function generateSchema(checkOnly: boolean) {
  const temp = mkdtempSync(resolve(server, '../database/generate-'));
  const candidate = join(temp, filename);
  const target = join(directory, filename);
  try {
    execFileSync(
      'pnpm',
      [
        'exec',
        'auth',
        'generate',
        '--config',
        './src/auth/generate.ts',
        '--output',
        candidate,
        '-y',
      ],
      { cwd: server },
    );
    assert.deepEqual(
      exportSchema(candidate),
      release[1].statements,
      'Better Auth output changed. Review the raw schema and whether Drizzle still needs the ID transformation.',
    );
    writeFileSync(candidate, protectIds(readFileSync(candidate, 'utf8')));
    execFileSync('pnpm', ['-w', 'exec', 'oxfmt', candidate], { cwd: server });
    const definitions = release[16].statements.filter((sql) =>
      /^CREATE (TABLE|INDEX) `/.test(sql),
    );
    assert.deepEqual(
      exportSchema(candidate).map((sql) => sql.replace(/;$/, '')),
      definitions,
      'Transformed auth SQL differs from the reviewed migration.',
    );
    if (checkOnly)
      assert.equal(
        readFileSync(candidate, 'utf8'),
        readFileSync(target, 'utf8'),
        'Run generate:auth and review the diff.',
      );
    else renameSync(candidate, target);
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
}

if (import.meta.main) generateSchema(false);
