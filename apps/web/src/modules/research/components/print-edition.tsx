import { useId, useState } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { historicalView } from '@folkledger/core';
import { Button } from '#/components/ui/inputs/button';
import { research } from '../messages';
import {
  changes,
  findings,
  references,
  type Copy,
  type Editions,
  type Report,
} from '../lib/edition';
import { HistoricalDetails } from './citation-details';

const m = research.edition;

const editionDate = new Intl.DateTimeFormat('en-US', {
  calendar: 'gregory',
  dateStyle: 'medium',
  timeStyle: 'long',
  timeZone: 'UTC',
});

function when(at: string) {
  return <time dateTime={at}>{editionDate.format(new Date(at))}</time>;
}

export function EditionSheet({
  report,
  at,
  stale = false,
}: {
  report: Report;
  at?: string;
  stale?: boolean;
}) {
  const prefix = useId();
  const contributors = Array.from(
    new Set(
      [...report.page.credits, ...report.indexCopy.credits]
        .map((c) => c.actor)
        .filter((actor) => actor !== report.reviewer),
    ),
  );
  const credit = (actor: string) =>
    actor === report.reviewer
      ? m.author()
      : m.contributor() + ' ' + (contributors.indexOf(actor) + 1);
  const refs = references(report, ['page', 'indexCopy', 'page', 'indexCopy']);
  function cite(position: number) {
    const ref = refs[position]!;
    return (
      <sup>
        <a
          className="underline"
          id={prefix + '-use-' + ref.anchor}
          href={'#' + prefix + '-note-' + ref.anchor}
          aria-label={m.reference() + ' ' + ref.number}
        >
          [{ref.number}]
        </a>
      </sup>
    );
  }
  return (
    <section
      className="edition-sheet min-w-0 space-y-5 wrap-anywhere"
      dir="auto"
    >
      <header className="space-y-2 border-b border-current/25 pb-4">
        <p className="text-sm font-semibold">
          {m.archive({
            place: report.context.place,
            year: report.context.date,
          })}{' '}
          · {m.audience()}
        </p>
        <h5 className="font-serif text-3xl">{report.title}</h5>
        <p>
          {m.revision()} {report.revision} · {report.template} · {report.format}
        </p>
        {at && (
          <p>
            {m.issuedAt()} · {when(at)}
          </p>
        )}
        {stale && <p className="font-semibold">{m.prior()}</p>}
      </header>
      <div className="space-y-2">
        <h6 className="font-serif text-xl">
          {m.accepted({ occupation: report.context.occupation })}
        </h6>
        <p>
          {m.page()} · <bdi>{report.page.wording}</bdi> {cite(0)}
        </p>
        <p>
          {m.reading()} {report.readingRevision} · <bdi>{report.reading}</bdi>
        </p>
        <HistoricalDetails view={historicalView(report.context, 'en-US')} />
        <p>
          {m.lead()} · {report.context.leads.join(' · ')}
        </p>
        <p>{research.argument.knowledge()}</p>
      </div>
      <div className="space-y-2">
        <h6 className="font-serif text-xl">{m.conflict()}</h6>
        <p>
          {m.index()} · <bdi>{report.indexCopy.wording}</bdi> {cite(1)}
        </p>
        <p>{m.oneOrigin()}</p>
        {report.contrary.map((row) => (
          <p key={row.id}>
            {row.locator} · {row.wording}
          </p>
        ))}
        <p>{m.limits()}</p>
      </div>
      <div className="space-y-2 whitespace-pre-wrap">
        <h6 className="font-serif text-xl">{m.note()}</h6>
        <p dir="auto">
          {report.argument} {cite(2)}
        </p>
        <p dir="auto">
          {report.conflict} {cite(3)}
        </p>
        <p dir="auto">{report.reason}</p>
        <p className="text-sm">
          {m.credit()} {credit(report.reviewer)} · {when(report.reviewed)}
        </p>
      </div>
      <div className="space-y-3">
        <h6 className="font-serif text-xl">{m.steps()}</h6>
        {report.searches.map((entry) => (
          <div key={entry.id} className="break-inside-avoid">
            <p className="font-semibold">
              {entry.collection} · {research.search.outcome[entry.outcome]()}
            </p>
            <p>
              {when(entry.at)} · {entry.coverage} · {entry.restriction}
            </p>
            <p>{entry.next}</p>
          </div>
        ))}
        <p>{research.argument.gap()}</p>
      </div>
      <footer className="space-y-3 border-t border-current/25 pt-4 text-sm">
        <h6 className="font-serif text-xl">{m.notes()}</h6>
        <ol className="list-decimal space-y-3 ps-5">
          {refs.map(({ copy, source, anchor, number, full }) => (
            <li tabIndex={-1} key={anchor} id={prefix + '-note-' + anchor}>
              {full ? (
                <>
                  <p>
                    {m.archive({
                      place: report.context.place,
                      year: report.context.date,
                    })}{' '}
                    · {copy.locator} · {research.source.version()}{' '}
                    {copy.revision} · {copy.access}
                  </p>
                  <p>
                    {copy.rights === 'private'
                      ? research.source.privateCopy()
                      : research.source.treeCopy()}
                  </p>
                  {copy.credits.map((c) => (
                    <p key={c.action}>
                      {research.source.activity[c.action]()} · {credit(c.actor)}{' '}
                      · {when(c.at)}
                    </p>
                  ))}
                  {!copy.credits.some((c) => c.action === 'reviewed') && (
                    <p>{research.source.noReview()}</p>
                  )}
                </>
              ) : (
                <a
                  className="underline"
                  href={'#' + prefix + '-note-' + source + '-full'}
                >
                  {copy.locator}
                </a>
              )}{' '}
              <a
                className="underline print:hidden"
                href={'#' + prefix + '-use-' + anchor}
              >
                {m.back()} {number}
              </a>
            </li>
          ))}
        </ol>
      </footer>
    </section>
  );
}

type Props = {
  directory: Copy;
  index: Copy;
  copies: ReadonlyMap<string, Copy>;
  editions: Editions;
  disabled: boolean;
  issue: (snapshot: string) => void;
  print: (id: string, run: () => void) => void;
};

export function PrintEdition({
  directory,
  index,
  copies,
  editions,
  disabled,
  issue,
  print,
}: Props) {
  const [open, setOpen] = useState(false);
  const [printing, setPrinting] = useState<Editions['issued'][number]>();
  const { preview, issued } = editions;
  const issues = findings(copies, directory.fragmentId, index.fragmentId);
  const previous = issued[0];
  const canIssue =
    preview &&
    !issued.some((row) => !row.stale) &&
    !issues.some((row) => row.kind === 'missing' || row.kind === 'unsupported');
  function run(row: Editions['issued'][number]) {
    flushSync(() => setPrinting(row));
    window.addEventListener('afterprint', () => setPrinting(undefined), {
      once: true,
    });
    window.print();
  }
  return (
    <section className="edition-panel grid min-w-0 gap-4 rounded-xl border border-current/20 p-4">
      <header className="space-y-2">
        <h5 className="font-serif text-2xl">{m.title()}</h5>
        <strong>{m.audience()}</strong>
        <p>{m.scope()}</p>
      </header>
      {issues.length > 0 && (
        <div>
          <p className="font-semibold">{m.review()}</p>
          <ul className="space-y-2">
            {issues.map(({ id, kind }) => (
              <li key={id + kind}>
                <a className="underline" href={'#copy-' + id}>
                  {m[kind]()} · {copies.get(id)?.locator}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {!preview && <p>{m.blocked()}</p>}
      {canIssue && preview && (
        <>
          <Button
            type="button"
            className="justify-self-start"
            variant="outline"
            isDisabled={disabled}
            aria-expanded={open}
            onPress={() => setOpen(!open)}
          >
            {open ? m.close() : m.preview()}
          </Button>
          {open && (
            <>
              {previous && (
                <p>
                  {m.changes()} ·{' '}
                  {changes(previous.report, preview.report)
                    .map((key) => m[key]())
                    .join(' · ')}
                </p>
              )}
              <EditionSheet report={preview.report} />
              <Button
                type="button"
                className="justify-self-start"
                isDisabled={disabled}
                onPress={() => issue(preview.snapshot)}
              >
                {m.issue()}
              </Button>
            </>
          )}
        </>
      )}
      {issued.length > 0 && <h6 className="font-semibold">{m.history()}</h6>}
      {issued.map((row) => (
        <details key={row.id} className="min-w-0 space-y-4">
          <summary className="cursor-pointer underline">
            {when(row.at)}
            {row.stale ? ' · ' + m.stale() : ''}
          </summary>
          <EditionSheet report={row.report} at={row.at} stale={row.stale} />
          {!row.stale && (
            <Button
              type="button"
              isDisabled={disabled}
              onPress={() => print(row.id, () => run(row))}
            >
              {m.print()}
            </Button>
          )}
        </details>
      ))}
      {printing &&
        createPortal(
          <div className="edition-print hidden">
            <EditionSheet report={printing.report} at={printing.at} />
          </div>,
          document.body,
        )}
    </section>
  );
}
