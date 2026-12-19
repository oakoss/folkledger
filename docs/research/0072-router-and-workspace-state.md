# Router filters and research workspace behavior

- Added to Git: 2026-12-18
- Status: [Accepted in ADR 0044](../adrs/0044-state-management.md)
- Related: [State ownership and extensions](0071-state-management.md), [offline work](../adrs/0037-offline-sync.md) and [validation](../adrs/0043-validation-and-hydration.md)

## Router owns navigable state

Use [validated search parameters](https://tanstack.com/router/latest/docs/framework/react/guide/search-params)
for applied, safe-to-share filters. For example, a relative opening
`/sources?kind=census&page=3` should see the third page of census
sources they may access. The link grants no rights and results may vary
by viewer. Make an empty state distinguish “no visible matches” from an
incomplete offline index without disclosing restricted records.

| Interaction | Owner and lifetime |
| --- | --- |
| Applied record type, sort, page, layout or public tab | Router, through reload, bookmarks and history |
| Unapplied filters and typed text | Local controls or Form until Apply |
| Private name searches, DNA criteria, confidential notes | Scoped private state. For saved searches use an authorized server record with an opaque reference where permitted |
| Open comparison, drag, focus and linked scrolling | React or XState Store for the relevant panel |
| Matching records and counts | TanStack DB live query or authorized remote result |
| Default layout | User preference when no explicit view was requested |

- Read the validated route directly. Avoid a second copy of applied
  filters in XState. Update related filters and reset pagination in one
  navigation. Push meaningful Apply actions. Replace transient changes
  within the same step. Back should undo navigation, while editor Undo
  should undo an edit. [Block navigation](https://tanstack.com/router/latest/docs/framework/react/guide/navigation-blocking)
  when switching would lose unsaved work.
- Omit stable defaults. Preserve an explicit override of a personal
  preference when sharing a view. Define allowed values, maximum page,
  array lengths and URL size. Reject unknown operators. Never silently
  broaden the scope of an export or bulk action on malformed input.
- For local collections, feed validated filters into the live query.
  For remote pages, include only result-changing parameters in
  [loaderDeps](https://tanstack.com/router/latest/docs/framework/react/guide/data-loading)
  and scoped Query keys. A layout change alone should avoid a refetch.
  Reauthorize and validate on the server. Keep sensitive text out of
  URLs, log fields, analytics and shared cache identifiers.

### Router trials

A disposable browser fixture used TanStack React Router 1.171.0,
ArkType 3.0.11 and Zod 4.6.7. Both schemas worked directly with
`validateSearch`. The optional 1.167.0 adapters were unnecessary.
`pnpm peers check` reported their respective ranges as
`>=2.0.0-rc <3` and `^3.23.8`. Neither covers the corresponding tested
version. Retain direct ArkType validation.

- `pnpm exec tsc --strict --module nodenext --target es2023 --noEmit routes.ts`
  accepted an invalid navigation value before [registering the router type](https://tanstack.com/router/latest/docs/framework/react/guide/type-safety).
  After registration, both direct schemas produced TS2322 for the
  invalid kind. Valid navigation omitting the default page passed.
- `node nav.mjs` exercised Chrome with strict search and
  `stripSearchParams`. Both schemas pushed census page 2, replaced it
  with page 3, returned to defaults on Back and restored page 3 on
  Forward. Reset removed default parameters. The intercepted document
  request contained a synthetic note that disappeared from the address
  bar after Router initialized. Never rely on cleanup for confidentiality.
- With both direct schemas, a valid census filter and invalid page
  resolved to all records on page 1 in this setup. An ArkType
  field-by-field validator retained census and defaulted just the page.
  A plain wrapper required the page in typed links. Declaring optional
  navigation inputs with `SearchSchemaInput` restored the positive
  type check. Prefer independent recovery for harmless display options.

## Validate server inputs independently

Apply [Start input validation](https://tanstack.com/start/latest/docs/framework/react/guide/authentication#4-input-validation)
to every application server function accepting caller data, including
reads. This implements [ADR 0043](../adrs/0043-validation-and-hydration.md).
Router validates navigation and Form gives feedback. Neither can
establish that a request is valid or authorized.

- Validate server input with a narrow ArkType contract. Reject unknown write
  fields and unsupported versions. Bound pages, filters and batch sizes.
  A malformed filter must never expand a bulk action to all records.
- Derive identity from the session and check access to the requested
  tree and records. Check the current revision before committing a change.
  Return only permitted fields.
- Map failures inside the validator before Start serializes them.
  Use stable codes and approved field references for localized feedback.
  Avoid raw issues in responses and logs.

The preview did not record a Start version. In a disposable local Workers
preview, `node ../check.mjs` called two
Start POST functions from Chrome without a form. Both accepted a numeric
1841 and rejected a string year, an undeclared key and an unsupported
version. Direct ArkType validation echoed the synthetic key in the error
path. A wrapper throwing only `invalid_record` excluded it. All eight
responses had HTTP status 200. Assert the function outcome and absence
of side effects on failure. The test covered a synthetic record contract,
not Better Auth endpoints, permission checks or database writes.

## Five follow-up areas

### 1. XState Store or a machine

Keep selections and linked scrolling in a scoped store. Form owns active
fields. A recoverable revision has a separate persistence lifetime.
Use a machine when legal stages and work that must stop on exit become
hard to follow. For example, leaving an import check should prevent a
late result from advancing to review. [Invoked actors](https://stately.ai/docs/invoke)
give the check a lifetime. In `node lifecycle.mjs` with XState 5.33.5,
completion reached review. Cancel signaled abort and the late resolution
left the machine closed. A remote job still needs explicit cancellation
and server confirmation.

### 2. TanStack DB and XState Store

Keep selected IDs in the panel. Resolve them against the current
[DB live query](https://tanstack.com/db/latest/docs/guides/live-queries).
A filtered-out record may still exist. Clear stale details and disable
actions until a valid selection is available. On access loss discard
restricted state. Avoid copying rows or issuing writes from subscriptions.

In `node scale.mjs`, a change from census to another kind removed the
selected row from the result. In this fixture the default change
subscription missed that removal. Requesting initial state delivered a
baseline and a removal notification. After unsubscribe, neither another
removal nor selection triggered the retired observers. Test this contract
on upgrades and prefer direct reactive reads.

### 3. Large views

Use [windowed lists](https://tanstack.com/virtual/latest/docs/introduction)
for long results. For a pedigree, mount visible nodes and a margin,
preserve keyboard focus and offer an accessible list. Keep pan and zoom
local. Profile real branch expansion before choosing a graph renderer.

| Rows | DB live query setup | 10,000 ID selections and lookups | All rows mounted, median selection |
| ---: | ---: | ---: | ---: |
| 1,000 | 7.49 ms | 2.61 ms | 0.30 ms |
| 10,000 | 13.72 ms | 2.65 ms | 1.80 ms |
| 50,000 | 57.23 ms | 2.82 ms | 11.60 ms |

The Node run used React DB 1.0.0-rc.1.10 and XState Store 4.3.0. One
in five synthetic rows matched. Setup excludes source loading. Lookup
times are medians of five batches after warmup. In Chrome, `node view.mjs`
used React 19.3.1 and store-react 2.1.0 with one boolean selector per
mounted row. All six runs rendered 41 row updates across 21 selections.
Mounting just 100 rows put the median below timer resolution at every
size. These are synchronous React timings for simple rows. Graph layout,
paint, scrolling, mobile devices and network costs remain unmeasured.

### 4. Workspace lifetime

Issue a fresh generation for each workspace opening. Invalidate it on
close, account change or permission change. Stop observers, abort reads
and check the generation again before applying late results.
`node scope.mjs` simulated A to B to a newly authorized A alongside a
second panel. The guard kept the new result and left the sibling alone.
Removing it failed the equality assertion when old A data returned.
This synthetic test does not establish memory reclamation or server
enforcement. Check retained listeners and heap after repeated switches.

### 5. Persistence and migration

Version [persisted preferences](https://stately.ai/docs/xstate-store/persist).
Validate each supported migration. Preserve unreadable originals and
prevent older clients from overwriting future formats. An in-memory
change alone cannot justify a saved indicator.

Two examples cite `lifecycle.mjs`. Record separate scripts or fixture IDs
for machine cancellation and persisted state when repeating these trials.

In `node lifecycle.mjs`, version 1 migrated width 20 and version 2
restored 21. A rejected future version and malformed JSON kept default
10 and reported errors. A simulated failed write changed memory to 31
in every case and reported an error. The test used an in-memory adapter.
Repeat with real quota pressure, interrupted migration, competing tabs,
Start hydration and offline restart before enabling durable editing.
