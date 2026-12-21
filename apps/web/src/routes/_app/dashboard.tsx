import { createFileRoute, Link, useHydrated } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { parseQuestionReference } from '@folkledger/contracts';
import { common } from '#/i18n/common';
import { auth } from '#/modules/auth/messages';
import { dashboard } from '#/modules/dashboard/messages';
import { bell } from '#/modules/comparison/messages';
import { research } from '#/modules/research/messages';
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
  const ready = useHydrated();
  const reference = parseQuestionReference(Route.useSearch());
  const canOpen = trees.find((t) => t.canWrite);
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
        <p className="font-sans text-sm">Folkledger · {common.preview()}</p>
        <Button
          variant="outline"
          isDisabled={!ready || state === 'pending'}
          onPress={async () => {
            setState('pending');
            if (await changeSession()) window.location.replace('/sign-in');
            else setState('failed');
          }}
        >
          {state === 'pending' ? auth.signOutPending() : auth.signOut()}
        </Button>
      </header>
      {state === 'failed' && <p role="alert">{auth.signOutFailed()}</p>}
      <h1 className="mt-6 font-serif text-4xl">{dashboard.title()}</h1>
      <nav
        aria-label={common.tree()}
        className="my-6 flex flex-wrap gap-5 border-b border-current/20 font-sans"
      >
        {trees.map(
          ({ label, treeId, questionId }) =>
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
                {label}
              </Link>
            ),
        )}
        {canOpen && reference && (
          <Link className="py-3 underline" to="/dashboard" search={{}}>
            {research.question.newQuestion()}
          </Link>
        )}
        {trees
          .filter((t) => t.comparison)
          .map(({ treeId, label }) => (
            <Link
              key={treeId}
              to="/bell"
              search={{ treeId }}
              preload={false}
              className="py-3 underline"
            >
              {bell.entry()} · {label}
            </Link>
          ))}
      </nav>
      {reference ? (
        <Question
          key={reference.treeId + ':' + reference.questionId}
          {...reference}
        />
      ) : canOpen ? (
        <OpenQuestion treeId={canOpen.treeId} label={canOpen.label} />
      ) : (
        <p>{dashboard.selectTree()}</p>
      )}
    </main>
  );
}
