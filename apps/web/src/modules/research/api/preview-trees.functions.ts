import { createServerFn, getGlobalStartContext } from '@tanstack/react-start';

export const previewTrees = createServerFn({ method: 'GET' }).handler(
  async () => (await getGlobalStartContext()?.previewTrees?.()) ?? null,
);
