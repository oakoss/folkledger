import { parseQuestionReference } from '@folkledger/contracts';

export function questionSearch(search: unknown): {
  treeId?: string;
  questionId?: string;
} {
  return parseQuestionReference(search) ?? {};
}

export function comparisonSearch(search: Record<string, unknown>): {
  treeId?: string;
} {
  const { treeId } = search;
  if (treeId === undefined) return {};
  if (typeof treeId !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(treeId))
    throw Error('Invalid comparison');
  return { treeId };
}
