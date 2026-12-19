# Logging, observability, error handling, monitoring, and diagnostics

- Added to Git: 2026-12-18
- Outcome: [Accepted with five safeguards](../adrs/0012-operational-diagnostics.md)
- Related: [Attribution](../adrs/0007-family-collaboration.md),
  [privacy](../adrs/0008-authorization-and-privacy.md), and
  [recovery](../adrs/0009-recovery-and-succession.md),
  [portability](../adrs/0010-portability-and-preservation.md), and
  [phased verification](../adrs/0011-phased-security.md)

## One failed import, different audiences

A researcher needs the line and missing media reference. A maintainer
needs the parser version and a failure category. A helper may see neither.
Keep the detailed report inside the authorized research workspace. Return
a fresh support reference so the owner can correlate a sanitized event.

| Record | Contents and access | Proposed lifecycle |
| --- | --- | --- |
| Operational diagnostics | Event name, internally generated request reference, release, duration, outcome, bounded error code. Operators only. | Warnings and errors by default. Aim for seven days or less where controllable, with a hard size limit. |
| Security audit | Authentication outcomes, recovery, grants, sensitive exports, purges, agent delegation. Actual actor, represented account, scope, outcome, policy revision, and time. Restricted reviewers. | Start with 90 days for review, subject to stricter rules. Protect and audit access to the history itself. |
| Research history | Authorized revisions, evidence, reviewer decisions, helper attribution, and operation groups for Undo. | Follow source rights and deletion policy. Diagnostic rotation never controls undo. |
| Agent activity | Initiator, approved purpose, run, tools, permitted input references, spend, results, and approvals. | Keep provenance with permitted research. Expire transient diagnostics separately. |

## Logging and audit controls

1. Separate diagnostics, security auditing, research revisions, and agent
   activity by audience and retention. Keep debugging optional and local.
   The proposed durations above need cost, privacy, and recovery review.
2. Define a small typed event catalog shared by web, API, jobs, and MCP.
   Construct each event from allowed fields and validate their values.
   Map unexpected errors to fixed categories. Never serialize arbitrary
   context, exception messages, or imported text. Reject untrusted
   correlation IDs. Treat even opaque references as linkable.
   Exclude names, dates of birth, tree paths, record IDs, search terms,
   filenames, raw URLs, request bodies, IP addresses, credentials, SQL
   parameters, prompts, model responses, and tool payloads from routine
   diagnostics. Keep exact item references only in authorized records.
   Evaluate [Pino redaction](https://github.com/pinojs/pino/blob/main/docs/redaction.md)
   as a second safeguard on Node. Test a small JSON adapter on Workers.
3. Protect audit records from ordinary edits and restrict readers by
   purpose. Record critical local mutations and required audit entries
   atomically. Record intent before external release and reconcile unknown
   outcomes after interruption. Never delay emergency revocation because a
   diagnostic sink failed. Alert on audit gaps. Avoid irreversible logs of
   personal data. Follow [OWASP logging guidance](https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html).
4. Bound volume, rotate logs, and aggregate repetitive diagnostics. Never
   sample required audit decisions. Keep tracing and third-party collection
   off by default. Debug sessions should expire and retain the same content
   restrictions. Limit support exports to reviewed, sanitized events.
5. Verify every destination, including reverse proxies, platform error
   reports, browser consoles, and CI. [Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)
   can capture request URLs and exceptions automatically. Disable automatic
   invocation logging and review persistence explicitly. Keep sensitive
   values out of paths and queries. [Docker's default driver](https://docs.docker.com/engine/logging/configure/)
   may retain unbounded logs. Test the [rotating local driver](https://docs.docker.com/engine/logging/drivers/local/)
   with explicit size and file limits. Rotation by size alone sets no age limit.
6. Reserve [MCP stdio](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/stdio)
   stdout for protocol messages. Assume clients can forward stderr. Apply
   the same restrictions to client-facing notifications and error details.
   Never expose operator logs to an agent by default.

## Error handling and recovery

7. Give each expected failure a stable code, operation outcome, safe
   explanation, and permitted next action. Distinguish warnings, cancellation,
   partial results, and unknown outcomes. Log unexpected faults once at
   the boundary. Preserve user work where permitted. An inaccessible private
   record should look the same as an absent record to unauthorized users.
8. Translate the same failure for each audience. Use [RFC 9457 problem
   details](https://www.rfc-editor.org/rfc/rfc9457.html) for HTTP where
   appropriate. Map [MCP tool failures](https://modelcontextprotocol.io/specification/2026-07-28/server/tools)
   to tool results with isError, reserving protocol errors for invalid
   requests. Show accessible, localized recovery guidance in the UI.
   A support reference never authorizes access.
9. Assign retries to one layer. Bound attempts, elapsed time, and spend.
   Retry transient, safe operations with increasing randomized delays,
   respecting provider limits and cancellation. Recheck permission and
   budget before each attempt. Reconcile uncertain writes before retrying.
   A timeout can follow a successful write, as explained in
   [AWS retry guidance](https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/).

| Situation | Researcher sees | System behavior |
| --- | --- | --- |
| Missing GEDZIP transcript | “One attachment is missing. Review the import before applying it.” | Keep the path in the protected report. Emit a media warning without the filename. |
| Another relative edited the same fact | “Your draft is saved. Compare it with the newer version.” | Say this only after confirming draft persistence. Refresh the comparison and require review. |
| Provider timed out after submission | “We couldn't confirm the update. Check its status before trying again.” | Keep the operation pending reconciliation. Never report success or automatically repeat an unprotected write. |
| Agent reaches its budget | “Research paused. Review completed work and remaining costs.” | Save a permitted checkpoint and require fresh authority for additional spend. |
| Access revoked mid-job | “This task can no longer continue.” | Stop the job and suppress restricted results, including cached diagnostics. |

If a required audit write fails, roll back a new privilege grant or
block a new sensitive export. Emergency revocation must still block use.
If revocation cannot be persisted, deny affected access until authority
is confirmed and surface the audit gap. Losing optional diagnostics alone
should never lose an edit or generate an unbounded retry loop.

## Monitoring and support

10. Start with bounded counters and latency distributions for traffic,
    errors, duration, and resource pressure. Separate expected validation
    failures from service faults. Use fixed operation and outcome labels.
    Keep user, tree, record, run, and request identifiers out of metrics.
    See [Google SRE](https://sre.google/sre-book/monitoring-distributed-systems/)
    and [Prometheus label guidance](https://prometheus.io/docs/practices/naming/).
11. Separate process health, ability to serve core research, and optional
    capability status. Show last observation and distinguish unavailable,
    disabled, stale, and healthy. Never restart a working application for
    a provider outage. Public probes reveal no internal details. Restrict
    diagnostic checks and avoid external calls just to check availability.
12. Track storage, import pressure, stalled jobs, backup age, last verified
    restore, and spend. Keep per-user budgets in protected accounting
    records. Use durable reservations before metered work, settle actual
    usage when known, and reconcile unknown charges. Label estimates.
    Alerts cannot enforce limits. [Cloudflare Workers limits](https://developers.cloudflare.com/billing/manage/spend-management/)
    exclude R2 and other products.
13. Alert on actionable events with an owner, recommended response,
    deduplication, and recovery notice. Notify promptly about security
    changes and audit gaps. Group repeated warnings about service failures.
    Keep notifications generic. Distinguish no activity from a broken
    monitor. A stopped installation cannot reliably report its own outage.
14. Provide owner-only diagnostics with safe checks, an expiring debug
    session, and a previewable support report. Include release, runtime,
    schema version, coarse health and resource status, and reviewed safe
    events. Exclude raw configuration, environment variables, database
    snapshots, audit identities, research reports, and agent transcripts.
    Never send support reports automatically. Make external traces optional.
    Prevent [OpenTelemetry baggage](https://opentelemetry.io/docs/concepts/signals/baggage/)
    from carrying private context to downstream services.

## Phase the work

| Exposure | First checks |
| --- | --- |
| Personal | Local structured errors, protected audit, bounded counters, backup and cost status. Test failed imports and loss of diagnostics. |
| Family | Verify account isolation, helper attribution, revocation, concurrent edits, pooled budgets, and redacted support exports. |
| Public | Before exposure, exercise abuse spikes, alert delivery, rate limits, quota exhaustion, incident response, and independent availability checks. |

Keep one event vocabulary and no mandatory collector. On Docker, test
rotating local logs and a lightweight readiness check. On Cloudflare,
start with [aggregate Worker metrics](https://developers.cloudflare.com/workers/observability/metrics-and-analytics/)
and [D1 query metadata](https://developers.cloudflare.com/d1/worker-api/return-object/)
where available. Avoid a database write per diagnostic event. Do not
assume an individual Worker retains counters across requests. Inspect
[automatic tracing](https://developers.cloudflare.com/workers/observability/traces/)
before enabling it because it can capture outbound request metadata.

## Acceptance scenarios for the safeguards

- A collaborator's private job is the only activity in an hour. Compare
  another member's dashboard before and after. Exclude unauthorized work
  before aggregating. Restrict installation totals to operators and avoid
  exposing individual activity through small groups or exact timestamps.
- A debug session expires or the operator loses access after previewing
  a support report. Recheck access at download, expire temporary files,
  and keep the same content restrictions while debugging.
- A diagnostic destination fails during a burst of import errors. Bound
  buffers, drop optional detail first, and show a count of dropped events.
  Never send an error about the failed destination back through it.
  Keep required audit records separate.
- Two agents reserve the last available funds. Check remaining allowance
  and reserve in one atomic action. Reuse the operation reference on
  retries. A lost response requires reconciliation before releasing the
  reservation. Pause new metered work when the remaining budget is unknown.
- A restored backup contains expired logs, pending alerts, and an old
  spending balance. Apply original expiry dates, suppress stale notifications,
  and reconcile outstanding charges before resuming paid jobs.

## Verification

An in-memory JavaScript example placed a fictional marker in a URL,
authorization value, nested note, exception, request ID, name, and error
code. Removing name and authorization alone left the marker in the output.
Selecting fields, validating event and error codes, and generating a fresh
reference excluded it. Allowing an arbitrary code brought the marker back.

Additional in-memory checks used Python and SQLite with fictional data.

| Check | Observed result | Changed condition |
| --- | --- | --- |
| Required audit insert failed a NOT NULL constraint | One transaction left zero grants and zero audit rows. | Committing the grant early left one grant without an audit row. |
| Simulated provider saved a citation before timing out | Stopping for reconciliation left one remote entry. | Blind retry left two. |
| Missing and stale health samples | Both returned unknown. Fresh samples distinguished healthy and degraded. | Removing the freshness check marked missing and stale data healthy. |
| Two simulated jobs each read a budget of 100 before requesting 60 | A conditional SQLite update admitted one reservation and left 40. | Unconditional updates admitted both and left −20. This simulated stale reads sequentially on one connection. |

These checks did not exercise D1 or a live provider. Before release,
repeat with a fictional GEDCOM import and inspect actual
outputs on each runtime. Exercise log injection, full disks, disabled
sinks, expired debug sessions, account switching, and purge after restore.
No deployed log destination or retention behavior has been tested.
