import { createHash } from 'node:crypto';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { expect, test } from '@playwright/test';
import { inventory } from './cache';

const host = 'http://127.0.0.1:' + Number(process.env.FOLKLEDGER_PORT);
const script = '/offline-worker.js';
const fallback = 'Private research isn’t available offline';

test('production registers only the neutral fallback and can recover online', async ({
  page,
  context,
  browserName,
}) => {
  await page.goto(host);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  expect(
    await page.evaluate(() => navigator.serviceWorker.controller?.scriptURL),
  ).toBe(host + script);
  expect(await inventory(page)).toEqual([host + '/offline.html']);
  // Firefox still reached the server from the worker with context offline.
  if (browserName !== 'firefox') {
    await context.setOffline(true);
    const response = await page.goto(host + '/dashboard');
    if (browserName === 'chromium')
      expect(response?.fromServiceWorker()).toBe(true);
    await expect(page.locator('main')).toContainText(fallback);
    await context.setOffline(false);
    await page.getByRole('link', { name: 'Try again' }).click();
  } else await page.goto(host + '/dashboard');
  await expect(page.getByLabel('Fictional owner password')).toBeVisible();
});

test('first visit works without service workers', async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: 'block' });
  try {
    const page = await context.newPage();
    await page.goto(host);
    await expect(page.getByText('Family history research')).toBeVisible();
    expect(await inventory(page)).toEqual([]);
  } finally {
    await context.close();
  }
});

test('built worker guards navigation, storage integrity and waiting updates', async ({
  page,
  context,
  request,
  browserName,
}) => {
  const asset = await request.get(host + script);
  expect(asset.status()).toBe(200);
  const original = await asset.text();
  let worker = original;
  let status = 200;
  let disconnected = false;
  let writes = 0;
  const server = createServer((req, res) => {
    if (req.url === script) {
      res.writeHead(200, {
        'Content-Type': 'text/javascript',
        'Cache-Control': 'no-store',
      });
      res.end(worker);
    } else if (disconnected) req.socket.destroy();
    else {
      if (req.method === 'POST') writes++;
      res.writeHead(status, {
        'Content-Type': 'text/html',
        'Cache-Control': 'private, no-store',
      });
      res.end('Private marker');
    }
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const address = server.address();
    if (!address || typeof address === 'string') throw Error('Missing port');
    const root = 'http://127.0.0.1:' + address.port;
    await page.goto(root);
    await page.evaluate(async (src) => {
      await navigator.serviceWorker.register(src, { updateViaCache: 'none' });
      await navigator.serviceWorker.ready;
      await caches.open('unrelated');
    }, script);
    await page.reload();
    if (browserName === 'chromium') {
      const [active] = context.serviceWorkers();
      if (!active) throw Error('Missing worker');
      const cases = await active.evaluate((origin) => {
        const match = (
          globalThis as unknown as {
            eligible: (input: Partial<Request>) => boolean;
          }
        ).eligible;
        const base = {
          method: 'GET',
          mode: 'navigate',
          url: origin + '/dashboard',
        } as const;
        return [
          match(base),
          match({ ...base, method: 'POST' }),
          match({ ...base, mode: 'cors' }),
          match({ ...base, url: 'https://other.invalid/dashboard' }),
          match({ ...base, url: origin + '/media' }),
          match({ ...base, url: base.url + '?tree=private' }),
        ];
      }, root);
      expect(cases).toEqual([true, false, false, false, false, false]);
    }
    const submit = () =>
      page.evaluate(async () => {
        try {
          return (await fetch('/dashboard', { method: 'POST' })).status;
        } catch {
          return null;
        }
      });
    expect(await submit()).toBe(200);
    for (status of [401, 403, 503]) {
      expect((await page.goto(root + '/dashboard'))?.status()).toBe(status);
    }
    status = 200;
    await page.goto(root);
    expect(await inventory(page)).toEqual([root + '/offline.html']);
    const second = await context.newPage();
    await second.goto(root);
    async function update() {
      return page.evaluate(async () => {
        const reg = await navigator.serviceWorker.ready;
        const found = new Promise<string>((resolve) =>
          reg.addEventListener(
            'updatefound',
            () => {
              const candidate = reg.installing!;
              candidate.addEventListener('statechange', () => {
                if (['installed', 'redundant'].includes(candidate.state))
                  resolve(candidate.state);
              });
            },
            { once: true },
          ),
        );
        await reg.update();
        return found;
      });
    }
    const previous = await page.evaluate(async () =>
      (await caches.match('/offline.html'))!.text(),
    );
    expect(previous).toContain(fallback);
    worker = original.replace('Connection lost', 'New edition');
    expect(await update()).toBe('redundant');
    expect(
      await page.evaluate(async () =>
        (await caches.match('/offline.html'))!.text(),
      ),
    ).toBe(previous);
    const hash = (value: string) =>
      createHash('sha256').update(value).digest('hex');
    worker = worker.replace(
      hash(previous),
      hash(previous.replace('Connection lost', 'New edition')),
    );
    expect(await update()).toBe('installed');
    await second.close();
    expect(
      await page.evaluate(
        async () => (await navigator.serviceWorker.ready).waiting?.state,
      ),
    ).toBe('installed');
    disconnected = true;
    expect(await submit()).toBeNull();
    const probe = await context.newPage();
    for (const path of ['/dashboard?tree=private', '/media']) {
      await expect(probe.goto(root + path)).rejects.toThrow();
    }
    await probe.close();
    await page.goto(root + '/dashboard');
    await expect(page).toHaveTitle(/Connection lost/);
    await expect(page.locator('main')).toContainText(fallback);
    disconnected = false;
    await page.getByRole('link', { name: 'Try again' }).click();
    await expect(page.locator('body')).toHaveText('Private marker');
    disconnected = true;
    await page.close();
    const fresh = await context.newPage();
    await fresh.goto(root + '/dashboard');
    await expect(fresh).toHaveTitle(/New edition/);
    expect(await inventory(fresh)).toEqual([root + '/offline.html']);
    const key = await fresh.evaluate(async () => {
      const keys = await caches.keys();
      const name = keys.find((k) => k.startsWith('folkledger-public-'))!;
      await (
        await caches.open(name)
      ).put('/offline.html', new Response('Private marker'));
      return name;
    });
    const check = await context.newPage();
    await expect(check.goto(root + '/dashboard')).rejects.toThrow();
    expect(await fresh.evaluate(async (name) => caches.delete(name), key)).toBe(
      true,
    );
    await expect(check.goto(root + '/dashboard')).rejects.toThrow();
    disconnected = false;
    await fresh.reload();
    await expect(fresh.locator('body')).toContainText('Private marker');
    expect(writes).toBe(1);
    expect(await fresh.evaluate(() => caches.keys())).toEqual(['unrelated']);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
