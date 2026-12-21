import { createFileRoute, redirect } from '@tanstack/react-router';
import { previewTrees } from '#/modules/research/api/preview-trees.functions';
import {
  comparisonSearch,
  questionSearch,
} from '#/modules/research/validators';

export const Route = createFileRoute('/_app')({
  beforeLoad: async ({ location }) => {
    const trees = await previewTrees();
    if (!trees)
      throw redirect({
        to: '/sign-in',
        search:
          location.pathname === '/bell'
            ? { returnTo: 'bell', ...comparisonSearch(location.search) }
            : questionSearch(location.search),
        replace: true,
      });
    return { trees };
  },
});
