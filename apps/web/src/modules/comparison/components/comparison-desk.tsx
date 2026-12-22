import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useHotkey } from '@tanstack/react-hotkeys';
import { IconBook, IconSitemap } from '@tabler/icons-react';
import { Button } from '#/components/ui/inputs/button';
import { auth } from '#/modules/auth/messages';
import { changeSession } from '#/modules/auth/api/change-session';
import type { ComparisonCase } from '../api/comparison.functions';
import { bell } from '../messages';
import { useComparison, type ComparisonActions } from '../hooks/use-comparison';
import { Profiles } from './profiles';
import { Decision } from './decision';

function readShortcut() {
  try {
    return sessionStorage.getItem('bell-shortcut') ?? 'C';
  } catch {
    return 'C';
  }
}

const views = ['home', 'tree', 'research', 'sources', 'family'] as const;
type View = (typeof views)[number] | 'preview';
type Panel = 'account' | 'help' | 'activity' | 'citation';

function Entry({ record }: { record: ComparisonCase }) {
  const { household } = record;
  return (
    <figure className="grid min-w-0 break-inside-avoid gap-4 border-y border-current/30 py-5">
      <figcaption className="font-serif text-xl">
        {household.citation}
      </figcaption>
      <ol className="divide-y divide-current/20 bg-[#f5eedc] px-4 font-serif text-lg text-stone-900">
        {household.lines.map((line) => (
          <li key={line} className="py-3">
            {line}
          </li>
        ))}
      </ol>
      <p>{bell.sourceHint()}</p>
      <p>
        <strong>{bell.copy()}</strong> · {household.copy}
      </p>
    </figure>
  );
}

function showPanel(node: HTMLDialogElement | null) {
  node?.showModal();
}

function focusTitle(node: HTMLHeadingElement | null) {
  node?.focus();
}

function Workspace({
  record,
  ...actions
}: ComparisonActions & { record: ComparisonCase }) {
  const [view, setView] = useState<View>('research');
  const [dismissed, setDismissed] = useState<ComparisonCase>();
  const [panel, setPanel] = useState<Panel | null>(null);
  function closePanel(node: HTMLDialogElement | null) {
    node?.close();
    setPanel(null);
  }
  const [failed, setFailed] = useState(false);
  const [shortcut, setShortcut] = useState(readShortcut);
  useHotkey(
    shortcut === 'E' ? 'Alt+Shift+E' : 'Alt+Shift+C',
    (event) => {
      if (
        panel ||
        (event.target instanceof Element &&
          event.target.closest(
            'input, textarea, select, button, [contenteditable], summary, a',
          ))
      )
        return;
      event.preventDefault();
      setPanel('citation');
    },
    { enabled: shortcut !== 'off', preventDefault: false },
  );
  const title = {
    preview: bell.preview,
    home: bell.entry,
    tree: bell.tree,
    research: bell.compare,
    sources: bell.sources,
    family: bell.list,
  };
  const status = record.reviewed ? bell.unknown() : bell.pending();
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <Link to="/dashboard" search={{}} className="font-serif text-2xl">
          Folkledger
        </Link>
        <div className="flex flex-wrap gap-4 text-sm print:hidden">
          {(['activity', 'help', 'account'] as const).map((item) => (
            <button
              type="button"
              key={item}
              className="min-h-11 cursor-pointer underline underline-offset-4"
              onClick={() => setPanel(item)}
            >
              {bell[item]()}
            </button>
          ))}
        </div>
      </header>
      <p className="mt-3 text-sm">{bell.scope()}</p>
      <nav
        aria-label={bell.menu()}
        className="my-5 flex flex-wrap justify-between gap-x-2 border-y border-current/25 text-sm @xl:justify-start @xl:gap-x-5 @xl:text-base print:hidden"
      >
        {views.map((item) => (
          <button
            type="button"
            className="flex min-h-12 cursor-pointer items-center gap-2 aria-current:font-semibold aria-current:underline aria-current:underline-offset-8"
            key={item}
            aria-current={item === view ? 'page' : undefined}
            onClick={() => setView(item)}
          >
            {item === 'tree' && (
              <IconSitemap
                aria-hidden="true"
                className="hidden @xl:block"
                size={18}
              />
            )}
            {bell[item]()}
          </button>
        ))}
      </nav>
      {record.stale && dismissed !== record && (
        <div className="mb-5 flex flex-wrap items-center gap-3 border-s-2 ps-3 print:hidden">
          <p role="alert" className="font-semibold">
            {bell.stale()}
          </p>
          <Button
            variant="outline"
            onPress={() => {
              setDismissed(record);
              document.getElementById('bell-title')?.focus();
            }}
          >
            {bell.dismiss()}
          </Button>
        </div>
      )}
      <div className="grid min-w-0 gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p role="status" className="mb-2 text-sm font-semibold">
              {status}
            </p>
            <h1
              key={view}
              id="bell-title"
              ref={focusTitle}
              tabIndex={-1}
              className="font-serif text-3xl @xl:text-4xl"
            >
              {title[view]()}
            </h1>
          </div>
          <Button
            className="h-auto min-h-11 whitespace-normal print:hidden"
            onPress={() => setPanel('citation')}
          >
            <IconBook size={18} aria-hidden="true" />
            {bell.inspect()}
          </Button>
        </div>
        {view === 'home' && (
          <p>
            {record.household.citation} · {status}
          </p>
        )}
        {(view === 'tree' ||
          view === 'research' ||
          view === 'family' ||
          view === 'preview') && (
          <Profiles record={record} view={view} {...actions} />
        )}
        {(view === 'sources' || view === 'preview') && (
          <Entry record={record} />
        )}
        {view !== 'research' && (
          <Button
            className="justify-self-start print:hidden"
            onPress={() => setView('research')}
          >
            {bell.open()}
          </Button>
        )}
        <div hidden={view !== 'research'} className="min-w-0">
          <Decision record={record} {...actions} />
          <label className="mt-6 grid gap-2 print:hidden">
            {bell.private()}
            <textarea
              className="min-w-0 rounded-lg border bg-white p-3"
              dir="auto"
              rows={2}
              maxLength={200}
              aria-describedby="note-description"
            />
            <span id="note-description" className="text-sm">
              {bell.carry()}
            </span>
          </label>
          <div className="mt-5 flex flex-wrap gap-3 print:hidden">
            <Button variant="outline" onPress={() => setView('preview')}>
              {bell.preview()}
            </Button>
            <Button variant="outline" onPress={() => window.print()}>
              {bell.print()}
            </Button>
          </div>
        </div>
        {view !== 'sources' && view !== 'preview' && (
          <div className="hidden print:block">
            <Entry record={record} />
          </div>
        )}
      </div>
      {panel && (
        <dialog
          ref={showPanel}
          onCancel={(event) => {
            event.preventDefault();
            closePanel(event.currentTarget);
          }}
          className="m-auto w-[min(30rem,94%)] rounded-xl bg-[#faf9f4] p-6 text-inherit backdrop:bg-black/40 print:hidden"
          aria-labelledby="panel-title"
        >
          <div className="grid min-w-0 gap-5">
            <h2 id="panel-title" className="font-serif text-2xl">
              {bell[panel]()}
            </h2>
            {panel === 'citation' && <Entry record={record} />}
            {panel === 'help' && (
              <>
                <p>{bell.guide()}</p>
                <label className="grid gap-2">
                  {bell.hotkey()}
                  <select
                    className="rounded border bg-white p-2"
                    value={shortcut}
                    onChange={(e) => {
                      setShortcut(e.target.value);
                      try {
                        sessionStorage.setItem('bell-shortcut', e.target.value);
                      } catch {
                        /* The binding still works for this visit. */
                      }
                    }}
                  >
                    <option value="C">Alt + Shift + C</option>
                    <option value="E">Alt + Shift + E</option>
                    <option value="off">{bell.off()}</option>
                  </select>
                </label>
              </>
            )}
            {panel === 'activity' && (
              <p>
                {record.reviewed
                  ? record.reviewed === 'withdraw'
                    ? bell.withdrawn()
                    : bell.excluded()
                  : status}
              </p>
            )}
            {panel === 'account' && (
              <>
                <p>{bell.owner()}</p>
                <Button
                  onPress={async () => {
                    if (await changeSession())
                      window.location.replace('/sign-in');
                    else setFailed(true);
                  }}
                >
                  {auth.signOut()}
                </Button>
                {failed && <p role="alert">{auth.signOutFailed()}</p>}
              </>
            )}
            <Button
              variant="outline"
              onPress={(e) => closePanel(e.target.closest('dialog'))}
            >
              {bell.close()}
            </Button>
          </div>
        </dialog>
      )}
    </>
  );
}

export function ComparisonDesk({ treeId }: { treeId: string | undefined }) {
  const { record, ...actions } = useComparison(treeId);
  return (
    <main className="research-controls @container w-full max-w-[54rem] min-w-0 px-5 py-8 wrap-anywhere sm:px-8">
      {record === undefined ? (
        <p role="status">{bell.loading()}</p>
      ) : record ? (
        <Workspace
          key={record.prior + ':' + record.grant}
          record={record}
          {...actions}
        />
      ) : (
        <>
          <p role="alert">{bell.error()}</p>
          <a
            href={
              treeId ? '/bell?treeId=' + encodeURIComponent(treeId) : '/bell'
            }
            className="underline"
          >
            {bell.retry()}
          </a>
        </>
      )}
    </main>
  );
}
