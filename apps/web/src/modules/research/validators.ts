import { parseQuestionReference } from '@folkledger/contracts';

export function questionSearch(search: unknown): {
  treeId?: string;
  questionId?: string;
} {
  return parseQuestionReference(search) ?? {};
}
