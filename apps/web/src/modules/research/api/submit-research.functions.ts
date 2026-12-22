import { createServerFn, getGlobalStartContext } from '@tanstack/react-start';
import { parseResearchInput, type ResearchInput } from '@folkledger/contracts';
import { researchResponse } from './research.server';

export const submitResearch = createServerFn({ method: 'POST' })
  .validator((data: ResearchInput) => parseResearchInput(data))
  .handler(({ data }) => {
    const context = getGlobalStartContext();
    return researchResponse(context?.research, data, context?.report);
  });
