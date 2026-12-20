# TanStack Start imports and hydration

- Added to Git: 2026-12-18
- Status: Trial evidence for [ADR 0043](../adrs/0043-validation-and-hydration.md). Deployment verification remains open.
- Related: [Repository layout](../adrs/0039-developer-workflow.md), [API](../adrs/0038-api-architecture.md), [multilingual access](../adrs/0031-multilingual-access.md) and [workspace trials](0069-validator-integrations.md)

Keep the combined web app. Test three things independently. Can browser
code import a restricted module? Can a permitted server function return
private data? Can React attach to the original HTML without replacing it?
Route names such as `_public` and `_app` settle none of these questions.

## 1. Import protection across packages

The [Start execution model](https://tanstack.com/start/latest/docs/framework/react/guide/execution-model)
allows shared code to run in both environments. A loader can run during
server rendering and again on browser navigation. Use the following
boundaries for each feature.

| Code | Location and rule |
| --- | --- |
| Portable types, validators and pure genealogy rules | Explicit package exports from contracts and core. Keep browser globals, databases, credentials and provider initialization out. Use import type for types only. |
| Authorized operations | Keep persistence and provider access in packages/server. Mark web adapters with .server.ts or the Start server-only marker. Read bindings and identify the caller per request. |
| Callable server functions | Expose narrow createServerFn wrappers. Validate, authorize and project the result inside the server operation. A createServerOnlyFn helper cannot be called remotely as an RPC. |
| Device storage, WebMCP, map engines and browser APIs | Use .client.ts or the client-only marker. Defer imports with browser side effects to a client-only function after hydration. Use ClientOnly for the visual fallback. |
| Environment-specific implementations | Use createIsomorphicFn only when both implementations honor the same contract. Keep their first rendered output consistent. |

### Local build checks

The disposable pnpm workspace used Start 1.170.1, Vite 8.4.4, Cloudflare
Vite plugin 2.2.0 and React 19.3.1. Vite production builds used synthetic
markers. No real secret or family data was present.

| Import under test | Observed result |
| --- | --- |
| Browser use of a local .server.ts value or a marker-protected module | Build rejected both. |
| Direct import of a linked package export resolving to .server.ts | Build rejected it. |
| A shared package entry re-exported that same server value and the browser used it | Default build succeeded. The synthetic server marker appeared in client JS despite ClientOnly around the display. |
| Same re-export with both importing source trees in scope | Build failed at the package re-export. |
| Browser-only module used directly by a server-rendered component | Server build rejected it. Rendering it inside `<ClientOnly>` passed in this fixture. |
| Server import used only in a server function, separate type import and client-only dynamic import | Build passed. Scanning four client and eleven server JS files found each marker only on its intended side. |

The [import protection guide](https://tanstack.com/start/latest/docs/framework/react/guide/import-protection)
documents the default source directory scope, development mocks and
node_modules exclusions. The following is the tested workspace fragment.

```ts
tanstackStart({
  importProtection: {
    behavior: 'error',
    include: ['**/web/src/**', '**/contracts/**'],
  },
})
```

Adapt the patterns to the actual workspace, covering every first-party
importer. Keep shared entry points separate from privileged ones. Also
deny server package names and their subpaths in the browser, especially
when consuming built dependencies. Verify the published and linked
layouts separately. Keep synthetic negative builds and scan every client
chunk, including lazy chunks and any published source maps. The trial
tested production builds and linked sources only.

## 2. Server output and rendering modes

`node ws83/paths.mjs` opened three routes in Chrome against local Workers
preview. A deliberately overbroad server result included a synthetic
private field. The component displayed only fixed public text. No client
JavaScript bundle contained the private marker.

| [SSR mode](https://tanstack.com/start/latest/docs/framework/react/guide/selective-ssr) | Route text in HTML | Where the private field appeared |
| --- | --- | --- |
| true | Yes | Initial HTML |
| data-only | No | Initial HTML in serialized loader data |
| false | No | Browser fetch response |

Returning only approved fields removed the marker in every case. Treat
loader data, context, errors, dehydrated caches and streamed payloads as
visible to the recipient. Project authorized fields before serialization
and test direct requests, preloads and navigation. Keep private HTML and
data out of shared caches, including service worker shell caches.

## 3. Hydration and personalization

[React hydration](https://react.dev/reference/react-dom/client/hydrateRoot)
expects identical initial output. Follow [Start's hydration guidance](https://tanstack.com/start/latest/docs/framework/react/guide/hydration-errors)
and pass a minimal, request-specific initial view to the browser.

1. Resolve language, direction, region, calendar, time zone and active
   translation catalog once per request. Use a deterministic fallback
   when settings are unavailable. Avoid mutable global user preferences.
2. For TimeDetails, render a stable absolute label first. Reuse the
   exact label if server and browser formatting may differ. Compute live
   relative text after hydration. Never convert uncertain historical dates
   into invented UTC instants.
3. Delay IndexedDB, local preferences, draft reconciliation, viewport
   measurement and device capability detection until hydration. Match
   restored data to the account, tree and record revision. Announce a
   recovery option before replacing active edits.
4. Use full SSR for readable profiles, reports and ordinary forms.
   Give interactive trees and maps an accessible server-rendered list
   or summary. Reserve space for browser-only controls. Avoid disabling
   SSR globally or suppressing mismatches to make tests pass.
5. Keep navigation, approvals and error recovery immediately interactive.
   Consider [deferred hydration](https://tanstack.com/start/latest/docs/framework/react/guide/deferred-hydration)
   for long secondary citation lists. Preserve useful HTML and test
   keyboard access and missing chunks before relying on it offline.

### Browser checks

`node ws83/hyd84.mjs` delayed scripts to inspect the initial DOM, then released
them in en-US/Chicago, ar-EG/Cairo and fr-FR/Paris contexts. With a fixed
server label, ClientOnly fallback and device reads in an effect, all three
kept the original DOM node, showed their own device settings and reported
no console or page errors. Rendering browser language and time zone in
place of the initial label on the first client render caused React 418
and node replacement in all three controls.

`node ws83/late.mjs` observed the sources text in initial HTML with its client
effect still pending. Scrolling to the section loaded a third JS chunk
and activated the effect. No performance gain was measured.

The [Oakoss consumer trial](../design/oakoss-ui.md#consumer-trial) reproduced
lost edits without replacing the input node. Enter text while scripts
are delayed, then compare the visible value and submission after startup.

Before release, repeat on a deployed Worker and Docker with real navigation,
different authenticated users, delayed translations, time zone transitions,
theme changes, offline upgrades and keyboard or screen reader interaction.
Report sanitized mismatch counts without storing family text, DOM snapshots
or raw error diffs in production telemetry.
