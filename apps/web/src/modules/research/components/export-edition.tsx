import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import styles from '#/styles/edition.css?raw';
import { research } from '../messages';
import type { Editions } from '../lib/edition';
import { EditionSheet } from './edition-sheet';

type Issued = Editions['issued'][number];

export function editionDocument({ report, at }: Issued) {
  const doc = document.implementation.createHTMLDocument(
    research.edition.document(),
  );
  doc.documentElement.lang = 'en-US';
  const charset = doc.createElement('meta');
  charset.setAttribute('charset', 'utf-8');
  const viewport = doc.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width,initial-scale=1';
  const policy = doc.createElement('meta');
  policy.httpEquiv = 'Content-Security-Policy';
  policy.content =
    "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'";
  const css = doc.createElement('style');
  css.textContent = styles;
  doc.head.prepend(charset, policy, viewport);
  doc.head.append(css);
  const main = doc.createElement('main');
  doc.body.append(main);
  const root = createRoot(main);
  try {
    flushSync(() =>
      root.render(<EditionSheet report={report} at={at} standalone />),
    );
    return '<!doctype html>' + doc.documentElement.outerHTML;
  } finally {
    root.unmount();
  }
}

export function download(url: string, filename: string) {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportEdition(edition: Issued, kind: 'print' | 'html') {
  if (edition.stale) return;
  const url = URL.createObjectURL(
    new Blob([editionDocument(edition)], { type: 'text/html;charset=utf-8' }),
  );
  if (kind === 'html') {
    download(url, 'private-report.html');
    return;
  }
  // Keep the dashboard URL and the rest of the workspace out of the print document.
  const frame = document.createElement('iframe');
  frame.title = research.edition.document();
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed; inset:0; width:0; height:0; border:0';
  function cleanup() {
    clearTimeout(timeout);
    frame.remove();
    URL.revokeObjectURL(url);
  }
  const timeout = setTimeout(cleanup, 300000);
  frame.onerror = cleanup;
  frame.onload = () => {
    const view = frame.contentWindow;
    if (!view) {
      cleanup();
      return;
    }
    view.addEventListener('afterprint', cleanup, { once: true });
    view.print();
  };
  frame.src = url;
  document.body.append(frame);
}
