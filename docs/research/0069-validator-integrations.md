# Validator integration trials

- Added to Git: 2026-12-18
- Status: [Accepted in ADR 0043](../adrs/0043-validation-and-hydration.md)
- Related: [API architecture](../adrs/0038-api-architecture.md), [baseline comparison](0067-validator-comparison.md) and [regional preferences](../adrs/0040-testing-and-preferences.md)

Keep ArkType as the primary validator. Trial build-time compilation for
static client contracts. Keep Drizzle generation and dynamic validators
on the server. Use an explicit adapter for MCP and render safe error
codes through Paraglide. Full Zod 4 is the alternative if maintaining
the build boundary becomes costly. A second application validator adds
little here. All fixtures ran outside the repository with synthetic data.

## A real form route

Built four disposable versions of one TanStack Start 1.170.1 route with
Vite 8.4.4, React 19.3.1, TanStack React Form 1.33.6, React Aria Components
1.23.0 and generated Paraglide 3.5.1 messages. The deliberately narrow
test required four ASCII digits. This is not the historical date editor.

| Schema | Gzipped JavaScript requested by the page | Median for 100,000 streamed rows | Highest sampled JS heap |
| --- | ---: | ---: | ---: |
| ArkType 3.0.11 ahead-of-time | 141,473 B | 128 ms | 23 MiB |
| Zod Mini 4.6.7 | 144,551 B | 217 ms | 20 MiB |
| Zod 4.6.7 | 162,095 B | 154 ms | 20 MiB |
| Dynamic ArkType 3.0.11 | 265,624 B | 136 ms | 21 MiB |

Vite rejected the ArkType plugin before the router. Ordering tanstackStart(),
precompile.vite() and React built both client and server. Vite warned about
browser externalization of node:async_hooks. The page did not exercise
server functions. Each size sums gzip of the two JS assets requested,
including the framework. The precompiled advantage over Mini was 3,078 B.

In headless Chrome, node utf82.mjs checked Arabic server output, hydration,
rejection of bad input, an aria-describedby reference, changing the visible
error to French without resubmitting, and local acceptance of 1841 after
switching the page offline. All four passed without console or page errors.
The first mock server omitted UTF-8 in response headers and produced React
418 for every build. Explicit UTF-8 resolved it. This trial does not verify
screen reader announcements, regional digits, offline reload or persistence.

Node stream82.mjs generated 1,000 batches of 100 nested JSON strings,
parsed each and checked either success or the failing event-year path.
Every run counted 90,000 valid and 10,000 invalid rows. Medians cover three
fresh processes per mode, including data generation. Heap was sampled after
each batch. These are short local trials without GEDCOM parsing or writes.

## Local Worker and internationalization

The Vitest Worker environment allowed strict z.compile and contradicted
the expected fallback. A separate esbuild bundle in Miniflare 5.20261216.0
with nodejs_compat and compatibility date 2026-10-01 rejected runtime
code generation in strict mode. Ordinary [Zod compilation](https://zod.dev/compile)
returned the original schema. Avoid depending on runtime compilation.

Node mf86.mjs sent 120 concurrent local requests across Arabic, English,
French and German. Each checked a valid year, a failing nested path and
the translated prefix with all four schemas plus the Zod fallback.
All 120 matched. Forcing English in mf87.mjs left 30 matches. This was
a standalone local Worker, separate from the Node-rendered Start route.
No deployed Worker, real account or production traffic was involved.

## Server boundaries

- **Drizzle 1.0.0-rc.6.** Standalone ArkType compilation rejected the
  external Drizzle dependency. Bundling Drizzle with runtime set to
  arktype built successfully. The resulting strict projection accepted
  source and year and rejected privateNote. This retains dynamic schema
  support. Keep it off the browser path. Injecting [Zod Mini](https://zod.dev/packages/mini)
  into Drizzle's Zod factory failed with schema.gte is not a function on
  a SQLite integer. The [full Zod integration](0067-validator-comparison.md#3-drizzle-and-privacy)
  worked. Mini is not a drop-in replacement for this generator.
- **MCP.** In local workerd, direct Mini lacked the JSON Schema converter
  expected by TanStack AI. Adding explicit input and output converters
  while preserving the Standard Schema validator passed discovery and
  calls. Wrapped precompiled ArkType and direct full Zod passed too.
  The mcp83 suite tested a valid ID, wrong type, missing field, extra key
  and a forbidden string. Changing the forbidden value broke all three
  tests in mcp84. Strict tsc accepted the Mini Start and adapted AI types.
- **Recursion and metadata.** Node other83.mjs accepted a 32-level
  evidence group and located an invalid leaf at a 65-part path in all
  four variants. The description survived ArkType JSON Schema conversion
  and [Zod registry](https://zod.dev/metadata) lookup. This does not establish
  portable metadata equivalence or safe traversal of cyclic family links.
  Use references for people and explicit depth and size limits for inputs.
- **Codecs.** All variants round-tripped epoch zero through a Date.
  Calling encode on the exported standalone ArkType validator from an
  uncompiled consumer failed. Exporting an encoder from the compiled
  module worked, consistent with [ArkType codecs](https://arktype.io/docs/codecs).
  [Zod codecs](https://zod.dev/codecs) worked in both packages. Use these
  conversions for known instants only. Preserve original historical wording.

## Six follow-up investigations

These disposable fixtures used synthetic data in a two-package pnpm
12.30.1 workspace. They extend the separate Node and Worker tests above.

### 1. Combined Start and Workers build

Cloudflare Vite plugin 2.2.0 rejected the Wrangler-only configuration.
Using [cloudflare.config.ts](https://developers.cloudflare.com/workers/configuration/cloudflare-config/)
with the Start server entry under worker, the ssr environment and
nodejs_compat worked. The plugin order was Cloudflare, Start, ArkType
precompilation where applicable, then React.

Vite build produced both browser and Worker output. Vite preview served
the production build locally. In headless Chrome, node browser.mjs
verified Arabic SSR, hydration, rejection of a string year by a Start
server function and confirmation of the parsed integer 1841. Both POST
responses had HTTP status 200, so test the function result as well.
No Cloudflare deployment or live database was involved.

| Variant | Route JS gzip | Shared JS gzip |
| --- | ---: | ---: |
| ArkType AOT | 36.09 kB | 111.85 kB |
| Zod Mini | 38.56 kB | 111.85 kB |
| Full Zod 4 (workspace follow-up) | 57.50 kB | 111.85 kB |

These Vite figures apply only to the two client chunks in this form.
The small difference alone does not justify a library switch.

### 2. Regional input

Node region.mjs tested @internationalized/number 3.6.10 with Intl formatting
and @internationalized/date 3.12.4. US, German, French and Egyptian Arabic
forms of 1234.5 round-tripped. The US parser also interpreted 12,34 as
1234, 1e3 as 1000 and French 1 234,5 as 12345. A strict formatting
comparison caught all three but would also reject reasonable input such
as ungrouped digits. Use field-specific syntax and confirm ambiguous
values. Avoid silent punctuation removal or locale guessing.

With explicit Gregorian field order, 03/04/2024 meant March 4 in en-US
and April 3 in en-GB. The date parser rejected February 29 in 1900 and
accepted it in 2000. The browser accepted Arabic digits ١٨٤١. Preserve
source text and calendar independently. Partial dates, uncertain readings
and historical conversions need separate rules. The four-digit fixture
is unsuitable as a historical date editor.

### 3. Keyboard and assistive feedback

In both builds Tab reached Save. Enter on invalid input moved focus
back to the field. Chrome exposed its Arabic label, invalid state and
translated description. Removing aria-describedby in a control removed
the accessible description. Reopening the page did not steal focus.
Follow [WAI form feedback guidance](https://www.w3.org/WAI/tutorials/forms/notifications/).
Still check actual speech with VoiceOver and NVDA, including repeated
submissions, changed language, error summaries and multiple fields.
The accessibility tree alone cannot verify announcements.

### 4. Offline reload

The [service worker](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API/Using_Service_Workers)
cached just the synthetic public shell and two GET assets. After a
controlled online reload, both builds reloaded offline. Removing the
cache caused ERR_FAILED. IndexedDB restored an error code and version,
which rendered in Arabic and changed to French. Correcting the input
cleared the error on the next reload.

Two pitfalls surfaced. The raw field was intentionally absent on restart,
so replaying its error marked a blank field invalid. Restore only errors
bound to a matching authorized draft, record, revision and schema, then
revalidate. Discard stale errors. Never cache a personalized SSR response
as a shared shell. Also, navigator.onLine returned true while a request
failed. The revised fixture reported an unconfirmed submission separately
from successful local validation. Keep server acknowledgment distinct
from local persistence. This did not exercise real draft synchronization.

### 5. Schema evolution

Node probe.mjs tested strict v1 and v2 contracts in each library. V2 added
an optional note and changed the version tag. Neither version accepted
the other's payload directly. An explicit reader validated before
migration, revalidated the result and preserved a current note on replay.
Both rejected future versions, a string year, a v1 note and a private
extra field. Weakening the old reader to check only integer year admitted
the future version and invalid v1 note, breaking the assertion.

Version persisted drafts, jobs and externally visible payloads. Retain
the original until migration succeeds. Preserve unsupported drafts for
recovery and block submission until a supported reader is available.
Keep retry identity stable and recheck permissions before replay.

### 6. Workspace compilation

The web package imported a linked TypeScript contracts package using
workspace:* and [ArkType's ark.aot opt-in](https://arktype.io/docs/precompile/options).
The separate esbuild probe listed the contract source and arktype/runtime.
The browser and server shared the numeric contract. Keep Drizzle and
dynamic schema construction outside browser exports.

Strict tsc on assign.mts caught TS2339 in both contract helpers despite
successful Vite builds. Standard Schema validation can return a promise.
Await the result before reading issues. After correction the focused
type check and both browser runs passed. Keep type checking independent
of bundling. Published package layouts and full project checks remain open.

Full Zod 4.6.7 also passed with Zod declared directly in the contracts
package, no ArkType plugin or package opt-in, and a workspace:* link.
The web consumer imported the schema through a package export. Strict
tsc on full.mts passed with a direct Start validator. Changing toFixed
to toUpperCase produced TS2339 on number in negative.mts. The local
production preview passed the same browser.mjs checks. The earlier
promise issue concerned the shared Standard Schema helper, independent
of where the schema was defined.

## Ten accepted recommendations

1. Retain ArkType as the primary validator under ADR 0038.
2. Precompile eligible static contracts selectively.
3. Keep Drizzle schema generation on the server.
4. Separate browser-safe contracts from server-only imports.
5. Centralize the Standard Schema MCP adapter and await validation.
6. Map issues to typed application codes and approved field references.
7. Render localized feedback with Paraglide for the current viewer.
8. Use explicit codecs for known serialized types.
9. Limit recursive depth and input size independently of schema validity.
10. Track production bundle sizes and validation performance in tests.
