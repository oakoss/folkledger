import { ResearchGuide } from './research-guide';
import type { Question } from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { research } from '../messages';

export function resumeEvidence(question: Question) {
  const index = question.evidence.find(({ source }) => {
    const draft = source?.argument?.draft;
    return draft?.review?.decision === 'accept' && !draft.stale;
  });
  const page = question.evidence.find(
    (item) => item.fragmentId === index?.source?.originId,
  );
  const source = page?.source;
  if (
    !index ||
    !page ||
    !source?.directory?.observation ||
    !source.attempts?.length
  )
    return null;
  return {
    index,
    page,
    name: source.directory.observation,
    occupation: source.directory.occupation,
    leads: source.directory.leads,
    attempts: source.attempts,
    choices: source.choices,
  };
}

export function ResumeQuestion({
  evidence,
}: {
  evidence: NonNullable<ReturnType<typeof resumeEvidence>>;
}) {
  const { index, page, name, occupation, leads, attempts, choices } = evidence;
  const next = (choices ?? []).filter(
    (choice) =>
      choice.attempt === 'license' || choice.attempt === 'partnership',
  );
  const searches = next.map(({ collection }) => ({
    collection,
    last: attempts.findLast((entry) => entry.collection === collection),
  }));
  const m = research.search;
  return (
    <section
      aria-labelledby="resume-title"
      className="grid min-w-0 gap-4 rounded-xl border border-current/20 bg-white/50 p-4 font-sans text-sm wrap-anywhere"
    >
      <h3 id="resume-title" tabIndex={-1} className="font-serif text-2xl">
        {m.resume()}
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <h4 className="font-semibold">{m.supported()}</h4>
          <p>{m.finding({ locator: page.locator, name, occupation })}</p>
        </div>
        <div>
          <h4 className="font-semibold">{m.open()}</h4>
          <p>{m.uncertain({ name })}</p>
        </div>
      </div>
      {searches.length > 0 && (
        <div className="grid gap-2 border-t border-current/15 pt-3">
          <h4 className="text-base font-semibold">{m.continue()}</h4>
          <p>
            {m.suggestions()} · {leads.join(' · ')}
          </p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {searches.map(({ collection, last }) => (
              <li key={collection}>
                <strong>{collection}</strong>
                <p>{last?.nextStep ?? m.start()}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          type="button"
          variant="outline"
          onPress={() =>
            document.getElementById('history-' + page.fragmentId)?.focus()
          }
        >
          {m.jump()}
        </Button>
        <Button
          type="button"
          variant="outline"
          onPress={() =>
            document.getElementById('directory-' + page.fragmentId)?.focus()
          }
        >
          {m.seeRecord()}
        </Button>
        {index.source?.editions && (
          <Button
            type="button"
            variant="outline"
            onPress={() =>
              document.getElementById('edition-' + index.fragmentId)?.focus()
            }
          >
            {m.seeReport()}
          </Button>
        )}
        <ResearchGuide />
      </div>
      {searches.length > 0 && (
        <details>
          <summary className="cursor-pointer py-2 underline">
            {m.background()}
          </summary>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            {searches.map(({ collection, last }) => (
              <div key={collection}>
                <strong>{collection}</strong>
                <p>
                  {last
                    ? m.outcome[last.outcome]() + ' · ' + last.coverage
                    : m.unsearched()}
                </p>
                <p className="mt-2">
                  {research.guide.tips[last?.outcome ?? 'start']()}
                </p>
              </div>
            ))}
          </div>
        </details>
      )}
      <p>{m.manual()}</p>
    </section>
  );
}
