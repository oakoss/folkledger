import { createFileRoute, redirect } from '@tanstack/react-router';
import { previewTrees } from '#/modules/research/api/preview-trees.functions';
import { questionSearch } from '#/modules/research/validators';

export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ location }) => {
    const trees = await previewTrees();
    if (!trees)
      throw redirect({
        to: '/sign-in',
        search:
          location.pathname === '/bell'
            ? { returnTo: 'bell' }
            : questionSearch(location.search),
        replace: true,
      });
    return { trees };
  },
});
