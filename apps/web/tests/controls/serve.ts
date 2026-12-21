import { createServer } from 'vite';
import { resolve } from 'node:path';
import tailwindcss from '@tailwindcss/vite';
import { developmentFiles } from '../../vite-boundaries.ts';

process.chdir('../..');
const server = await createServer({
  configFile: false,
  plugins: [tailwindcss()],
  appType: 'custom',
  optimizeDeps: { entries: ['tests/controls/client.tsx'] },
  resolve: {
    tsconfigPaths: true,
    alias: [
      {
        find: /^\.\.\/api\/(submit-research|question-draft-key)\.functions$/,
        replacement: resolve('tests/controls/research.ts'),
      },
    ],
  },
  server: {
    host: '127.0.0.1',
    port: 4197,
    strictPort: true,
    hmr: false,
    fs: developmentFiles,
  },
});
server.middlewares.use(async (req, res, next) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  if (url.pathname === '/submit' && req.method === 'POST') {
    let data = '';
    for await (const chunk of req) data += String(chunk);
    res.setHeader('Content-Type', 'text/plain');
    res.end(data);
    return;
  }
  if (url.pathname !== '/') return next();
  try {
    const { render } = await server.ssrLoadModule('/tests/controls/server.tsx');
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(
      `<!doctype html><html lang="en"><head><title>Reed controls</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/src/styles/global.css?direct"></head><body><div id="root">${render(url.search)}</div><script type="module" src="/tests/controls/client.tsx"></script></body></html>`,
    );
  } catch (error) {
    next(error);
  }
});
await server.listen();
