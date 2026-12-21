export const expectedHistory = [
  {
    position: 0,
    name: '001-reed-host',
    digest: '519e6704f3bab6094018e2df77c5666857a53370602cd362257518a44b3c7b45',
  },
  {
    position: 1,
    name: '002-auth',
    digest: 'a129adb0998e18c8bb00a4c5fc8496501b1839021acc07152cb4a5138839f2a9',
  },
  {
    position: 2,
    name: '003-reed-access',
    digest: '570dba0021f0135d81683db482070736cd5e72d601450d6a23b54857b6055123',
  },
  {
    position: 3,
    name: '004-reed-preview',
    digest: 'fc9bcbe2bba33f567389d6591ce0fdad1a39febad28d063ed8674e95a1835f09',
  },
  {
    position: 4,
    name: '005-question-revisions',
    digest: '8c71e90c556b666db0712b844cd788ca568a0b902c23f3963e70a5cac44a2035',
  },
  {
    position: 5,
    name: '006-reed-sources',
    digest: 'caa123f011051c55b666c9e46aff65e96b43c5e33e2f93267c4ad0cbea78c8ff',
  },
  {
    position: 6,
    name: '007-reed-citations',
    digest: 'a4c144575a369f77dbe9789981e74aa60937e03afd3401804040e00c886890c6',
  },
  {
    position: 7,
    name: '008-reed-searches',
    digest: '14f25ffb8c38ab3f92bf446ad98b252131f15a906ee770e66d111e428fac52a1',
  },
  {
    position: 8,
    name: '009-reed-corrections',
    digest: '98788d6fa48c887edffa067eeb84ac846a2163b9b651beca2c3b04c921256ef6',
  },
  {
    position: 9,
    name: '010-reed-identity',
    digest: '3feba9c0fcfb1666e7c768869ba558fe094619d9d814e34f58fa2c2659d4594e',
  },
  {
    position: 10,
    name: '011-reed-withdrawal',
    digest: '1fc02abdcfcc2f3cd530e56b9cba888469d53e1055ba3350ec6cb6c03aea9044',
  },
  {
    position: 11,
    name: '012-reed-arguments',
    digest: '103e294dfd7e80b5ac10842e9990a55b2f57f92e9c8b8d542fb5b156359624f8',
  },
  {
    position: 12,
    name: '013-reed-editions',
    digest: '5d1a405b3f37dc3a0505915f693bd07e75f43d59aff7a24b2ef628cf06999411',
  },
  {
    position: 13,
    name: '014-bell-review',
    digest: '64ce2be53964045b477f694b84b55d35990c87d6ab03ccff988a3cde2ff54af4',
  },
  {
    position: 14,
    name: '015-workspaces',
    digest: '64a3f0934c0aeef4c61e84d99ee9262f701c803d57a810f505a8aff88351e4f4',
  },
  {
    position: 15,
    name: '016-comparison-history',
    digest: '8c524aaada3dcbf313a96b33eb5ce9e8382f6cc0a25cc93a61e9e96f29638d66',
  },
  {
    position: 16,
    name: '017-auth-ids',
    digest: 'c9fb9383d14c148497c09ced7295e67f07c3390eae1e8e891fe2f7b7a3f2cef5',
  },
] as const;

export function checkHistory(
  applied: Record<string, unknown>[],
  expected: readonly { position: number; name: string; digest: string }[],
) {
  for (const [index, row] of applied.entries()) {
    const next = expected[index];
    if (
      !next ||
      next.position !== index ||
      row.position !== index ||
      row.name !== next.name ||
      row.digest !== next.digest
    )
      throw new Error('Incompatible migration history.');
  }
}

export const readinessQuery = `SELECT position, name, digest FROM folkledger_migrations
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
ORDER BY position`;

export function requireReady(history: Record<string, unknown>[]) {
  if (history.length !== expectedHistory.length)
    throw new Error('Incomplete schema.');
  checkHistory(history, expectedHistory);
}
