# Give each workspace value one owner

- Status: Accepted
- Date: 2026-12-18
- Related: [Offline sync](0037-offline-sync.md), [feature boundaries](0039-developer-workflow.md) and [validation and hydration](0043-validation-and-hydration.md)

## Decision

Accept all 34 items. Items 1–15 are the [state management recommendations](../research/0071-state-management.md#fifteen-recommendations).
Items 16–19 are the [four XState Store refinements](../research/0071-state-management.md#xstate-store-extensions)
for bounded undo, selective persistence, view reset and ArkType validation.
Apply extensions only to the stores that need them.

For each feature, identify the owner, lifetime and behavior on access loss.

| Category | Owner and lifetime | Example |
| --- | --- | --- |
| Authoritative | Server, subject to access and retention rules | Accepted conclusion or job outcome |
| Synchronized | TanStack DB views backed by the sync protocol. Query handles remote results within their access scope | Permitted evidence collection |
| Navigable | Router, across navigation and reload for shareable values | Applied census filter |
| Recoverable | Editor with an authorized, versioned draft store until submission, discard or expiry | Unsubmitted transcription |
| Ephemeral | React or scoped XState Store and atoms until the interaction or workspace ends | Drag position or comparison selection |

For offline submissions, the single operation queue owns retries until confirmation or
conflict. Keep the submitted revision recoverable without creating a
second writer. Further edits belong to a new revision.

## Router and workspace refinements

Apply the [Router and workspace findings](../research/0072-router-and-workspace-state.md)
across the web app.

20. Let Router own applied, shareable filters, pagination and view state.
    Derive results from the validated route. Avoid mirroring filters in a store.
21. Register the router type and use ArkType directly for search validation.
22. Recover harmless malformed display parameters independently. Reject
    malformed bulk criteria before an operation can expand its scope.
23. Keep sensitive criteria out of URLs. Validate access on every linked request.
24. Use XState Store for coordinated UI transitions. Introduce a full machine
    when guarded stages or cancellation justify it. Keep durable work on the server.
25. Store selected IDs and resolve them against authorized DB live queries.
    Clear inaccessible details and disable actions on stale selections.
26. Render large views by viewport. Give each workspace opening a fresh
    generation, even when returning to the same tree.
27. Version stored preferences and drafts. Validate migrations and preserve
    unsupported originals. Distinguish in-memory, saved locally and synchronized.

## Server input validation

28. [Validate every server function accepting caller input](../research/0072-router-and-workspace-state.md#validate-server-inputs-independently),
    including reads. Use a typed ArkType wrapper to return safe codes and
    approved field references. Recheck authority, resource scope and applicable
    revisions independently. Select permitted response fields.

## Final safeguards

29. Enforce ownership through module boundaries and public exports. Give
    each operation one write path across Query, DB and UI consumers.
30. Apply linked changes together. A filter change resets pagination in the
    same navigation. Invalidate incompatible selections before enabling actions.
31. Protect unsaved work on navigation, refresh, workspace changes and session
    expiry. Save eligible drafts proactively. Hide restricted content on access
    loss and reauthorize recovery.
32. Cancel obsolete requests when possible. Match late results to operation IDs
    and workspace generations before applying them.
33. Redact sensitive state during development inspection. Disable production
    inspection by default. Keep raw state and action payloads out of diagnostics.
34. Preserve focus, scroll position and screen reader context through filtering,
    virtualization, optimistic changes and restoration. If the focused record
    disappears, move focus to a meaningful visible control and announce the change.

## Consequences

A view reset can leave undo history and caches intact. Retire old instances
and subscriptions when switching scopes. Test concurrent trees with matching
local IDs, late responses, denied writes and unavailable storage. Verify
real pedigree rendering, keyboard and screen reader behavior, offline recovery
and memory cleanup before release. The synthetic trials cover only part of this work.
