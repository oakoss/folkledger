import { createFileRoute, Link, useHydrated } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { parseQuestionReference } from '@folkledger/contracts';
import { messages } from '#/i18n/messages';
import { Button } from '#/components/ui/inputs/button';
import { changeSession } from '#/modules/auth/api/change-session';
import { questionSearch } from '#/modules/research/validators';
import { Question } from '#/modules/research/components/question';
import { OpenQuestion } from '#/modules/research/components/open-question';

export const Route = createFileRoute('/_app/dashboard')({
  validateSearch: questionSearch,
  component: Dashboard,
});

function Dashboard() {
  const { trees } = Route.useRouteContext();
  const labels = messages();
  const ready = useHydrated();
  const reference = parseQuestionReference(Route.useSearch());
  const canOpen = trees.some((tree) => tree.treeId === 'reed' && tree.canWrite);
  const [state, setState] = useState<'idle' | 'pending' | 'failed'>('idle');
  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (event.persisted) window.location.reload();
    }
    window.addEventListener('pageshow', restore);
    return () => window.removeEventListener('pageshow', restore);
  }, []);
  return (
    <main className="research-controls w-[min(44rem,96vw)] px-5 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-sans text-sm">Folkledger · {labels.preview}</p>
        <Button
          variant="outline"
          isDisabled={!ready || state === 'pending'}
          onPress={async () => {
            setState('pending');
            if (await changeSession()) window.location.replace('/sign-in');
            else setState('failed');
          }}
        >
          {state === 'pending' ? labels.signOutPending : labels.signOut}
        </Button>
      </header>
      {state === 'failed' && <p role="alert">{labels.signOutFailed}</p>}
      <h1 className="mt-6 font-serif text-4xl">{labels.dashboard}</h1>
      <nav
        aria-label={labels.tree}
        className="my-6 flex flex-wrap gap-5 border-b border-current/20 font-sans"
      >
        {trees.map(
          ({ treeId, questionId }) =>
            questionId && (
              <Link
                key={treeId}
                to="/dashboard"
                search={{ treeId, questionId }}
                preload={false}
                className="py-3"
                activeOptions={{ exact: true }}
                activeProps={{
                  className: 'font-semibold underline underline-offset-8',
                }}
              >
                {treeId === 'reed' ? labels.reedTree : labels.controlTree}
              </Link>
            ),
        )}
        {canOpen && reference && (
          <Link className="py-3 underline" to="/dashboard" search={{}}>
            {labels.newQuestion}
          </Link>
        )}
      </nav>
      {reference ? (
        <Question
          key={reference.treeId + ':' + reference.questionId}
          {...reference}
        />
      ) : canOpen ? (
        <OpenQuestion />
      ) : (
        <p>{labels.selectTree}</p>
      )}
    </main>
  );
}
