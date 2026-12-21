import {
  researchTextLimit,
  type Question,
  type ResearchCommand,
  type SourceCommand,
} from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import { timestamp } from '../lib/timestamp';

type Edit = Extract<ResearchCommand, { kind: 'proposeCorrection' }>;
type Copy = Question['evidence'][number];

export function CorrectionReview({
  item,
  question,
  treeId,
  choices,
  disabled,
  send,
}: {
  item: Copy;
  question: Question;
  treeId: string;
  choices: Copy[];
  disabled: boolean;
  send: (command: SourceCommand | Edit) => void;
}) {
  const labels = messages();
  const directory = item.source?.directory;
  if (!directory?.observation) return null;
  const { fragmentId, sourceRevision, readingRevision, locator } = item;
  const base = { treeId, fragmentId, sourceRevision, readingRevision };
  const target = {
    ...base,
    questionId: question.questionId,
    questionRevision: question.revision,
  };
  const candidates = choices.filter(
    (c) => c.fragmentId !== fragmentId && !c.source?.directory?.anchorReview,
  );
  const states = {
    pending: labels.correctionPending,
    accepted: labels.correctionAccepted,
    declined: labels.correctionDeclined,
    stale: labels.correctionStale,
  };
  const writable = question.manageSources && !directory.anchorReview;
  return (
    <section className="grid min-w-0 gap-4">
      <h5 className="font-semibold">
        {labels.correctionTitle} · {labels.correctedVersion} {readingRevision}
      </h5>
      {directory.anchorReview && (
        <p className="border-s-2 ps-3">{labels.anchorReview}</p>
      )}
      {directory.corrections?.map((p) => {
        const review = (decision: 'accept' | 'decline') =>
          send({
            ...target,
            kind: 'reviewCorrection',
            decision,
            operationId: crypto.randomUUID(),
            proposalId: p.proposalId,
            original: p.original,
            proposedText: p.proposedText,
            locator: p.locator,
            readingRevision: p.base,
          });
        return (
          <div
            key={p.proposalId}
            id={'correction-' + p.proposalId}
            tabIndex={-1}
            role="group"
            aria-label={states[p.state]}
            className="grid min-w-0 gap-3 rounded-lg border p-4"
          >
            <p className="font-semibold">
              {states[p.state]} · {p.locator} · {labels.correctedVersion}{' '}
              {p.base}
            </p>
            <dl className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt>{labels.correctionBefore}</dt>
                <dd className="whitespace-pre-wrap font-serif text-xl">
                  <del>{p.original}</del>
                </dd>
              </div>
              <div>
                <dt>{labels.correctionAfter}</dt>
                <dd className="whitespace-pre-wrap font-serif text-xl">
                  <ins>{p.proposedText}</ins>
                </dd>
              </div>
            </dl>
            <p className="whitespace-pre-wrap">{p.reason}</p>
            <p>
              {p.actorId} ·{' '}
              <time dateTime={p.at}>{timestamp.format(new Date(p.at))}</time>
            </p>
            {p.review && (
              <p>
                {labels.reviewBy} {p.review.actorId} ·{' '}
                <time dateTime={p.review.at}>
                  {timestamp.format(new Date(p.review.at))}
                </time>
                {p.review.solo && <> · {labels.soloReview}</>}
              </p>
            )}
            {writable && p.state === 'pending' && (
              <>
                <p>
                  {labels.compareScan} {labels.unchangedIndex}
                </p>
                <div className="flex flex-wrap gap-3 pt-1">
                  <Button
                    isDisabled={disabled}
                    onPress={() => review('accept')}
                  >
                    {labels.acceptCorrection}
                  </Button>
                  <Button
                    variant="outline"
                    isDisabled={disabled}
                    onPress={() => review('decline')}
                  >
                    {labels.declineCorrection}
                  </Button>
                </div>
              </>
            )}
          </div>
        );
      })}
      {writable &&
        !directory.corrections?.some((p) => p.state === 'pending') && (
          <details key={directory.corrections?.length}>
            <summary className="cursor-pointer py-2 font-semibold">
              {labels.correctReading}
            </summary>
            <form
              method="post"
              className="grid min-w-0 gap-3 pt-2"
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                if (!disabled)
                  send({
                    ...base,
                    kind: 'proposeCorrection',
                    operationId: crypto.randomUUID(),
                    locator,
                    proposedText: String(form.get('name')),
                    reason: String(form.get('reason')),
                  });
              }}
            >
              <label className="grid min-w-0 gap-2">
                {labels.correctName}
                <input
                  className="min-w-0 rounded-lg border bg-white p-3"
                  name="name"
                  required
                  disabled={disabled}
                  maxLength={128}
                />
              </label>
              <label className="grid min-w-0 gap-2">
                {labels.correctReason}
                <textarea
                  className="min-w-0 rounded-lg border bg-white p-3"
                  name="reason"
                  required
                  disabled={disabled}
                  maxLength={researchTextLimit}
                />
              </label>
              <Button
                type="submit"
                className="justify-self-start"
                isDisabled={disabled}
              >
                {labels.submitCorrection}
              </Button>
            </form>
          </details>
        )}
      <h6 className="font-semibold">{labels.draftSupport}</h6>
      {directory.pendingRefresh && question.manageSources && (
        <>
          <p>{labels.refreshNote}</p>
          <Button
            variant="outline"
            className="justify-self-start"
            isDisabled={disabled}
            onPress={() => {
              if (directory.pendingRefresh)
                send({
                  kind: 'refreshSupport',
                  treeId,
                  fragmentId,
                  sourceRevision,
                  questionId: question.questionId,
                  questionRevision: question.revision,
                  operationId: directory.pendingRefresh,
                });
            }}
          >
            {labels.refreshSupport}
          </Button>
        </>
      )}
      <ul className="grid gap-3">
        {directory.drafts?.map((d) => (
          <li key={d.label} className="grid gap-1 border-s-2 ps-3">
            <strong>
              {d.label === 'occupation'
                ? labels.occupationDraft
                : labels.identityDraft}
            </strong>
            <span>
              {directory.anchorReview
                ? labels.anchorStale
                : d.stale
                  ? labels.supportStale
                  : labels.supportCurrent}
            </span>
            {d.independent && <span>{labels.independentSupport}</span>}
          </li>
        ))}
      </ul>
      {writable && item.source?.owned && candidates.length > 0 && (
        <details>
          <summary className="cursor-pointer py-2">
            {labels.replaceScan}
          </summary>
          <form
            className="grid min-w-0 gap-3"
            method="post"
            onSubmit={(event) => {
              event.preventDefault();
              if (!disabled)
                send({
                  ...target,
                  kind: 'replaceScan',
                  operationId: crypto.randomUUID(),
                  replacementId: String(
                    new FormData(event.currentTarget).get('replacement'),
                  ),
                });
            }}
          >
            <label className="grid min-w-0 gap-2">
              {labels.chooseScan}
              <select
                name="replacement"
                required
                defaultValue=""
                disabled={disabled}
                className="w-full rounded-lg border p-3"
              >
                <option value="" disabled>
                  {labels.chooseScan}
                </option>
                {candidates.map((copy) => (
                  <option key={copy.fragmentId} value={copy.fragmentId}>
                    {copy.source?.acquisition} · {copy.locator}
                  </option>
                ))}
              </select>
            </label>
            <Button
              type="submit"
              isDisabled={disabled}
              className="justify-self-start"
            >
              {labels.confirmScan}
            </Button>
          </form>
        </details>
      )}
    </section>
  );
}
