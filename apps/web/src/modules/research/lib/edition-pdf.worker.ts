import { createElement as h, type ReactNode } from 'react';
import {
  init,
  renderDocumentWithLayout,
  type PageInfo,
} from '@formepdf/core/worker';
import {
  Document,
  Page,
  Text,
  Link,
  H1,
  H2,
  H3,
  OrderedList,
  ListItem,
  Strong,
} from '@formepdf/react';
import engine from '@formepdf/core/pkg-web/forme_bg.wasm?url';
import regular from '@expo-google-fonts/noto-serif/400Regular/NotoSerif_400Regular.ttf?url';
import bold from '@expo-google-fonts/noto-sans/700Bold/NotoSans_700Bold.ttf?url';
import arabic from '@expo-google-fonts/amiri/700Bold/Amiri_700Bold.ttf?url';
import han from '@expo-google-fonts/noto-sans-sc/700Bold/NotoSansSC_700Bold.ttf?url';
import type { Block, Paragraph, PdfRequest } from './edition-pdf';

async function font(family: string, fontWeight: number, url: string) {
  const response = await fetch(url, {
    credentials: 'omit',
    mode: 'same-origin',
  });
  if (!response.ok) throw Error('Font unavailable');
  return {
    family,
    fontWeight,
    src: new Uint8Array(await response.arrayBuffer()),
  };
}

// Keep short names together but leave longer passages free to wrap.
const shortPhraseLimit = 40;

function inline(text: string): ReactNode[] {
  return (
    text
      // A font change at each space can reverse multiword names during extraction.
      .split(
        /(\p{Script=Han}+|\p{Script=Arabic}[\p{Script=Arabic}\p{M}\p{Join_Control}]*(?: [\p{Script=Arabic}\p{M}\p{Join_Control}0-9]+)*)/u,
      )
      .filter(Boolean)
      .map((t) => {
        const family = /\p{Script=Han}/u.test(t)
          ? 'SC'
          : /\p{Script=Arabic}/u.test(t)
            ? 'Arabic'
            : null;
        return family
          ? h(
              Text,
              {
                style: {
                  fontFamily: family,
                  fontWeight: 700,
                  direction: family === 'Arabic' ? 'rtl' : 'ltr',
                },
              },
              family === 'Arabic' && t.length <= shortPhraseLimit
                ? t.replaceAll(' ', '\u00a0')
                : t,
            )
          : t;
      })
  );
}

function paragraph({ tag, bookmark, runs }: Paragraph) {
  const children = runs.flatMap<ReactNode>((run) => {
    if (run.link) return h(Link, { href: '#' + run.link }, ...inline(run.text));
    if (run.bold) return h(Strong, {}, ...inline(run.text));
    return inline(run.text);
  });
  const arabic =
    tag === 'h1' && /^\p{Script=Arabic}/u.test(runs[0]?.text ?? '');
  return h(
    { h1: H1, h2: H2, h3: H3, text: Text }[tag],
    {
      ...(bookmark ? { bookmark } : {}),
      style: {
        ...(tag === 'h3' ? { marginTop: 0 } : {}),
        ...(arabic
          ? { fontFamily: 'Arabic', fontWeight: 700, direction: 'rtl' as const }
          : {}),
        marginBottom: 2,
        fontSize: tag === 'h1' ? 22 : tag === 'h2' ? 15 : 10.5,
        color: '#154d43',
      },
    },
    ...children,
  );
}

function block(item: Block) {
  if (item.tag !== 'list') return paragraph(item);
  return h(
    OrderedList,
    { start: item.start, style: { fontSize: 10.5 } },
    ...item.entries.map((entry) =>
      h(ListItem, { style: { marginBottom: 8 } }, ...entry.map(paragraph)),
    ),
  );
}

// Automatic list splits can lose PDF structure tags. Rebuild whole entries on each page.
function paginate(items: Block[], page: PageInfo, limit: number): Block[][] {
  const measured = page.elements;
  const last = measured.at(-1)!;
  const bottom = last.y + last.height;
  if (bottom <= limit) return [items];
  const list = measured.find((e) => e.nodeType === 'List');
  const index = items.findIndex((item) => item.tag === 'list');
  const source = items[index];
  if (
    !list ||
    source?.tag !== 'list' ||
    source.entries.length !== list.children.length
  )
    throw Error('Cannot split edition');
  const output: Block[][] = [];
  let section = items.slice(0, index);
  let start = 0;
  let y = list.y;
  const tail = bottom - list.y - list.height;
  for (const [n, item] of list.children.entries()) {
    const stride = (list.children[n + 1]?.y ?? list.y + list.height) - item.y;
    const room = n === source.entries.length - 1 ? tail : 24;
    if (y + stride + room > limit - 2) {
      if (n === start) throw Error('Oversize entry');
      output.push([
        ...section,
        {
          tag: 'list',
          start: start + 1,
          entries: source.entries.slice(start, n),
        },
      ]);
      section = [items[0]!];
      start = n;
      y = 40 + measured[0]!.height + 2;
    }
    if (y + stride + room > limit - 2) throw Error('Oversize entry');
    y += stride;
  }
  output.push([
    ...section,
    { tag: 'list', start: start + 1, entries: source.entries.slice(start) },
    ...items.slice(index + 1),
  ]);
  return output;
}

async function generate({ pages, title, size }: PdfRequest) {
  await init(new URL(engine, location.origin));
  const body = JSON.stringify(pages);
  const requests = [font('Report', 400, regular), font('Report', 700, bold)];
  if (/\p{Script=Han}/u.test(body)) requests.push(font('SC', 700, han));
  if (/\p{Script=Arabic}/u.test(body))
    requests.push(font('Arabic', 700, arabic));
  const fonts = await Promise.all(requests);
  function render(groups: Block[][], measure = false) {
    return renderDocumentWithLayout(
      h(
        Document,
        {
          title,
          lang: 'en-US',
          pdfUa: true,
          fonts,
          style: { fontFamily: 'Report' },
        },
        ...groups.map((items, i) => {
          const height = Math.max(
            12000,
            items.reduce(
              (total, item) =>
                total + (item.tag === 'list' ? item.entries.length * 150 : 0),
              1000,
            ),
          );
          return h(
            Page,
            {
              size: measure
                ? { width: size === 'Letter' ? 612 : 595.28, height }
                : size,
              margin: 40,
            },
            ...items.map(block),
            h(
              Text,
              { style: { fontSize: 9, marginTop: 8 } },
              'Private · ' + (i + 1) + ' / ' + groups.length,
            ),
          );
        }),
      ),
    );
  }
  let result = await render(pages);
  if (result.layout.pages.length !== pages.length) {
    const plan = await render(pages, true);
    if (plan.layout.pages.length !== pages.length)
      throw Error('Measurement overflow');
    const output = pages.flatMap((items, i) =>
      paginate(
        items,
        plan.layout.pages[i]!,
        (size === 'Letter' ? 792 : 841.89) - 40,
      ),
    );
    result = await render(output);
    if (result.layout.pages.length !== output.length)
      throw Error('Reflow mismatch');
  }
  if (result.warnings.length) throw Error('Unsupported PDF content');
  return new Blob([result.pdf.slice()], { type: 'application/pdf' });
}

self.onmessage = (event: MessageEvent<PdfRequest>) => {
  // Dedicated worker messages have an empty origin and no window source.
  if (event.origin !== '' || event.source !== null) return;
  void generate(event.data).then(
    (file) => self.postMessage(file),
    () => self.postMessage(null),
  );
};
