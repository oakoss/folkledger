# Diagnose failures without exposing family research

- Status: Accepted
- Date: 2026-12-18
- Research: [Logging and observability](../research/0015-logging.md)
- Related: [Privacy](0008-authorization-and-privacy.md),
  [recovery](0009-recovery-and-succession.md), and
  [phased verification](0011-phased-security.md)

## Context

A missing attachment requires a detailed report for the researcher and
a safe failure category for the operator. A timeout after publication
can leave the result unknown. Diagnostics must help resolve both cases
without exposing private records or repeating consequential actions.

## Decision

1. Separate operational diagnostics, security auditing, research history, and agent activity by audience and retention.
2. Use structured events with allowed fields and validated values. Exclude raw payloads, secrets, and personal details.
3. Protect audit integrity. Commit critical local actions and their required audit entries together. Preserve emergency revocation and flag audit gaps.
4. Bound logging volume, storage, and retention. Keep required audit decisions out of sampling.
5. Verify what each runtime, platform, proxy, browser, and automated workflow records.
6. Apply the same privacy rules to MCP, AI, and background execution. Reserve MCP standard output for protocol messages.
7. Use shared error codes with explicit outcomes, including partial completion and uncertain results, and safe recovery actions.
8. Present accessible, audience-specific errors across the UI, API, and MCP. A support reference grants no access.
9. Bound retries by attempts, time, authority, and cost. Reconcile uncertain external operations before retrying.
10. Measure traffic, errors, latency, and resource pressure with bounded labels that exclude personal and record identifiers.
11. Distinguish process health, core readiness, and optional service status. Mark missing or stale observations explicitly.
12. Monitor infrastructure usage, research jobs, backups, verified restores, and spending. Keep budget enforcement independent of alerts.
13. Send actionable, privacy-safe alerts. Group repeats and report recovery.
14. Provide private diagnostics and previewable support exports. Keep external observability optional and disabled by default.

## Request diagnostics

The owner selected native JSON with a typed reporting interface after
[comparing both runtimes](../research/comparisons/ids-logging.md#delivery-and-failure-trials).
Use one bounded event per failed request at most. The server owns the
reference and maps event names to fixed fields. Keep successful routine
traffic quiet. Use the host console without an application queue, exporter
or logging dependency. Revisit a library if separate destinations or
measured throughput require it. Delivery is best effort. Required audit
and research records remain separate.

## Safeguards

- Authorize before aggregation. Limit installation totals to operators and check for disclosures in small groups.
- Expire debug sessions and temporary reports. Retain privacy controls throughout and recheck access at download.
- Bound buffers and prevent recursive failures. Drop optional detail first, count losses, and preserve research when diagnostics fail.
- Check and reserve available funds atomically. Reuse the operation reference on retries and pause new metered work when the balance is uncertain.
- After restoration, honor original retention deadlines, suppress stale alerts, and reconcile charges before resuming metered jobs.

## Consequences

The [activity center](0024-family-media.md#transfers-and-activity-center)
shows private task progress separately from operator diagnostics.

Keep detailed import reports with protected research. Rotating logs
cannot erase revision history. A monitoring outage cannot establish
healthy status. Exact retention periods, diagnostic tools, alert thresholds,
and integration choices remain open.
