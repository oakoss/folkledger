// Vite supplies the URL export for this worker asset.
// oxlint-disable-next-line import/default
import workerUrl from './edition-pdf.worker.ts?worker&url';
import engine from '@formepdf/core/pkg-web/forme_bg.wasm?url';
import regular from '@expo-google-fonts/noto-serif/400Regular/NotoSerif_400Regular.ttf?url';
import bold from '@expo-google-fonts/noto-sans/700Bold/NotoSans_700Bold.ttf?url';
import arabic from '@expo-google-fonts/noto-naskh-arabic/700Bold/NotoNaskhArabic_700Bold.ttf?url';
import han from '@expo-google-fonts/noto-sans-sc/700Bold/NotoSansSC_700Bold.ttf?url';

type Run = { text: string; link?: string; bold?: boolean };
export type Paragraph = {
  tag: 'h1' | 'h2' | 'h3' | 'text';
  bookmark: string | undefined;
  runs: Run[];
};
export type Block =
  | Paragraph
  | { tag: 'list'; start: number; entries: Paragraph[][] };
export type PdfRequest = {
  title: string;
  size: 'Letter' | 'A4';
  pages: Block[][];
  assets: typeof assets;
};
const assets = { engine, regular, bold, arabic, han };

function project(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const article = doc.querySelector('article')!;
  const labels = new Map<string, string>();
  Array.from(article.querySelectorAll<HTMLAnchorElement>('a[id]')).forEach(
    (a, i) => {
      const note = doc.getElementById(a.hash.slice(1));
      if (
        !note?.matches('footer li') ||
        !Array.from(note.querySelectorAll('a')).some(
          (link) => link.hash === '#' + a.id,
        )
      )
        throw Error('Missing note or return link');
      labels.set(a.id, 'Passage ' + (i + 1));
      labels.set(a.hash.slice(1), 'Note ' + (i + 1));
    },
  );
  function runs(node: Node): Run[] {
    const text = node.textContent ?? '';
    if (node instanceof HTMLAnchorElement) {
      const link = labels.get(node.hash.slice(1));
      if (!link || !node.getAttribute('href')?.startsWith('#'))
        throw Error('Missing citation');
      return [{ text, link }];
    }
    if (node instanceof HTMLBRElement) return [{ text: '\n' }];
    if (node.nodeType === Node.TEXT_NODE) return [{ text }];
    if (node instanceof Element && node.matches('strong'))
      return [{ text, bold: true }];
    return Array.from(node.childNodes).flatMap(runs);
  }
  function paragraph(el: Element): Paragraph {
    const tag = el.localName;
    if (!el.matches('h1,h2,h3,p,a')) throw Error('Unsupported edition content');
    const id =
      tag === 'h3' ? el.parentElement?.id : el.querySelector('a[id]')?.id;
    return {
      tag: tag === 'h1' || tag === 'h2' || tag === 'h3' ? tag : 'text',
      bookmark: labels.get(id ?? ''),
      runs: runs(el),
    };
  }
  function blocks(el: Element): Block[] {
    if (el.matches('header,div,section,footer'))
      return Array.from(el.children).flatMap(blocks);
    if (el.matches('ol'))
      return [
        {
          tag: 'list',
          start: 1,
          entries: Array.from(el.children, (li) =>
            Array.from(li.children, paragraph),
          ),
        },
      ];
    return [paragraph(el)];
  }
  const pages: Block[][] = [[]];
  for (const el of article.children) {
    if (el.matches('section,footer')) pages.push([]);
    pages.at(-1)!.push(...blocks(el));
  }
  const targets = pages
    .flat()
    .flatMap((item) => (item.tag === 'list' ? item.entries.flat() : [item]))
    .flatMap((item) => (item.bookmark ? [item.bookmark] : []));
  if (!labels.size || new Set(targets).size !== labels.size)
    throw Error('Incomplete citation targets');
  return { pages, title: doc.title };
}

export async function createPdf(
  html: string,
  size: PdfRequest['size'],
  signal: AbortSignal,
) {
  signal.throwIfAborted();
  const request: PdfRequest = { ...project(html), size, assets };
  const worker = new Worker(workerUrl, { type: 'module' });
  const stop = AbortSignal.any([signal, AbortSignal.timeout(60000)]);
  try {
    return await new Promise<Blob>((resolve, reject) => {
      const fail = () => reject(new Error('PDF unavailable'));
      stop.addEventListener('abort', fail, { once: true });
      worker.onerror = fail;
      worker.onmessageerror = fail;
      worker.onmessage = ({ data }: MessageEvent<Blob | null>) =>
        data ? resolve(data) : fail();
      worker.postMessage(request);
    });
  } finally {
    worker.terminate();
  }
}
