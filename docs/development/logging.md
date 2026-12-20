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

## Report a failed correction

For the researcher, explain that the scan changed and offer a fresh
comparison if authorized. An operational event for the same correction
includes the [S12 fields](../specs/operations.md#s12).

```text
category=revision_conflict correlation=demo-7f3a component=research operation=reviewCorrection outcome=stale host=worker
```

Use an opaque correlation reference and bounded categories.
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
