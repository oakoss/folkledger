import { useState } from 'react';
import type { Question } from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { research } from '#/modules/research/messages';
import { timestamp } from '../lib/timestamp';

type Source = NonNullable<Question['evidence'][number]['source']>;
type Choice = NonNullable<Source['choices']>[number];

export function SearchHistory({
  source,
  disabled,
  save,
}: {
  source: Source;
  disabled: boolean;
  save: (attempt: Choice['attempt']) => void;
}) {
  const [selection, setSelection] = useState('');
  const { attempts = [], choices = [] } = source;
  const choice =
    choices.find((entry) => entry.attempt === selection) ?? choices[0];
  if (!choice && !attempts.length) return null;
  function details(entry: Omit<Choice, 'attempt'>) {
    return (
      <div className="grid gap-1">
        <p>
          {entry.repository} · {entry.jurisdiction}
        </p>
        <p>
          {research.search.terms()} · {entry.terms}
        </p>
        <p>
          {entry.coverage} · {entry.restriction}
        </p>
        <p>
          {research.search.next()} · {entry.nextStep}
        </p>
      </div>
    );
  }
  return (
    <section className="grid min-w-0 gap-4">
      <h5 className="font-semibold">{research.search.log()}</h5>
      {attempts.length > 0 && (
        <ol className="grid gap-4">
          {attempts.map((entry, index) => (
            <li key={index} className="grid gap-2 border-s-2 ps-3">
              <strong>
                {entry.collection} · {research.search.outcome[entry.outcome]()}
              </strong>
              <time dateTime={entry.at}>
                {timestamp.format(new Date(entry.at))}
              </time>
              {details(entry)}
              {entry.outcome === 'inaccessible' && (
                <p className="font-semibold">{research.search.gap()}</p>
              )}
              {entry.outcome === 'noResults' && (
                <p>{research.search.partialSearch()}</p>
              )}
            </li>
          ))}
        </ol>
      )}
      {choice && (
        <details className="min-w-0">
          <summary className="cursor-pointer py-2 underline">
            {research.search.logAttempt()}
          </summary>
          <div className="grid min-w-0 gap-4 pt-2">
            <label className="grid min-w-0 gap-2 font-semibold">
              {research.search.attemptLabel()}
              <select
                className="w-full min-w-0 rounded-lg border bg-white p-3 font-normal"
                disabled={disabled}
                value={choice.attempt}
                onChange={(event) => setSelection(event.target.value)}
              >
                {choices.map((entry) => (
                  <option key={entry.attempt} value={entry.attempt}>
                    {entry.collection} ·{' '}
                    {research.search.outcome[entry.outcome]()}
                  </option>
                ))}
              </select>
            </label>
            <strong>
              {choice.collection} · {research.search.outcome[choice.outcome]()}
            </strong>
            {details(choice)}
            <Button
              className="justify-self-start"
              variant="outline"
              isDisabled={disabled}
              onPress={() => save(choice.attempt)}
            >
              {research.search.saveAttempt()}
            </Button>
          </div>
        </details>
      )}
    </section>
  );
}
