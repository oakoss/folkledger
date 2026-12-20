import type { parseResearchInput } from '@folkledger/contracts';
import { research, type ResearchStore } from '@folkledger/server/research';

export async function researchResponse(
  store: ResearchStore | undefined,
  data: ReturnType<typeof parseResearchInput>,
) {
  const outcome = 'input' in data ? await research(store, data.input) : data;
  return Response.json(outcome, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
