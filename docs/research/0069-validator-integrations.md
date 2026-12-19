# Validator integration trials

- Status: Open recommendation, 2026-12-18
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
