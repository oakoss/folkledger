# Evaluate offline synchronization for a family research trip

- Status: [Ten refinements, five checks and private diagnostics accepted](../adrs/0037-offline-sync.md)
- Reviewed: 2026-12-18
- Related: [15 accepted recommendations and private diagnostics](0052-offline-sync.md), [device recovery](../adrs/0009-recovery-and-succession.md) and [database isolation](../adrs/0036-database-architecture.md)

## 1. Sync engines

Use one application protocol for a scoped download, a changes feed and
conditional edits across all three hosts. Start with TanStack DB as the
interactive view. This leaves us responsible for replay, removals,
cursor expiry and authorization. Compare the alternatives if maintaining
those capabilities becomes more expensive than operating another service.

| Candidate | Fit for D1, native SQLite and PostgreSQL |
| --- | --- |
| [TanStack DB](https://tanstack.com/db/latest/docs/guides/offline-transactions) | Can call our API. Its offline queue depends on tab ownership and storage. Verify both before trusting it with edits. |
| [Electric](https://electric.ax/docs/sync/guides/deployment) | PostgreSQL and a sync service suit a future PostgreSQL deployment. Requiring both would change the D1 installation. |
| [PowerSync](https://docs.powersync.com/configuration/source-db/setup) | Its documented source database list omits D1 and SQLite. Client SQLite support alone cannot meet our host requirements. |
| [Zero](https://zero.rocicorp.dev/docs/self-host) | Its self-hosting path requires PostgreSQL, zero-cache and an API. Revisit for a PostgreSQL-specific installation. |
| [RxDB](https://rxdb.info/replication.html) | Checkpoint-based replication could use our API. Replace its [default conflict handler](https://rxdb.info/transactions-conflicts-revisions.html), which drops the local version. Evaluate as an alternative client with one queue. |

### Two-tab browser trial

The automation library and version were not recorded for this run.
In an isolated Chrome 159 context, node browser.mjs loaded TanStack DB
1.0.0-rc.1.10 and offline-transactions 1.2.1 with default browser storage
and election. Two tabs inserted synthetic claims A and B while offline.
The first run held both mutation callbacks pending. Both edits appeared,
but after closing both tabs and opening a third in the same context only
A returned. The shared queue held one entry.

In a second run the callback threw while offline and posted to a mock
endpoint when online. B disappeared from the follower's optimistic view.
The reopened tab restored A. After reconnect the endpoint received A
alone and the queue emptied. The fixture provided no server readback.
It did not test a browser process restart, production storage or mobile.

For the first release, direct offline editing to one writer tab per
workspace. Keep other tabs readable. If ownership changes during a save,
preserve the input and signal failure unless storage confirms that exact
operation ID. Checking the shared queue count cannot establish this.
If the adapter cannot expose that guarantee, use an application-owned
journal as the sole retry queue. Test the proposed guard by forcing
leadership loss between typing and commit.

## 2. Device storage

| Candidate | Proposed role and constraint |
| --- | --- |
| [IndexedDB](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API) | Start with transactional storage for encrypted small packs and unsent operations. Build sensitive search indexes in memory while unlocked. |
| [OPFS](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) | Stage permitted large files when space allows. Keep the original until verified. Recover orphan files and missing references after interrupted writes across stores. |
| [SQLite over OPFS](https://tanstack.com/db/latest/docs/guides/sqlite-persistence) | Trial larger packs with relationship joins if IndexedDB misses measured navigation goals. Verify confidentiality of indexes and temporary files, worker startup and multi-tab access. |
| [PGlite](https://pglite.dev/docs/filesystems) | Defer unless a PostgreSQL feature earns its cost. Its IndexedDB backend loads the database into memory at startup. |

Measure cold unlock, peak memory, space, search and pedigree navigation
with identical synthetic packs on lower-memory phones. No comparative
speed or encryption result has been established.

## 3. Conflict resolution

Compare the downloaded base, the local proposal and the current authorized
revision. If the base is unavailable, request review. Combine independent
changes only after rechecking identity, grants and relationship constraints.
Two individually valid parent links can create a cycle together.

Preserve separately sourced observations, even when they disagree. If
both relatives changed the preferred year from 1881 to different values,
show all three readings with citations. Record the review as a conditional
new revision. If the host changed again, refresh the comparison.

[Automerge](https://automerge.org/docs/reference/documents/conflicts/)
can make replicas agree on a visible value while retaining competitors.
That choice cannot judge source quality. Reserve CRDT trials for shared
draft prose and test whether retained history meets erasure requirements.

## 4. Mobile recovery

[WebKit may evict an entire origin](https://webkit.org/blog/14403/updates-to-storage-policy/).
[Chrome can freeze or discard a page](https://developer.chrome.com/docs/web-platform/page-lifecycle-api).
[Background Sync has limited support](https://developer.mozilla.org/en-US/docs/Web/API/Background_Synchronization_API).
Commit incrementally during capture. Offer a pre-trip check that reopens
the pack offline, verifies required sources and shows storage headroom.
Explain that clearing site data can destroy unsubmitted work.

Use [R2 multipart uploads](https://developers.cloudflare.com/r2/objects/upload-objects/)
for large objects. Record confirmed parts and recheck the remote session
on return. [R2 defaults to expiring unfinished uploads after seven days](https://developers.cloudflare.com/r2/buckets/object-lifecycles/).
If expired, verify the source and restart under the same logical media ID.
If bytes are missing, request the original and verify it before proceeding.
Do not duplicate the citation or mark an unverified upload complete.

## 5. Offline security and telemetry

[OWASP warns that browser storage is exposed to same-origin script](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html).
Limit service worker caches to public application assets. Require separate
device unlock, scoped keys and a bounded offline grant. Encryption cannot
protect an unlocked view from malicious application code. Offline expiry
is a local safeguard with clock and device trust limitations. A disconnected
copy cannot be recalled immediately.

On reconnection, check the account and grant before displaying refreshed
private data or sending drafts. Withhold restricted comparisons and follow
the withdrawal policy. If the device cannot protect local data, offer
online access only. No plaintext fallback to localStorage.

Keep diagnostics local. For a support report, preview the exact fields,
use coarse failure categories and exclude IDs, precise timestamps,
sensitive feature names and research contents. Do not queue a future
automatic send. Test offline, reconnect and opt-out paths against a
network capture including hosting logs and third-party SDK destinations.
This remains an unverified privacy requirement.

## 6. Cloudflare budget and delivery

Refresh on open, foreground return, reconnect, manual request and accepted
writes. Coalesce simultaneous triggers. While connected, let users see
when data was last checked. Require authoritative reads for sensitive
actions regardless of the refresh interval.

Illustration for ten active tabs, eight hours daily, 30 days, one dynamic
Worker request per check and ten D1 rows read per request. The first
scenario assumes 20 refreshes per tab daily.

| Strategy | Requests per day | Requests per month | D1 rows read per day |
| --- | ---: | ---: | ---: |
| Event-driven example | 200 | 6,000 | 2,000 |
| Every 30 seconds | 9,600 | 288,000 | 96,000 |
| Every 5 seconds | 57,600 | 1,728,000 | 576,000 |

[Workers](https://developers.cloudflare.com/workers/platform/pricing/)
includes 100,000 requests daily on Free and 10 million monthly on Standard.
[D1](https://developers.cloudflare.com/d1/platform/pricing/) includes
5 million rows read daily on Free and 25 billion monthly on Paid.
All three fit those two allowances in isolation. These are modeled counts.
Account traffic, CPU, writes, storage, media operations and actual query
plans can change the budget. No account usage was measured.

If active collaborators need faster updates, trial [hibernating Durable
Object WebSockets](https://developers.cloudflare.com/durable-objects/best-practices/websockets/)
with authorized change hints only. Recheck access on pull and catch up
after missed messages. Keep ordinary HTTP available to every host.
[Durable Objects have separate request and duration accounting](https://developers.cloudflare.com/durable-objects/platform/pricing/).

## Acceptance checks

### Account switch trial

In the same Chrome fixture, node switch.mjs queued a synthetic draft for
A offline, closed the tab and initialized the executor as B on the same
origin. Both used the same collection and mutation names. The handler
sent the draft ID to the mock endpoint for the active user on reconnect.

| Queue storage | B's offline view | Mock delivery |
| --- | --- | --- |
| Default shared store | A's draft appeared | A's draft ID reached B's endpoint |
| Separate IndexedDB adapter database per user | Empty | No request under B. Reopening A delivered the ID to A's endpoint. |

Reopening as A directly delivered the ID to A in both controls. These
were simulated accounts without authentication, encryption or a live
server. Store names prevent accidental mixing in this case. They cannot
protect data from another script running on the same origin.

### Five checks before enabling offline writes

1. **Unlock before restoration.** Resolve the installation, account, tree and delegation before loading any private view or starting replay. On switch, stop old writers, clear in-memory views and ignore late responses. Repeat the trial with two tabs and a delayed response from A.
2. **Distinguish restore from reconnect.** Change a host generation marker outside the restored snapshot. When it changes, reconcile pending operations against current receipts and surviving external effects. Verify that restoring a backup predating an already sent invitation cannot send it twice.
3. **Cancel safely.** Distinguish an unsent draft from a request whose result is unknown. Test undo after a lost acknowledgment. Check the original operation before issuing a compensating revision and preserve independent later edits.
4. **Recover from interrupted local saves.** Simulate a full device between writing media bytes and recording the reference. Keep the source recoverable, identify incomplete attachments and verify that cleanup cannot erase another draft's file.
5. **Verify diagnostic silence.** Seed synthetic markers in records, errors and file names. Check requests and host logs through failure, reconnect, account switch and withdrawal. Require no unsolicited analytics traffic and only the reviewed fields in an explicitly shared report.

Only the single-tab handoff between synthetic users has been exercised
here. The remaining checks require implementation and validation.
