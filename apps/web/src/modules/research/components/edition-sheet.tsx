import { useId } from 'react';
import { historicalView } from '@folkledger/core';
import { research } from '../messages';
import { references, type Report } from '../lib/edition';
import { HistoricalDetails } from './citation-details';

const m = research.edition;

const editionDate = new Intl.DateTimeFormat('en-US', {
  calendar: 'gregory',
  dateStyle: 'medium',
  timeStyle: 'long',
  timeZone: 'UTC',
});

export function when(at: string) {
  return <time dateTime={at}>{editionDate.format(new Date(at))}</time>;
}

export function EditionSheet({
  report,
  at,
  standalone = false,
  stale = false,
}: {
  report: Report;
  at?: string;
  stale?: boolean;
  standalone?: boolean;
}) {
  const id = useId();
  const prefix = standalone ? 'report' : id;
  const Title = standalone ? 'h1' : 'h5';
  const Heading = standalone ? 'h2' : 'h6';
  const Item = standalone ? 'h3' : 'strong';
  const archive = m.archive({
    place: report.context.place,
    year: report.context.date,
  });
  const next = Array.from(
    new Set(
      report.searches
        .filter(
          (entry) =>
            entry.outcome === 'inaccessible' ||
            entry.outcome === 'noResults' ||
            entry.outcome === 'unexamined',
        )
        .map((entry) => entry.next),
    ),
  );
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
      <sup className="align-baseline static text-[1em]">
        <a
          className="underline"
          id={prefix + '-use-' + ref.anchor}
          href={'#' + prefix + '-note-' + ref.anchor}
          aria-label={
            m.reference() + ' ' + ref.number + ' · ' + ref.copy.locator
          }
        >
          [{ref.number} · {ref.copy.locator}]
        </a>
      </sup>
    );
  }
  return (
    <article
      className="edition-sheet min-w-0 space-y-5 wrap-anywhere"
      lang="en-US"
    >
      <header className="space-y-3">
        <p className="edition-label font-semibold">
          {archive} · {m.audience()}
        </p>
        <Title className="font-serif text-3xl">
          <bdi>{report.title}</bdi>
        </Title>
        {stale && (
          <p className="font-semibold">
            {report.template === 'reed-v1' ? m.earlier() : m.prior()}
          </p>
        )}
        <p className="edition-lead border-s-4 ps-3">
          <strong>{m.conclusion()}</strong>
          <br />
          {m.summary({
            name: report.reading,
            occupation: report.context.occupation,
          })}
        </p>
      </header>
      <div className="space-y-2">
        <Heading className="font-serif text-xl">
          {m.accepted({ occupation: report.context.occupation })}
        </Heading>
        <p>
          {m.page()} · <bdi>{report.page.wording}</bdi> {cite(0)}
        </p>
        <p>
          {m.reading()} {report.readingRevision} · <bdi>{report.reading}</bdi>
        </p>
        <HistoricalDetails view={historicalView(report.context, 'en-US')} />
        <p>{research.argument.knowledge()}</p>
      </div>
      <div className="space-y-2">
        <Heading className="font-serif text-xl">{m.conflict()}</Heading>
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
        <Heading className="font-serif text-xl">{m.note()}</Heading>
        <p dir="auto">
          {report.argument} {cite(2)}
        </p>
        <p dir="auto">
          {report.conflict} {cite(3)}
        </p>
        <p>
          <strong>{m.decision()}</strong> · <bdi>{report.reason}</bdi>
        </p>
      </div>
      <section className="space-y-3">
        <p className="edition-label font-semibold">
          {archive} · {m.study()}
        </p>
        <Heading className="font-serif text-xl">{m.next()}</Heading>
        <p className="edition-lead border-s-4 ps-3">
          <strong>{m.lead()}</strong> · {report.context.leads.join(' · ')}
        </p>
        {next.map((step) => (
          <p key={step}>{step}</p>
        ))}
        <p>{research.argument.gap()}</p>
        <Heading className="font-serif text-xl">{m.historyTitle()}</Heading>
        <ol className="space-y-3 list-decimal ps-5">
          {report.searches.map((entry, i) => (
            <li key={entry.id}>
              <Item>
                {entry.collection} · {research.search.outcome[entry.outcome]()}
              </Item>
              <p>
                {m.attempt({ number: String(i + 1) })} · {when(entry.at)}
              </p>
              <p>
                {entry.coverage} · {entry.restriction}
              </p>
              <p>{entry.next}</p>
            </li>
          ))}
        </ol>
      </section>
      <footer className="space-y-3 border-t border-current/25 pt-4">
        <p className="edition-label font-semibold">
          {archive} · {m.study()}
        </p>
        <Heading className="font-serif text-xl">{m.notes()}</Heading>
        <p>{m.noteIntro()}</p>
        <ol className="list-decimal space-y-3 ps-5">
          {refs.map(({ copy, source, anchor, number, full }) => (
            <li tabIndex={-1} key={anchor} id={prefix + '-note-' + anchor}>
              {full ? (
                <>
                  <Item>{copy.locator}</Item>
                  <p>
                    {research.source.version()} {copy.revision} · {copy.access}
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
                <>
                  <Item>
                    {m.sourceNote()} {number}
                  </Item>{' '}
                  <a
                    className="underline"
                    href={'#' + prefix + '-note-' + source + '-full'}
                  >
                    {copy.locator}
                  </a>
                </>
              )}{' '}
              <a className="underline" href={'#' + prefix + '-use-' + anchor}>
                {m.back()} {number} · {copy.locator}
              </a>
            </li>
          ))}
        </ol>
        <Heading className="font-serif text-xl">{m.details()}</Heading>
        <p>
          {m.revision()} {report.revision} · {m.reading()}{' '}
          {report.readingRevision}
        </p>
        <p>
          {m.credit()} {credit(report.reviewer)} · {when(report.reviewed)}
        </p>
        {at && (
          <p>
            {m.issuedAt()} · {when(at)}
          </p>
        )}
      </footer>
    </article>
  );
}
