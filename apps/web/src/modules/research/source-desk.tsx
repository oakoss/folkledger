import { useEffect, useRef, useState } from 'react';
import { useHydrated } from '@tanstack/react-router';
import type {
  Question,
  ResearchInput,
  SourceCommand,
} from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import { timestamp } from './timestamp';
import { SearchHistory } from './search-history';
import { IdentityReview } from './identity-review';
import { readOutcome } from './outcome';
import { CitationDetails } from './citation-details';
import { CorrectionReview, type Edit } from './correction-review';
import { submitResearch } from './research.functions';

type Action =
  | SourceCommand
  | Edit
  | Extract<ResearchInput, { kind: 'checkWithdrawal' }>;
type Props = {
  treeId: string;
  question: Question;
  onChange: (value: Question) => void;
  onDenied: () => void;
};

export function SourceDesk({ treeId, question, onChange, onDenied }: Props) {
  const labels = messages();
  const hydrated = useHydrated();
  const form = useRef<HTMLFormElement>(null);
  const feedback = useRef<HTMLParagraphElement>(null);
  const reviewTarget = useRef<string | null>(null);
  const active = useRef<AbortController | null>(null);
  const [retry, setRetry] = useState<Action | null>(null);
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
    if (!notice) return;
    const review = reviewTarget.current;
    reviewTarget.current = null;
    (review
      ? (document.getElementById(review) ?? feedback.current)
      : feedback.current
    )?.focus();
  }, [notice]);

  async function send(command: Action) {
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
    const proposed =
      command.kind === 'proposeCorrection' &&
      'proposalId' in outcome &&
      outcome.operationId === command.operationId;
    if (outcome.status === 'stale' || proposed) {
      if (!proposed)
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
      if (proposed) reviewTarget.current = 'correction-' + outcome.proposalId;
      setNotice(
        proposed && outcome.status === 'applied'
          ? labels.proposalSaved
          : command.kind === 'checkWithdrawal' ||
              command.kind === 'withdrawIdentity'
            ? labels.identityStale
            : labels.sourceRefreshed,
      );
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
      const invalid: Partial<Record<Action['kind'], string>> = {
        proposeCorrection: labels.invalidCorrection,
        recordReading: labels.wrongName,
        attachSource: labels.badCopy,
      };
      setNotice(
        outcome.issue === 'invalidInput'
          ? (invalid[command.kind] ?? labels.sourceChanged)
          : labels.sourceChanged,
      );
      return;
    }
    if (command.kind === 'checkWithdrawal') {
      if (
        outcome.status === 'read' &&
        outcome.question.questionId === question.questionId
      ) {
        setRetry(null);
        onChange(outcome.question);
        setNotice(labels.identityCurrent);
      } else {
        setRetry(command);
        setNotice(labels.sourceRetry);
      }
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
          : command.kind === 'withdrawIdentity'
            ? labels.identitySaved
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
        const origin = source.originId && copies.get(source.originId);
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
            id={'copy-' + item.fragmentId}
            tabIndex={-1}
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
            {source.directory?.observation && (
              <CorrectionReview
                item={item}
                question={question}
                treeId={treeId}
                disabled={disabled}
                choices={inspectedPages}
                send={(command) => void send(command)}
              />
            )}
            {origin &&
              source.identity &&
              question.manageSources &&
              retry?.kind !== 'withdrawIdentity' && (
                <IdentityReview
                  key={source.identity.dismissed ? 'dismissed' : 'initial'}
                  directory={origin}
                  index={item}
                  comparison={source.identity}
                  withdraw={(snapshot, basis) =>
                    void send({
                      ...target,
                      kind: 'withdrawIdentity',
                      operationId: crypto.randomUUID(),
                      fragmentId: item.fragmentId,
                      originId: origin.fragmentId,
                      readingRevision: origin.readingRevision,
                      snapshot,
                      basis,
                    })
                  }
                  disabled={disabled}
                  decide={(decision, basis) =>
                    void send({
                      ...target,
                      kind: 'reviewIdentity',
                      operationId: crypto.randomUUID(),
                      fragmentId: item.fragmentId,
                      originId: origin.fragmentId,
                      readingRevision: origin.readingRevision,
                      decision,
                      basis,
                    })
                  }
                  check={(snapshot) =>
                    void send({
                      kind: 'checkWithdrawal',
                      treeId,
                      questionId: question.questionId,
                      fragmentId: item.fragmentId,
                      snapshot,
                    })
                  }
                />
              )}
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
