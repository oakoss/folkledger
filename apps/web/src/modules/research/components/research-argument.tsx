import { useState } from 'react';
import { researchTextLimit, type Question } from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import { timestamp } from '../lib/timestamp';

type Copy = Question['evidence'][number];
type Source = NonNullable<Copy['source']>;
type Choice = 'accept' | 'reject' | 'defer';
type Props = {
  directory: Copy;
  index: Copy;
  comparison: NonNullable<Source['identity']>;
  argument: NonNullable<Source['argument']>;
  disabled: boolean;
  submit: (
    change:
      | { kind: 'draftArgument'; reasoning: string; conflict: string }
      | {
          kind: 'decideArgument';
          draftId: string;
          decision: Choice;
          rationale: string;
        },
  ) => void;
};

export function ResearchArgument({
  directory,
  index,
  comparison,
  argument,
  disabled,
  submit,
}: Props) {
  const l = messages();
  const { draft } = argument;
  const [editing, setEditing] = useState(!draft);
  const [reasoning, setReasoning] = useState(draft?.reasoning ?? '');
  const [conflict, setConflict] = useState(draft?.conflict ?? '');
  const [rationale, setRationale] = useState('');
  const field = 'w-full min-w-0 rounded-lg border p-3 font-normal';
  const review = draft?.review;
  const coverage = new Set(
    [
      ...(directory.source?.attempts ?? []),
      ...(index.source?.attempts ?? []),
    ].map((attempt) =>
      [
        attempt.collection,
        l[attempt.outcome],
        attempt.coverage,
        attempt.restriction,
      ].join(' · '),
    ),
  );
  const outcome = {
    accept: l.argumentAccepted,
    reject: l.argumentRejected,
    defer: l.argumentDeferred,
  };
  return (
    <section className="grid min-w-0 gap-5 rounded-xl border border-current/20 p-4">
      <header className="grid gap-2">
        <h5 className="font-serif text-2xl">{l.argumentTitle}</h5>
        <p>{l.argumentPrivate}</p>
        <p className="font-semibold">{l.argumentAim}</p>
      </header>
      <dl className="grid min-w-0 gap-4">
        <div>
          <dt className="font-semibold">{l.argumentDirect}</dt>
          <dd>
            <a className="underline" href={'#copy-' + directory.fragmentId}>
              {directory.locator}
            </a>{' '}
            · {directory.reading}
          </dd>
          <dd>
            {l.argumentVersion} {directory.readingRevision} ·{' '}
            {directory.source?.directory?.observation}
          </dd>
          <dd>{l.argumentKnowledge}</dd>
        </div>
        <div>
          <dt className="font-semibold">{l.argumentDerived}</dt>
          <dd>
            {index.locator} · {index.reading}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">{l.argumentContrary}</dt>
          <dd>
            {comparison.householdLocator} · {comparison.household}
          </dd>
          <dd>
            {comparison.registerLocator} · {comparison.register}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">{l.argumentCoverage}</dt>
          {Array.from(coverage, (entry) => (
            <dd key={entry}>{entry}</dd>
          ))}
          <dd>{l.argumentGap}</dd>
        </div>
      </dl>
      {draft?.stale && <p className="font-semibold">{l.argumentStale}</p>}
      {editing ? (
        <>
          <label className="grid gap-2">
            {l.argumentReason}
            <textarea
              className={field}
              required
              maxLength={researchTextLimit}
              value={reasoning}
              readOnly={disabled}
              onChange={(e) => setReasoning(e.target.value)}
            />
          </label>
          <label className="grid gap-2">
            {l.argumentConflict}
            <textarea
              className={field}
              required
              maxLength={researchTextLimit}
              value={conflict}
              readOnly={disabled}
              onChange={(e) => setConflict(e.target.value)}
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              isDisabled={disabled || !reasoning.trim() || !conflict.trim()}
              onPress={() =>
                submit({ kind: 'draftArgument', reasoning, conflict })
              }
            >
              {l.argumentSave}
            </Button>
            {draft && (
              <Button
                type="button"
                variant="outline"
                isDisabled={disabled}
                onPress={() => {
                  setReasoning(draft.reasoning);
                  setConflict(draft.conflict);
                  setEditing(false);
                }}
              >
                {l.argumentCancel}
              </Button>
            )}
          </div>
        </>
      ) : (
        draft && (
          <>
            <div className="grid gap-2 whitespace-pre-wrap">
              <strong>
                {draft.stale ? l.argumentPrior : l.argumentReview} ·{' '}
                {l.argumentVersion} {draft.readingRevision}
              </strong>
              <p>{draft.reasoning}</p>
              <p>{draft.conflict}</p>
            </div>
            {review && (
              <div className="grid gap-2">
                {!draft.stale && <strong>{outcome[review.decision]}</strong>}
                <p>{review.rationale}</p>
                <time dateTime={review.at}>
                  {timestamp.format(new Date(review.at))}
                </time>
              </div>
            )}
            <p>{l.argumentLimits}</p>
            {!review && !draft.stale && (
              <label className="grid gap-2">
                {l.argumentRationale}
                <textarea
                  className={field}
                  required
                  maxLength={researchTextLimit}
                  value={rationale}
                  readOnly={disabled}
                  onChange={(e) => setRationale(e.target.value)}
                />
              </label>
            )}
            <div className="flex flex-wrap gap-3">
              {!review &&
                !draft.stale &&
                (['accept', 'reject', 'defer'] as const).map((decision) => (
                  <Button
                    type="button"
                    key={decision}
                    variant={decision === 'accept' ? 'solid' : 'outline'}
                    isDisabled={disabled || !rationale.trim()}
                    onPress={() =>
                      submit({
                        kind: 'decideArgument',
                        draftId: draft.draftId,
                        decision,
                        rationale,
                      })
                    }
                  >
                    {
                      {
                        accept: l.argumentAccept,
                        reject: l.argumentReject,
                        defer: l.argumentDefer,
                      }[decision]
                    }
                  </Button>
                ))}
              <Button
                type="button"
                variant="ghost"
                isDisabled={disabled}
                onPress={() => {
                  setEditing(true);
                  setRationale('');
                }}
              >
                {l.argumentEdit}
              </Button>
            </div>
          </>
        )
      )}
    </section>
  );
}
