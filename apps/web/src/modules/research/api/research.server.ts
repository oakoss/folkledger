import type { Report } from '../../../server/diagnostics.server';
import type { parseResearchInput } from '@folkledger/contracts';
import { research, type ResearchStore } from '@folkledger/server/research';

export async function researchResponse(
  store: ResearchStore | undefined,
  data: ReturnType<typeof parseResearchInput>,
  report?: Report,
) {
  const outcome = 'input' in data ? await research(store, data.input) : data;
  if (outcome.status === 'denied') report?.('researchDenied');
  if (outcome.status === 'unavailable') report?.('researchUnavailable');
  if (outcome.status === 'stale')
    report?.(
      'input' in data && data.input.kind === 'reviewCorrection'
        ? 'correctionStale'
        : 'researchStale',
    );
  return Response.json(outcome, {
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
