import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import type {
  Question,
  ResearchInput,
  SourceCommand,
} from '@folkledger/contracts';
import { Button } from '#/oakoss/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import { initialDisplay } from '#/i18n/display';
import { readOutcome } from './outcome';
import { CitationDetails } from './citation-details';
import { submitResearch } from './research.functions';

type Props = {
  treeId: string;
  question: Question;
  onChange: (value: Question) => void;
  onDenied: () => void;
};

const timestamp = new Intl.DateTimeFormat(initialDisplay.region, {
  dateStyle: 'medium',
  timeStyle: 'long',
  timeZone: initialDisplay.timeZone,
});

export function SourceDesk({ treeId, question, onChange, onDenied }: Props) {
  const labels = messages();
  const hydrated = useHydrated();
  const form = useRef<HTMLFormElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const active = useRef<AbortController | null>(null);
  const [retry, setRetry] = useState<SourceCommand | null>(null);
  const [notice, setNotice] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const disabled = !hydrated || pending || !!retry;
  const copies = new Map(
    question.evidence.map((copy) => [copy.fragmentId, copy]),
  );
  const inspectedPages = question.evidence.filter(
    (copy) =>
      copy.source?.directory &&
      copy.source.history.some((entry) => entry.action === 'inspected'),
  );
  const target = {
    treeId,
    questionId: question.questionId,
    questionRevision: question.revision,
    sourceRevision: 1,
  };
  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (notice) feedback.current?.focus();
  }, [notice]);

  async function send(command: SourceCommand) {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setPending(true);
    setNotice('');
    const submit = (data: ResearchInput) =>
      submitResearch({
        data,
        signal: controller.signal,
      })
        .then(readOutcome)
        .catch(() => ({ status: 'unavailable' }) as const);
    const outcome = await submit(command);
    if (controller.signal.aborted) return;
    setConfirm(null);
    if (outcome.status === 'stale') {
      onChange({ ...question, evidence: [], nextAction: 'attachEvidence' });
      const current = await submit({
        kind: 'readQuestion',
        treeId,
        questionId: question.questionId,
      });
      if (controller.signal.aborted) return;
      if (
        current.status !== 'read' ||
        current.question.questionId !== question.questionId
      ) {
        onDenied();
        return;
      }
      active.current = null;
      setPending(false);
      setRetry(null);
      onChange(current.question);
      setNotice(labels.sourceRefreshed);
      return;
    }
    active.current = null;
    setPending(false);
    if (outcome.status === 'denied') {
      onDenied();
      return;
    }
    if (outcome.status === 'invalid') {
      setRetry(null);
      setNotice(
        outcome.issue === 'invalidInput'
          ? command.kind === 'recordReading'
            ? labels.wrongName
            : labels.badCopy
          : labels.sourceChanged,
      );
      return;
    }
    if (
      (outcome.status === 'applied' || outcome.status === 'alreadyApplied') &&
      'question' in outcome &&
      outcome.operationId === command.operationId &&
      outcome.question.questionId === question.questionId
    ) {
      setRetry(null);
      if (command.kind === 'attachSource') form.current?.reset();
      onChange(outcome.question);
      setNotice(
        command.kind === 'recordSearch'
          ? labels.searchSaved
          : labels.sourceSaved,
      );
      return;
    }
    setRetry(command);
    setNotice(labels.sourceRetry);
  }

  return (
    <section className="grid min-w-0 gap-5 font-sans text-sm">
      {question.manageSources && (
        <form
          ref={form}
          method="post"
          className="grid min-w-0 gap-4"
          onSubmit={async (event) => {
            event.preventDefault();
            if (disabled || active.current) return;
            const values = new FormData(event.currentTarget);
            const file = values.get('copy');
            const acquisition = values.get('acquisition');
            const rights = values.get('rights');
            if (
              !(file instanceof File) ||
              !file.size ||
              file.size > 3072 ||
              typeof acquisition !== 'string' ||
              !acquisition.trim() ||
              (rights !== 'private' && rights !== 'tree')
            ) {
              setNotice(labels.badCopy);
              return;
            }
            const controller = new AbortController();
            active.current = controller;
            setPending(true);
            const bytes = await file.arrayBuffer().catch(() => null);
            if (controller.signal.aborted) return;
            active.current = null;
            if (!bytes) {
              setPending(false);
              setNotice(labels.badCopy);
              return;
            }
            await send({
              ...target,
              kind: 'attachSource',
              operationId: crypto.randomUUID(),
              content: btoa(String.fromCharCode(...new Uint8Array(bytes))),
              acquisition,
              rights,
            });
          }}
        >
          <label className="grid min-w-0 gap-2 font-semibold">
            {labels.sourceFile}
            <input
              aria-describedby="source-help"
              className="w-full min-w-0 rounded-lg border p-3 font-normal file:me-3 file:underline"
              type="file"
              accept=".svg"
              name="copy"
              required
              disabled={disabled}
            />
          </label>
          <p id="source-help">{labels.sourceHint}</p>
          <label className="grid gap-2 font-semibold">
            {labels.acquisition}
            <input
              className="min-w-0 rounded-lg border bg-white p-3 font-normal"
              name="acquisition"
              required
              maxLength={512}
              autoComplete="off"
              readOnly={disabled}
            />
          </label>
          <label className="grid gap-2 font-semibold">
            {labels.useRights}
            <select
              className="rounded-lg border bg-white p-3 font-normal"
              name="rights"
              disabled={disabled}
            >
              <option value="private">{labels.privateCopy}</option>
              <option value="tree">{labels.treeCopy}</option>
            </select>
          </label>
          <Button
            type="submit"
            className="justify-self-start"
            isDisabled={disabled}
          >
            {labels.addCopy}
          </Button>
        </form>
      )}
      <p ref={feedback} tabIndex={-1} role="status" className="empty:hidden">
        {pending ? labels.sourcePending : notice}
      </p>
      {retry && (
        <Button
          type="button"
          isDisabled={pending}
          onPress={() => void send(retry)}
        >
          {labels.retry}
        </Button>
      )}
      {question.evidence.map((item) => {
        const source = item.source;
        if (!source) return null;
        const done = new Set(source.history.map((entry) => entry.action));
        function record(
          action: 'located' | 'inspected' | 'checked' | 'withdrawn',
        ) {
          if (action === 'withdrawn') {
            // The withdrawal may commit even when its acknowledgement is lost.
            const evidence = question.evidence.filter(
              (copy) => copy.fragmentId !== item.fragmentId,
            );
            onChange({
              ...question,
              evidence,
              nextAction: evidence.length ? 'reviewEvidence' : 'attachEvidence',
            });
          }
          void send({
            ...target,
            kind: 'recordActivity',
            fragmentId: item.fragmentId,
            sourceRevision: item.sourceRevision,
            operationId: crypto.randomUUID(),
            action,
          });
        }
        return (
          <article
            key={item.fragmentId}
            className="grid min-w-0 gap-4 border-t border-current/20 pt-5 wrap-anywhere"
          >
            <h4 className="font-serif text-2xl">{item.locator}</h4>
            <p>
              {labels.sourceCitation} · {labels.sourceVersion}{' '}
              {item.sourceRevision} · {item.reading}
            </p>
            <img
              className="w-full"
              src={'data:image/svg+xml;base64,' + source.content}
              alt={item.locator + ' · ' + item.reading}
            />
            <div className="grid gap-2">
              <h5 className="font-semibold">{labels.sourceHistory}</h5>
              <p>
                {source.acquisition} ·{' '}
                {source.rights === 'private'
                  ? labels.privateCopy
                  : labels.treeCopy}
              </p>
              <ol className="grid gap-2">
                {source.history.map((entry) => (
                  <li key={entry.action}>
                    {labels[entry.action]} ·{' '}
                    {entry.self ? labels.currentResearcher : entry.actorId} ·{' '}
                    <time dateTime={entry.at}>
                      {timestamp.format(new Date(entry.at))}
                    </time>
                  </li>
                ))}
              </ol>
              {!done.has('reviewed') && <p>{labels.noReview}</p>}
            </div>
            <CitationDetails
              item={item}
              canWrite={!!question.manageSources}
              copies={copies}
              choices={inspectedPages}
              disabled={disabled}
              save={(change) =>
                void send({
                  ...target,
                  fragmentId: item.fragmentId,
                  operationId: crypto.randomUUID(),
                  ...change,
                })
              }
            />
            <SearchHistory
              source={source}
              disabled={disabled}
              save={(attempt) =>
                void send({
                  ...target,
                  kind: 'recordSearch',
                  fragmentId: item.fragmentId,
                  operationId: crypto.randomUUID(),
                  attempt,
                })
              }
            />
            {question.manageSources && (
              <div className="flex flex-wrap gap-3">
                {!done.has('located') && (
                  <Button
                    variant="outline"
                    isDisabled={disabled}
                    onPress={() => record('located')}
                  >
                    {labels.markLocated}
                  </Button>
                )}
                {!done.has('inspected') ? (
                  <Button
                    variant="outline"
                    isDisabled={disabled}
                    onPress={() => record('inspected')}
                  >
                    {labels.markInspected}
                  </Button>
                ) : (
                  !done.has('checked') && (
                    <Button
                      variant="outline"
                      isDisabled={disabled}
                      onPress={() => record('checked')}
                    >
                      {labels.markChecked}
                    </Button>
                  )
                )}
                {source.owned &&
                  (confirm === item.fragmentId ? (
                    <>
                      <p role="alert" className="basis-full">
                        {labels.confirmWithdraw}
                      </p>
                      <Button
                        variant="outline"
                        isDisabled={disabled}
                        onPress={() => setConfirm(null)}
                      >
                        {labels.keepCopy}
                      </Button>
                      <Button
                        isDisabled={disabled}
                        onPress={() => record('withdrawn')}
                      >
                        {labels.withdrawCopy}
                      </Button>
                    </>
                  ) : (
                    <Button
                      variant="outline"
                      isDisabled={disabled}
                      onPress={() => setConfirm(item.fragmentId)}
                    >
                      {labels.withdrawCopy}
                    </Button>
                  ))}
              </div>
            )}
          </article>
        );
      })}
    </section>
  );
}

type Source = NonNullable<Question['evidence'][number]['source']>;
type Choice = NonNullable<Source['choices']>[number];

function SearchHistory({
  source,
  disabled,
  save,
}: {
  source: Source;
  disabled: boolean;
  save: (attempt: Choice['attempt']) => void;
}) {
  const labels = messages();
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
          {labels.searchTerms} · {entry.terms}
        </p>
        <p>
          {entry.coverage} · {entry.restriction}
        </p>
        <p>
          {labels.searchNext} · {entry.nextStep}
        </p>
      </div>
    );
  }
  return (
    <section className="grid min-w-0 gap-4">
      <h5 className="font-semibold">{labels.searchLog}</h5>
      {attempts.length > 0 && (
        <ol className="grid gap-4">
          {attempts.map((entry, index) => (
            <li key={index} className="grid gap-2 border-s-2 ps-3">
              <strong>
                {entry.collection} · {labels[entry.outcome]}
              </strong>
              <time dateTime={entry.at}>
                {timestamp.format(new Date(entry.at))}
              </time>
              {details(entry)}
              {entry.outcome === 'inaccessible' && (
                <p className="font-semibold">{labels.searchGap}</p>
              )}
              {entry.outcome === 'noResults' && <p>{labels.partialSearch}</p>}
            </li>
          ))}
        </ol>
      )}
      {choice && (
        <details className="min-w-0">
          <summary className="cursor-pointer py-2 underline">
            {labels.logAttempt}
          </summary>
          <div className="grid min-w-0 gap-4 pt-2">
            <label className="grid min-w-0 gap-2 font-semibold">
              {labels.attemptLabel}
              <select
                className="w-full min-w-0 rounded-lg border bg-white p-3 font-normal"
                disabled={disabled}
                value={choice.attempt}
                onChange={(event) => setSelection(event.target.value)}
              >
                {choices.map((entry) => (
                  <option key={entry.attempt} value={entry.attempt}>
                    {entry.collection} · {labels[entry.outcome]}
                  </option>
                ))}
              </select>
            </label>
            <strong>
              {choice.collection} · {labels[choice.outcome]}
            </strong>
            {details(choice)}
            <Button
              className="justify-self-start"
              variant="outline"
              isDisabled={disabled}
              onPress={() => save(choice.attempt)}
            >
              {labels.saveAttempt}
            </Button>
          </div>
        </details>
      )}
    </section>
  );
}
