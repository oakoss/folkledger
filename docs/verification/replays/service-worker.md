# Native service worker trial

**Accepted for Reed.** Use the browser's registration, fetch
and cache APIs for a small public offline page. Keep the build plugin
on hold and defer workbox-window. Verify the combined Start build
before enabling the fallback. This trial ran outside Folkledger.

## What a researcher experiences

- Online, a private page comes from the server. Preserve an actual
  access denial or service failure. On a network failure at an approved
  navigation, show a neutral page that explains the connection loss.
  A page that opened offline does not prove that the research is available.
- For a later authorized offline pack, load only after local unlock,
  grant, account, tree and revision checks. Keep the [draft queue](../../specs/platform.md#s37)
  responsible for retries. The worker must never enqueue approvals,
  uploads or other mutations independently. Verify reconnect without
  relying on [Background Sync](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API).
- When an update waits, tell the user to save and close other tabs.
  Never force a new version over a draft. Keep old clients compatible
  until they release control. A stale client cannot bypass current
  server authorization. On urgent incompatibility block unsafe writes
  and offer a recovery path for eligible drafts.

## Implementation comparison

| Concern | Native pilot | Plugin comparison |
| --- | --- | --- |
| Build | Publish a stable worker URL and generate a short list of public asset URLs and expected digests from reviewed build outputs. | [injectManifest](https://vite-pwa-org.netlify.app/guide/inject-manifest) can inject a build manifest into a custom worker. Review generated entries for the same exclusions. |
| Updates | Use [registration](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register) with the narrowest practical scope and updateViaCache set to none. Use the normal [waiting phase](https://web.dev/articles/service-worker-lifecycle). | Generated revisions reduce bookkeeping. They cannot adjudicate unsaved edits or permissions. |
| Storage | Allowlist exact public assets. Omit credentials and reject redirects, unexpected status, type or content. Use a versioned cache and delete only obsolete owned versions. | A caching library still needs the same explicit restrictions. The [plugin dependency path](../../dependencies/README.md#resolution-trials) currently adds four advisory findings. |
| Maintenance | Own manifest generation, cleanup, upgrade recovery and cross-browser tests. | Reconsider only after a clean reviewed dependency graph and a measurable reduction in build or maintenance work. |

The [Cache API](https://developer.mozilla.org/en-US/docs/Web/API/Cache)
does not enforce HTTP cache directives. Require private response headers
as well as explicit exclusion from Cache Storage. A digest checks the
expected artifact, not whether the build accidentally included private
content. Scan the public artifact before release. Keep the web app
[manifest and icons](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable)
independent of this choice.

## Observed results

Node 26.15.1 on macOS arm64 with Playwright Core 1.64.1 and its installed
browsers. This was a separate runner from the dependency resolution
fixture. Chromium 156.0.8078.4, Firefox 157.0 and WebKit 27.2 each printed
`PASS` for the same original assertions. Fable subsequently reported one
unexplained WebKit failure in seven 1.64.1 runs. Treat repeatability on
that version as unresolved.

**Revised replay.** With Playwright Core 1.66.1 the block below passed
once in Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2.
Each server received two POSTs and handled one before the simulated outage.
Five isolated predicate checks vary method, mode, origin, path and query
one at a time. Removing each corresponding guard failed its assertion.
These unit checks supplement the browser cases. They do not demonstrate
that browsers dispatch every such request to the worker.

| Input | Observation |
| --- | --- |
| Synthetic cookie and private response markers | Shell fetch carried no cookie. Only the expected offline page appeared in the worker caches. |
| Clear cookies and return 401, 403 or 503 | The browser received each server status. |
| Drop loopback connections | Only a plain desk navigation received the fallback. The offline POST reached the server, which dropped the socket before handling it. |
| Change the expected page during installation | The second worker became redundant. Version 1 survived. |
| Install version 3 with two tabs | Closing one tab left the update waiting. After both closed, version 3 served the fallback. The unrelated cache survived. |
| Delete the active cache | Offline reload failed closed. A later online navigation still succeeded. |

**Negative controls in Chromium.** In separate disposable runs remove
the digest check and require the test to fail with installed instead of
redundant. Then restore the check and explicitly cache the synthetic
`/api/records` response before the first inspection. The second run
failed on the unexpected path and private body despite no-store.
Both controls exited 1.

**Limits.** Clearing cookies simulated session loss. This server has no
real sign-in, grants, private drafts or CDN. Dropped sockets simulate
network loss. The trial did not test airplane mode, back-forward cache,
physical phones, installed mode or a complete offline researcher workspace.
Before enabling, exercise the actual Worker and Compose builds, account
switches, browser history, eviction, migration from an old registration,
storage pressure, interrupted multi-file installation, rollback and
[S37 recovery](../../specs/platform.md#s37). Confirm first visit and online work
without worker support. No claim of mobile reliability follows.

## Repeat the trial

Use a disposable directory with Playwright Core 1.66.1 and matching
Chromium, Firefox and WebKit binaries. Save this block as trial.cjs and
run `node trial.cjs`. PW can point to the installed module by absolute
path. The server binds only to loopback. The fixture uses one public
page and a synthetic desk path. Neither is an application route decision.

```javascript
const assert = require('node:assert/strict')
const { createServer } = require('node:http')
const { createHash } = require('node:crypto')
const { once } = require('node:events')
const pw = require(process.env.PW || 'playwright-core')

function eligible(r, origin) {
  const u = new URL(r.url)
  return r.method === 'GET' && r.mode === 'navigate' &&
    u.origin === origin && u.pathname === '/desk' && !u.search
}

const site = 'https://fixture.invalid'
const good = { method: 'GET', mode: 'navigate', url: site + '/desk' }
assert(eligible(good, site))
for (const change of [{ method: 'POST' }, { mode: 'cors' },
  { url: 'https://other.invalid/desk' }, { url: site + '/media' },
  { url: site + '/desk?tree=1' }]) {
  assert.equal(eligible({ ...good, ...change }, site), false, JSON.stringify(change))
}

function worker(version, expected, eligible) {
  const key = 'reed-public-' + version
  const shell = new URL('/offline.html', self.location).href
  self.oninstall = event => event.waitUntil((async () => {
    const r = await fetch(shell, { credentials: 'omit', cache: 'no-store', redirect: 'error' })
    if (r.status !== 200 || r.url !== shell || r.type !== 'basic' ||
        r.headers.get('content-type') !== 'text/html') throw Error('Unexpected shell')
    const digest = await crypto.subtle.digest('SHA-256', await r.clone().arrayBuffer())
    const hex = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('')
    if (hex !== expected) throw Error('Changed shell')
    await (await caches.open(key)).put(shell, r)
  })())
  self.onactivate = event => event.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith('reed-public-') && k !== key) await caches.delete(k)
    }
  })())
  self.onfetch = event => {
    const r = event.request
    if (!eligible(r, location.origin)) return
    event.respondWith(fetch(r).catch(async () =>
      (await caches.match(shell, { cacheName: key })) || Response.error()))
  }
}

async function run(engine) {
  const browser = await pw[engine].launch()
  let version = 1, offline = false, status = 200, received = 0, handled = 0, cookie = false
  const server = createServer((req, res) => {
    if (req.method === 'POST') received++
    if (offline) return req.socket.destroy()
    const send = (code, type, body) => {
      res.writeHead(code, { 'Content-Type': type, 'Cache-Control': req.url === '/offline.html' && version !== 2
        ? 'public, max-age=0' : 'private, no-store' })
      res.end(body)
    }
    const page = 'Public offline ' + version
    if (req.url === '/sw.js') {
      const hash = createHash('sha256').update(page).digest('hex')
      return send(200, 'text/javascript', '(' + worker + ')(' + version + ',"' + hash + '",' + eligible + ')')
    }
    if (req.url === '/offline.html') {
      cookie ||= Boolean(req.headers.cookie)
      return send(200, 'text/html', version === 2 ? 'PRIVATE mismatch' : page)
    }
    if (req.method === 'POST') handled++
    send(status, 'text/html', status === 200 ? 'PRIVATE ' + req.url : 'Denied')
  })
  try {
    server.listen(0, '127.0.0.1')
    await once(server, 'listening')
    const url = 'http://127.0.0.1:' + server.address().port
    const ctx = await browser.newContext()
    ctx.setDefaultTimeout(8000)
    await ctx.addCookies([{ url, name: 'test', value: 'synthetic' }])
    const open = async () => {
      const p = await ctx.newPage()
      await p.goto(url + '/desk')
      return p
    }
    const a = await open()
    const originCheck = async p => {
      assert.equal(await p.textContent('body'), 'PRIVATE /desk')
    }
    await a.evaluate(async () => {
      await navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      const reg = await navigator.serviceWorker.ready
      const active = reg.active
      if (active.state !== 'activated') await new Promise(resolve => {
        active.addEventListener('statechange', () => {
          if (active.state === 'activated') resolve()
        })
      })
      await caches.open('unrelated')
    })
    await a.reload()
    const b = await open()
    const inspect = async (p, versions) => {
      const entries = await p.evaluate(async () => {
        const all = []
        for (const name of (await caches.keys()).sort()) {
          const cache = await caches.open(name)
          all.push(name)
          for (const r of await cache.keys()) {
            all.push(new URL(r.url).pathname, await (await cache.match(r)).text())
          }
        }
        return all
      })
      assert.deepEqual(entries, [...versions.flatMap(v =>
        ['reed-public-' + v, '/offline.html', 'Public offline ' + v]), 'unrelated'])
    }
    for (const p of [a,b]) assert(await p.evaluate(() => !!navigator.serviceWorker.controller))
    const probe = async p => p.evaluate(async () => {
      const results = []
      for (const path of ['/api/records', '/media', '/desk?tree=1', '/approval']) {
        try {
          const r = await fetch(path, { method: path === '/approval' ? 'POST' : 'GET' })
          results.push(r.status)
        } catch { results.push(0) }
      }
      return results
    })
    assert.deepEqual(await probe(a), [200,200,200,200])
    await originCheck(a)
    await inspect(a,[1])
    await ctx.clearCookies()
    for (status of [401,403,503]) assert.equal((await a.reload()).status(), status)
    status = 200
    offline = true
    await a.reload()
    assert.equal(await a.textContent('body'), 'Public offline 1')
    assert.deepEqual(await probe(a), [0,0,0,0])
    for (const path of ['/desk?tree=1', '/media', '/api/records']) {
      const tab = await ctx.newPage()
      try {
        const response = await tab.goto(url + path).catch(() => null)
        assert(!response || !response.ok(), path + ' received an offline page')
      } finally { await tab.close() }
    }
    await inspect(a,[1])
    offline = false
    const update = p => p.evaluate(async () => {
      const reg = await navigator.serviceWorker.getRegistration()
      const result = new Promise(resolve => reg.addEventListener('updatefound', () => {
        const w = reg.installing
        w.addEventListener('statechange', () => {
          if (['installed','redundant'].includes(w.state)) resolve(w.state)
        })
      }, { once: true }))
      await reg.update()
      return Promise.race([result, new Promise(resolve =>
        setTimeout(() => resolve('timeout'), 8000))])
    })
    version = 2
    assert.equal(await update(b), 'redundant')
    await inspect(b,[1])
    version = 3
    assert.equal(await update(b), 'installed')
    await a.close()
    assert(await b.evaluate(async () => !!(await navigator.serviceWorker.getRegistration()).waiting))
    await inspect(b,[1,3])
    await b.close()
    const c = await open()
    await c.waitForFunction(async () => {
      const names = await caches.keys()
      return names.includes('reed-public-3') && !names.includes('reed-public-1')
    })
    await inspect(c,[3])
    offline = true
    await c.reload()
    assert.equal(await c.textContent('body'), 'Public offline 3')
    await c.evaluate(() => caches.delete('reed-public-3'))
    const missing = await c.reload().catch(() => null)
    assert(!missing || !missing.ok())
    offline = false
    const d = await open()
    await originCheck(d)
    assert.equal(cookie,false)
    assert.equal(received,2)
    assert.equal(handled,1)
    console.log(engine, { received, handled })
    console.log(engine, browser.version(), 'PASS')
  } finally {
    server.close()
    server.closeAllConnections()
    await browser.close()
  }
}
Promise.allSettled(['chromium','firefox','webkit'].map(run)).then(results => {
  for (const r of results) if (r.status === 'rejected') {
    console.error(r.reason)
    process.exitCode = 1
  }
})
```
