# Logging without disclosing family research

- Status: Research recommendation
- Related: [Attribution](../adrs/0007-family-collaboration.md),
  [privacy](../adrs/0008-authorization-and-privacy.md), and
  [recovery](../adrs/0009-recovery-and-succession.md)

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

## Proposed controls

1. Define a small typed event catalog shared by web, API, jobs, and MCP.
   Construct each event from allowed fields and validate their values.
   Map unexpected errors to fixed categories. Never serialize arbitrary
   context, exception messages, or imported text. Reject untrusted
   correlation IDs. Treat even opaque references as linkable.
2. Exclude names, dates of birth, tree paths, record IDs, search terms,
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
6. Reserve [MCP stdio](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports)
   stdout for protocol messages. Assume clients can forward stderr. Apply
   the same restrictions to client-facing notifications and error details.
   Never expose operator logs to an agent by default.

## Verification

An in-memory JavaScript example placed a fictional marker in a URL,
authorization value, nested note, exception, request ID, name, and error
code. Removing name and authorization alone left the marker in the output.
Selecting fields, validating event and error codes, and generating a fresh
reference excluded it. Allowing an arbitrary code brought the marker back.

Before release, repeat with a fictional GEDCOM import and inspect actual
outputs on each runtime. Exercise log injection, full disks, disabled
sinks, expired debug sessions, account switching, and purge after restore.
No deployed log destination or retention behavior has been tested.
