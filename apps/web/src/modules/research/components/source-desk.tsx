import { Button } from '#/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
import { timestamp } from '../lib/timestamp';
import {
  useSourceDesk,
  type SourceDeskOptions,
} from '../hooks/use-source-desk';
import { SearchHistory } from './search-history';
import { IdentityReview } from './identity-review';
import { CitationDetails } from './citation-details';
import { CorrectionReview } from './correction-review';

export function SourceDesk(props: SourceDeskOptions) {
  const { treeId, question } = props;
  const labels = messages();
  const {
    form,
    feedback,
    notice,
    disabled,
    retry,
    pending,
    confirm,
    setConfirm,
    send,
    attach,
    record,
    target,
  } = useSourceDesk(props);
  const copies = new Map(
    question.evidence.map((copy) => [copy.fragmentId, copy]),
  );
  const inspectedPages = question.evidence.filter(
    (copy) =>
      copy.source?.directory &&
      copy.source.history.some((entry) => entry.action === 'inspected'),
  );
  return (
    <section className="grid min-w-0 gap-5 font-sans text-sm">
      {question.manageSources && (
        <form
          ref={form}
          method="post"
          className="grid min-w-0 gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void attach(new FormData(event.currentTarget));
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
                    onPress={() => record(item, 'located')}
                  >
                    {labels.markLocated}
                  </Button>
                )}
                {!done.has('inspected') ? (
                  <Button
                    variant="outline"
                    isDisabled={disabled}
                    onPress={() => record(item, 'inspected')}
                  >
                    {labels.markInspected}
                  </Button>
                ) : (
                  !done.has('checked') && (
                    <Button
                      variant="outline"
                      isDisabled={disabled}
                      onPress={() => record(item, 'checked')}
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
                        onPress={() => record(item, 'withdrawn')}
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
