# Share authorized application services across interfaces

- Status: Accepted
- Date: 2026-12-18
- Related: [Durable jobs](0013-durable-execution.md), [database](0036-database-architecture.md), [API](0038-api-architecture.md), [feature boundaries](0039-developer-workflow.md) and [state](0044-state-management.md)

## Decision

Adopt all 30 decisions and the service classification below. Items 1–15
are the [application service recommendations](../research/0073-application-services.md#fifteen-recommendations).
Items 16–22 are the [seven service refinements](../research/0074-service-trials.md#seven-accepted-refinements)
in order. Items 23–30 are the safeguards in this record.

Keep the four-package modular monolith. Web, HTTP, MCP, sync and job
adapters translate requests into shared operations. Contracts define
inputs and permitted outputs. Server services enforce current authority,
coordinate pure domain rules in core and own persistence. Use explicit
dependencies and typed outcomes. Keep reads and writes on one authoritative
database per installation.

## Service classification

Classify each operation by its effect, regardless of which interface
invokes it. The classification adds no extra package or transport.

| Category | Example | Behavior |
| --- | --- | --- |
| Query | `getReadingForReview` | Read only the permitted view. Include the revision needed for review. |
| Command | `acceptReading` | Apply one authorized intent atomically. Audit it and make retries idempotent. |
| Workflow | `investigateAncestry` | Save progress across bounded steps. Support resumption, cancellation and explicit waits for approval. |

A workflow may run queries and issue commands within its delegated scope.
For work continuing beyond the request, persist the command result and
pending dispatch together. Apply [durable job limits](0013-durable-execution.md)
to retries. A service classification alone provides no delivery guarantee.
A researcher who accepts a transcription has decided what the source says.
Accepting a conclusion or publishing it requires a separate decision.

## Final safeguards

23. **Transaction ownership.** The outer command owns the commit. Nested
    services participate in that unit of work. On D1, prepare one guarded
    batch. A workflow commits each durable step separately.
24. **Receipt lifecycle.** Define retention and expiration per operation.
    Cover the supported retry window. If a delayed offline replay outlives
    the receipt, reconcile against authoritative history or request review
    before repeating an effect. Recheck access before returning a receipt.
25. **Cancellation and deadlines.** Propagate cancellation and deadlines
    to dependent work. Stop scheduling new steps. Report committed effects
    and reconcile uncertain outcomes before retrying.
26. **Post-commit failures.** Commit required audit and pending work with
    the change. A later notification, diagnostic or indexing failure leaves
    the command committed. Report pending work separately and retry only
    the failed follow-up.
27. **Bulk operations.** Bound batch size and state whether the operation
    is atomic or allows partial success. Record progress, preserve per-item
    outcomes and resume unfinished items without duplicating prior effects.
28. **Review consistency.** Bind approval to the reviewed evidence, input
    revisions, actor, scope and authority. Check current permissions and
    revisions at commit. Require fresh review when material inputs change.
29. **Compatibility.** Version contracts for integrations, queued jobs and
    offline clients. Validate migrations, preserve unsupported originals
    and pause incompatible work for recovery.
30. **Architecture enforcement.** Check public exports, resolved imports
    and browser bundles. Test domain rules independently and run shared
    behavior tests across adapters. Keep business decisions out of UI,
    transport handlers and database-specific code.

## Verification still required

Exercise a correction through real callers with an intervening access change,
an expired receipt and a lost acknowledgment. Verify rollback and duplicate
delivery on deployed D1 and Docker. The [local trials](../research/0074-service-trials.md)
covered synthetic operations and emulated D1. They did not verify the
deployed interfaces or production recovery.
