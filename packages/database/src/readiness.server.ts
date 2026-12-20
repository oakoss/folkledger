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
    (type = 'table' AND name IN ('account','passkey','session','two_factor','user','verification'))
    OR (type = 'index' AND name IN ('account_userId_idx','passkey_userId_idx',
      'passkey_credentialID_idx','session_userId_idx','twoFactor_secret_idx',
      'twoFactor_userId_idx','verification_identifier_idx'))) = 13
ORDER BY position`;

export function requireReady(history: Record<string, unknown>[]) {
  if (history.length !== expectedHistory.length)
    throw new Error('Incomplete schema.');
  checkHistory(history, expectedHistory);
}
