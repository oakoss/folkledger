import { useState } from 'react';
import type { Question } from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { research } from '#/modules/research/messages';
import { timestamp } from '../lib/timestamp';

type Source = NonNullable<Question['evidence'][number]['source']>;
type Choice = NonNullable<Source['choices']>[number];

export function SearchHistory({
  source,
  fragmentId,
  locator,
  disabled,
  save,
}: {
  source: Source;
  fragmentId: string;
  locator: string;
  disabled: boolean;
  save: (attempt: Choice['attempt']) => void;
}) {
  const [selection, setSelection] = useState('');
  const { attempts = [], choices = [] } = source;
  const [filter, setFilter] = useState('');
  const term = filter.trim().toLowerCase();
  const matches = attempts.filter((entry) =>
    [
      entry.repository,
      entry.jurisdiction,
      entry.collection,
      entry.terms,
      entry.coverage,
      entry.restriction,
      research.search.outcome[entry.outcome](),
      entry.nextStep,
    ].some((value) => value.toLowerCase().includes(term)),
  );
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
        <label className="grid gap-2">
          <span>
            {research.search.filter()}
            <span className="sr-only"> · {locator}</span>
          </span>
          <input
            id={'history-' + fragmentId}
            type="search"
            autoComplete="off"
            className="min-w-0 rounded-lg border bg-white p-3"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
        </label>
      )}
      {attempts.length > 0 && !matches.length && (
        <p role="status">{research.search.empty()}</p>
      )}
      {matches.length > 0 && (
        <ol className="grid gap-4">
          {matches.map((entry, index) => (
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
              {entry === attempts.at(-1) && (
                <details>
                  <summary className="cursor-pointer py-2 underline">
                    {research.guide.follow()}
                  </summary>
                  <p className="mt-1 max-w-prose">
                    {research.guide.tips[entry.outcome]()}
                  </p>
                </details>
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
