import { globSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { afterEach, expect, test, vi } from 'vitest';
import type { PdfRequest } from '../../src/modules/research/lib/edition-pdf';

afterEach(() => {
  vi.unstubAllGlobals();
});

test.each([
  ['Node', 'apps/web/.output/public/assets'],
  ['Worker', 'apps/web/.cloudflare/output/v1/workers/default/assets/assets'],
])(
  '%s PDF preserves Arabic names, marks and adjacent years',
  async (_, root) => {
    function asset(pattern: string) {
      const files = globSync(root + '/' + pattern);
      expect(files).toHaveLength(1);
      return files[0]!;
    }
    const assets = {
      engine: asset('forme_bg-*.wasm'),
      regular: asset('NotoSerif_400Regular-*.ttf'),
      bold: asset('NotoSans_700Bold-*.ttf'),
      arabic: asset('Amiri_700Bold-*.ttf'),
      han: asset('NotoSansSC_700Bold-*.ttf'),
    };
    const workerPath = pathToFileURL(asset('edition-pdf.worker-*.js')).href;
    let postMessage!: (file: Blob | null) => void;
    const worker = {
      postMessage: (file: Blob | null) => postMessage(file),
      onmessage: (_event: {
        data: PdfRequest;
        origin: string;
        source: null;
      }) => {
        throw Error('Worker not loaded');
      },
    };
    vi.stubGlobal('self', worker);
    vi.stubGlobal('location', { origin: 'https://example.test' });
    vi.stubGlobal('fetch', (url: URL | string) => {
      const path =
        root +
        '/' +
        new URL(url, 'https://example.test').pathname.split('/').pop();
      if (!Object.values(assets).includes(path)) throw Error('Unknown asset');
      return Promise.resolve(
        new Response(readFileSync(path), {
          headers: {
            'Content-Type': path.endsWith('.wasm')
              ? 'application/wasm'
              : 'font/ttf',
          },
        }),
      );
    });
    await import(workerPath);
    const text =
      'Only the directory directly lists employment. The index derives from that page. Names: مريم | ليلى | مريم أحمد | مُحَمَّد | علي 1904.';
    const files: Blob[] = [];
    for (const size of ['Letter', 'A4'] as const) {
      const result = new Promise<Blob | null>((resolve) => {
        postMessage = resolve;
      });
      const data: PdfRequest = {
        title: 'Names',
        size,
        pages: [[{ tag: 'text', bookmark: undefined, runs: [{ text }] }]],
      };
      const fetchAsset = vi.spyOn(globalThis, 'fetch');
      worker.onmessage({ data, origin: 'https://other.test', source: null });
      expect(fetchAsset).not.toHaveBeenCalled();
      fetchAsset.mockRestore();
      worker.onmessage({ data, origin: '', source: null });
      const pdf = await result;
      if (!pdf) throw Error('PDF generation failed');
      files.push(pdf);
    }
    vi.unstubAllGlobals();
    for (const pdf of files) {
      const task = getDocument({
        data: new Uint8Array(await pdf.arrayBuffer()),
      });
      try {
        const page = await (await task.promise).getPage(1);
        const content = await page.getTextContent();
        const extracted = content.items
          .map((item) => ('str' in item ? item.str : ''))
          .join('');
        for (const name of ['مريم أحمد', 'ليلى', 'مُحَمَّد', 'علي 1904'])
          expect(extracted).toContain(name);
        expect(extracted.match(/مريم/g)).toHaveLength(2);
      } finally {
        await task.destroy();
      }
    }
  },
);
