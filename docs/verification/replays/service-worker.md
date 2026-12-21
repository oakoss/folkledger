# Native public fallback

Reed ships a public connection notice in production. Keep the build plugin
and workbox-window on hold. The [original trial](#observed-results) ran
outside Folkledger.

## Built worker verification

The [client build](../../../apps/web/vite.config.ts) embeds one reviewed
[page](../../../apps/web/src/offline/page.html) and its SHA-256 digest in
`/offline-worker.js`. There is no second download, cookie or redirect to
trust for the page. The [worker](../../../apps/web/src/offline/worker.js)
checks the bytes on install and again before serving, reconstructing the
response headers. The digest detects mismatched bytes, not a malicious
release that replaces both the page and digest.

Only same-origin, query-free GET navigations to `/`, `/dashboard`, `/bell`
and `/sign-in` are eligible. Network errors can show the notice. An HTTP
error stays an error. Question links with identifiers, mutations, media
and API calls never receive a substitute. The browser controls activation.
Online work can continue until all tabs close for an update. Evicting the
cache removes offline access until a successful install. Online work continues.

Run the [browser cases](../../../apps/web/tests/smoke/offline.spec.ts)
from apps/web with FOLKLEDGER_PORT set to the running loopback production
host and a bootstrapped fictional owner. Use
`pnpm exec playwright test tests/smoke/offline.spec.ts --workers=1 --browser=all`
after installing the three Playwright browsers. CI runs Chromium on both
hosts. The [manual workflow](../../../apps/web/tests/smoke/open.spec.ts)
needs a separate fresh tree. See [testing](../../development/testing.md#scaffold-smoke-tests).

GEN-30 on `3a4759f` with Playwright 1.66.1 passed nine cases per local
production host (Compose/SQLite and Worker/D1). Both emitted the same
2,925-byte script. Each browser registered the production URL and opened
the app without worker support. Chromium and WebKit also disconnected
and retried on that origin. Firefox still reached sign-in with Playwright
offline, so all three also used a loopback server that drops sockets
while running the emitted script. It exercises POST, excluded URLs,
401/403/503, reconnect, rejected updates, two tabs, cache isolation,
tampering and eviction. Chromium additionally varies each filter alone.

In disposable copies on both hosts, removing each filter admitted the
wrong request. Bypassing the digest installed a bad update. Trusting
cached bytes returned a substituted page. Caching a private response
added an unexpected `/api/records` entry. All eight mutations failed.
The original isolated script last appears at `3a4759f`. Keep physical
device, storage pressure, rollback, multi-account and private offline
pack checks separate from this public fallback.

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

**Revised replay.** With Playwright Core 1.66.1 the original fixture passed
three times each in Chromium 161.0.8219.4, Firefox 162.0.1 and WebKit 27.2.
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
No claim of mobile reliability follows.
