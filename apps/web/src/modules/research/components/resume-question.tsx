import type { Question } from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { research } from '../messages';

export function ResumeQuestion({ question }: { question: Question }) {
  const index = question.evidence.find(({ source }) => {
    const draft = source?.argument?.draft;
    return draft?.review?.decision === 'accept' && !draft.stale;
  });
  const page = question.evidence.find(
    (item) => item.fragmentId === index?.source?.originId,
  );
  const source = page?.source;
  if (!page || !source?.directory?.observation || !source.attempts?.length)
    return null;
  const { attempts, choices } = source;
  const next = choices?.filter(
    (choice) =>
      choice.attempt === 'license' || choice.attempt === 'partnership',
  );
  return (
    <section
      aria-labelledby="resume-title"
      className="grid min-w-0 gap-4 border-s-2 ps-4 wrap-anywhere"
    >
      <h3 id="resume-title" className="font-serif text-2xl">
        {research.search.resume()}
      </h3>
      <p>
        {research.search.finding({ occupation: source.directory.occupation })}
      </p>
      <p className="text-sm">{research.search.manual()}</p>
      <p>
        {research.source.leads()} · {source.directory.leads.join(' · ')}
      </p>
      {next?.map(({ collection }) => {
        const last = attempts.findLast(
          (entry) => entry.collection === collection,
        );
        return (
          <div key={collection} className="grid gap-1">
            <strong>{collection}</strong>
            {last ? (
              <>
                <p>
                  {research.search.outcome[last.outcome]()} · {last.coverage}
                </p>
                <p>{last.nextStep}</p>
              </>
            ) : (
              <p>{research.search.unsearched()}</p>
            )}
          </div>
        );
      })}
      <Button
        type="button"
        variant="outline"
        className="justify-self-start"
        onPress={() =>
          document.getElementById('history-' + page.fragmentId)?.focus()
        }
      >
        {research.search.jump()}
      </Button>
    </section>
  );
}
