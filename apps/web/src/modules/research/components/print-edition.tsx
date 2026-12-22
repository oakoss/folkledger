import { useState } from 'react';
import { Button } from '#/components/ui/inputs/button';
import { research } from '../messages';
import { changes, findings, type Copy, type Editions } from '../lib/edition';
import { EditionSheet, when } from './edition-sheet';
import { exportEdition } from './export-edition';

const m = research.edition;
type Props = {
  directory: Copy;
  index: Copy;
  copies: ReadonlyMap<string, Copy>;
  editions: Editions;
  disabled: boolean;
  issue: (snapshot: string) => void;
  print: (
    id: string,
    run: (edition: Editions['issued'][number]) => void,
  ) => void;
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
  const { preview, issued } = editions;
  const issues = findings(copies, directory.fragmentId, index.fragmentId);
  const previous = issued[0];
  const canIssue =
    preview &&
    !issued.some((row) => !row.stale) &&
    !issues.some((row) => row.kind === 'missing' || row.kind === 'unsupported');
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
            {m.issuedAt()} · {when(row.at)} · {m.reading()}{' '}
            {row.report.readingRevision}
            {row.stale ? ' · ' + m.stale() : ''}
          </summary>
          <EditionSheet report={row.report} at={row.at} stale={row.stale} />
          {!row.stale && (
            <>
              <p>{m.privacy()}</p>
              <div className="flex flex-wrap gap-3">
                {(['html', 'print'] as const).map((kind) => (
                  <Button
                    key={kind}
                    type="button"
                    isDisabled={disabled}
                    onPress={() =>
                      print(row.id, (current) => exportEdition(current, kind))
                    }
                  >
                    {m[kind]()}
                  </Button>
                ))}
              </div>
            </>
          )}
        </details>
      ))}
    </section>
  );
}
