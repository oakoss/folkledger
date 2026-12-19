# Keep family research usable through disconnection and conflicting edits

- Status: [15 recommendations and private feedback accepted](../adrs/0037-offline-sync.md)
- Follow-up: [Browser trial, engine comparison and six design questions](0053-offline-trials.md)
- Reviewed: 2026-12-18
- Related: [Family collaboration](../adrs/0007-family-collaboration.md), [privacy](../adrs/0008-authorization-and-privacy.md), [mobile and offline work](../adrs/0024-family-media.md#mobile-and-offline-work) and [database requirements](../adrs/0036-database-architecture.md)

## A courthouse visit

Before leaving home, download one family, selected sources and permitted
previews. Show what is missing, the last successful refresh, storage cost
and when access expires. At the courthouse, attach a photograph and
transcribe a birth year of 1882. Meanwhile a cousin records 1883 from a
different source. On reconnect, keep both observations with their
citations. Only a competing change to the preferred conclusion requires
a decision. A pending photograph remains clearly marked until verified.

## What TanStack DB can cover

| Layer | Finding | Proposed use |
| --- | --- | --- |
| [Query Collection](https://tanstack.com/db/latest/docs/collections/query-collection) | On-demand queries can request filtered subsets and refresh on reconnect. | Load authorized records into live views. Validate filters and limits on the server. A filtered query cannot establish offline completeness. |
| [SQLite persistence](https://tanstack.com/db/latest/docs/guides/sqlite-persistence) | The browser adapter uses the origin private file system (OPFS). It stores rows and supported sync metadata separately from pending edits. | Compare with an encrypted IndexedDB store for small packs. Require evidence of confidentiality and recovery before retaining private data in either. |
| [Offline transactions](https://tanstack.com/db/latest/docs/guides/offline-transactions) | The leader records pending mutations and supports retry keys. A follower can take the online-only path. Built-in storage can fall back to localStorage. | Evaluate a controlled storage adapter and explicit ownership. Disallow unprotected fallback. Use one durable queue per operation. |

### Isolated trial

In a temporary Node fixture, npm list reported @tanstack/db 1.0.0-rc.1.10
and @tanstack/offline-transactions 1.2.1. Running node tabs.mjs with an
in-memory storage adapter, simulated leadership and an offline detector
produced these observations 100 ms after inserting a synthetic claim.
The mutation callback was held open.

| Simulated role | Claim visible | Pending entries | Callback calls |
| --- | --- | ---: | ---: |
| Leader | Yes | 1 | 0 |
| Follower | Yes | 0 | 1 |

The follower invoked the callback despite the offline signal. A visible
row cannot justify a saved indicator. This exercise did not test actual
browser election, disk persistence, encryption, network delivery or restart.

## Fifteen recommendations

1. **Limit the first offline workflow.** Support reading selected packs, drafting claims, notes, citations, transcriptions and staging media. Require a live check for permission changes, merges, erasure, publication, agent execution and external writes.
2. **Partition device data.** Bind packs, indexes, queue entries and keys to installation, account, tree and grant scope. Require trusted-device opt-in and time-limited access. Default shared devices to online use. Explain that a disconnected device cannot receive instant revocation.
3. **Declare coverage.** Record included entities, omitted dependencies, versions and a server checkpoint. Show “Unavailable offline” for missing ancestors. Never interpret partial results as evidence of absence.
4. **Use TanStack DB for local views.** Trial Query Collection against the same application operations on D1, SQLite and PostgreSQL. Keep authorization, conflict policy and accepted revisions on the host. Start with explicit refresh and incremental pulls on return to the app.
5. **Separate pending work from replaceable data.** Persist the encrypted operation before reporting “Saved on this device”. Rebuild the pending view from it after a crash. Keep recoverable drafts through cache rebuilds and conflict handling within retention policy.
6. **Coordinate tabs.** Route edits to the active writer with a storage acknowledgment or direct the user to that tab. Without confirmed storage, show “Not saved” and preserve visible input. Test leadership changes mid-write.
7. **Identify intent.** Send a stable operation ID, destination, actor and delegation reference, expected revisions, dependencies and versioned change. Give each attempt a fresh ID. Reject reuse with different content. Never store credentials in replay payloads.
8. **Synchronize a bounded snapshot.** Pair initial records with a consistent starting checkpoint. Pull ordered, permission-filtered changes including removals. Apply each page and its cursor atomically. Expired cursors, changed visibility or a restored host require a fresh authorized snapshot while preserving eligible drafts.
9. **Reauthorize before replay.** Confirm account, destination and grant, process withdrawals, then recheck each write on the host. Lock or purge withdrawn material under existing policy. Never send another user's queued work after an account switch.
10. **Recover from lost responses.** Commit accepted data, receipt and downstream work together. Return the authorized prior result on retry. Retain deduplication through the supported replay window. Require reconciliation for older operations. Advance a pull cursor only after receiving every intervening authorized change.
11. **Resolve by meaning.** Use the comparison rules below. Device clocks never select the preferred genealogical conclusion. Start with revision checks and explicit review. Reserve collaborative text algorithms for a demonstrated simultaneous writing need.
12. **Make review reversible.** Show the base, current and proposed readings with permitted citations, contributor and reason. Let the reviewer retain alternatives or defer. Record the decision as a fresh revision and recheck if the current version changed again.
13. **Contain failures.** Pause dependent work while unrelated records continue. Retry temporary failures with backoff and server guidance. Pause on expired sessions. Preserve authorized drafts before terminal rollback. Surface permission denial without revealing restricted content.
14. **Resume media independently.** Keep bytes outside the edit queue. Track verified parts and a stable media ID. Resume missing parts after reopening or source reselection. Only mark the original available after verification. Show pending edits, uploads, review and backup separately in the activity center.
15. **Protect upgrades and recovery.** Version packs, queue payloads and protocols separately. Block incompatible replay. Test migration with unsent work, storage exhaustion and interrupted updates. Request persistent storage when appropriate and explain the limits of local recovery.

## Conflict rules to test

| Situation | Proposed outcome |
| --- | --- |
| Two independent sources give different birth years | Keep both claims. Review the conclusion separately. |
| Two contributors change the same transcription | Retain authorized versions and compare against the source image. |
| One adds a citation while another corrects a label | Combine only when the cited target is unchanged and all invariants still hold. |
| Offline edit targets a merged, split or deleted person | Pause for identity review. Never silently redirect or recreate a person. |
| A collaborator loses access while editing | Stop replay and suppress private comparisons. Apply the withdrawal policy. |
| Another installation or FamilySearch changes a record | Import a scoped proposal through the reconciliation workflow. Keep external IDs and approvals distinct. |

## Private feedback about sync failures

[T3 Code's telemetry guide](https://github.com/pingdotgg/t3code/blob/main/docs/user/telemetry.md)
separates product analytics, relay diagnostics and agent feedback. Its
[server implementation](https://github.com/pingdotgg/t3code/blob/main/apps/server/src/telemetry/AnalyticsService.ts)
defaults analytics on outside CI, subject to policy and opt-outs. Hashed
installation and account identifiers still allow events to be linked.
The optional feedback flow offers a useful pattern for reviewing the
exact report before sending. This was a source review, not a traffic audit.

Under [our diagnostics decision](../adrs/0012-operational-diagnostics.md),
keep external reporting off by default. [ADR 0037](../adrs/0037-offline-sync.md) governs these examples.

- Count retry outcomes and storage failures locally. Avoid stable identifiers, exact times, feature names that expose sensitive research and small-group breakdowns.
- Offer a previewable, one-time report with a fixed error category, app version and recovery outcome. Let the user download it without contacting a central service. Exclude raw errors, screenshots, conversation text and queued edits.
- Keep optional reports out of the research queue. Test reconnect after permission withdrawal and verify no diagnostic upload occurs. Required local audit records retain their own access and retention rules.

## Validation before choosing packages

[Browser storage can be evicted](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).
Even separate stores can disappear together. [Background Sync has limited
availability](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API).
Make foreground recovery sufficient. Do not promise uploads after app closure.

- Verify restart in airplane mode on an iPhone, Android and desktop. Test two tabs, quota denial, interrupted recording and an upgrade with pending work.
- Compare encrypted IndexedDB and SQLite over OPFS for startup, space, large family navigation and key expiry. Inspect browser storage for plaintext, including cached responses and search data.
- Simulate lost acknowledgments, reordered pages, expired checkpoints, host restore, revoked access and concurrent edits on each backend. Require one accepted effect per operation and no cross-account replay.
- Measure repeated reads, writes and polling cost on Workers Free and Paid before adding push delivery or a separate sync service. Decide pack size, offline lifetime and receipt retention together.

### Time and storage trials

Use [A48 item 23](../adrs/0048-product-defaults.md#technical-directions-to-verify)
to test a seven-day grant, 30 days of receipts and a 250 MB pack together.
Disconnect during a save, withdraw the grant on the host and retry both
before and after receipt expiry. Check for exactly one effect, no stale
access and no silent draft loss. Repeat near the device quota. Record
[the measurements](../adrs/0048-product-defaults.md#consequences) before setting limits.
