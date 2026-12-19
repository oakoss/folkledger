# State management for a research workspace

- Added to Git: 2026-12-18
- Status: [Accepted in ADR 0044](../adrs/0044-state-management.md)
- Related: [Offline sync](../adrs/0037-offline-sync.md), [durable execution](../adrs/0013-durable-execution.md), [validation and hydration](../adrs/0043-validation-and-hydration.md)

A researcher compares two census entries, marks one for review and opens
another tree containing a different person with the same local ID. The
next tree must start with its own records and selection. Returning to the
first tree should offer any eligible draft without silently applying it.

## Fifteen recommendations

1. **Ownership.** Give each value one owner and derive other views.
   The server owns accepted conclusions, permissions and job status.
   The device owns eligible unsent edits. UI state describes what the
   researcher is doing. Scope private work by installation, account,
   tree and access revision. Add workspace or panel identity when two
   comparisons can be open independently.
2. **Query and DB.** Use TanStack Query for request results such as a
   report preview and TanStack DB for reactive record sets such as
   evidence joined to citations. A [Query collection](https://tanstack.com/db/latest/docs/collections/query-collection)
   can fetch rows through Query. Read and mutate through one collection
   interface. Avoid a second editable copy in a store or a competing
   Query mutation. Give each synced collection one update path.
3. **XState Store and atoms.** Prefer [XState Store](https://stately.ai/docs/xstate-store)
   for shared interactions with rules. Selecting a new merge candidate
   resets the prior comparison decision in the same transition. Use
   atoms for independent controls such as linked scrolling, computed
   atoms for derived labels and selectors for selected IDs. Resolve
   IDs against current authorized rows. Avoid storing whole people.
4. **Library choice.** Start with one shared UI library. Compare the
   alternatives below against the same workflow before adding another.
5. **React.** Keep hover, focus and a single popover local. Use Context
   to pass a stable workspace instance through a subtree. Subscribe to
   slices where consumed. Allocate [stores and atoms](https://stately.ai/docs/xstate-store/react)
   at the narrowest lifetime shared by their consumers.
6. **Machines.** Consider full XState only if a workflow needs distinct
   guarded stages, cancellation or [child actors](https://stately.ai/docs/actors).
   A multi-stage import preview is a candidate. The server rechecks
   approvals and owns durable execution even when the browser closes.
7. **Navigation.** Validate [Router search parameters](https://tanstack.com/router/latest/docs/framework/react/guide/search-params)
   for safe view settings such as layout and page. Support Back and
   Forward without mirroring navigation in a store. Keep private
   queries, names, notes, tokens and approval details out of URLs.
   Authorize every linked resource when opened.
8. **Forms and drafts.** TanStack Form owns current fields. Preserve
   source wording and [parse transformed values on submission](https://tanstack.com/form/latest/docs/framework/react/guides/submission-handling).
   Before switching scope, save an eligible draft or offer to stay.
   Check access, record, schema and base revision before restoring.
   Offer comparison if a collaborator changed the underlying record.
9. **Optimism and undo.** Preview reversible edits immediately. Track
   queued, sent, confirmed and rejected separately. A [DB transaction](https://tanstack.com/db/latest/docs/guides/mutations)
   can complete before server confirmation if its handler returns early.
   Roll back only the failed change, preserve input and reconcile
   uncertain outcomes by operation ID. Keep undo/redo local to drafts.
   Reverse accepted changes through a new authorized, audited operation.
10. **Offline recovery.** Use the accepted sync protocol and durable
    outbox for permitted edits. Show “Saved on this device” only after a
    durable write. Avoid persisting entire stores or Query caches.
    If persistence fails, keep the editor open and explain recovery.
11. **Tabs and devices.** Retain one offline writer per workspace.
    Use [Web Locks](https://developer.mozilla.org/en-US/docs/Web/API/Web_Locks_API)
    where supported and [BroadcastChannel](https://developer.mozilla.org/en-US/docs/Web/API/Broadcast_Channel_API)
    for minimal invalidation hints. Preserve follower input on handoff.
    Reconcile devices through server revisions. The [two-tab trial](0053-offline-trials.md#two-tab-browser-trial)
    showed why a visible edit alone cannot establish durability.
12. **Collaboration and agents.** Treat progress events as hints keyed
    by job and revision. Ignore duplicates, refresh after gaps and drop
    late results from old scopes. Recheck access and proposal revision
    at approval time. Keep presence transient and separate from evidence.
13. **SSR and hydration.** Create a [request-local Query client](https://tanstack.com/query/latest/docs/framework/react/guides/ssr)
    and private stores per request. Reuse the [initial snapshot](https://react.dev/reference/react/useSyncExternalStore)
    during hydration. Scope cache keys and collection identities, then
    [reset the UI subtree](https://react.dev/learn/preserving-and-resetting-state)
    on an identity change. Detach subscriptions, cancel obsolete reads
    and clear inaccessible data. On revocation hide restricted content
    immediately. A React key alone cannot clear an external cache.
14. **Rendering.** Subscribe to stable primitives and small projections.
    Keep pointer movement local to the tree canvas. Measure visible-row
    updates, interaction latency and memory on wide pedigrees before
    introducing more state infrastructure.
15. **Inspection and tests.** Inspect synthetic transitions in development.
    Exclude private snapshots, action payloads and query keys from
    production diagnostics. Test two simultaneous trees, logout, revoked
    access, stale responses, replay and hydration. Deliberately break
    scope keys to ensure tests detect cross-tree reuse.

## Library comparison

| Candidate | Where it fits | Recommendation |
| --- | --- | --- |
| [XState Store React](https://stately.ai/docs/xstate-store/react) | Event-driven selection rules and independent atoms in one adapter | First choice for shared UI trials |
| [TanStack Store](https://tanstack.com/store/latest/docs/overview) | Framework-independent reactive state in the existing ecosystem | Compare if the team prefers one TanStack pattern |
| [Zustand](https://github.com/pmndrs/zustand) | Hook-based stores with direct actions | Consider if event definitions add unnecessary work |
| [Jotai](https://jotai.org/docs/core/provider) | Many independent atoms with scoped providers | Consider if most screen behavior is atom composition |

This comparison concerns fit. Only XState Store was exercised as a shared
UI library. The [finance-tracker router](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/router.tsx)
and [transaction screen](https://github.com/oakoss/finance-tracker/blob/bc95565e04f28aac426e0a9b5778c498dc85888c/src/routes/_app/transactions.tsx)
provide a useful starting point for Query, navigation and SSR. Reassess
cache lifetimes for private data.

## Disposable trials

Synthetic fixtures outside the project used React 19.3.1, XState Store
4.3.0, store-react 2.1.0, React Query 5.108.8, React DB 1.0.0-rc.1.10
and query-db-collection 1.5.5.

- `node db.mjs` kept two collections active with distinct collection IDs,
  one Query client, a 60-second freshness window and the same row ID.
  Keys including the tree returned A then B. A rejected update displayed
  1842 temporarily and returned to 1841 in both collections.
  `node db.mjs shared` reused a single people key. Tree B received A and
  the equality assertion failed. Cleaning up A first masked this failure.
- `node test.mjs` rendered a React panel to HTML and hydrated it in
  Chrome. The selection node survived hydration. An effect restored a
  synthetic draft matching tree A and revision 3. The selection render
  count stayed at two across 100 unrelated synchronous store events.
  Selecting A1 and marking the atom changed the derived label to marked.
  With a tree key the next screen read “B none clear empty”. With a
  fixed key it read “B A1 marked draftA”. This tests component lifetime. The synthetic storage shortcut is unsuitable
  for private records.

Repeat with real Start navigation, overlapping requests, revoked access,
durable drafts, two devices and interrupted server acknowledgments.
The small render count is not a throughput benchmark. No live family
data, deployed Worker or Docker instance was involved.

## XState Store extensions

Four accepted refinements to the fifteen recommendations. Keep the
extensions specific to each store. Avoid applying all four by default.

1. [Undo and redo](https://stately.ai/docs/xstate-store/undo-redo).
   Use bounded in-memory snapshots for a small comparison draft. Commit
   one transition per meaningful action, such as moving a citation.
   Keep intermediate drag positions outside the history. A history limit
   can split grouped events. Keep submitted changes out of this history.
2. [Persist](https://stately.ai/docs/xstate-store/persist).
   Consider a separate store for low-risk preferences such as panel
   width. Allowlist writes with `pick`, version the format and validate
   the permitted subset again on read, including after migration.
   Restore after hydration only if the scope and edit revision still
   match. Keep private drafts in the existing offline recovery path.
3. [Reset](https://stately.ai/docs/xstate-store/reset).
   Offer full or partial resets for view controls. Distinguish resetting
   a view from discarding a draft. On an account or tree switch, retire
   the old store, history, pending work and listeners. Create a new
   scoped instance. Apply storage retention and revocation separately.
4. [Validate schemas](https://stately.ai/docs/xstate-store/validate-schemas).
   Use ArkType for small structured events and state transitions where
   invalid combinations matter. Check restored preferences against a
   narrower schema than the full context. Keep server authorization and
   validation independent. Map errors to approved codes before logging.

### Extension trials

Disposable Node fixtures used XState Store 4.3.0, ArkType 3.0.11 and
synthetic in-memory storage. `node ext.mjs` exercised eight extension
orders. The results describe these fixtures, not every adapter or version.

| Check | Observed result |
| --- | --- |
| Invalid edit event | All eight orders threw `StoreValidationError` for a string in a numeric field. |
| Reset and clear | With validation, undo, reset and persistence applied in that order, reset returned an empty note and clearing removed the stored value. Undo then restored the synthetic private note from memory. Only size was written back. |
| Grouped snapshots | Four edits in two groups with a three-snapshot limit undid to 2 then 1. A limit of four undid to 2 then 0. |
| Restored fields | Writing only size with `pick` still allowed a manually added note on read. Validation before persistence also let an invalid size through on restore. Reversing the order rejected the bad size but allowed a valid string note. |
| Strict merge | Checking only the allowed preference shape with ArkType and rejecting extra keys restored a valid size and kept defaults for both invalid cases. |
| Delayed read | An async restore replaced a newer 9 with an older 4. A merge checking for intervening edits kept 9. |
| Delayed write | Clearing canceled a throttled write. In a separate test clearing waited for a pending asynchronous write and left storage empty. |

Strict TypeScript 7.1.2 checking with library declarations enabled
reported TS2307 for `xstate` in `fromStore.d.ts`. Adding XState 5.33.5 as
a development dependency in the disposable pnpm workspace resolved it.
`pnpm exec tsc --strict --module nodenext --target es2023 --noEmit good.mts`
then passed with all four extensions. Changing the numeric edit payload
to a string produced TS2322. An esbuild browser bundle reported zero
full XState runtime inputs. Recheck in the final workspace before adding
the development dependency. No state machine runtime was required by
these trials.

Before adoption, test browser storage failures, migrations, overlapping
tabs, access changes during restoration and real editor undo boundaries.
