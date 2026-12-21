import { and, eq } from 'drizzle-orm';
import { questions, fragments } from '../schema.ts';
import type { AuthDatabase } from '../auth/relations.ts';

export function previewSeed() {
  // Abort inside the bootstrap transaction if any application table is populated.
  const tables = [
    'user',
    'account',
    'passkey',
    'session',
    'two_factor',
    'verification',
    'reed_owner',
    'tree_grant',
    'preview_question',
    'preview_fragment',
    'question_revision',
    'question_audit',
    'question_receipt',
    'question_work',
    'source_event',
    'reed_citation',
    'reed_search',
    'reed_correction',
    'reed_refresh',
    'reed_identity',
    'reed_withdrawal',
    'reed_impact',
    'reed_edition',
    'bell_event',
    'reed_argument',
    'reed_dependency',
    'reed_connection',
  ];
  const occupied = tables
    .map((table) => `EXISTS(SELECT 1 FROM ${table})`)
    .join(' OR ');
  return [
    {
      sql: `INSERT INTO preview_question VALUES (CASE WHEN ${occupied}
        OR EXISTS(SELECT 1 FROM sqlite_schema WHERE type='table' AND name NOT GLOB 'sqlite_*'
        AND name NOT IN ('reed_host','folkledger_migrations','_cf_KV',${tables.map((table) => `'${table}'`).join(',')}))
        THEN NULL ELSE 'reed' END,'ownership','Did M. Reed own a Nashville store in 1904?',1),('control','ownership','Who owned the mill?',1)`,
    },
    {
      sql: `INSERT INTO preview_fragment VALUES
      ('reed','ownership','directory','Directory, page 118','Mary Reed',1,'FOLKLEDGER_PRIVATE_PROBE'),
      ('reed','ownership','index','Index, entry 17 · Derived from directory page 118','Mary',1,'FOLKLEDGER_PRIVATE_PROBE'),
      ('reed','ownership','restricted','Restricted','FOLKLEDGER_PRIVATE_PROBE',0,'FOLKLEDGER_PRIVATE_PROBE'),
      ('control','ownership','directory','Mill register, page 3','Mill operator',1,'FOLKLEDGER_PRIVATE_PROBE')`,
    },
  ];
}

export async function previewQuestion(
  db: AuthDatabase,
  treeId: string,
  id: string,
) {
  const rows = await db
    .select()
    .from(questions)
    .leftJoin(
      fragments,
      and(
        eq(fragments.treeId, questions.treeId),
        eq(fragments.questionId, questions.questionId),
        eq(fragments.permitted, 1),
      ),
    )
    .where(and(eq(questions.treeId, treeId), eq(questions.questionId, id)))
    .orderBy(fragments.fragmentId);
  if (!rows[0]) return;
  return {
    ...rows[0].preview_question,
    state: 'open' as const,
    canAttach: false,
    evidence: rows.flatMap(({ preview_fragment: fragment }) =>
      fragment
        ? [
            {
              ...fragment,
              permitted: fragment.permitted === 1,
              sourceRevision: 1,
              readingRevision: 1,
            },
          ]
        : [],
    ),
  };
}
