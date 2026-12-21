import { parseQuestionReference } from '@folkledger/contracts';

export function questionSearch(search: unknown): {
  treeId?: string;
  questionId?: string;
} {
  return parseQuestionReference(search) ?? {};
}

export async function changeSession(password?: string) {
  try {
    const response = await fetch(
      password === undefined ? '/session/end' : '/session/start',
      {
        method: 'POST',
        headers: { 'X-Folkledger': 'session' },
        body: password ?? '',
        redirect: 'error',
      },
    );
    return response.status === 204;
  } catch {
    return false;
  }
}
