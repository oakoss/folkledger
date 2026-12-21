import { createServerFn, getGlobalStartContext } from '@tanstack/react-start';

export const questionDraftKey = createServerFn({ method: 'POST' }).handler(
  async () => (await getGlobalStartContext()?.questionDraftKey?.()) ?? null,
);
