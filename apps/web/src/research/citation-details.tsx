import { useId, useRef, useState } from 'react';
import { historicalView, traceOrigin } from '@folkledger/core';
import type { Question } from '@folkledger/contracts';
import { Button } from '#/oakoss/components/ui/inputs/button';
import { messages } from '#/i18n/messages';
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
  const labels = messages();
  const {
    source,
    displayYear,
    searchNames,
    searchPlaces,
    conversions,
    needsReview,
  } = view;
  const identity = {
    uncertain: labels.sourceUncertain,
    disputed: labels.sourceDisputed,
    unknown: labels.sourceUnidentified,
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
        {source.precision === 'year' && <> · {labels.sourceYear}</>}
      </p>
      {searchNames.length > 1 && (
        <p>
          {labels.sourceAlias} · {searchNames.slice(1).join(' / ')}
        </p>
      )}
      {searchPlaces.length > 1 && (
        <p>
          {labels.sourcePlace} · {searchPlaces.slice(1).join(' / ')}
        </p>
      )}
      {needsReview && (
        <p>
          {labels.competingDates} · {conversions.join(' / ')}
        </p>
      )}
    </div>
  );
}

function CitedPage({ copy }: { copy: Copy }) {
  const modal = useRef<HTMLDialogElement>(null);
  const id = useId();
  const labels = messages();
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
        {labels.sourceView}
      </Button>
      <dialog
        ref={modal}
        aria-labelledby={id}
        onClose={() => setOpen(false)}
        className="m-auto w-[min(42rem,92vw)] rounded-xl bg-white p-5 text-slate-950 backdrop:bg-black/50"
      >
        <div className="grid gap-4">
          <h5 id={id} className="font-semibold">
            {copy.locator} · {labels.sourceVersion} {copy.sourceRevision}
          </h5>
          {open && (
            <img
              className="w-full"
              src={'data:image/svg+xml;base64,' + copy.source.content}
              alt={copy.reading}
            />
          )}
          <p>{copy.reading}</p>
          <Button
            className="justify-self-start"
            onPress={() => modal.current?.close()}
          >
            {labels.sourceBack}
          </Button>
        </div>
      </dialog>
    </>
  );
}

export function CitationDetails({
  item,
  canWrite,
  copies,
  choices,
  disabled,
  save,
}: {
  item: Copy;
  canWrite: boolean;
  copies: ReadonlyMap<string, Copy>;
  choices: Copy[];
  disabled: boolean;
  save: (change: Change) => void;
}) {
  const labels = messages();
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
        <p>{labels.occupationOnly}</p>
        <p>
          {labels.sourceLeads} · {directory.leads.join(' · ')}
        </p>
        {directory.observation ? (
          <p>
            <strong>{labels.citationReading}</strong> · {directory.observation},{' '}
            {directory.occupation}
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
                {labels.recordName}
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
                {labels.studyName} “{directory.exerciseName}”.
              </p>
              <Button
                type="submit"
                className="justify-self-start"
                isDisabled={disabled}
              >
                {labels.saveName}
              </Button>
            </form>
          ) : (
            <p>{labels.sourceInspect}</p>
          ))
        )}
        <CitedPage copy={item} />
      </section>
    );
  }
  const trace = traceOrigin(item, copies);
  if (trace.status === 'circular') return <p>{labels.sourceCycle}</p>;
  if (trace.origin)
    return (
      <div className="grid gap-3">
        <p>{labels.sourceDerived}</p>
        <p>
          {trace.origin.locator} · {trace.origin.source?.acquisition}
        </p>
        <CitedPage copy={trace.origin} />
      </div>
    );
  return (
    <div className="grid min-w-0 gap-3">
      <p>{labels.sourceUnknown}</p>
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
              {labels.linkOrigin} · {copy.locator} · {copy.source?.acquisition}
            </Button>
          ))
        ) : (
          <p>{labels.sourceLocate}</p>
        ))}
    </div>
  );
}
