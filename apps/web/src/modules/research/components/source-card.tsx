import { newOperationId } from '@folkledger/core/ids';
import type { Question } from '@folkledger/contracts';
import { SourceImage } from './source-image';
import { Button } from '#/components/ui/inputs/button';
import { research } from '#/modules/research/messages';
import { timestamp } from '../lib/timestamp';
import type { useSourceDesk } from '../hooks/use-source-desk';
import { copyFindings } from '../lib/edition';
import { PrintEdition } from './print-edition';
import { ResearchArgument } from './research-argument';
import { SearchHistory } from './search-history';
import { IdentityReview } from './identity-review';
import { CitationDetails } from './citation-details';
import { CorrectionReview } from './correction-review';

type Copy = Question['evidence'][number];
type Props = {
  item: Copy;
  question: Question;
  copies: ReadonlyMap<string, Copy>;
  inspectedPages: Copy[];
  actions: ReturnType<typeof useSourceDesk>['actions'];
};

export function SourceCard({
  item,
  question,
  copies,
  inspectedPages,
  actions,
}: Props) {
  const {
    withdrawalPending,
    disabled,
    send,
    record,
    target,
    confirm,
    setConfirm,
  } = actions;
  const { treeId } = target;
  const source = item.source;
  if (!source) return null;
  const { argument } = source;
  const origin = source.originId && copies.get(source.originId);
  const done = new Set(source.history.map((entry) => entry.action));
  return (
    <article
      id={'copy-' + item.fragmentId}
      tabIndex={-1}
      className="grid min-w-0 gap-4 border-t border-current/20 pt-5 wrap-anywhere"
    >
      <h4 className="font-serif text-2xl">{item.locator}</h4>
      <p>
        {research.source.citation()} · {research.source.version()}{' '}
        {item.sourceRevision} · {item.reading}
      </p>
      <SourceImage
        disabled={disabled}
        refresh={actions.refreshQuestion}
        content={source.content}
        alt={item.locator + ' · ' + item.reading}
      />
      <div className="grid gap-2">
        <h5 className="font-semibold">{research.source.history()}</h5>
        <p>
          {source.acquisition} ·{' '}
          {source.rights === 'private'
            ? research.source.privateCopy()
            : research.source.treeCopy()}
        </p>
        <ol className="grid gap-2">
          {source.history.map((entry) => (
            <li key={entry.action}>
              {research.source.activity[entry.action]()} ·{' '}
              {entry.self ? research.source.currentResearcher() : entry.actorId}{' '}
              ·{' '}
              <time dateTime={entry.at}>
                {timestamp.format(new Date(entry.at))}
              </time>
            </li>
          ))}
        </ol>
        {!done.has('reviewed') && <p>{research.source.noReview()}</p>}
      </div>
      {!source.editions &&
        question.manageSources &&
        copyFindings(item, copies).map((kind) => (
          <a
            key={kind}
            className="underline"
            href={'#details-' + item.fragmentId}
          >
            {research.edition[kind]()}
          </a>
        ))}
      <div id={'details-' + item.fragmentId} tabIndex={-1}>
        <CitationDetails
          refresh={actions.refreshQuestion}
          item={item}
          canWrite={!!question.manageSources}
          copies={copies}
          choices={inspectedPages}
          disabled={disabled}
          save={(change) =>
            void send({
              ...target,
              fragmentId: item.fragmentId,
              operationId: newOperationId(),
              ...change,
            })
          }
        />
      </div>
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
        !withdrawalPending && (
          <IdentityReview
            key={source.identity.dismissed ? 'dismissed' : 'initial'}
            directory={origin}
            index={item}
            comparison={source.identity}
            withdraw={(snapshot, basis) =>
              void send({
                ...target,
                kind: 'withdrawIdentity',
                operationId: newOperationId(),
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
                operationId: newOperationId(),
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
      {origin && argument && source.identity && question.manageSources && (
        <ResearchArgument
          key={argument.version}
          directory={origin}
          index={item}
          argument={argument}
          comparison={source.identity}
          disabled={disabled}
          submit={(change) =>
            void send({
              ...target,
              fragmentId: item.fragmentId,
              originId: origin.fragmentId,
              readingRevision: origin.readingRevision,
              operationId: newOperationId(),
              snapshot: argument.snapshot,
              version: argument.version,
              ...change,
            })
          }
        />
      )}
      {origin && argument && source.editions && question.manageSources && (
        <PrintEdition
          key={source.editions.preview?.snapshot ?? 'archive'}
          index={item}
          directory={origin}
          copies={copies}
          editions={source.editions}
          disabled={disabled}
          print={(id, run) =>
            void actions.printEdition(item.fragmentId, id, run)
          }
          issue={(snapshot) =>
            void send({
              ...target,
              kind: 'issueEdition',
              operationId: newOperationId(),
              fragmentId: item.fragmentId,
              originId: origin.fragmentId,
              readingRevision: origin.readingRevision,
              audience: 'self',
              snapshot,
            })
          }
        />
      )}
      <SearchHistory
        fragmentId={item.fragmentId}
        locator={item.locator}
        source={source}
        disabled={disabled}
        save={(attempt) =>
          void send({
            ...target,
            kind: 'recordSearch',
            fragmentId: item.fragmentId,
            operationId: newOperationId(),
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
              {research.source.markLocated()}
            </Button>
          )}
          {!done.has('inspected') ? (
            <Button
              variant="outline"
              isDisabled={disabled}
              onPress={() => record(item, 'inspected')}
            >
              {research.source.markInspected()}
            </Button>
          ) : (
            !done.has('checked') && (
              <Button
                variant="outline"
                isDisabled={disabled}
                onPress={() => record(item, 'checked')}
              >
                {research.source.markChecked()}
              </Button>
            )
          )}
          {source.owned &&
            (confirm === item.fragmentId ? (
              <>
                <p role="alert" className="basis-full">
                  {research.source.confirmWithdraw()}
                </p>
                <Button
                  variant="outline"
                  isDisabled={disabled}
                  onPress={() => setConfirm(null)}
                >
                  {research.source.keepCopy()}
                </Button>
                <Button
                  isDisabled={disabled}
                  onPress={() => record(item, 'withdrawn')}
                >
                  {research.source.withdrawCopy()}
                </Button>
              </>
            ) : (
              <Button
                variant="outline"
                isDisabled={disabled}
                onPress={() => setConfirm(item.fragmentId)}
              >
                {research.source.withdrawCopy()}
              </Button>
            ))}
        </div>
      )}
    </article>
  );
}
