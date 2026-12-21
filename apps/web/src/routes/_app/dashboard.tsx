import {
  createFileRoute,
  Link,
  redirect,
  useHydrated,
} from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import {
  parseQuestionReference,
  type ResearchResult,
} from '@folkledger/contracts';
import { messages } from '#/i18n/messages';
import { Button } from '#/oakoss/components/ui/inputs/button';
import { changeSession, questionSearch } from '#/modules/research/session';
import { readOutcome } from '#/modules/research/outcome';
import { SourceDesk } from '#/modules/research/source-desk';
import { OpenQuestion } from '#/modules/research/open-question';
import {
  previewTrees,
  submitResearch,
} from '#/modules/research/research.functions';

export const Route = createFileRoute('/_app/dashboard')({
  validateSearch: questionSearch,
  beforeLoad: async ({ search }) => {
    const trees = await previewTrees();
    if (!trees)
      throw redirect({
        to: '/sign-in',
        search: questionSearch(search),
        replace: true,
      });
    return { trees };
  },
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

function Question({
  treeId,
  questionId,
}: {
  treeId: string;
  questionId: string;
}) {
  const labels = messages();
  const [result, setResult] = useState<ResearchResult>();
  useEffect(() => {
    const controller = new AbortController();
    void submitResearch({
      data: { kind: 'readQuestion', treeId, questionId },
      signal: controller.signal,
    })
      .then(readOutcome)
      .catch(() => ({ status: 'unavailable' }) as const)
      .then((value) => {
        if (!controller.signal.aborted) setResult(value);
      });
    return () => controller.abort();
  }, [treeId, questionId]);
  if (!result) return <p role="status">{labels.loadQuestion}</p>;
  if (result.status !== 'read')
    return (
      <div className="grid gap-4">
        <p role="alert">{labels.unavailable}</p>
        <a
          className="underline"
          href={
            '/dashboard?' +
            new URLSearchParams({ treeId, questionId }).toString()
          }
        >
          {labels.retry}
        </a>
      </div>
    );
  const { question } = result;
  return (
    <article className="grid gap-5">
      <p className="text-sm font-sans">
        {labels.revision} {question.revision} ·{' '}
        {labels.sourceCount({ count: question.evidence.length })}
      </p>
      <h2 className="font-serif text-3xl leading-tight wrap-anywhere">
        {question.text}
      </h2>
      <h3 className="mt-3 font-sans font-semibold">
        {question.nextAction === 'reviewEvidence'
          ? labels.reviewEvidence
          : question.nextAction === 'attachEvidence'
            ? labels.attachEvidence
            : labels.evidence}
      </h3>
      {question.manageSources ||
      question.evidence.some((item) => item.source) ? (
        <SourceDesk
          treeId={treeId}
          question={question}
          onChange={(updated) =>
            setResult({ status: 'read', question: updated })
          }
          onDenied={() => setResult({ status: 'denied' })}
        />
      ) : (
        question.evidence.length > 0 && (
          <ul className="divide-y divide-current/15 rounded-xl border border-current/20 bg-white/50">
            {question.evidence.map((item) => (
              <li key={item.fragmentId} className="p-4">
                <p className="text-lg">{item.locator}</p>
                <p className="mt-2 font-sans text-sm">
                  {labels.sourceReading} · {item.reading}
                </p>
              </li>
            ))}
          </ul>
        )
      )}
    </article>
  );
}
