import { comparisonSearch } from '#/modules/research/validators';
import { createFileRoute } from '@tanstack/react-router';
import { ComparisonDesk } from '#/modules/comparison/components/comparison-desk';

export const Route = createFileRoute('/_app/bell')({
  validateSearch: comparisonSearch,
  component: ComparisonRoute,
});

function ComparisonRoute() {
  const { treeId } = Route.useSearch();
  return <ComparisonDesk key={treeId} treeId={treeId} />;
}
