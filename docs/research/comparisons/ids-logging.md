# Identifiers and structured logging

21 December 2026 · GEN-47 · Original trials on `4c62472`.
All probes used synthetic inputs in disposable copies. No change to
the [Reed cases](../../specs/reed.md#walkthrough-and-acceptance),
production dependencies or release gates. These results supplement
[R49](../0049-database-architecture.md) and [R15](../0015-logging.md).

The owner subsequently chose [UUIDv7 text](../../adrs/0039-developer-workflow.md#application-identifiers)
for all generated application IDs, superseding the v4 recommendations
below. The owner chose [native JSON](../../adrs/0012-operational-diagnostics.md#request-diagnostics) after the follow-up. GEN-48 rehearsed a reset and reseed on
disposable copies of local SQLite and D1. Each preview had five distinct
generated keys (user, account and three actors), all v4 before and v7
afterward, four preview fragments and no foreign key violations. This
recreated fixtures without converting history in place.

## Identifiers

### 1. Actual keys and workload

[Bell](../../../packages/database/src/research/comparison.ts) is A.7, a
fictional census comparison of two Alex Bells. The candidates use
`a` and `b`. Edits use a UUIDv4 operation key, the previous operation
as a concurrency check and an integer sequence for history. The nil
UUID denotes an empty history. It is valid only as the predecessor.

[Research input](../../../packages/contracts/src/research/operations.ts)
accepts a wider set of tokens. The browser generates v4 operation IDs.
Question and fragment creation also use v4. The two identities in
[link review](../../../packages/database/src/research/identity.ts) can
use 16 random bytes rendered as hex. Do not impose a UUID validator
on all existing identifiers or override Better Auth internals.

### 2. Text and binary storage

Recreated the [Bell event table](../../../packages/database/src/migrations/deployment.ts)
with its sequence and two unique indexes, one synthetic user and constant
rename payload. Compared the existing TEXT columns to 16-byte BLOBs for
both operation and prior. Pre-generated 5,000 IDs per version with
`crypto.randomUUID()` and `uuid@14.0.3` v7. Used 50 batches of 100
prepared inserts, three fills separated by deletes. Medians exclude ID
generation and encoding. SQLite used in-memory transactions on Node
26.15.1. Local D1 used Miniflare 5.20261216.0 batches from Node.

| Format | SQLite ms | Local D1 ms | SQLite KiB | D1 rows written / lookup rows read |
| --- | ---: | ---: | ---: | ---: |
| v4 text | 24 | 1701 | 1132 | 15000 / 1 |
| v7 text | 20 | 1624 | 1140 | 15000 / 1 |
| v4 binary | 22 | 1731 | 708 | 15000 / 1 |
| v7 binary | 19 | 1715 | 708 | 15000 / 1 |

SQLite size is allocated pages times page size for the small database.
D1 refused a size pragma. Each lookup by operation key returned the
expected detail. D1 counts are for one full fill and a single point
lookup, excluding cleanup. See [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/).
Local D1 includes simulator overhead. The v4 and v7 timings overlapped.
There is no hosted latency, invoice or whole-tree storage result here.

Keep v4 text. Binary saved about 37% here but introduces conversion
on every reference and a migration across indexed histories. Revisit
only if representative storage pressure warrants a full Drizzle trial.

### 3. Type safety

A temporary TypeScript 7 check using ArkType `type("string.uuid").brand("OperationId")`
accepted the parsed operation and rejected a raw UUID and a distinct
correlation brand with TS2345. Prefer purpose-specific constructors and
validated boundary types where two values can be mixed up. Brands alone
cannot enforce version, tree permission, freshness or uniqueness.

### 4. Retry, offline recovery and clocks

The [draft store](../../../apps/web/src/modules/research/lib/question-draft.ts)
saved and reopened v4 and v7 with the original operation intact after
recreating the store over the same key and in-memory storage. Nano ID
6.0.2, ULID 3.0.2 and CUID2 3.3.0 passed the general creation parser
but failed draft recovery. This was a serialization test, without a
real offline queue. Reuse one operation ID across retries. Give each
request a new diagnostic reference. Order changes by sequence and
revision, including after reconnect or clock rollback.

### 5. Bell compatibility and privacy

In an isolated copy, added a mixed-history case to the
[shared access suite](../../../packages/server/src/auth/access.cases.ts).
The original [parser](../../../packages/contracts/src/research/bell.ts)
rejected v7 on both hosts. Changing only the version nibble to `[47]`
for operation and prior passed 85 selected tests across three suites
(`pnpm test store.test.ts store.worker.test.ts`). The sequence v4,
v7, earlier v7, v4 left four edits. An identical retry succeeded
without another edit. A changed reason and stale predecessor were
refused. This exercised parsing and authenticated Drizzle writes.

No Bell DDL change was needed. An old client or server that only
accepts v4 can still reject the next edit after a v7 predecessor.
If adopted, widen readers first, test rollback and cached clients,
then switch writers. Preserve prior values and the nil sentinel.
[UUIDv7](https://www.rfc-editor.org/rfc/rfc9562.html#section-5.7)
reveals milliseconds. The explicit clock probe recovered the supplied
timestamp from the first 12 hex digits. Avoid time-bearing public or
support IDs. Keep credentials and access tokens separate.

## Operational logging

### 6. Output under load

The [shared handler](../../../apps/web/src/server/handle.server.ts)
returns a generic failure. Better Auth logging is disabled in
[access setup](../../../packages/server/src/auth/access.ts).
Audit rows and research history already have separate purposes.
Start with the [A12 event policy](../../adrs/0012-operational-diagnostics.md)
and [logging guide](../../development/logging.md).

Measured median elapsed milliseconds over seven batches of 2,000
synthetic stale corrections after 500 warmups. Each event projected
six fields including a new v4 reference. Captured JSON in memory.
Worker timings include one local dispatch per batch. Used esbuild
with browser and Worker resolution, workerd with Node compatibility
and the project compatibility date. These are comparative formatting
costs without network, disk, collector or actual console throughput.

| Path | Node ms | Worker ms | Configuration |
| --- | ---: | ---: | --- |
| Native | 1.21 | 1.80 | JSON serialization |
| [Pino](https://github.com/pinojs/pino/blob/main/docs/browser.md) 10.4.0 | 2.30 | 1.86 | Node stream without base fields, browser writer on Worker |
| [LogTape](https://logtape.org/manual/config) 2.4.3 | 5.15 | 5.59 | Configure once per isolate, serialize properties |
| [evlog](https://www.evlog.dev/) 2.41.0 | 10.17 | 10.19 | Silent, redaction on, serialize returned event |

All paths captured 2,000 records per measured batch. LogTape rejected
configuration on a second request until moved to module scope. evlog
warned about silent mode without a drain. An earlier Worker probe
failed on Winston 3.19.0 dynamic require and Bunyan 1.8.15 DTrace
bundling. The later [application builds](#four-logger-comparison-in-both-application-builds)
supersede these setup-specific results.

Prefer native output initially. Reconsider LogTape for multiple sinks
or category routing, Pino for measured Node throughput needs and
evlog for a demonstrated request aggregation gap.

### 7. Correlation

In disposable Nitro and Worker preview builds, generated a fresh ID
inside the shared render function and returned it in X-Request-ID.
On each host 20 concurrent requests gave ten 200s and ten 403s.
All 20 IDs were unique and each matched exactly one log event.
No injected query, cookie, body or inbound ID marker appeared in
captured process output. Ignore client-supplied correlation IDs.
Pass the reference through [server context](https://tanstack.com/start/latest/docs/framework/react/guide/middleware)
where needed. Cover host startup and store checks separately because
they can fail before render. Streaming failures remain untested.

### 8. Disclosure controls

Passing raw input leaked a synthetic marker on every path, including
evlog with redaction enabled. Constructing a new object from constants,
a generated correlation value and a bounded outcome excluded the
markers in query, nested name, cookie and exception inputs. Never
spread a request, arbitrary metadata or an error into an event.
Check actual emitted bytes, including logger defaults and fallback
channels. Keep required audit writes transactional.

### 9. Failures and budgets

A forced synchronous capture failure reached the caller for native
output, Pino and the manual evlog serialization step. LogTape did
not propagate it. Count losses inside the sink. Bound buffering,
avoid recursive diagnostics and preserve operation results. Test
asynchronous failures and shutdown before relying on delivery.
Keep audit evidence outside sampling. At 171 bytes per native Node
sample, 100,000 events would use about 17.1 MB before framing,
timestamps or platform metadata. Measure actual volume before
choosing retention or enabling paid collection.

### 10. Deployment

Local Docker reported json-file. A throwaway container using the
[local driver](https://docs.docker.com/engine/logging/configure/)
with 10k rotation and two files retained events 1842–1999 of 2,000.
These were test limits. Verify proxy logs and rotation on the target.
Keep [Coolify log drains](https://coolify.io/docs/core/observability/log-drains/overview)
off unless separately approved. For Workers start with aggregate
metrics. Inspect [invocation logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/),
which can include query strings after platform redaction. Test with
invocation logging disabled before enabling custom collection.

Before protected use repeat [S12](../../specs/operations.md#s12) with
a failed import, an interrupted write, unavailable sinks, a safe
support reference and opt-out. Hosted Cloudflare, Coolify, proxy,
CI, traces, crash delivery and support exports remain unverified.
No live services or private data were used in the probes.

## Migration and failure rehearsal

The [Bell input parser](../../../packages/contracts/src/research/bell.ts)
and [client](../../../apps/web/src/modules/comparison/hooks/use-comparison.ts) were
changed only in a disposable checkout. Both tests used the original
profile keys. A.7 is fictional, but its operation IDs still identify
earlier writes to clients that retry after a lost response.

### Rewriting existing edits

On each fresh SQLite and local D1 store, save two renames as v4 events
with the second pointing to the first. Snapshot all columns and the
authorized view. In one store commit, replace the first ID and then
replace the second ID and its predecessor together, matching old values.

- A forced null predecessor halfway through rolled back both changes.
- A successful rewrite followed by the same update again preserved
  sequence, timestamps, details, actor and the visible history. Only
  the keys and the latest reference changed.
- Replaying the translated second edit worked. Replaying the original
  second edit returned stale, as did an edit based on the old head.
  Neither appended a row.
- Applying the inverse map before further writes restored the exact rows
  and the original retry. That does not prove rollback after new writes.
- Leaving the first two keys intact, appending v7, replaying the old v4
  operation and then appending v4 with the v7 predecessor left four
  rows with no duplicate. The selected Vitest run passed 85 tests.

This two-row probe used fixed v7 examples. It establishes reference
behavior, not a general migration algorithm. Rewriting existing IDs
would require retaining aliases or invalidating pending clients.
Resetting a disposable test store discards the history being tested.

### Switching only new writes

The temporary client generated v7 with uuid 14.0.3 through a single
ArkType-branded constructor. The parser accepted v4 and v7 while
reserving nil for the initial predecessor. Web typechecking passed.
The built Bell browser test passed on Nitro/SQLite and Worker preview/D1.
Each browser run observed five distinct v7 values in submitted requests.
Each store retained exactly rename, withdrawal and restriction in order.
All three operation IDs were v7, with predecessor versions nil, v7, v7.

If a switch is wanted, first deploy compatible readers and keep them
during rollback. Then change the writer alone. On rollback resume v4
generation without narrowing validation. A pre-change reader still
rejects a v7 predecessor. Do not infer chronology from the timestamp,
regenerate an ID on transport retry or alter a signed migration.
This does not add durable offline retries to Bell. The current save
handler generates a new ID for each user submission.

### Logging during failed delivery

A disposable shared handler generated an independent v4 response
reference and serialized a fixed event. A test-only header forced a
synchronous throw before output. Never let a production caller control
logging. The Bell walkthrough above ran with the failure active.

For each of a Nitro build mounted in a local Node Docker container and
a local Worker preview, send 20 batches of ten denied session requests.
Include synthetic query, cookie, body and incoming reference markers.
Interrupt one log per batch. Each host returned 200 distinct references
and 200 HTTP 403 responses. All 180 normal references appeared once,
all 20 interrupted references were absent and no marker appeared in
captured output. A separate warmup event was excluded. The Docker
trial used the local driver with two 1 MB files and did not reach
rotation. The earlier small-file trial covers rotation separately.

A missing event cannot be diagnosed from a reference alone. Before
adoption, count dropped diagnostics without recursively logging them.
Exercise asynchronous backpressure and startup failures independently.
Keep security audit persistence outside this best-effort path.
These trials did not change deployed logging or inspect hosted sinks.

## Four-logger comparison in both application builds

GEN-47 follow-up on the native Drizzle baseline, 21 December 2026.
No migration blocker surfaced. The native Drizzle baseline supports these
fictional trials. Security audit records still belong in the transaction.

### Method

In a disposable checkout, install the four exact versions below together.
Import one adapter at a time in the shared server handler. Run the web
package's `pnpm run build:node` and `pnpm run build:worker`. Mount the
Nitro output in Node 26.15.1 bookworm-slim with migrated SQLite. Run
`pnpm run preview:worker` with migrated local D1, compatibility date
2026-12-16 and Node compatibility. All four ran on both hosts. This
supersedes the earlier standalone bundler result for this setup.

Use one synthetic POST per batch. Warm up with 500 events and time seven
batches of 2,000. For each stale correction, construct the six fields in
the [logging guide](../../development/logging.md) with a fresh UUIDv7.
Serialize to an in-memory sink and parse each line before returning counts.
Check every field, one-to-one correlation and exclusion of a marker in
the query, cookie, body and incoming header. Each measured batch had
2,000 matching events. No marker appeared in captured process output.
As a negative control, a separate Node probe passed nested metadata
directly and all five paths emitted its marker.

| Adapter | Docker median ms | Worker median ms | Added Worker KiB | Next write after throw |
| --- | ---: | ---: | ---: | --- |
| Native JSON | 7.06 | 8.11 | 0 | Captured |
| Pino 10.4.0 | 9.66 | 9.07 | 127 | Captured |
| LogTape 2.4.3 | 14.72 | 12.96 | 107 | Captured |
| Winston 3.19.0 | 13.99 | 141.43 | 277 | Missing |
| Bunyan 1.8.15 | 13.59 | 15.15 | 114 | Captured |

Times include local HTTP, readiness, UUID generation, serialization and
validation. They exclude real log delivery. Size is the uncompressed
Worker bundle directory delta against native. These are single local
runs with overlapping timings, not production performance guarantees.
Pino and Winston each initially hit an unexpected end of input in
Nitro's mounted `_runtime.mjs`. Both passed on unchanged output after
restarting the container. See the [mount diagnosis](#container-startup-diagnosis).

### Choice and failure behavior

- Pino used a Node stream and a browser writer, with base fields and
  timestamp disabled. Both added level. It was the fastest library here.
- LogTape used one synchronous configuration per isolate and a sink
  serializing only event properties. It emitted exactly the six fields.
  A thrown write did not reach the caller. Count failures inside the sink.
- Winston used JSON and a writable stream. It added level and message.
  After one synchronous throw the next event failed to reach the sink
  on either host. This tests that stream adapter, not every transport.
- Bunyan added name, hostname, PID, level, message, time and version.
  The trial set a synthetic hostname. These extras need filtering.

Every sink lost the deliberately failed event. The handler caught
propagated errors and continued. A return from the logger alone cannot
establish delivery. Keep the allowlist upstream of every adapter.

Prefer native JSON for a single operational output. If adopting a
library, favor LogTape for shared field control and category routing.
Revisit Pino if measured production throughput warrants separate writers.
The [delivery follow-up](#delivery-and-failure-trials) covers local
pressure and shutdown. Streaming response failures and the full
[S12](../../specs/operations.md#s12) remain open.


### Container startup diagnosis

On 21 December 2026, the same application build reproduced the
failure on OrbStack. Build Nitro with native output, read
`.output/server/_runtime.mjs` through the bind mount, then rebuild in
place with Pino. The host's new file passed `node --check` at 1,959 bytes.
The first container reported the previous size of 1,621 bytes. Its
first SHA-256 matched exactly the first 1,621 bytes of the new host file.
That prefix ended at `enumerable: tru` on line 41 and reproduced the
syntax error. The next read returned 1,959 bytes and the next container
matched the complete hash. This explains the symptom without implicating
the logger. The original Winston run had no hash capture.

Use copied build output when benchmarking containers. The repository
[image](../../../Dockerfile) already copies it. The initial follow-up
matrix started 12 copied-output containers successfully. No application
retry or startup sleep is warranted.

### Delivery and failure trials

GEN-47, same disposable checkout and adapter versions. One instrumented
build per host included native JSON, Pino and LogTape. Run the web package's
`pnpm run build:node` with copied Nitro output in Node 26.15.1
bookworm-slim and SQLite, and `pnpm run build:worker` with the generated
manifest in Miniflare and local D1. The trial fixture wrapped the real
denied session path. Test-only headers selected failures and adapters.
Never expose these controls in application code.

| Check per adapter | Node in Docker | Local Worker |
| --- | --- | --- |
| Five waves of 20 concurrent denied POSTs | 100 unique UUIDv7 responses, 100 matching events | Same |
| 100 events in one request, eight pending slots | 8 emitted, 92 counted drops | Same |
| Delayed 30 ms write without lifetime tracking | Delivered | Lost |
| Tracked Worker write during normal handling | Not applicable | Delivered with `waitUntil` |
| Stop immediately after response with 1.2 s pending | Graceful stop delivered, forced kill lost it | Immediate simulator disposal lost it |
| Allow 1.45 s before teardown | Delivered | Delivered |
| Rejected promise then synchronous throw | Both responses stayed 403, next event delivered | Same |

The shared test sink imposed the per-request limit and delayed writes
to the console. It measures overload policy, not a library's internal
buffer size, physical pipe saturation or durable delivery. The graceful
stop used `docker stop -t 4`. A referenced timer could finish, which
does not prove a transport flush. Simulator disposal is a forced teardown.
[Cloudflare documents a shared post-response window](https://developers.cloudflare.com/workers/runtime-apis/context/)
of up to 30 seconds for HTTP `waitUntil` work. Keep delivery bounded.

The shared rejection handler counted the asynchronous failure for every
adapter. Native and Pino also exposed the synchronous throw to the caller.
LogTape isolated it, so the caller counter missed one loss. Count failures
inside the sink without logging recursively. Each adapter excluded the
synthetic query, cookie, incoming ID, body and failure markers from
captured output. Deliberately adding a nested marker to the outgoing
event exposed it on all six paths. Construct a fresh allowlisted event
before calling any logger. Keep security audit writes transactional.

### Collection and recommendation

With [Docker json-file](https://docs.docker.com/engine/logging/drivers/json-file/)
limited to two 10k files, `docker logs` retained 45 native, 53 Pino
and 45 LogTape events after 200 requests each. Rotation boundaries affect
the count. Set a byte budget on the host before protected use. No explicit
rotation policy appears in Compose. Local Worker console capture gives
no retention evidence. [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)
documents up to seven days of retention and separate invocation logging.
Inspect invocation URLs, sampling, access and deletion before enabling
collection. No hosted deployment, proxy capture, Coolify drain or
Cloudflare account retention check was performed.

Recommendation from the trial. Start with native JSON and one
typed event constructor for the single local output. Avoid a background
queue until a destination requires one. Prefer LogTape if independent
categories and sinks become necessary. Consider Pino for a demonstrated
Node throughput need. Neither library improved delivery in this trial.
