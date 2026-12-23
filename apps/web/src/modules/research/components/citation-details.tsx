import { TermHelp } from './research-guide';
import { useId, useRef, useState } from 'react';
import { SourceImage } from './source-image';
import { historicalView, traceOrigin } from '@folkledger/core';
import type { Question } from '@folkledger/contracts';
import { Button } from '#/components/ui/inputs/button';
import { research } from '#/modules/research/messages';
import { initialDisplay } from '#/i18n/display';

type Copy = Question['evidence'][number];
type Change =
  | { kind: 'recordReading'; name: string }
  | { kind: 'relateIndex'; originId: string };

export function HistoricalDetails({
  view,
}: {
  view: ReturnType<typeof historicalView>;
}) {
  const {
    source,
    displayYear,
    searchNames,
    searchPlaces,
    conversions,
    needsReview,
  } = view;
  const identity = {
    uncertain: research.source.uncertain(),
    disputed: research.source.disputed(),
    unknown: research.source.unidentified(),
  };
  const language = new Intl.DisplayNames([initialDisplay.language], {
    type: 'language',
  }).of(source.language);
  const script = new Intl.DisplayNames([initialDisplay.language], {
    type: 'script',
  }).of(source.script);
  return (
    <div className="grid gap-2">
      <p>
        <bdi lang={source.language}>{source.name}</bdi> · {language} · {script}{' '}
        · {identity[source.identity]}
      </p>
      <p>
        {source.place} · {source.date}{' '}
        {displayYear && displayYear !== source.date && <>({displayYear}) </>}·{' '}
        {source.calendar}
        {source.precision === 'year' && <> · {research.source.year()}</>}
      </p>
      {searchNames.length > 1 && (
        <p>
          {research.source.alias()} · {searchNames.slice(1).join(' / ')}
        </p>
      )}
      {searchPlaces.length > 1 && (
        <p>
          {research.source.place()} · {searchPlaces.slice(1).join(' / ')}
        </p>
      )}
      {needsReview && (
        <p>
          {research.source.competingDates()} · {conversions.join(' / ')}
        </p>
      )}
    </div>
  );
}

type ImageControls = { disabled: boolean; refresh: () => Promise<unknown> };

function CitedPage({ copy, ...controls }: { copy: Copy } & ImageControls) {
  const modal = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [open, setOpen] = useState(false);
  if (!copy.source) return null;
  return (
    <>
      <Button
        variant="outline"
        className="justify-self-start"
        onPress={() => {
          setOpen(true);
          modal.current?.showModal();
        }}
      >
        {research.source.view()}
      </Button>
      <dialog
        ref={modal}
        aria-labelledby={id}
        onClose={() => setOpen(false)}
        className="m-auto w-[min(42rem,92vw)] rounded-xl bg-white p-5 text-slate-950 backdrop:bg-black/50"
      >
        <div className="grid gap-4">
          <h5 id={id} className="font-semibold">
            {copy.locator} · {research.source.version()} {copy.sourceRevision}
          </h5>
          {open && (
            <SourceImage
              {...controls}
              content={copy.source.content}
              alt={copy.reading}
            />
          )}
          <p>{copy.reading}</p>
          <Button
            className="justify-self-start"
            onPress={() => modal.current?.close()}
          >
            {research.source.back()}
          </Button>
        </div>
      </dialog>
    </>
  );
}

export function CitationDetails({
  refresh,
  item,
  canWrite,
  copies,
  choices,
  disabled,
  save,
}: ImageControls & {
  item: Copy;
  canWrite: boolean;
  copies: ReadonlyMap<string, Copy>;
  choices: Copy[];
  save: (change: Change) => void;
}) {
  const hint = useId();
  const source = item.source;
  if (!source) return null;
  const directory = source.directory;
  if (directory) {
    const inspected = source.history.some(
      (entry) => entry.action === 'inspected',
    );
    return (
      <section className="grid min-w-0 gap-4 border-s-2 border-current/20 ps-4">
        <HistoricalDetails
          view={historicalView(directory, initialDisplay.region)}
        />
        <p>{research.source.occupationOnly()}</p>
        <TermHelp term="transcription" />
        <p>
          {research.source.leads()} · {directory.leads.join(' · ')}
        </p>
        {directory.observation ? (
          <p>
            <strong>{research.source.citationReading()}</strong> ·{' '}
            {directory.observation}, {directory.occupation}
          </p>
        ) : (
          canWrite &&
          (inspected ? (
            <form
              method="post"
              className="grid min-w-0 gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                const name = new FormData(event.currentTarget).get('name');
                if (!disabled && typeof name === 'string')
                  save({ kind: 'recordReading', name });
              }}
            >
              <label className="grid gap-2 font-semibold">
                {research.source.recordName()}
                <input
                  className="min-w-0 rounded-lg border bg-white p-3 font-normal"
                  name="name"
                  aria-describedby={hint}
                  required
                  maxLength={128}
                  disabled={disabled}
                />
              </label>
              <p id={hint}>
                {research.source.studyName()} “{directory.exerciseName}”.
              </p>
              <Button
                type="submit"
                className="justify-self-start"
                isDisabled={disabled}
              >
                {research.source.saveName()}
              </Button>
            </form>
          ) : (
            <p>{research.source.inspect()}</p>
          ))
        )}
        <CitedPage copy={item} disabled={disabled} refresh={refresh} />
      </section>
    );
  }
  const trace = traceOrigin(item, copies);
  if (trace.status === 'circular') return <p>{research.source.cycle()}</p>;
  if (trace.origin)
    return (
      <div className="grid gap-3">
        <p>{research.source.derived()}</p>
        <TermHelp term="origin" />
        <p>
          {trace.origin.locator} · {trace.origin.source?.acquisition}
        </p>
        <CitedPage copy={trace.origin} disabled={disabled} refresh={refresh} />
      </div>
    );
  return (
    <div className="grid min-w-0 gap-3">
      <p>{research.source.unknown()}</p>
      {canWrite &&
        source.canLink &&
        (choices.length &&
        source.history.some((entry) => entry.action === 'located') ? (
          choices.map((copy) => (
            <Button
              key={copy.fragmentId}
              variant="outline"
              className="h-auto min-w-0 justify-self-start whitespace-normal wrap-anywhere"
              isDisabled={disabled}
              onPress={() =>
                save({ kind: 'relateIndex', originId: copy.fragmentId })
              }
            >
              {research.source.linkOrigin()} · {copy.locator} ·{' '}
              {copy.source?.acquisition}
            </Button>
          ))
        ) : (
          <p>{research.source.locate()}</p>
        ))}
    </div>
  );
}
