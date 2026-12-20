import { createReadStream, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { pipeline } from 'node:stream/promises';

const dist = new URL('../dist/node/', import.meta.url);
const { default: app } = await import(new URL('server/server.js', dist).href);
const assets = new URL('client/assets/', dist);
const types: Record<string, string> = {
  css: 'text/css',
  js: 'text/javascript',
  svg: 'image/svg+xml',
};
const files = new Map(
  readdirSync(assets, { withFileTypes: true })
    .filter((f) => f.isFile())
    .map((f) => ['/assets/' + f.name, f.name]),
);

const server = createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end();
      return;
    }
    const url = new URL('http://localhost' + req.url);
    if (url.pathname.startsWith('/assets/')) {
      const file = files.get(url.pathname);
      if (!file) {
        res.writeHead(404).end();
        return;
      }
      res.writeHead(200, {
        'Content-Type':
          types[file.split('.').at(-1)!] ?? 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      await pipeline(createReadStream(new URL(file, assets)), res);
      return;
    }
    const response: Response = await app.fetch(
      new Request(url, { method: req.method }),
    );
    res.writeHead(response.status, Object.fromEntries(response.headers));
    if (!response.body || req.method === 'HEAD') {
      await response.body?.cancel();
      res.end();
      return;
    }
    await pipeline(response.body, res);
  } catch {
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});
server.listen(3000, '0.0.0.0');
for (const signal of ['SIGTERM', 'SIGINT'])
  process.once(signal, () => server.close(() => app.close()));
