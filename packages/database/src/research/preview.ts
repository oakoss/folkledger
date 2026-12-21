import { getTableName } from 'drizzle-orm';
import * as schema from '../schemas/index.ts';
import { authTables } from '../auth/relations.ts';
import type { Comparison } from './comparison.ts';
import type { Study } from './acquisition.ts';
import type { AuthDatabase } from '../auth/relations.ts';

export type Workspace = {
  treeId: string;
  label: string;
  readOnly?: boolean;
  study?: Study;
  comparison?: Comparison;
  preview?: {
    title: string;
    id: string;
    fragments: readonly (readonly [string, string, string, number, string])[];
  };
};

export function prepareWorkspaces(trees: readonly Workspace[]) {
  if (!trees.length) throw Error('Invalid workspaces');
  // Abort inside the bootstrap transaction if any application table is populated.
  const tables = [...Object.values(schema), ...Object.values(authTables)]
    .map((table) => getTableName(table))
    .filter((name) => name !== 'reed_host');
  const occupied = tables
    .map((table) => `EXISTS(SELECT 1 FROM ${table})`)
    .join(' OR ');

  return trees.flatMap(
    ({ treeId, label, study, comparison, preview }, index) => [
      {
        sql: `INSERT INTO workspace(tree_id,label,study,comparison) VALUES (${
          index === 0
            ? `CASE WHEN ${occupied}
 OR EXISTS(SELECT 1 FROM sqlite_schema WHERE type='table' AND name NOT GLOB 'sqlite_*'
 AND name NOT IN ('reed_host','folkledger_migrations','_cf_KV',${tables.map((t) => `'${t}'`).join(',')}))
 THEN NULL ELSE ? END`
            : '?'
        }, ?,nullif(?,''),nullif(?,''))`,
        args: [
          treeId,
          label,
          study ? JSON.stringify(study) : '',
          comparison ? JSON.stringify(comparison) : '',
        ],
      },
      ...(preview
        ? [
            {
              sql: 'INSERT INTO preview_question VALUES (?,?,?,1)',
              args: [treeId, preview.id, preview.title],
            },
            ...preview.fragments.map((row) => ({
              sql: 'INSERT INTO preview_fragment VALUES (?,?,?,?,?,?,?)',
              args: [treeId, preview.id, ...row],
            })),
          ]
        : []),
    ],
  );
}

export async function previewQuestion(
  db: AuthDatabase,
  treeId: string,
  id: string,
) {
  const row = await db.query.questions.findFirst({
    where: { treeId, questionId: id },
    with: {
      fragments: {
        columns: {
          fragmentId: true,
          questionId: true,
          treeId: true,
          reading: true,
          locator: true,
          permitted: true,
        },
        where: { permitted: 1 },
        orderBy: { fragmentId: 'asc' },
      },
    },
  });
  if (!row) return;
  const { fragments, ...question } = row;
  return {
    ...question,
    state: 'open' as const,
    canAttach: false,
    evidence: fragments.map((fragment) => ({
      ...fragment,
      permitted: fragment.permitted === 1,
      sourceRevision: 1,
      readingRevision: 1,
    })),
  };
}
