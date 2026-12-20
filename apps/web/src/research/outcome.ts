import { safeResearchResult, type ResearchResult } from '@folkledger/contracts';

export async function readOutcome(response: Response): Promise<ResearchResult> {
  if (!response.ok) return { status: 'unavailable' };
  try {
    return safeResearchResult(await response.json());
  } catch {
    return { status: 'unavailable' };
  }
}
