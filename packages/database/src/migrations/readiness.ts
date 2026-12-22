export const expectedHistory = [
  {
    name: '20261221224014_initial',
    hash: 'ce00608c84ba043916ed6b772b285ca4daf292d8e3462e8c16f4372a65e78d7f',
  },
  {
    name: '20261221224015_research',
    hash: '85aab38437cda229a737da40b6efa59d7039c74a303cdd763c803bdb99d257f3',
  },
] as const;

export function checkHistory(applied: Record<string, unknown>[]) {
  for (const [index, row] of applied.entries()) {
    const next = expectedHistory[index];
    if (!next || row.name !== next.name || row.hash !== next.hash)
      throw new Error('Incompatible migration history.');
  }
}

export const historyQuery = 'SELECT name, hash FROM __drizzle_migrations';
export const readinessQuery = `${historyQuery}
WHERE (SELECT count(*) FROM reed_host) = 1 AND (SELECT marker FROM reed_host) = 77
  AND (SELECT count(*) FROM sqlite_schema WHERE
    (type = 'table' AND name IN ('account','passkey','session','two_factor','user','verification','reed_owner','tree_grant','preview_question','preview_fragment',
      'question_revision','question_audit','question_receipt','question_work','source_event','reed_citation','reed_search','reed_correction','reed_refresh'))
    OR (type = 'table' AND name IN ('reed_identity','reed_dependency','reed_connection','reed_withdrawal','reed_impact','reed_argument','reed_edition'))
    OR (type = 'view' AND name='study_reference')
    OR (type = 'trigger' AND name IN ('link_dependencies','reed_apply_withdrawal'))
    OR (type = 'index' AND name IN ('account_userId_idx','passkey_userId_idx',
      'passkey_credentialID_idx','session_userId_idx','twoFactor_secret_idx',
      'twoFactor_userId_idx','verification_identifier_idx','source_question_idx','reed_search_history','correction_history','comparison_history'))
    OR (type = 'table' AND name IN ('comparison_event','workspace'))) = 42
ORDER BY id`;

export function requireReady(history: Record<string, unknown>[]) {
  if (history.length !== expectedHistory.length)
    throw new Error('Incomplete schema.');
  checkHistory(history);
}
