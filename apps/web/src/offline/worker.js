const page = __PUBLIC_PAGE__;
const digest = '__PAGE_DIGEST__';
const prefix = 'folkledger-public-';
const key = prefix + digest;
const address = new URL('/offline.html', self.location.origin).href;

function eligible(request) {
  const url = new URL(request.url);
  return (
    request.method === 'GET' &&
    request.mode === 'navigate' &&
    url.origin === self.location.origin &&
    ['/', '/dashboard', '/bell', '/sign-in'].includes(url.pathname) &&
    !url.search
  );
}

async function verified(bytes) {
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(hash), (b) =>
    b.toString(16).padStart(2, '0'),
  ).join('');
  if (hex !== digest) throw Error('Unexpected offline content');
  return new Response(bytes, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy':
        "default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

self.oninstall = (event) =>
  event.waitUntil(
    (async () => {
      const response = await verified(new TextEncoder().encode(page));
      await (await caches.open(key)).put(address, response);
    })(),
  );

self.onactivate = (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith(prefix) && name !== key) await caches.delete(name);
      }
    })(),
  );

self.onfetch = (event) => {
  if (!eligible(event.request)) return;
  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(address, { cacheName: key });
      if (!cached || cached.status !== 200) return Response.error();
      return verified(await cached.arrayBuffer());
    }),
  );
};
