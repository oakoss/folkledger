import type { ResearchInput } from '@folkledger/contracts';

export async function questionDraftKey() {
  return { owner: 'fixture', secret: btoa('0'.repeat(32)) };
}

export function submitResearch({
  data,
  signal,
}: {
  data: ResearchInput;
  signal: AbortSignal;
}) {
  return fetch('/research', {
    method: 'POST',
    body: JSON.stringify(data),
    signal,
  });
}
