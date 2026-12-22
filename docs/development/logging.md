# Logging and diagnostics

## Choose the audience

| Record | Question it answers | Reed example |
| --- | --- | --- |
| Operational event | Did the service work? | Correction rejected because the review was stale. |
| Security audit | Was an action authorized? | Protected record of the decision and accountable actor. |
| Research history | Why did the conclusion change? | Original reading, correction reason, locator and evidence revisions. |
| Agent activity | What delegated action occurred? | No agent work occurs in the manual Reed walkthrough. |

Keep access, storage limits and retention separate for each audience.
Commit required audit evidence with the action. Preserve emergency
revocation and flag any audit gap. Never sample away required audit events.

## Request diagnostics

The [web server](../../apps/web/src/server/handle.server.ts) wraps request
handling with [native JSON diagnostics](../../apps/web/src/server/diagnostics.server.ts).
Use the request's typed `report` callback with a fixed event name. Add new
cases in the event map and test their exact output. Never pass metadata.
Each handled response gets a fresh `X-Request-ID`. Ignore incoming IDs.

The final reported event wins. Without an explicit report, 401 and 403
produce a denial and 5xx produces an unavailable event. Ordinary successes
stay quiet. The [research handler](../../apps/web/src/modules/research/api/research.server.ts)
also reports denied, unavailable and stale results carried by HTTP 200.
A failed store check during a request gets its own category.

The server writes one JSON line at most through `console.info`. A synchronous
write failure increments a process or isolate counter without retrying.
That counter cannot detect downstream loss. There is no background queue.
Bound retention at the host. Check proxy and invocation logs separately.
Startup before request handling and failures after streaming begins fall
outside this interface.

## Report a failed correction

For the researcher, explain that the scan changed and offer a fresh
comparison if authorized. An operational event for the same correction
includes the [S12 fields](../specs/operations.md#s12).

```json
{"component":"research","operation":"reviewCorrection","category":"revision_conflict","outcome":"stale","host":"worker","correlation":"0194230a-9c70-7000-8000-000000000001"}
```

Use `newCorrelationId()` from [core/ids](../../packages/core/src/ids.ts)
for each request and keep categories bounded. A retry keeps its original
operation ID and receives a fresh correlation reference. UUIDv7 carries
the generation time.
Exclude names, search terms, text,
record identifiers, raw exceptions, cookies and request bodies.

Use a safe support reference for recovery. Possession of the reference
grants no access. If the response was lost, report the result as uncertain
and [reconcile the receipt](data-changes.md#handle-an-uncertain-result)
before retrying. A failed follow-up cannot undo a committed revision.

## Test the full path

Put distinct synthetic markers in a name, query, header and exception.
Exercise a denied read and an interrupted write. Inspect browser output,
server and proxy logs, traces, CI artifacts and available platform logs.
Check a useful failure category survives. Mark inaccessible sinks unverified.

Separate process health, core readiness and optional integrations.
A running process with an unready store cannot safely accept writes.
Follow [A12](../adrs/0012-operational-diagnostics.md#decision).
