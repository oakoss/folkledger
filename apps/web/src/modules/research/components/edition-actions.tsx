import { useEffect, useRef, useState } from 'react';
import { Button } from '#/components/ui/inputs/button';
import { research } from '../messages';
import type { Editions } from '../lib/edition';
import { download, editionDocument, exportEdition } from './export-edition';

const m = research.edition;
type Issued = Editions['issued'][number];
type Props = {
  id: string;
  disabled: boolean;
  print: (id: string, run: (edition: Issued) => void) => Promise<void>;
};

function Reader({ html, close }: { html: string; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(
      new Blob([html], { type: 'text/html;charset=utf-8' }),
    );
    frame.current!.src = url;
    dialog.current!.showModal();
    return () => URL.revokeObjectURL(url);
  }, [html]);
  return (
    <dialog
      ref={dialog}
      onClose={close}
      aria-label={m.document()}
      className="m-auto h-[95dvh] max-h-none w-[min(100%,64rem)] max-w-none bg-white text-[#192e2b] backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-3">
          <strong>{m.audience()}</strong>
          <Button
            type="button"
            variant="outline"
            onPress={() => dialog.current?.close()}
          >
            {m.exitReader()}
          </Button>
        </div>
        <iframe
          ref={frame}
          onLoad={() => {
            frame.current?.contentDocument?.addEventListener(
              'keydown',
              (event) => {
                if (event.key === 'Escape') dialog.current?.close();
              },
            );
          }}
          title={m.document()}
          className="min-h-0 w-full flex-1 border-0"
        />
      </div>
    </dialog>
  );
}

export function EditionActions({ id, disabled, print }: Props) {
  const [html, setHtml] = useState('');
  const opener = useRef<HTMLButtonElement>(null);
  const [status, setStatus] = useState<'busy' | 'error' | null>(null);
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  async function save(size: 'Letter' | 'A4') {
    if (import.meta.env.SSR || job.current) return;
    const task = new AbortController();
    job.current = task;
    setStatus('busy');
    try {
      let source = '';
      await print(id, (current) => {
        source = editionDocument(current);
      });
      if (!source || task.signal.aborted) return;
      const { createPdf } = await import('../lib/edition-pdf');
      const file = await createPdf(source, size, task.signal);
      if (task.signal.aborted) return;
      await print(id, (current) => {
        if (task.signal.aborted) return;
        if (source !== editionDocument(current)) throw Error('Edition changed');
        download(URL.createObjectURL(file), 'private-report.pdf');
      });
    } catch {
      if (!task.signal.aborted) setStatus('error');
    } finally {
      job.current = null;
      if (!task.signal.aborted)
        setStatus((value) => (value === 'busy' ? null : value));
    }
  }
  return (
    <>
      <p>{m.privacy()}</p>
      <div className="flex flex-wrap gap-3">
        <Button
          ref={opener}
          type="button"
          aria-haspopup="dialog"
          isDisabled={disabled}
          onPress={() =>
            void print(id, (current) => setHtml(editionDocument(current)))
          }
        >
          {m.read()}
        </Button>
        {(['html', 'print'] as const).map((kind) => (
          <Button
            key={kind}
            type="button"
            variant="outline"
            isDisabled={disabled}
            onPress={() =>
              void print(id, (current) => exportEdition(current, kind))
            }
          >
            {m[kind]()}
          </Button>
        ))}
      </div>
      {html && (
        <Reader
          html={html}
          close={() => {
            setHtml('');
            opener.current?.focus({ preventScroll: true });
          }}
        />
      )}
      <p>{m.pdfHint()}</p>
      <div className="flex flex-wrap gap-3">
        {(['Letter', 'A4'] as const).map((size) => (
          <Button
            key={size}
            type="button"
            variant="outline"
            isDisabled={disabled || status === 'busy'}
            onPress={() => void save(size)}
          >
            {size === 'Letter' ? m.pdfLetter() : m.pdfA4()}
          </Button>
        ))}
      </div>
      <p aria-live="polite">
        {status === 'busy'
          ? m.pdfBusy()
          : status === 'error'
            ? m.pdfError()
            : null}
      </p>
    </>
  );
}
